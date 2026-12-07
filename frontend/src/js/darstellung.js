// darstellung.js – Darstellung: schreibt Daten ins DOM (Dropdowns, Tabelle, Kennzahlen, Badges, Feldfehler).
// Keine Anfragen ans Backend und keine Regeln; die Daten bekommt jede Funktion als Parameter.

import { STATUS_KLASSE, STATUS_TEXT } from './konstanten.js';

/**
 * Füllt ein Dropdown mit Optionen aus einer Liste. Der Wert jeder Option ist die id des Eintrags.
 * @param {HTMLSelectElement} dropdown - das <select>-Element
 * @param {Array<Object>} eintraege - Einträge mit id, z. B. vom Backend
 * @param {string} textFeld - welches Feld als Text angezeigt wird
 */
export function fuelleDropdown(dropdown, eintraege, textFeld) {
  for (const eintrag of eintraege) {
    const option = document.createElement('option');
    option.value = eintrag.id;
    option.textContent = eintrag[textFeld];
    dropdown.append(option);
  }
}

/**
 * Wandelt ein Datum von "2026-10-28" in "28.10.2026" um.
 * @param {string} isoDatum - Datum im Format JJJJ-MM-TT
 * @returns {string} Datum im Format TT.MM.JJJJ
 */
export function formatiereDatum(isoDatum) {
  const [jahr, monat, tag] = isoDatum.split('-');
  return `${tag}.${monat}.${jahr}`;
}

/**
 * Zeigt einen Status als farbiges Badge. Text und Farbe kommen aus den Konstanten.
 * @param {HTMLElement} badge - das Element mit der Klasse «badge»
 * @param {string} status - der Statuswert der Absenz
 */
export function zeigeStatusBadge(badge, status) {
  badge.textContent = STATUS_TEXT[status];
  badge.className = `badge ${STATUS_KLASSE[status]}`;
}

/**
 * Setzt den Text eines Feldes mit data-field="..." in einem Element.
 * @param {DocumentFragment|HTMLElement} element - wo gesucht wird
 * @param {string} feld - Name im data-field-Attribut
 * @param {string|number} wert - anzuzeigender Text
 */
function setzeFeld(element, feld, wert) {
  element.querySelector(`[data-field="${feld}"]`).textContent = wert;
}

/**
 * Erstellt eine Tabellenzeile für eine Absenz aus der Vorlage im HTML.
 * @param {Object} absenz - eine Absenz vom Backend
 * @returns {DocumentFragment} die fertige Zeile
 */
function erstelleAbsenzZeile(absenz) {
  const vorlage = document.querySelector('#absence-row-template');
  const zeile = vorlage.content.cloneNode(true);

  setzeFeld(zeile, 'date', formatiereDatum(absenz.datum));
  setzeFeld(zeile, 'student', `${absenz.vorname} ${absenz.nachname}`);
  setzeFeld(zeile, 'subject', absenz.fach);
  setzeFeld(zeile, 'lessons', absenz.lektionen);

  zeigeStatusBadge(zeile.querySelector('[data-field="status"]'), absenz.status);

  // Alle Links heissen sichtbar «Details». Für Screenreader steht dabei, zu welcher Absenz sie führen.
  const link = zeile.querySelector('[data-field="link"]');
  link.href = `/detail.html?id=${absenz.id}`;
  link.setAttribute(
    'aria-label',
    `Details zur Absenz von ${absenz.vorname} ${absenz.nachname}, ${absenz.fach}, ${formatiereDatum(absenz.datum)}`,
  );

  return zeile;
}

/**
 * Zeigt den passenden Leerzustand: gar keine Absenzen oder nichts passt zum Filter.
 * @param {boolean} sichtbar - true, wenn die Liste leer ist
 * @param {boolean} wegenFilter - true, wenn es Absenzen gibt, aber keine zum Filter passt
 */
function zeigeLeerzustand(sichtbar, wegenFilter) {
  document.querySelector('#empty-state').hidden = !sichtbar;
  document.querySelector('#empty-state-title').textContent = wegenFilter
    ? 'Keine Absenzen passen zum Filter.'
    : 'Noch keine Absenzen erfasst.';
  document.querySelector('#empty-hint-none').hidden = wegenFilter;
  document.querySelector('#empty-hint-filter').hidden = !wegenFilter;
}

/**
 * Zeigt die Absenzen in der Tabelle an. Gibt es keine, wird die Tabelle ausgeblendet,
 * und an ihrer Stelle steht der Leerzustand.
 * @param {Array} absenzen - Liste der Absenzen, die angezeigt werden sollen
 * @param {boolean} [gefiltert=false] - true, wenn die Liste durch einen Filter entstanden ist
 */
export function zeigeAbsenzenListe(absenzen, gefiltert = false) {
  const tabelle = document.querySelector('#absence-list');
  const istLeer = absenzen.length === 0;

  tabelle.replaceChildren();
  tabelle.closest('.table-wrap').hidden = istLeer;
  zeigeLeerzustand(istLeer, gefiltert);

  for (const absenz of absenzen) {
    tabelle.append(erstelleAbsenzZeile(absenz));
  }
}

/**
 * Schreibt unter den Filter, wie viele Absenzen gerade angezeigt werden. Das ist die sichtbare
 * Rückmeldung auf jede Eingabe im Filter, auch wenn die Liste gerade nicht im Bild ist.
 * @param {number} angezeigt - Anzahl der Absenzen nach dem Filtern
 * @param {number} gesamt - Anzahl aller geladenen Absenzen
 */
export function zeigeTrefferzahl(angezeigt, gesamt) {
  document.querySelector('#filter-count').textContent = `${angezeigt} von ${gesamt} Absenzen angezeigt`;
}

/**
 * Schreibt die Kennzahlen in die drei Kacheln oben auf der Übersicht.
 * @param {{offen: number, unentschuldigt: number, lektionen: number}} kennzahlen - aus berechneKennzahlen
 */
export function zeigeKennzahlen({ offen, unentschuldigt, lektionen }) {
  document.querySelector('#stat-open').textContent = offen;
  document.querySelector('#stat-unexcused').textContent = unentschuldigt;
  document.querySelector('#stat-lessons').textContent = lektionen;
}

/**
 * Entfernt die Fehlermarkierung eines Formularfeldes wieder.
 * @param {string} feldId - id des Feldes, z. B. 'date'
 */
export function entferneFeldFehler(feldId) {
  document.getElementById(feldId)?.removeAttribute('aria-invalid');
  const meldung = document.getElementById(`${feldId}-error`);
  if (meldung !== null) {
    meldung.hidden = true;
  }
}

/**
 * Markiert ein Formularfeld als ungültig und zeigt den roten Fehlertext darunter an.
 * Sobald im Feld getippt oder etwas ausgewählt wird, verschwindet der Fehler wieder.
 * @param {string} feldId - id des Feldes, z. B. 'date'; der Text steht in #date-error
 * @param {string} text - die Fehlermeldung
 */
export function zeigeFeldFehler(feldId, text) {
  const feld = document.getElementById(feldId);
  const meldung = document.getElementById(`${feldId}-error`);
  if (feld === null || meldung === null) {
    return;
  }

  feld.setAttribute('aria-invalid', 'true');
  meldung.textContent = text;
  meldung.hidden = false;
  feld.addEventListener('input', () => entferneFeldFehler(feldId), { once: true });
}
