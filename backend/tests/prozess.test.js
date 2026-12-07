// Automatische Tests für die Prozessregeln im Backend (prozess.js): Statusübergänge und Rechte.
// Starten: im Ordner backend «npm test».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { istZustaendig, pruefeStatuswechsel } from '../prozess.js';
import { STATUS, ROLLE, UEBERGAENGE } from '../konstanten.js';

// Beispielpersonen: Lena ist die betroffene Studentin, Anna unterrichtet das Fach
const LENA = { id: 1, rolle: ROLLE.STUDIERENDE };
const NOAH = { id: 2, rolle: ROLLE.STUDIERENDE };
const ANNA = { id: 5, rolle: ROLLE.DOZIERENDE };
const MARCO = { id: 6, rolle: ROLLE.DOZIERENDE };
const SANDRA = { id: 7, rolle: ROLLE.SCHULLEITUNG };
const PERSONEN = [LENA, NOAH, ANNA, MARCO, SANDRA];
const BEGRUENDUNG = 'Ich war beim Arzt.';

/**
 * Liefert eine Absenz von Lena im Unterricht von Anna.
 * @param {string} status - der Status, den die Absenz haben soll
 * @returns {Object} die Absenz
 */
function absenz(status) {
  return { id: 1, student_id: LENA.id, dozierende_id: ANNA.id, status };
}

test('genau die vier Übergänge aus dem Zustandsdiagramm sind erlaubt', () => {
  const erlaubt = [];
  for (const von of Object.values(STATUS)) {
    for (const nach of Object.values(STATUS)) {
      const klappt = PERSONEN.some((person) => pruefeStatuswechsel(absenz(von), person, nach, BEGRUENDUNG) === null);
      if (klappt) {
        erlaubt.push([von, nach]);
      }
    }
  }
  assert.deepEqual(erlaubt, [
    [STATUS.GEMELDET, STATUS.ENTSCHULDIGT],
    [STATUS.UNENTSCHULDIGT, STATUS.EINGEREICHT],
    [STATUS.EINGEREICHT, STATUS.ENTSCHULDIGT],
    [STATUS.EINGEREICHT, STATUS.ABGELEHNT],
  ]);
});

test('ein Übergang, der nicht in UEBERGAENGE steht, wird mit 400 abgelehnt', () => {
  assert.equal(pruefeStatuswechsel(absenz(STATUS.ABGELEHNT), ANNA, STATUS.ENTSCHULDIGT).httpStatus, 400);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.ENTSCHULDIGT), ANNA, STATUS.ABGELEHNT).httpStatus, 400);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.UNENTSCHULDIGT), ANNA, STATUS.ENTSCHULDIGT).httpStatus, 400);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.GEMELDET), ANNA, 'erfunden').httpStatus, 400);
});

test('nur die Rolle aus UEBERGAENGE darf den Wechsel auslösen', () => {
  assert.equal(UEBERGAENGE[STATUS.EINGEREICHT][STATUS.ENTSCHULDIGT], ROLLE.DOZIERENDE);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.EINGEREICHT), ANNA, STATUS.ENTSCHULDIGT), null);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.EINGEREICHT), LENA, STATUS.ENTSCHULDIGT).httpStatus, 403);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.EINGEREICHT), SANDRA, STATUS.ENTSCHULDIGT).httpStatus, 403);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.EINGEREICHT), ANNA, STATUS.ABGELEHNT), null);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.EINGEREICHT), LENA, STATUS.ABGELEHNT).httpStatus, 403);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.UNENTSCHULDIGT), ANNA, STATUS.EINGEREICHT, BEGRUENDUNG).httpStatus, 403);
});

test('nur die betroffene Person und die Dozierenden des Unterrichts dürfen etwas ändern', () => {
  assert.equal(pruefeStatuswechsel(absenz(STATUS.UNENTSCHULDIGT), NOAH, STATUS.EINGEREICHT, BEGRUENDUNG).httpStatus, 403);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.GEMELDET), MARCO, STATUS.ENTSCHULDIGT).httpStatus, 403);
  assert.equal(pruefeStatuswechsel(absenz(STATUS.GEMELDET), ANNA, STATUS.ENTSCHULDIGT), null);
});

test('entschuldigen geht nur mit einer Begründung ab 10 Zeichen', () => {
  const fehler = pruefeStatuswechsel(absenz(STATUS.UNENTSCHULDIGT), LENA, STATUS.EINGEREICHT, 'zu kurz');
  assert.equal(fehler.httpStatus, 400);
  assert.equal(fehler.feld, 'begruendung');
  assert.equal(pruefeStatuswechsel(absenz(STATUS.UNENTSCHULDIGT), LENA, STATUS.EINGEREICHT, BEGRUENDUNG), null);
});

test('zuständig sind nur die Dozierenden des Unterrichts', () => {
  assert.equal(istZustaendig(absenz(STATUS.UNENTSCHULDIGT), ANNA), true);
  assert.equal(istZustaendig(absenz(STATUS.UNENTSCHULDIGT), MARCO), false);
  assert.equal(istZustaendig(absenz(STATUS.UNENTSCHULDIGT), LENA), false);
  assert.equal(istZustaendig(absenz(STATUS.UNENTSCHULDIGT), SANDRA), false);
});
