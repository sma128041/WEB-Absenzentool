// Automatische Tests für die Konstanten: Frontend und Backend müssen dieselben Werte haben,
// weil beide dieselben Regeln prüfen. Starten: im Ordner frontend «npm test».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as frontend from '../src/js/konstanten.js';
import * as backend from '../../backend/konstanten.js';

test('Status, Rollen, Übergänge und Grenzwerte sind in Frontend und Backend gleich', () => {
  for (const name of ['STATUS', 'ROLLE', 'UEBERGAENGE', 'LEKTIONEN', 'MIN_BEGRUENDUNG', 'MAX_TAGE_ABSTAND']) {
    assert.deepEqual(frontend[name], backend[name], name);
  }
});

test('jede Rolle setzt beim Erfassen den Startstatus, den das Backend von ihr erwartet', () => {
  for (const [rolle, status] of Object.entries(frontend.ERFASSUNGSSTATUS)) {
    assert.equal(backend.STARTSTATUS[status], rolle);
  }
});

test('jeder Status hat einen Anzeigetext und eine Farbe, jede Rolle einen Anzeigetext', () => {
  for (const status of Object.values(frontend.STATUS)) {
    assert.ok(frontend.STATUS_TEXT[status], `Text für ${status}`);
    assert.ok(frontend.STATUS_KLASSE[status], `Farbe für ${status}`);
  }
  for (const rolle of Object.values(frontend.ROLLE)) {
    assert.ok(frontend.ROLLE_TEXT[rolle], `Text für ${rolle}`);
  }
});

test('nur Übergänge zwischen bekannten Status und für bekannte Rollen', () => {
  const status = Object.values(frontend.STATUS);
  for (const [von, ziele] of Object.entries(frontend.UEBERGAENGE)) {
    assert.ok(status.includes(von), von);
    for (const [nach, rolle] of Object.entries(ziele)) {
      assert.ok(status.includes(nach), nach);
      assert.ok(Object.values(frontend.ROLLE).includes(rolle), rolle);
    }
  }
});
