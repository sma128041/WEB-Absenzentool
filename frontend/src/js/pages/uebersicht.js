// pages/uebersicht.js – Einstiegspunkt der Seite «Übersicht»: verbindet Laden (api.js),
// Filtern und Rechnen (filter.js) und Anzeigen (darstellung.js).
import { ladeDaten } from '../api.js';
import { fuelleDropdown, zeigeAbsenzenListe, zeigeKennzahlen, zeigeTrefferzahl } from '../darstellung.js';
import { filtereAbsenzen, sortiereAbsenzen, berechneKennzahlen, STANDARD_SORTIERUNG } from '../filter.js';
import { initialisiereKopfzeile } from '../kopfzeile.js';
import { nimmHinweis } from '../sitzung.js';
import { STATUS_TEXT, HINWEIS } from '../konstanten.js';

/** Füllt den Status-Filter aus den Konstanten, damit die Statuswerte nur an einer Stelle stehen. */
function fuelleStatusFilter() {
  const eintraege = Object.entries(STATUS_TEXT).map(([id, name]) => ({ id, name }));
  fuelleDropdown(document.querySelector('#filter-status'), eintraege, 'name');
}

fuelleStatusFilter();
await initialisiereKopfzeile();

const ladeMeldung = document.querySelector('#status-message');
const fehlerMeldung = document.querySelector('#error-message');
const filterFormular = document.querySelector('#filter-form');

// Alle Absenzen werden einmal geladen und danach nur noch im Browser gefiltert und sortiert
let alleAbsenzen = [];

// Erfolgsmeldung zeigen, wenn wir von «Absenz erfassen» oder vom Löschen kommen (nur einmal)
const hinweis = nimmHinweis();
document.querySelector('#saved-message').hidden = hinweis !== HINWEIS.GESPEICHERT;
document.querySelector('#deleted-message').hidden = hinweis !== HINWEIS.GELOESCHT;

/**
 * Liest die gewählten Filter und die Sortierung aus dem Formular.
 * @returns {{suche: string, fachId: string, status: string, sortierung: string}} die Auswahl
 */
function leseFilter() {
  const felder = new FormData(filterFormular);
  return {
    suche: felder.get('search') ?? '',
    fachId: felder.get('subject') ?? '',
    status: felder.get('status') ?? '',
    sortierung: felder.get('sort') ?? STANDARD_SORTIERUNG,
  };
}

/** Filtert und sortiert die geladenen Absenzen und zeigt Liste, Kennzahlen und Trefferzahl neu an. */
function aktualisiereAnzeige() {
  const { sortierung, ...filter } = leseFilter();
  const passende = sortiereAbsenzen(filtereAbsenzen(alleAbsenzen, filter), sortierung);

  zeigeAbsenzenListe(passende, alleAbsenzen.length > 0);
  zeigeKennzahlen(berechneKennzahlen(passende));
  zeigeTrefferzahl(passende.length, alleAbsenzen.length);
}

// Bei jeder Eingabe oder Auswahl sofort neu filtern
filterFormular.addEventListener('input', aktualisiereAnzeige);
filterFormular.addEventListener('change', aktualisiereAnzeige);

// Enter im Suchfeld soll die Seite nicht neu laden
filterFormular.addEventListener('submit', (event) => event.preventDefault());

// Der Browser setzt die Felder erst nach dem reset-Ereignis zurück, darum kurz warten
filterFormular.addEventListener('reset', () => setTimeout(aktualisiereAnzeige));

// Daten laden und anzeigen – bei einem Fehler eine Meldung statt Absturz
try {
  const faecher = await ladeDaten('/api/faecher');
  fuelleDropdown(document.querySelector('#filter-subject'), faecher, 'fach');

  alleAbsenzen = await ladeDaten('/api/absenzen');
  aktualisiereAnzeige();
} catch (fehler) {
  console.warn(fehler);
  fehlerMeldung.hidden = false;
  // Ohne Daten wären Kennzahlen mit 0 und eine leere Liste irreführend, darum nur die Meldung zeigen
  for (const bereich of document.querySelectorAll('main > section')) {
    bereich.hidden = true;
  }
} finally {
  ladeMeldung.hidden = true;
}
