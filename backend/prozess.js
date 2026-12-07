// prozess.js – Regeln des Prozesses: wer eine Absenz in welchen Status setzen, ändern oder
// löschen darf. Reine Funktionen ohne Datenbank. Die erlaubten Übergänge stehen in konstanten.js.

import { ROLLE, STATUS, UEBERGAENGE } from './konstanten.js';
import { pruefeBegruendung } from './validierung.js';

/**
 * Prüft, ob die Person die Dozentin oder der Dozent des Unterrichts dieser Absenz ist.
 * Nur sie dürfen eine Absenz ändern oder löschen.
 * @param {{dozierende_id: number}} absenz - die Absenz mit dozierende_id
 * @param {{id: number, rolle: string}} person - die angemeldete Person
 * @returns {boolean} true, wenn die Person zuständig ist
 */
export function istZustaendig(absenz, person) {
  return person.rolle === ROLLE.DOZIERENDE && absenz.dozierende_id === person.id;
}

/**
 * Prüft einen Statuswechsel: erlaubter Übergang, richtige Rolle, eigene Absenz bzw. eigener
 * Unterricht und beim Entschuldigen eine Begründung mit passender Länge.
 * @param {Object} absenz - die Absenz mit dozierende_id
 * @param {{id: number, rolle: string}} person - die angemeldete Person
 * @param {string} neuerStatus - der gewünschte Status
 * @param {unknown} begruendung - die Begründung (nur beim Entschuldigen nötig)
 * @returns {{httpStatus: number, fehler: string, feld?: string}|null} der Fehler oder null
 */
export function pruefeStatuswechsel(absenz, person, neuerStatus, begruendung) {
  const erlaubteRolle = UEBERGAENGE[absenz.status]?.[neuerStatus];
  if (erlaubteRolle === undefined) {
    return { httpStatus: 400, fehler: 'Dieser Statuswechsel ist nicht erlaubt.' };
  }

  const istBetroffen = person.rolle === ROLLE.STUDIERENDE
    ? absenz.student_id === person.id
    : absenz.dozierende_id === person.id;
  if (person.rolle !== erlaubteRolle || !istBetroffen) {
    return { httpStatus: 403, fehler: 'Du darfst diesen Statuswechsel nicht durchführen.' };
  }

  return neuerStatus === STATUS.EINGEREICHT ? pruefeBegruendung(begruendung) : null;
}
