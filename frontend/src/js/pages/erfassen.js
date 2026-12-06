// pages/erfassen.js – Seite "Absenz erfassen"
import { ladeDaten, sendeDaten } from '../api.js';
import { fuelleDropdown } from '../darstellung.js';
import { initialisiereKopfzeile } from '../kopfzeile.js';
import { ROLLE, ERFASSUNGSSTATUS } from '../konstanten.js';

const formular = document.querySelector('#absence-form');
const knopf = formular.querySelector('button[type="submit"]');
const erfolgMeldung = document.querySelector('#form-success');
const fehlerMeldung = document.querySelector('#form-error');

const person = await initialisiereKopfzeile();

/**
 * Zeigt nur die Art der Absenz, die zur Rolle passt, und wählt sie aus.
 * @param {string} statusWert - der Status, den die Rolle setzen darf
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

if (person === null || person.rolle === ROLLE.SCHULLEITUNG) {
  // Die Schulleitung (oder niemand) darf keine Absenzen erfassen: kein Formular zeigen
  fehlerMeldung.textContent = person === null
    ? 'Bitte wähle oben zuerst eine Person aus.'
    : 'Die Schulleitung kann keine Absenzen erfassen.';
  fehlerMeldung.hidden = false;
  formular.closest('.card').hidden = true;
} else {
  zeigeNurArt(ERFASSUNGSSTATUS[person.rolle]);

  // Das Backend liefert nur den Unterricht, der zur Rolle passt
  const unterricht = await ladeDaten('/api/unterricht');
  fuelleDropdown(document.querySelector('#unterricht'), unterricht, 'name');

  const studentDropdown = document.querySelector('#student');
  if (person.rolle === ROLLE.STUDIERENDE) {
    // Studierende melden nur sich selbst
    fuelleDropdown(studentDropdown, [person], 'fullname');
    studentDropdown.value = String(person.id);
  } else {
    const studierende = await ladeDaten('/api/benutzer?rolle=studierende');
    fuelleDropdown(studentDropdown, studierende, 'fullname');
  }
}

// Beim Absenden: Daten ans Backend schicken und Rückmeldung anzeigen
formular.addEventListener('submit', async (event) => {
  event.preventDefault();      // verhindert das Neuladen der Seite
  knopf.disabled = true;       // verhindert doppeltes Absenden
  erfolgMeldung.hidden = true;
  fehlerMeldung.hidden = true;

  try {
    const { ok, daten } = await sendeDaten('/api/absenzen', leseFormular());
    if (ok) {
      window.location.href = '/?gespeichert=1';
    } else {
      fehlerMeldung.textContent = daten.fehler;
      fehlerMeldung.hidden = false;
    }
  } catch {
    fehlerMeldung.textContent = 'Keine Verbindung zum Server. Bitte später erneut versuchen.';
    fehlerMeldung.hidden = false;
  } finally {
    knopf.disabled = false;
  }
});