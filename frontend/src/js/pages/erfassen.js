// pages/erfassen.js – Einstiegspunkt der Seite «Absenz erfassen»: neue Absenz erfassen oder melden,
// oder eine unentschuldigte Absenz bearbeiten.
import { ladeDaten, sendeDaten } from '../api.js';
import { fuelleDropdown, zeigeFeldFehler, entferneFeldFehler } from '../darstellung.js';
import { istGueltigeId, pruefeAbsenzFormular } from '../validierung.js';
import { darfErfassen, darfBearbeiten, istZustaendig } from '../prozess.js';
import { initialisiereKopfzeile, sindPersonenGeladen } from '../kopfzeile.js';
import { merkeHinweis } from '../sitzung.js';
import { ROLLE, STATUS, ERFASSUNGSSTATUS, MELDUNG, HINWEIS } from '../konstanten.js';

const formular = document.querySelector('#absence-form');
const knopf = formular.querySelector('button[type="submit"]');
const ladeMeldung = document.querySelector('#status-message');
const fehlerMeldung = document.querySelector('#form-error');

const parameterId = new URLSearchParams(window.location.search).get('id');
const bearbeitungsModus = parameterId !== null;
const absenzId = Number(parameterId);
const person = await initialisiereKopfzeile();

// Statuswert zu jedem Auswahlfeld «Art der Absenz» (id im HTML). Die Werte stehen nur in den Konstanten.
const ART_STATUS = {
  'type-reported': STATUS.GEMELDET,
  'type-unexcused': STATUS.UNENTSCHULDIGT,
};
for (const [feldId, status] of Object.entries(ART_STATUS)) {
  document.getElementById(feldId).value = status;
}

/**
 * Zeigt eine Fehlermeldung oben auf der Seite. Das Formular bleibt sichtbar.
 * @param {string} text - die Meldung für die Person
 */
function zeigeMeldung(text) {
  fehlerMeldung.textContent = text;
  fehlerMeldung.hidden = false;
}

/**
 * Zeigt die Fehlermeldung nach dem Absenden und setzt den Fokus darauf.
 * So rückt die Meldung sicher ins Bild, auch auf dem Handy, wo sie sonst oberhalb des Bildschirms läge.
 * @param {string} text - die Meldung für die Person
 */
function meldeNachAktion(text) {
  zeigeMeldung(text);
  fehlerMeldung.focus();
}

/**
 * Zeigt eine Fehlermeldung oben und blendet das Formular aus.
 * @param {string} text - die Meldung für die Person
 */
function zeigeFehler(text) {
  zeigeMeldung(text);
  formular.closest('.card').hidden = true;
}

/**
 * Zeigt nur die Art der Absenz, die die Rolle setzen darf, und wählt sie aus.
 * @param {string} statusWert - der Startstatus der Rolle aus ERFASSUNGSSTATUS
 */
function zeigeNurArt(statusWert) {
  for (const radio of formular.querySelectorAll('input[name="type"]')) {
    const erlaubt = radio.value === statusWert;
    radio.checked = erlaubt;
    radio.closest('.radio').hidden = !erlaubt;
  }
}

/**
 * Liest die Werte aus dem Formular und wandelt Zahlen um.
 * @returns {Object} Daten im Format, das POST /api/absenzen erwartet
 */
function leseFormular() {
  const felder = new FormData(formular);
  return {
    studentId: Number(felder.get('studentId')),
    unterrichtId: Number(felder.get('unterrichtId')),
    datum: felder.get('date'),
    lektionen: Number(felder.get('lessons')),
    status: felder.get('type'),
    grund: felder.get('reason').trim() || null,
  };
}

// Welches Formularfeld (id im HTML) zu welchem Feldnamen aus Prüfung und Backend gehört
const FELD_ID = {
  studentId: 'student',
  unterrichtId: 'unterricht',
  datum: 'date',
  lektionen: 'lessons',
  grund: 'reason',
};

/**
 * Prüft das Formular, markiert fehlerhafte Felder und setzt den Fokus auf das erste.
 * @param {Object} daten - Werte aus leseFormular()
 * @returns {boolean} true, wenn alles stimmt
 */
