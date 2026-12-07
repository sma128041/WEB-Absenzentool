// Automatische Tests für die Formularprüfung im Frontend (src/js/validierung.js).
// Starten: im Ordner frontend «npm test». Die Module sind reine Funktionen und laufen ohne Browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pruefeAbsenzFormular, pruefeBegruendung, istGueltigeId } from '../src/js/validierung.js';
import { STATUS } from '../src/js/konstanten.js';

// Fester Tag für die Tests, damit sie an jedem Datum gleich laufen
const HEUTE = '2026-12-07';

/**
 * Liefert gültige Formulardaten einer erfassten Absenz. Einzelne Werte lassen sich überschreiben.
 * @param {Object} [aenderungen] - Werte, die anders sein sollen
 * @returns {Object} die Daten wie aus dem Formular
 */
function formular(aenderungen = {}) {
  return {
    studentId: 1, unterrichtId: 1, datum: '2026-12-01', lektionen: 2, status: STATUS.UNENTSCHULDIGT, ...aenderungen,
  };
}

test('ein gültiges Formular hat keine Fehler', () => {
  assert.deepEqual(pruefeAbsenzFormular(formular(), HEUTE), {});
});

test('ein leeres Formular meldet alle vier Pflichtfelder', () => {
  const leer = { studentId: 0, unterrichtId: 0, datum: '', lektionen: 0, status: STATUS.GEMELDET };
  assert.deepEqual(Object.keys(pruefeAbsenzFormular(leer, HEUTE)), ['studentId', 'unterrichtId', 'datum', 'lektionen']);
});

test('Lektionen: nur ganze Zahlen von 1 bis 10', () => {
  for (const lektionen of [0, 11, -3, 2.5, Number.NaN]) {
    assert.ok('lektionen' in pruefeAbsenzFormular(formular({ lektionen }), HEUTE), `Lektionen ${lektionen}`);
  }
  assert.deepEqual(pruefeAbsenzFormular(formular({ lektionen: 1 }), HEUTE), {});
  assert.deepEqual(pruefeAbsenzFormular(formular({ lektionen: 10 }), HEUTE), {});
});

test('das Datum muss ein echtes Datum sein', () => {
  for (const datum of ['', '2026-02-30', '07.12.2026', '20262-12-07']) {
    assert.equal(pruefeAbsenzFormular(formular({ datum }), HEUTE).datum, 'Bitte ein gültiges Datum eingeben.');
  }
});

test('im Voraus melden: von heute bis höchstens ein Jahr im Voraus', () => {
  const melden = (datum) => pruefeAbsenzFormular(formular({ status: STATUS.GEMELDET, datum }), HEUTE).datum;
  assert.equal(melden('2026-12-06'), 'Im Voraus melden geht nur für heute oder ein späteres Datum.');
  assert.equal(melden('2026-12-07'), undefined);
  assert.equal(melden('2027-12-07'), undefined);
  assert.equal(melden('2027-12-08'), 'Im Voraus melden geht höchstens ein Jahr im Voraus.');
});

test('erfassen: von vor einem Jahr bis heute', () => {
  const erfassen = (datum) => pruefeAbsenzFormular(formular({ datum }), HEUTE).datum;
  assert.equal(erfassen('2026-12-08'), 'Erfassen geht nur für heute oder ein früheres Datum.');
  assert.equal(erfassen('2026-12-07'), undefined);
  assert.equal(erfassen('2025-12-07'), undefined);
  assert.equal(erfassen('2025-12-06'), 'Erfassen geht höchstens ein Jahr zurück.');
});

test('die Begründung braucht mindestens 10 Zeichen, Leerzeichen am Rand zählen nicht', () => {
  assert.equal(pruefeBegruendung('123456789'), 'Bitte mindestens 10 Zeichen eingeben.');
  assert.equal(pruefeBegruendung('   kurz     '), 'Bitte mindestens 10 Zeichen eingeben.');
  assert.equal(pruefeBegruendung('1234567890'), null);
});

test('eine ID ist eine ganze Zahl ab 1', () => {
  assert.equal(istGueltigeId(3), true);
  for (const wert of [0, -1, 1.5, Number.NaN, '3', null]) {
    assert.equal(istGueltigeId(wert), false, `Wert ${wert}`);
  }
});
