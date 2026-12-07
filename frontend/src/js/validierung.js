// validierung.js – Prüft die Eingaben im Formular «Absenz erfassen», bevor sie ans Backend gehen.
// Reine Funktionen ohne DOM. Das Backend prüft dasselbe noch einmal (routes/absenzen.js).

import { LEKTIONEN, STATUS } from './konstanten.js';

/**
 * Liefert das heutige Datum in der lokalen Zeitzone im Format JJJJ-MM-TT.
 * @returns {string} z. B. "2026-12-07"
 */
export function heutigesDatum() {
  const jetzt = new Date();
  jetzt.setMinutes(jetzt.getMinutes() - jetzt.getTimezoneOffset());
  return jetzt.toISOString().slice(0, 10);
}

/**
 * Prüft, ob ein Text ein echtes Datum im Format JJJJ-MM-TT ist (z. B. nicht der 30. Februar).
 * @param {unknown} datum - der Wert aus dem Formular
 * @returns {boolean} true, wenn das Datum gültig ist
 */
function istGueltigesDatum(datum) {
  if (typeof datum !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(datum)) {
    return false;
  }
  const zeitpunkt = new Date(`${datum}T00:00:00Z`);
  return !Number.isNaN(zeitpunkt.getTime()) && zeitpunkt.toISOString().startsWith(datum);
}

/**
 * Prüft die Angaben einer Absenz. Die Schlüssel im Ergebnis heissen gleich wie die Felder
 * in der Antwort des Backends ({ fehler, feld }).
 * @param {Object} daten - die Werte aus dem Formular
 * @param {number} daten.studentId - ID der Person (0, wenn nichts gewählt ist)
 * @param {number} daten.unterrichtId - ID des Unterrichts (0, wenn nichts gewählt ist)
 * @param {string} daten.datum - Datum im Format JJJJ-MM-TT
 * @param {number} daten.lektionen - Anzahl Lektionen
 * @param {string} daten.status - 'gemeldet' oder 'unentschuldigt'
 * @param {string} [heute] - heutiges Datum, nur für Tests anders als heute
 * @returns {Object<string, string>} Fehlermeldung je Feld, leeres Objekt, wenn alles stimmt
 */
export function pruefeAbsenzFormular(daten, heute = heutigesDatum()) {
  const fehler = {};

  if (!Number.isInteger(daten.studentId) || daten.studentId < 1) {
    fehler.studentId = 'Bitte eine Person auswählen.';
  }
  if (!Number.isInteger(daten.unterrichtId) || daten.unterrichtId < 1) {
    fehler.unterrichtId = 'Bitte einen Unterricht auswählen.';
  }
  if (!istGueltigesDatum(daten.datum)) {
    fehler.datum = 'Bitte ein gültiges Datum eingeben.';
  } else if (daten.status === STATUS.GEMELDET && daten.datum < heute) {
    fehler.datum = 'Im Voraus melden geht nur für heute oder ein späteres Datum.';
  }
  if (!Number.isInteger(daten.lektionen) || daten.lektionen < LEKTIONEN.MIN || daten.lektionen > LEKTIONEN.MAX) {
    fehler.lektionen = `Die Anzahl Lektionen muss zwischen ${LEKTIONEN.MIN} und ${LEKTIONEN.MAX} liegen.`;
  }

  return fehler;
}