function pruefeUndMarkiere(daten) {
  for (const feldId of Object.values(FELD_ID)) {
    entferneFeldFehler(feldId);
  }

  const fehler = pruefeAbsenzFormular(daten);
  for (const [feld, text] of Object.entries(fehler)) {
    zeigeFeldFehler(FELD_ID[feld], text);
  }

  const erstesFeld = Object.keys(fehler)[0];
  if (erstesFeld !== undefined) {
    document.getElementById(FELD_ID[erstesFeld]).focus();
    zeigeMeldung('Bitte korrigiere die markierten Felder.');
  }
  return erstesFeld === undefined;
}

/**
 * Liest das Formular. Beim Bearbeiten kommen Person, Unterricht und Status aus der
 * geladenen Absenz, weil diese Felder dann gesperrt sind.
 * @returns {Object} die Daten für Prüfung und Backend
 */
function leseDaten() {
  const daten = leseFormular();
  if (bearbeitungsModus) {
    daten.studentId = absenzZumBearbeiten.student_id;
    daten.unterrichtId = absenzZumBearbeiten.unterricht_id;
    daten.status = absenzZumBearbeiten.status;
  }
  return daten;
}

/**
 * Schickt die Daten ans Backend (POST beim Erfassen, PUT beim Bearbeiten) und leitet nach dem
 * Speichern weiter. Meldet das Backend einen Fehler, steht er oben und beim betroffenen Feld.
 * @param {Object} daten - geprüfte Daten aus leseDaten()
 * @returns {Promise<boolean>} true, wenn gespeichert wurde
 */
async function sendeAbsenz(daten) {
  const antwort = bearbeitungsModus
    ? await sendeDaten(`/api/absenzen/${absenzId}`,
      { datum: daten.datum, lektionen: daten.lektionen, grund: daten.grund }, 'PUT')
    : await sendeDaten('/api/absenzen', daten);

  if (antwort.ok) {
    // Die nächste Seite zeigt die Bestätigung. replace: «Zurück» führt nicht mehr auf dieses Formular.
    merkeHinweis(bearbeitungsModus ? HINWEIS.BEARBEITET : HINWEIS.GESPEICHERT);
    window.location.replace(bearbeitungsModus ? `/detail.html?id=${absenzId}` : '/');
    return true;
  }

  meldeNachAktion(antwort.daten.fehler);
  const feldId = FELD_ID[antwort.daten.feld];
  if (feldId !== undefined) {
    zeigeFeldFehler(feldId, antwort.daten.fehler);
    document.getElementById(feldId).focus();
  }
  return false;
}

/**
 * Wird beim Absenden aufgerufen: prüfen, dann speichern. Der Knopf ist solange gesperrt,
 * damit zweimaliges schnelles Absenden keine zweite Anfrage auslöst.
 * @param {SubmitEvent} event - das submit-Ereignis des Formulars
 */
async function speichereAbsenz(event) {
  event.preventDefault();
  if (knopf.disabled) {
    return;
  }
  fehlerMeldung.hidden = true;

  const daten = leseDaten();
  if (!pruefeUndMarkiere(daten)) {
    return;
  }

  knopf.disabled = true;
  let gespeichert = false;
  try {
    gespeichert = await sendeAbsenz(daten);
  } catch {
    meldeNachAktion(MELDUNG.KEINE_VERBINDUNG);
  } finally {
    // Nach dem Speichern bleibt der Knopf gesperrt, bis die nächste Seite geladen ist
    knopf.disabled = gespeichert;
  }
}

/**
 * Lädt beim Bearbeiten die Absenz und prüft, ob die Person sie bearbeiten darf.
 * @returns {Promise<Object|null>} die Absenz, oder null (dann steht eine Meldung auf der Seite)
 */
async function ladeAbsenzZumBearbeiten() {
  if (!istGueltigeId(absenzId)) {
    zeigeFehler('Die Absenz-ID in der Adresse ist ungültig.');
    return null;
  }

  let absenz;
  try {
    absenz = await ladeDaten(`/api/absenzen/${absenzId}`);
  } catch (fehler) {
    zeigeFehler(fehler.status === 404
      ? 'Diese Absenz gibt es nicht, oder du darfst sie nicht bearbeiten.'
      : 'Die Absenz konnte nicht geladen werden.');
    return null;
  }

  if (!istZustaendig(absenz, person)) {
    zeigeFehler('Nur die zuständige Dozentin oder der zuständige Dozent darf diese Absenz bearbeiten.');
    return null;
  }
  if (!darfBearbeiten(absenz, person)) {
    zeigeFehler('Nur unentschuldigte Absenzen können bearbeitet werden.');
    return null;
  }
  return absenz;
}

