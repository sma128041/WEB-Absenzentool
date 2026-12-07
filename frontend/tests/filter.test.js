// Automatische Tests für Filter, Sortierung und Kennzahlen (src/js/filter.js).
// Starten: im Ordner frontend «npm test».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtereAbsenzen, sortiereAbsenzen, berechneKennzahlen } from '../src/js/filter.js';
import { STATUS } from '../src/js/konstanten.js';

const ABSENZEN = [
  { id: 1, vorname: 'Lena', nachname: 'Meier', fach_id: 1, datum: '2026-11-03', lektionen: 2, status: STATUS.UNENTSCHULDIGT },
  { id: 2, vorname: 'Noah', nachname: 'Keller', fach_id: 2, datum: '2026-11-05', lektionen: 3, status: STATUS.EINGEREICHT },
  { id: 3, vorname: 'Mia', nachname: 'Schneider', fach_id: 1, datum: '2026-11-10', lektionen: 4, status: STATUS.ENTSCHULDIGT },
  { id: 4, vorname: 'Lena', nachname: 'Meier', fach_id: 2, datum: '2026-12-01', lektionen: 1, status: STATUS.EINGEREICHT },
];

/**
 * Liefert nur die IDs einer Liste, damit die Erwartung im Test kurz bleibt.
 * @param {Array<{id: number}>} absenzen - die Liste
 * @returns {number[]} die IDs in derselben Reihenfolge
 */
function ids(absenzen) {
  return absenzen.map((absenz) => absenz.id);
}

test('ohne Filter bleiben alle Absenzen', () => {
  assert.deepEqual(ids(filtereAbsenzen(ABSENZEN)), [1, 2, 3, 4]);
});

test('Name, Fach und Status filtern einzeln', () => {
  assert.deepEqual(ids(filtereAbsenzen(ABSENZEN, { suche: ' lena ' })), [1, 4]);
  assert.deepEqual(ids(filtereAbsenzen(ABSENZEN, { fachId: '1' })), [1, 3]);
  assert.deepEqual(ids(filtereAbsenzen(ABSENZEN, { status: STATUS.EINGEREICHT })), [2, 4]);
});

test('die Filter lassen sich kombinieren', () => {
  assert.deepEqual(ids(filtereAbsenzen(ABSENZEN, { suche: 'meier', fachId: '2', status: STATUS.EINGEREICHT })), [4]);
  assert.deepEqual(ids(filtereAbsenzen(ABSENZEN, { suche: 'meier', status: STATUS.ENTSCHULDIGT })), []);
});

test('sortieren nach Datum, Name und Lektionen', () => {
  assert.deepEqual(ids(sortiereAbsenzen(ABSENZEN)), [4, 3, 2, 1]); // Standard: neueste zuerst
  assert.deepEqual(ids(sortiereAbsenzen(ABSENZEN, 'date-asc')), [1, 2, 3, 4]);
  assert.deepEqual(ids(sortiereAbsenzen(ABSENZEN, 'name-asc')), [2, 1, 4, 3]);
  assert.deepEqual(ids(sortiereAbsenzen(ABSENZEN, 'lessons-desc')), [3, 2, 1, 4]);
});

test('filtern und sortieren verändern die Originalliste nicht', () => {
  sortiereAbsenzen(ABSENZEN, 'lessons-desc');
  filtereAbsenzen(ABSENZEN, { suche: 'noah' });
  assert.deepEqual(ids(ABSENZEN), [1, 2, 3, 4]);
});

test('Kennzahlen: offene Entschuldigungen, unentschuldigte Absenzen und Total der Lektionen', () => {
  assert.deepEqual(berechneKennzahlen(ABSENZEN), { offen: 2, unentschuldigt: 1, lektionen: 10 });
  assert.deepEqual(berechneKennzahlen([]), { offen: 0, unentschuldigt: 0, lektionen: 0 });
});
