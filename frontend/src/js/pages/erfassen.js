// pages/erfassen.js – neue Absenz erfassen oder unentschuldigte Absenz bearbeiten
import { ladeDaten, sendeDaten } from '../api.js';
import { fuelleDropdown, zeigeFeldFehler, entferneFeldFehler } from '../darstellung.js';
import { pruefeAbsenzFormular } from '../validierung.js';
import { initialisiereKopfzeile } from '../kopfzeile.js';
import { ROLLE, STATUS, ERFASSUNGSSTATUS } from '../konstanten.js';

const formular = document.querySelector('#absence-form');
const knopf = formular.querySelector('button[type="submit"]');
const erfolgMeldung = document.querySelector('#form-success');
const fehlerMeldung = document.querySelector('#form-error');

const parameterId = new URLSearchParams(window.location.search).get('id');
const bearbeitungsModus = parameterId !== null;
const absenzId = Number(parameterId);
const person = await initialisiereKopfzeile();

function zeigeFehler(text) {
  fehlerMeldung.textContent = text;
  fehlerMeldung.hidden = false;
  formular.closest('.card').hidden = true;
}

function zeigeNurArt(statusWert) {
  for (const radio of formular.querySelectorAll('input[name="type"]')) {
    const erlaubt = radio.value === statusWert;
    radio.checked = erlaubt;
    radio.closest('.radio').hidden = !erlaubt;
  }
}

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
    fehlerMeldung.textContent = 'Bitte korrigiere die markierten Felder.';
    fehlerMeldung.hidden = false;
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
 * Schickt die Daten ans Backend (POST beim Erfassen, PUT beim Bearbeiten) und leitet weiter.
 * Meldet das Backend ein Feld, wird dieses Feld markiert.
 * @param {Object} daten - geprüfte Daten aus leseDaten()
 */
async function sendeAbsenz(daten) {
  const antwort = bearbeitungsModus
    ? await sendeDaten(`/api/absenzen/${absenzId}`,
      { datum: daten.datum, lektionen: daten.lektionen, grund: daten.grund }, 'PUT')
    : await sendeDaten('/api/absenzen', daten);

  if (antwort.ok) {
    window.location.href = bearbeitungsModus
      ? `/detail.html?id=${absenzId}&bearbeitet=1`
      : '/?gespeichert=1';
    return;
  }

  fehlerMeldung.textContent = antwort.daten.fehler;
  fehlerMeldung.hidden = false;
  if (FELD_ID[antwort.daten.feld] !== undefined) {
    zeigeFeldFehler(FELD_ID[antwort.daten.feld], antwort.daten.fehler);
  }
}

/**
 * Wird beim Absenden aufgerufen: prüfen, dann speichern. Der Knopf ist solange gesperrt.
 * @param {SubmitEvent} event - das submit-Ereignis des Formulars
 */
async function speichereAbsenz(event) {
  event.preventDefault();
  erfolgMeldung.hidden = true;
  fehlerMeldung.hidden = true;

  const daten = leseDaten();
  if (!pruefeUndMarkiere(daten)) {
    return;
  }

  knopf.disabled = true;
  try {
    await sendeAbsenz(daten);
  } catch {
    fehlerMeldung.textContent = 'Keine Verbindung zum Server. Bitte später erneut versuchen.';
    fehlerMeldung.hidden = false;
  } finally {
    knopf.disabled = false;
  }
}

let absenzZumBearbeiten = null;
let bereit = true;

if (person === null || person.rolle === ROLLE.SCHULLEITUNG) {
  zeigeFehler(person === null
    ? 'Bitte wähle oben zuerst eine Person aus.'
    : 'Die Schulleitung kann keine Absenzen erfassen oder bearbeiten.');
  bereit = false;
} else if (bearbeitungsModus) {
  if (!Number.isInteger(absenzId) || absenzId < 1) {
    zeigeFehler('Die Absenz-ID in der Adresse ist ungültig.');
    bereit = false;
  } else {
    try {
      absenzZumBearbeiten = await ladeDaten(`/api/absenzen/${absenzId}`);
    } catch (fehler) {
      zeigeFehler(fehler.status === 404
        ? 'Diese Absenz gibt es nicht, oder du darfst sie nicht bearbeiten.'
        : 'Die Absenz konnte nicht geladen werden.');
      bereit = false;
    }

    if (bereit && (
      person.rolle !== ROLLE.DOZIERENDE ||
      absenzZumBearbeiten.dozierende_id !== person.id
    )) {
      zeigeFehler('Nur die zuständige Dozentin oder der zuständige Dozent darf diese Absenz bearbeiten.');
      bereit = false;
    } else if (bereit && absenzZumBearbeiten.status !== STATUS.UNENTSCHULDIGT) {
      zeigeFehler('Nur unentschuldigte Absenzen können bearbeitet werden.');
      bereit = false;
    }
  }
}

if (bereit) {
  if (!bearbeitungsModus) {
    zeigeNurArt(ERFASSUNGSSTATUS[person.rolle]);
  }

  const unterricht = await ladeDaten('/api/unterricht');
  fuelleDropdown(document.querySelector('#unterricht'), unterricht, 'name');

  const studentDropdown = document.querySelector('#student');

  if (person.rolle === ROLLE.STUDIERENDE) {
    fuelleDropdown(studentDropdown, [person], 'fullname');
    studentDropdown.value = String(person.id);
  } else {
    const studierende = await ladeDaten('/api/benutzer?rolle=studierende');
    fuelleDropdown(studentDropdown, studierende, 'fullname');
  }

  if (bearbeitungsModus) {
    document.querySelector('h1').textContent = 'Absenz bearbeiten';
    document.querySelector('#form-title').textContent = 'Angaben bearbeiten';
    document.querySelector('.lead').textContent =
      'Datum, Lektionen und Grund der unentschuldigten Absenz ändern.';

    studentDropdown.value = String(absenzZumBearbeiten.student_id);
    document.querySelector('#unterricht').value =
      String(absenzZumBearbeiten.unterricht_id);

    // Person, Unterricht und Status bleiben beim Bearbeiten unverändert.
    studentDropdown.disabled = true;
    document.querySelector('#unterricht').disabled = true;
    formular.querySelector('fieldset').hidden = true;

    document.querySelector('#date').value = absenzZumBearbeiten.datum;
    document.querySelector('#lessons').value = absenzZumBearbeiten.lektionen;
    document.querySelector('#reason').value = absenzZumBearbeiten.grund ?? '';

    knopf.textContent = 'Änderungen speichern';
    formular.querySelector('.form__actions a').href =
      `/detail.html?id=${absenzId}`;
  }

  formular.addEventListener('submit', speichereAbsenz);
}