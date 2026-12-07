// Automatische Tests für die Eingabeprüfung im Backend (validierung.js).
// Starten: im Ordner backend «npm test». Es braucht dafür keine Datenbank und keinen laufenden Server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pruefeAbsenz, pruefeBegruendung, bereinigeText } from '../validierung.js';
import { STATUS } from '../konstanten.js';

// Fester Tag für die Tests, damit sie an jedem Datum gleich laufen
const HEUTE = '2026-12-07';

/**
 * Liefert eine gültige erfasste Absenz. Einzelne Werte lassen sich für einen Test überschreiben.
 * @param {Object} [aenderungen] - Werte, die anders sein sollen
 * @returns {Object} der Body einer Anfrage
 */
function absenz(aenderungen = {}) {
  return {
    studentId: 1, unterrichtId: 1, datum: '2026-12-01', lektionen: 2, status: STATUS.UNENTSCHULDIGT, ...aenderungen,
  };
}

test('eine gültige Absenz hat keinen Fehler', () => {
  assert.equal(pruefeAbsenz(absenz(), HEUTE), null);
});

test('Person und Unterricht sind Pflicht', () => {
  assert.equal(pruefeAbsenz(absenz({ studentId: 0 }), HEUTE).feld, 'studentId');
  assert.equal(pruefeAbsenz(absenz({ unterrichtId: undefined }), HEUTE).feld, 'unterrichtId');
});

test('das Datum muss ein echtes Datum sein', () => {
  for (const datum of ['', '07.12.2026', '2026-02-30', '2026-13-01', 20261207, null]) {
    assert.equal(pruefeAbsenz(absenz({ datum }), HEUTE).feld, 'datum', `Datum ${datum}`);
  }
});

test('Lektionen: nur ganze Zahlen von 1 bis 10', () => {
  for (const lektionen of [0, 11, -1, 1.5, '3', null]) {
    assert.equal(pruefeAbsenz(absenz({ lektionen }), HEUTE).feld, 'lektionen', `Lektionen ${lektionen}`);
  }
  assert.equal(pruefeAbsenz(absenz({ lektionen: 1 }), HEUTE), null);
  assert.equal(pruefeAbsenz(absenz({ lektionen: 10 }), HEUTE), null);
});

test('eine neue Absenz ist nur gemeldet oder unentschuldigt', () => {
  assert.equal(pruefeAbsenz(absenz({ status: STATUS.ENTSCHULDIGT }), HEUTE).feld, 'status');
  assert.equal(pruefeAbsenz(absenz({ status: 'erfunden' }), HEUTE).feld, 'status');
});

test('im Voraus melden: von heute bis höchstens ein Jahr im Voraus', () => {
  const melden = (datum) => pruefeAbsenz(absenz({ status: STATUS.GEMELDET, datum }), HEUTE);
  assert.equal(melden('2026-12-06').feld, 'datum'); // gestern
  assert.equal(melden('2026-12-07'), null); // heute
  assert.equal(melden('2027-12-07'), null); // in genau einem Jahr
  assert.equal(melden('2027-12-08').feld, 'datum'); // einen Tag zu weit
});

test('erfassen: von vor einem Jahr bis heute', () => {
  const erfassen = (datum) => pruefeAbsenz(absenz({ datum }), HEUTE);
  assert.equal(erfassen('2026-12-08').feld, 'datum'); // morgen
  assert.equal(erfassen('2026-12-07'), null); // heute
  assert.equal(erfassen('2025-12-07'), null); // vor genau einem Jahr
  assert.equal(erfassen('2025-12-06').feld, 'datum'); // einen Tag zu alt
});

test('der Grund ist freiwillig und höchstens 500 Zeichen lang', () => {
  assert.equal(pruefeAbsenz(absenz({ grund: null }), HEUTE), null);
  assert.equal(pruefeAbsenz(absenz({ grund: 'a'.repeat(500) }), HEUTE), null);
  assert.equal(pruefeAbsenz(absenz({ grund: 'a'.repeat(501) }), HEUTE).feld, 'grund');
  assert.equal(pruefeAbsenz(absenz({ grund: 42 }), HEUTE).feld, 'grund');
});

test('die Begründung braucht 10 bis 500 Zeichen, Leerzeichen am Rand zählen nicht', () => {
  assert.equal(pruefeBegruendung('123456789').feld, 'begruendung');
  assert.equal(pruefeBegruendung('          ').httpStatus, 400);
  assert.equal(pruefeBegruendung(undefined).feld, 'begruendung');
  assert.equal(pruefeBegruendung('1234567890'), null);
  assert.equal(pruefeBegruendung('a'.repeat(501)).feld, 'begruendung');
});

test('bereinigeText entfernt Leerzeichen am Rand, ein leerer Text wird zu null', () => {
  assert.equal(bereinigeText('  Zug verpasst  '), 'Zug verpasst');
  assert.equal(bereinigeText('   '), null);
  assert.equal(bereinigeText(null), null);
});
