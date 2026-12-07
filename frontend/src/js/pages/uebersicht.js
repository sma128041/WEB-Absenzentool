// pages/uebersicht.js – Seite "Übersicht"
import { ladeDaten } from '../api.js';
import { fuelleDropdown, zeigeAbsenzenListe, zeigeKennzahlen } from '../darstellung.js';
import { filtereAbsenzen, sortiereAbsenzen, berechneKennzahlen } from '../filter.js';
import { initialisiereKopfzeile } from '../kopfzeile.js';

await initialisiereKopfzeile();

const ladeMeldung = document.querySelector('#status-message');
const fehlerMeldung = document.querySelector('#error-message');
const filterFormular = document.querySelector('#filter-form');

// Alle Absenzen werden einmal geladen und danach nur noch im Browser gefiltert und sortiert
let alleAbsenzen = [];

// Erfolgsmeldung zeigen, wenn wir von "Absenz erfassen" oder vom Löschen kommen
const parameter = new URLSearchParams(window.location.search);
if (parameter.get('gespeichert') === '1') {
  document.querySelector('#saved-message').hidden = false;
}
if (parameter.get('geloescht') === '1') {
  document.querySelector('#deleted-message').hidden = false;
}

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
    sortierung: felder.get('sort') ?? 'date-desc',
  };
}

/** Filtert und sortiert die geladenen Absenzen und zeigt Liste und Kennzahlen neu an. */
function aktualisiereAnzeige() {
  const { sortierung, ...filter } = leseFilter();
  const passende = sortiereAbsenzen(filtereAbsenzen(alleAbsenzen, filter), sortierung);

  zeigeAbsenzenListe(passende, alleAbsenzen.length > 0);
  zeigeKennzahlen(berechneKennzahlen(passende));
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
} finally {
  ladeMeldung.hidden = true;
}
