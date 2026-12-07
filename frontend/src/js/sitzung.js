// Merkt sich, welche Person gerade «angemeldet» ist (simuliert, ohne Login).
// Die ID wird im sessionStorage gespeichert und bei jeder Anfrage als Header mitgeschickt.

const SCHLUESSEL = 'benutzerId';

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
