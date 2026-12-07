// validierung.js – Prüft die Eingaben, die das Backend bekommt (gleiche Regeln wie
// frontend/src/js/validierung.js). Reine Funktionen: keine Datenbank, keine Anfrage, keine Antwort.
// Das Backend prüft alles selbst noch einmal, weil es dem Browser nicht vertrauen darf.

import {
  STARTSTATUS, STATUS, MIN_BEGRUENDUNG, MAX_TEXTLAENGE, LEKTIONEN, MAX_TAGE_ABSTAND,
} from './konstanten.js';

/**
 * Liefert das heutige Datum des Servers im Format JJJJ-MM-TT (lokale Zeitzone).
 * @returns {string} z. B. "2026-12-07"
 */
function heutigesDatum() {
  const jetzt = new Date();
  jetzt.setMinutes(jetzt.getMinutes() - jetzt.getTimezoneOffset());
  return jetzt.toISOString().slice(0, 10);
}

/**
 * Prüft, ob ein Text ein echtes Datum im Format JJJJ-MM-TT ist (z. B. nicht der 30. Februar).
 * @param {unknown} datum - der Wert aus der Anfrage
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
 * erfassen von vor einem Jahr bis heute (gleiche Regel wie im Frontend).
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
 * @param {unknown} wert - der Wert aus der Anfrage
 * @returns {boolean} true, wenn der Wert eine gültige ID ist
 */
function istGueltigeId(wert) {
  return Number.isInteger(wert) && wert >= 1;
}

/**
 * Prüft einen freiwilligen Text wie den Grund: er darf fehlen, sonst muss er ein Text
 * mit höchstens MAX_TEXTLAENGE Zeichen sein.
 * @param {unknown} wert - der Wert aus der Anfrage
 * @returns {boolean} true, wenn der Wert in Ordnung ist
 */
function istGueltigerFreitext(wert) {
  if (wert === undefined || wert === null) {
    return true;
  }
  return typeof wert === 'string' && wert.trim().length <= MAX_TEXTLAENGE;
}

/**
 * Entfernt Leerzeichen am Rand eines freiwilligen Textes. Ein leerer Text wird zu null.
 * @param {string|null|undefined} wert - der geprüfte Text
 * @returns {string|null} der bereinigte Text oder null
 */
export function bereinigeText(wert) {
  const text = (wert ?? '').trim();
  return text === '' ? null : text;
}

/**
 * Prüft die Eingaben für eine Absenz (gleiche Regeln wie frontend/src/js/validierung.js).
 * @param {Object} daten - der Body der Anfrage
 * @param {string} [heute] - heutiges Datum, nur für Tests anders als heute
 * @returns {{fehler: string, feld: string}|null} Fehlermeldung mit betroffenem Feld, oder null
 */
export function pruefeAbsenz(daten, heute = heutigesDatum()) {
  const { studentId, unterrichtId, datum, lektionen, status, grund } = daten;

  if (!istGueltigeId(studentId)) {
    return { fehler: 'Bitte eine Person auswählen.', feld: 'studentId' };
  }
  if (!istGueltigeId(unterrichtId)) {
    return { fehler: 'Bitte einen Unterricht auswählen.', feld: 'unterrichtId' };
  }
  if (!istGueltigesDatum(datum)) {
    return { fehler: 'Bitte ein gültiges Datum eingeben.', feld: 'datum' };
  }
  if (!Number.isInteger(lektionen) || lektionen < LEKTIONEN.MIN || lektionen > LEKTIONEN.MAX) {
    return { fehler: `Die Anzahl Lektionen muss zwischen ${LEKTIONEN.MIN} und ${LEKTIONEN.MAX} liegen.`, feld: 'lektionen' };
  }
  if (!(status in STARTSTATUS)) {
    return { fehler: 'Eine neue Absenz kann nur gemeldet oder unentschuldigt sein.', feld: 'status' };
  }
  const zeitraumFehler = pruefeZeitraum(datum, status, heute);
  if (zeitraumFehler !== null) {
    return { fehler: zeitraumFehler, feld: 'datum' };
  }
  if (!istGueltigerFreitext(grund)) {
    return { fehler: `Der Grund muss ein Text mit höchstens ${MAX_TEXTLAENGE} Zeichen sein.`, feld: 'grund' };
  }
  return null;
}

/**
 * Prüft die Begründung beim Entschuldigen: ein Text mit MIN_BEGRUENDUNG bis MAX_TEXTLAENGE Zeichen.
 * @param {unknown} begruendung - der Wert aus der Anfrage
 * @returns {{httpStatus: number, fehler: string, feld: string}|null} der Fehler oder null
 */
export function pruefeBegruendung(begruendung) {
  const laenge = typeof begruendung === 'string' ? begruendung.trim().length : 0;
  let fehler = null;

  if (laenge < MIN_BEGRUENDUNG) {
    fehler = `Die Begründung muss mindestens ${MIN_BEGRUENDUNG} Zeichen lang sein.`;
  } else if (laenge > MAX_TEXTLAENGE) {
    fehler = `Die Begründung darf höchstens ${MAX_TEXTLAENGE} Zeichen lang sein.`;
  }
  return fehler === null ? null : { httpStatus: 400, fehler, feld: 'begruendung' };
}