/**
 * Füllt die Dropdowns «Unterricht» und «Studierende/r». Studierende sehen nur sich selbst.
 * Bei einem Ladefehler erscheint eine Meldung in #form-error und der Speichern-Knopf wird gesperrt.
 */
async function fuelleAuswahllisten() {
  const studentDropdown = document.querySelector('#student');

  try {
    const unterricht = await ladeDaten('/api/unterricht');
    fuelleDropdown(document.querySelector('#unterricht'), unterricht, 'name');

    if (person.rolle === ROLLE.STUDIERENDE) {
      fuelleDropdown(studentDropdown, [person], 'vollerName');
      studentDropdown.value = String(person.id);
    } else {
      const studierende = await ladeDaten(`/api/benutzer?rolle=${ROLLE.STUDIERENDE}`);
      fuelleDropdown(studentDropdown, studierende, 'vollerName');
    }
  } catch (fehler) {
    console.warn(fehler);
    zeigeMeldung('Personen und Unterricht konnten nicht geladen werden. Bitte lade die Seite neu.');
    knopf.disabled = true;
  }
}

/**
 * Stellt die Seite auf «Bearbeiten» um und füllt das Formular mit der geladenen Absenz.
 * Person, Unterricht und Status bleiben beim Bearbeiten unverändert und sind darum gesperrt.
 * @param {Object} absenz - die Absenz vom Backend
 */
function zeigeBearbeitungsModus(absenz) {
  const studentDropdown = document.querySelector('#student');
  const unterrichtDropdown = document.querySelector('#unterricht');

  document.querySelector('h1').textContent = 'Absenz bearbeiten';
  document.querySelector('#form-title').textContent = 'Angaben bearbeiten';
  document.querySelector('.lead').textContent = 'Datum, Lektionen und Grund der unentschuldigten Absenz ändern.';

  studentDropdown.value = String(absenz.student_id);
  unterrichtDropdown.value = String(absenz.unterricht_id);
  studentDropdown.disabled = true;
  unterrichtDropdown.disabled = true;
  formular.querySelector('fieldset').hidden = true;

  document.querySelector('#date').value = absenz.datum;
  document.querySelector('#lessons').value = absenz.lektionen;
  document.querySelector('#reason').value = absenz.grund ?? '';

  knopf.textContent = 'Änderungen speichern';
  formular.querySelector('.form__actions a').href = `/detail.html?id=${absenzId}`;
}

/**
 * Bereitet das Formular vor (Art der Absenz, Auswahllisten, evtl. Bearbeiten), verbindet das
 * Absenden mit speichereAbsenz und blendet das Formular erst dann ein.
 */
async function starteFormular() {
  if (!bearbeitungsModus) {
    zeigeNurArt(ERFASSUNGSSTATUS[person.rolle]);
  }
  await fuelleAuswahllisten();
  if (bearbeitungsModus) {
    zeigeBearbeitungsModus(absenzZumBearbeiten);
  }
  formular.addEventListener('submit', speichereAbsenz);
  formular.closest('.card').hidden = false;
}

// Start der Seite: erst prüfen, ob die Person die Seite benutzen darf, dann das Formular vorbereiten
let absenzZumBearbeiten = null;

if (person === null) {
  // Entweder gibt es die gemerkte Person nicht, oder das Backend ist nicht erreichbar
  zeigeFehler(sindPersonenGeladen() ? MELDUNG.KEINE_PERSON : MELDUNG.KEINE_VERBINDUNG);
} else if (!darfErfassen(person)) {
  zeigeFehler('Die Schulleitung kann keine Absenzen erfassen oder bearbeiten.');
} else {
  if (bearbeitungsModus) {
    absenzZumBearbeiten = await ladeAbsenzZumBearbeiten();
  }
  if (!bearbeitungsModus || absenzZumBearbeiten !== null) {
    await starteFormular();
  }
}
ladeMeldung.hidden = true;
