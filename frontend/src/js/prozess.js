// prozess.js – Regeln des Prozesses im Browser: was die angemeldete Person mit einer Absenz tun darf.
// Reine Funktionen ohne DOM und ohne Anfragen ans Backend. Sie entscheiden nur, was angezeigt
// wird; das Backend prüft dieselben Regeln noch einmal (backend/prozess.js).

import { ERFASSUNGSSTATUS, ROLLE, STATUS, UEBERGAENGE } from './konstanten.js';

/**
 * Prüft, ob die Person Absenzen erfassen oder melden darf (die Schulleitung darf das nicht).
 * @param {{rolle: string}|null} person - die angemeldete Person
 * @returns {boolean} true, wenn es für die Rolle einen Startstatus gibt
 */
export function darfErfassen(person) {
  return person !== null && person.rolle in ERFASSUNGSSTATUS;
}

/**
 * Prüft mit der Übergangstabelle, ob die Person die Absenz in den neuen Status setzen darf.
 * @param {{status: string}} absenz - die Absenz mit ihrem aktuellen Status
 * @param {{rolle: string}|null} person - die angemeldete Person
 * @param {string} neuerStatus - der gewünschte Status
 * @returns {boolean} true, wenn der Wechsel erlaubt ist
 */
export function darfWechseln(absenz, person, neuerStatus) {
  return person !== null && UEBERGAENGE[absenz.status]?.[neuerStatus] === person.rolle;
}

/**
 * Prüft, ob die Person die Dozentin oder der Dozent des Unterrichts dieser Absenz ist.
 * Nur sie dürfen eine Absenz löschen oder bearbeiten.
 * @param {{dozierende_id: number}} absenz - die Absenz vom Backend
 * @param {{id: number, rolle: string}|null} person - die angemeldete Person
 * @returns {boolean} true, wenn die Person zuständig ist
 */
export function istZustaendig(absenz, person) {
  return person?.rolle === ROLLE.DOZIERENDE && absenz.dozierende_id === person.id;
}

/**
 * Prüft, ob die Person die Absenz bearbeiten darf: sie ist zuständig und der Status ist
 * noch «Unentschuldigt».
 * @param {{status: string, dozierende_id: number}} absenz - die Absenz vom Backend
 * @param {{id: number, rolle: string}|null} person - die angemeldete Person
 * @returns {boolean} true, wenn Bearbeiten erlaubt ist
 */
export function darfBearbeiten(absenz, person) {
  return istZustaendig(absenz, person) && absenz.status === STATUS.UNENTSCHULDIGT;
}
