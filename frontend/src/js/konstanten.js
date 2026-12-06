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