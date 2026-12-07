// Zentrale Konstanten fürs Backend. Statuswerte und Rollen nur hier schreiben,
// nirgends sonst als Text im Code.

/** Statuswerte einer Absenz, genau so wie in der Datenbank gespeichert. */
export const STATUS = {
  GEMELDET: 'gemeldet',
  UNENTSCHULDIGT: 'unentschuldigt',
  EINGEREICHT: 'eingereicht',
  ENTSCHULDIGT: 'entschuldigt',
  ABGELEHNT: 'abgelehnt',
};

/** Rollen einer Person, genau so wie in der Datenbank gespeichert. */
export const ROLLE = {
  STUDIERENDE: 'studierende',
  DOZIERENDE: 'dozierende',
  SCHULLEITUNG: 'schulleitung',
};

/** Startzustände beim Erfassen und welche Rolle sie auslöst (für den Verlauf). */
export const STARTSTATUS = {
  [STATUS.GEMELDET]: ROLLE.STUDIERENDE,
  [STATUS.UNENTSCHULDIGT]: ROLLE.DOZIERENDE,
};

/** Mindestlänge der Begründung beim Entschuldigen (Unentschuldigt → Eingereicht). */
export const MIN_BEGRUENDUNG = 10;

/**
 * Erlaubte Statusübergänge: von welchem Status zu welchem, und welche Rolle darf das.
 * Alles, was hier nicht steht, ist ein ungültiger Übergang.
 */
export const UEBERGAENGE = {
  [STATUS.UNENTSCHULDIGT]: { [STATUS.EINGEREICHT]: ROLLE.STUDIERENDE },
  [STATUS.GEMELDET]: { [STATUS.ENTSCHULDIGT]: ROLLE.DOZIERENDE },
  [STATUS.EINGEREICHT]: {
    [STATUS.ENTSCHULDIGT]: ROLLE.DOZIERENDE,
    [STATUS.ABGELEHNT]: ROLLE.DOZIERENDE,
  },
};

/** Höchste Länge für freie Texte (Grund, Begründung). Die Textfelder im HTML haben dasselbe maxlength. */
export const MAX_TEXTLAENGE = 500;

/** Erlaubte Anzahl Lektionen pro Absenz. Muss in Frontend und Backend gleich sein. */
export const LEKTIONEN = { MIN: 1, MAX: 10 };

/** So viele Tage darf das Datum einer Absenz höchstens von heute entfernt sein (ein Jahr). */
export const MAX_TAGE_ABSTAND = 365;
