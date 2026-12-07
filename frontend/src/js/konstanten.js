// Zentrale Konstanten fürs Frontend. Statuswerte, Rollen und Anzeigetexte
// nur hier schreiben, nirgends sonst als Text im Code.

/** Statuswerte einer Absenz, genau so wie vom Backend geliefert. */
export const STATUS = {
  GEMELDET: 'gemeldet',
  UNENTSCHULDIGT: 'unentschuldigt',
  EINGEREICHT: 'eingereicht',
  ENTSCHULDIGT: 'entschuldigt',
  ABGELEHNT: 'abgelehnt',
};

/** Anzeigetexte zu den Statuswerten. */
export const STATUS_TEXT = {
  [STATUS.GEMELDET]: 'Gemeldet',
  [STATUS.UNENTSCHULDIGT]: 'Unentschuldigt',
  [STATUS.EINGEREICHT]: 'Entschuldigung eingereicht',
  [STATUS.ENTSCHULDIGT]: 'Entschuldigt',
  [STATUS.ABGELEHNT]: 'Abgelehnt',
};

/** CSS-Klasse für das farbige Badge zu jedem Status (die Farben stehen in css/style.css). */
export const STATUS_KLASSE = {
  [STATUS.GEMELDET]: 'badge--info',
  [STATUS.UNENTSCHULDIGT]: 'badge--danger',
  [STATUS.EINGEREICHT]: 'badge--warning',
  [STATUS.ENTSCHULDIGT]: 'badge--success',
  [STATUS.ABGELEHNT]: 'badge--neutral',
};

/** Rollen einer Person, genau so wie vom Backend geliefert. */
export const ROLLE = {
  STUDIERENDE: 'studierende',
  DOZIERENDE: 'dozierende',
  SCHULLEITUNG: 'schulleitung',
};

/** Anzeigetexte zu den Rollen. */
export const ROLLE_TEXT = {
  [ROLLE.STUDIERENDE]: 'Studierende',
  [ROLLE.DOZIERENDE]: 'Dozierende',
  [ROLLE.SCHULLEITUNG]: 'Schulleitung',
};

/** Mindestlänge der Begründung beim Entschuldigen. */
export const MIN_BEGRUENDUNG = 10;

/**
 * Erlaubte Statusübergänge: von welchem Status zu welchem, und welche Rolle darf das.
 * Muss mit backend/konstanten.js übereinstimmen.
 */
export const UEBERGAENGE = {
  [STATUS.UNENTSCHULDIGT]: { [STATUS.EINGEREICHT]: ROLLE.STUDIERENDE },
  [STATUS.GEMELDET]: { [STATUS.ENTSCHULDIGT]: ROLLE.DOZIERENDE },
  [STATUS.EINGEREICHT]: {
    [STATUS.ENTSCHULDIGT]: ROLLE.DOZIERENDE,
    [STATUS.ABGELEHNT]: ROLLE.DOZIERENDE,
  },
};

/** Welchen Status jede Rolle beim Erfassen setzt: Studierende melden, Dozierende erfassen. */
export const ERFASSUNGSSTATUS = {
  [ROLLE.STUDIERENDE]: STATUS.GEMELDET,
  [ROLLE.DOZIERENDE]: STATUS.UNENTSCHULDIGT,
};

/** Erlaubte Anzahl Lektionen pro Absenz. Muss in Frontend und Backend gleich sein. */
export const LEKTIONEN = { MIN: 1, MAX: 10 };

/** So viele Tage darf das Datum einer Absenz höchstens von heute entfernt sein (ein Jahr). Wie im Backend. */
export const MAX_TAGE_ABSTAND = 365;

/** Hinweise, die eine Seite der nächsten mitgibt, z. B. «gespeichert» (siehe merkeHinweis in sitzung.js). */
export const HINWEIS = {
  GESPEICHERT: 'gespeichert',
  BEARBEITET: 'bearbeitet',
  GELOESCHT: 'geloescht',
};

/** Meldungen, die auf mehreren Seiten gleich lauten. */
export const MELDUNG = {
  KEINE_VERBINDUNG: 'Keine Verbindung zum Server. Bitte später erneut versuchen.',
  KEINE_PERSON: 'Bitte wähle oben zuerst eine Person aus.',
};
