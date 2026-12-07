// sitzung.js – Zustand: merkt sich, welche Person gerade «angemeldet» ist (simuliert, ohne Login).
// Die einzige Stelle mit sessionStorage. Die ID wird bei jeder Anfrage als Header mitgeschickt.

const SCHLUESSEL = 'benutzerId';
const FOKUS_SCHLUESSEL = 'fokusAufPersonenwahl';
const HINWEIS_SCHLUESSEL = 'hinweis';

/** Person, die gilt, solange noch niemand gewählt wurde (Schulleiterin Sandra Huber). */
const STANDARD_BENUTZER_ID = 7;

/**
 * Liefert die ID der aktuell angemeldeten Person.
 * @returns {number} die Benutzer-ID
 */
export function holeBenutzerId() {
  const gespeichert = Number(sessionStorage.getItem(SCHLUESSEL));
  return Number.isInteger(gespeichert) && gespeichert > 0 ? gespeichert : STANDARD_BENUTZER_ID;
}

/**
 * Speichert die gewählte Person.
 * @param {number} id - die Benutzer-ID
 */
export function setzeBenutzerId(id) {
  sessionStorage.setItem(SCHLUESSEL, String(id));
}

/**
 * Merkt sich für das nächste Laden der Seite, dass der Fokus wieder auf die Personenwahl soll.
 * Wird vor dem Neuladen beim Wechseln der Person aufgerufen.
 */
export function merkeFokusAufPersonenwahl() {
  sessionStorage.setItem(FOKUS_SCHLUESSEL, '1');
}

/**
 * Sagt einmal, ob der Fokus nach dem Laden auf die Personenwahl soll, und vergisst es dann wieder.
 * @returns {boolean} true direkt nach einem Wechsel der Person
 */
export function sollFokusAufPersonenwahl() {
  const gemerkt = sessionStorage.getItem(FOKUS_SCHLUESSEL) === '1';
  sessionStorage.removeItem(FOKUS_SCHLUESSEL);
  return gemerkt;
}

/**
 * Merkt sich einen Hinweis für die nächste Seite, z. B. «gespeichert» vor dem Weiterleiten.
 * @param {string} hinweis - ein Wert aus HINWEIS (konstanten.js)
 */
export function merkeHinweis(hinweis) {
  sessionStorage.setItem(HINWEIS_SCHLUESSEL, hinweis);
}

/**
 * Liefert den gemerkten Hinweis genau einmal. Danach ist er gelöscht, damit die Meldung
 * nach dem Neuladen oder nach einem Wechsel der Person nicht nochmals erscheint.
 * @returns {string|null} der Hinweis oder null, wenn keiner gemerkt ist
 */
export function nimmHinweis() {
  const hinweis = sessionStorage.getItem(HINWEIS_SCHLUESSEL);
  sessionStorage.removeItem(HINWEIS_SCHLUESSEL);
  return hinweis;
}
