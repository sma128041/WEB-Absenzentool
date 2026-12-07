// validierung.js – Validierung: prüft Eingaben, bevor sie ans Backend gehen.
// Reine Funktionen ohne DOM. Das Backend prüft dasselbe noch einmal (backend/validierung.js).

import { LEKTIONEN, MIN_BEGRUENDUNG, MAX_TAGE_ABSTAND, STATUS } from './konstanten.js';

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
 * Verschiebt ein Datum um eine Anzahl Tage.
 * @param {string} datum - Datum im Format JJJJ-MM-TT
 * @param {number} tage - Anzahl Tage, negativ für früher
 * @returns {string} das verschobene Datum im Format JJJJ-MM-TT
 */
function verschiebeDatum(datum, tage) {
  const zeitpunkt = new Date(`${datum}T00:00:00Z`);
  zeitpunkt.setUTCDate(zeitpunkt.getUTCDate() + tage);
  return zeitpunkt.toISOString().slice(0, 10);
}

/**
 * Prüft, ob das Datum zur Art der Absenz passt: im Voraus melden geht von heute bis in einem Jahr,
 * erfassen von vor einem Jahr bis heute (gleiche Regel wie im Backend).
 * @param {string} datum - ein gültiges Datum im Format JJJJ-MM-TT
 * @param {string} status - der Startstatus (GEMELDET oder UNENTSCHULDIGT)
 * @param {string} heute - das heutige Datum im Format JJJJ-MM-TT
 * @returns {string|null} die Fehlermeldung, oder null, wenn das Datum passt
 */
function pruefeZeitraum(datum, status, heute) {
  if (status === STATUS.GEMELDET) {
    if (datum < heute) {
      return 'Im Voraus melden geht nur für heute oder ein späteres Datum.';
    }
    return datum > verschiebeDatum(heute, MAX_TAGE_ABSTAND)
      ? 'Im Voraus melden geht höchstens ein Jahr im Voraus.'
      : null;
  }
  if (datum > heute) {
    return 'Erfassen geht nur für heute oder ein früheres Datum.';
  }
  return datum < verschiebeDatum(heute, -MAX_TAGE_ABSTAND)
    ? 'Erfassen geht höchstens ein Jahr zurück.'
    : null;
}

/**
 * Prüft, ob ein Wert eine gültige ID ist (ganze Zahl ab 1).
 * @param {unknown} wert - zum Beispiel die ID aus der Adresse oder aus einem Dropdown
 * @returns {boolean} true, wenn der Wert eine gültige ID ist
 */
export function istGueltigeId(wert) {
  return Number.isInteger(wert) && wert >= 1;
}

/**
 * Prüft die Angaben einer Absenz. Die Schlüssel im Ergebnis heissen gleich wie die Felder
 * in der Antwort des Backends ({ fehler, feld }).
 * @param {Object} daten - die Werte aus dem Formular
 * @param {number} daten.studentId - ID der Person (0, wenn nichts gewählt ist)
 * @param {number} daten.unterrichtId - ID des Unterrichts (0, wenn nichts gewählt ist)
 * @param {string} daten.datum - Datum im Format JJJJ-MM-TT
 * @param {number} daten.lektionen - Anzahl Lektionen
 * @param {string} daten.status - der Startstatus aus STATUS (GEMELDET oder UNENTSCHULDIGT)
 * @param {string} [heute] - heutiges Datum, nur für Tests anders als heute
 * @returns {Object<string, string>} Fehlermeldung je Feld, leeres Objekt, wenn alles stimmt
 */
export function pruefeAbsenzFormular(daten, heute = heutigesDatum()) {
  const fehler = {};

  if (!istGueltigeId(daten.studentId)) {
    fehler.studentId = 'Bitte eine Person auswählen.';
  }
  if (!istGueltigeId(daten.unterrichtId)) {
    fehler.unterrichtId = 'Bitte einen Unterricht auswählen.';
  }
  const datumFehler = istGueltigesDatum(daten.datum)
    ? pruefeZeitraum(daten.datum, daten.status, heute)
    : 'Bitte ein gültiges Datum eingeben.';
  if (datumFehler !== null) {
    fehler.datum = datumFehler;
  }
  if (!Number.isInteger(daten.lektionen) || daten.lektionen < LEKTIONEN.MIN || daten.lektionen > LEKTIONEN.MAX) {
    fehler.lektionen = `Die Anzahl Lektionen muss zwischen ${LEKTIONEN.MIN} und ${LEKTIONEN.MAX} liegen.`;
  }

  return fehler;
}

/**
 * Prüft die Begründung beim Entschuldigen (gleiche Mindestlänge wie im Backend).
 * @param {string} text - der eingegebene Text
 * @returns {string|null} die Fehlermeldung, oder null, wenn die Begründung lang genug ist
 */
export function pruefeBegruendung(text) {
  return text.trim().length < MIN_BEGRUENDUNG
    ? `Bitte mindestens ${MIN_BEGRUENDUNG} Zeichen eingeben.`
    : null;
}
