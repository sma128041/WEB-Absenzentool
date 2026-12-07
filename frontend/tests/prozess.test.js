// Automatische Tests für die Prozessregeln im Frontend (src/js/prozess.js): welche Aktion die
// Oberfläche welcher Person anbietet. Starten: im Ordner frontend «npm test».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { darfErfassen, darfWechseln, istZustaendig, darfBearbeiten } from '../src/js/prozess.js';
import { STATUS, ROLLE } from '../src/js/konstanten.js';

const LENA = { id: 1, rolle: ROLLE.STUDIERENDE };
const ANNA = { id: 5, rolle: ROLLE.DOZIERENDE };
const MARCO = { id: 6, rolle: ROLLE.DOZIERENDE };
const SANDRA = { id: 7, rolle: ROLLE.SCHULLEITUNG };

/**
 * Liefert eine Absenz von Lena im Unterricht von Anna.
 * @param {string} status - der Status, den die Absenz haben soll
 * @returns {Object} die Absenz
 */
function absenz(status) {
  return { id: 1, student_id: LENA.id, dozierende_id: ANNA.id, status };
}

test('Studierende und Dozierende dürfen erfassen, die Schulleitung nicht', () => {
  assert.equal(darfErfassen(LENA), true);
  assert.equal(darfErfassen(ANNA), true);
  assert.equal(darfErfassen(SANDRA), false);
  assert.equal(darfErfassen(null), false);
});

test('Studierende dürfen nur unentschuldigte Absenzen entschuldigen', () => {
  for (const status of Object.values(STATUS)) {
    const erwartet = status === STATUS.UNENTSCHULDIGT;
    assert.equal(darfWechseln(absenz(status), LENA, STATUS.EINGEREICHT), erwartet, `Status ${status}`);
  }
});

test('Dozierende dürfen nur eingereichte Entschuldigungen beurteilen und gemeldete Absenzen bestätigen', () => {
  assert.equal(darfWechseln(absenz(STATUS.EINGEREICHT), ANNA, STATUS.ENTSCHULDIGT), true);
  assert.equal(darfWechseln(absenz(STATUS.EINGEREICHT), ANNA, STATUS.ABGELEHNT), true);
  assert.equal(darfWechseln(absenz(STATUS.GEMELDET), ANNA, STATUS.ENTSCHULDIGT), true);
  assert.equal(darfWechseln(absenz(STATUS.GEMELDET), ANNA, STATUS.ABGELEHNT), false);
  assert.equal(darfWechseln(absenz(STATUS.ABGELEHNT), ANNA, STATUS.ENTSCHULDIGT), false);
  assert.equal(darfWechseln(absenz(STATUS.ENTSCHULDIGT), ANNA, STATUS.ABGELEHNT), false);
});

test('die Schulleitung und nicht angemeldete Personen dürfen keinen Status ändern', () => {
  for (const von of Object.values(STATUS)) {
    for (const nach of Object.values(STATUS)) {
      assert.equal(darfWechseln(absenz(von), SANDRA, nach), false, `${von} → ${nach}`);
      assert.equal(darfWechseln(absenz(von), null, nach), false, `${von} → ${nach}`);
    }
  }
});

test('zuständig sind nur die Dozierenden des Unterrichts', () => {
  assert.equal(istZustaendig(absenz(STATUS.GEMELDET), ANNA), true);
  assert.equal(istZustaendig(absenz(STATUS.GEMELDET), MARCO), false);
  assert.equal(istZustaendig(absenz(STATUS.GEMELDET), LENA), false);
  assert.equal(istZustaendig(absenz(STATUS.GEMELDET), null), false);
});

test('bearbeiten geht nur, solange die Absenz unentschuldigt ist', () => {
  for (const status of Object.values(STATUS)) {
    const erwartet = status === STATUS.UNENTSCHULDIGT;
    assert.equal(darfBearbeiten(absenz(status), ANNA), erwartet, `Status ${status}`);
  }
  assert.equal(darfBearbeiten(absenz(STATUS.UNENTSCHULDIGT), MARCO), false);
});
