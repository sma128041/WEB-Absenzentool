// filter.js – Filtern, Sortieren und Kennzahlen für die Übersicht.
// Reine Funktionen ohne DOM: sie bekommen eine Liste und geben ein Ergebnis zurück,
// die Originalliste bleibt dabei unverändert.

import { STATUS } from './konstanten.js';

/**
 * Liefert den vollen Namen einer Person, z. B. "Lena Meier".
 * @param {{vorname: string, nachname: string}} absenz - eine Absenz vom Backend
 * @returns {string} Vorname und Nachname
 */
function vollerName(absenz) {
  return `${absenz.vorname} ${absenz.nachname}`;
}

/**
 * Filtert Absenzen nach Name, Fach und Status. Ein leerer Filterwert heisst «alle».
 * @param {Array<Object>} absenzen - Liste vom Backend (GET /api/absenzen)
 * @param {Object} [filter] - die gewählten Filter
 * @param {string} [filter.suche] - Teil des Namens, Gross-/Kleinschreibung egal
 * @param {string|number} [filter.fachId] - ID des Fachs (Wert aus dem Dropdown)
 * @param {string} [filter.status] - ein Statuswert aus STATUS (konstanten.js)
 * @returns {Array<Object>} neue Liste mit den passenden Absenzen
 */
export function filtereAbsenzen(absenzen, { suche = '', fachId = '', status = '' } = {}) {
  const suchtext = suche.trim().toLowerCase();

  return absenzen.filter((absenz) => {
    const passtName = suchtext === '' || vollerName(absenz).toLowerCase().includes(suchtext);
    const passtFach = fachId === '' || absenz.fach_id === Number(fachId);
    const passtStatus = status === '' || absenz.status === status;
    return passtName && passtFach && passtStatus;
  });
}

/** Sortierung, die gilt, wenn nichts oder etwas Unbekanntes gewählt ist. */
export const STANDARD_SORTIERUNG = 'date-desc';

// Vergleichsfunktionen zu den Werten im Dropdown «Sortieren nach» (index.html)
const VERGLEICHE = {
  'date-desc': (a, b) => b.datum.localeCompare(a.datum),
  'date-asc': (a, b) => a.datum.localeCompare(b.datum),
  'name-asc': (a, b) => `${a.nachname} ${a.vorname}`.localeCompare(`${b.nachname} ${b.vorname}`, 'de'),
  'lessons-desc': (a, b) => b.lektionen - a.lektionen,
};

/**
 * Sortiert Absenzen. Unbekannte Werte sortieren nach Datum, neueste zuerst.
 * @param {Array<Object>} absenzen - Liste vom Backend
 * @param {string} [sortierung=STANDARD_SORTIERUNG] - 'date-desc', 'date-asc', 'name-asc' oder 'lessons-desc'
 * @returns {Array<Object>} neue, sortierte Liste
 */
export function sortiereAbsenzen(absenzen, sortierung = STANDARD_SORTIERUNG) {
  const vergleich = VERGLEICHE[sortierung] ?? VERGLEICHE[STANDARD_SORTIERUNG];
  return [...absenzen].sort(vergleich);
}

/**
 * Berechnet die Kennzahlen für die Übersicht.
 * «Offene Entschuldigungen» sind eingereichte Entschuldigungen, die noch beurteilt werden müssen.
 * @param {Array<Object>} absenzen - Liste vom Backend, gerne schon gefiltert
 * @returns {{offen: number, unentschuldigt: number, lektionen: number}} die drei Kennzahlen
 */
export function berechneKennzahlen(absenzen) {
  const kennzahlen = { offen: 0, unentschuldigt: 0, lektionen: 0 };

  for (const absenz of absenzen) {
    if (absenz.status === STATUS.EINGEREICHT) {
      kennzahlen.offen += 1;
    }
    if (absenz.status === STATUS.UNENTSCHULDIGT) {
      kennzahlen.unentschuldigt += 1;
    }
    kennzahlen.lektionen += absenz.lektionen;
  }

  return kennzahlen;
}
