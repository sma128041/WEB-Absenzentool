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

/** Mindestlänge der Begründung beim Akzeptieren oder Ablehnen. */
export const MIN_BEGRUENDUNG = 10;