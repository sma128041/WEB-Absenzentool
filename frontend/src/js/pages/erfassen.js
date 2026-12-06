// pages/erfassen.js – neue Absenz erfassen oder unentschuldigte Absenz bearbeiten
import { ladeDaten, sendeDaten } from '../api.js';
import { fuelleDropdown } from '../darstellung.js';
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

  formular.addEventListener('submit', async (event) => {
    event.preventDefault();
    knopf.disabled = true;
    erfolgMeldung.hidden = true;
    fehlerMeldung.hidden = true;

    const formularDaten = leseFormular();
    const url = bearbeitungsModus
      ? `/api/absenzen/${absenzId}`
      : '/api/absenzen';
    const methode = bearbeitungsModus ? 'PUT' : 'POST';
    const daten = bearbeitungsModus
      ? {
          datum: formularDaten.datum,
          lektionen: formularDaten.lektionen,
          grund: formularDaten.grund,
        }
      : formularDaten;

    try {
      const antwort = await sendeDaten(url, daten, methode);

      if (antwort.ok) {
        window.location.href = bearbeitungsModus
          ? `/detail.html?id=${absenzId}&bearbeitet=1`
          : '/?gespeichert=1';
      } else {
        fehlerMeldung.textContent = antwort.daten.fehler;
        fehlerMeldung.hidden = false;
      }
    } catch {
      fehlerMeldung.textContent =
        'Keine Verbindung zum Server. Bitte später erneut versuchen.';
      fehlerMeldung.hidden = false;
    } finally {
      knopf.disabled = false;
    }
  });
}