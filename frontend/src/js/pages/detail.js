// pages/detail.js – Seite "Absenz-Details": zeigt eine Absenz mit Verlauf und bietet Aktionen an
import { ladeDaten, sendeDaten } from '../api.js';
import { initialisiereKopfzeile } from '../kopfzeile.js';
import { formatiereDatum, zeigeFeldFehler, entferneFeldFehler } from '../darstellung.js';
import { STATUS, STATUS_TEXT, ROLLE_TEXT, ROLLE, UEBERGAENGE, MIN_BEGRUENDUNG } from '../konstanten.js';

const fehlerMeldung = document.querySelector('#error-message');
const aktionsMeldung = document.querySelector('#action-message');
const knopfAnnehmen = document.querySelector('#btn-accept');
const knopfAblehnen = document.querySelector('#btn-reject');
const knopfLoeschen = document.querySelector('#btn-delete');
const knopfBearbeiten = document.querySelector('#btn-edit');
const aktionenBereich = document.querySelector('.actions');
const entschuldigungsFormular = document.querySelector('#excuse-form');
const entschuldigungsText = document.querySelector('#excuse-text');

/**
 * Zeigt eine Fehlermeldung und blendet die Inhalte der Seite aus.
 * @param {string} text - die Meldung für die Person
 */
function zeigeFehler(text) {
  fehlerMeldung.textContent = text;
  fehlerMeldung.hidden = false;
  for (const karte of document.querySelectorAll('main .card')) {
    karte.hidden = true;
  }
}

/**
 * Zeigt eine Rückmeldung zu einer Aktion, grün bei Erfolg und rot bei einem Fehler.
 * @param {string} text - die Meldung
 * @param {boolean} istFehler - true für eine Fehlermeldung
 */
function zeigeAktionsmeldung(text, istFehler) {
  aktionsMeldung.textContent = text;
  aktionsMeldung.classList.toggle('alert--success', !istFehler);
  aktionsMeldung.classList.toggle('alert--error', istFehler);
  aktionsMeldung.hidden = false;
}

/**
 * Wandelt "2026-11-03 08:20:00" in "03.11.2026, 08:20" um.
 * @param {string} zeitpunkt - Zeitpunkt aus der Datenbank
 * @returns {string} Zeitpunkt zum Anzeigen
 */
function formatiereZeitpunkt(zeitpunkt) {
  const [datum, zeit] = zeitpunkt.split(' ');
  return `${formatiereDatum(datum)}, ${zeit.slice(0, 5)}`;
}

/**
 * Setzt die Angaben der Absenz in die Felder der Seite.
 * Grund (beim Erfassen oder Melden) und Entschuldigung (von Studierenden eingereicht) stehen getrennt.
 * @param {Object} absenz - die Absenz vom Backend
 */
function zeigeAngaben(absenz) {
  document.querySelector('#detail-student').textContent = `${absenz.vorname} ${absenz.nachname}`;
  document.querySelector('#detail-subject').textContent = `${absenz.fach} (${absenz.klasse})`;
  document.querySelector('#detail-date').textContent = formatiereDatum(absenz.datum);
  document.querySelector('#detail-lessons').textContent = absenz.lektionen;
  document.querySelector('#detail-reason').textContent = absenz.grund ?? '–';
  document.querySelector('#detail-excuse').textContent = absenz.entschuldigung ?? '–';

  const badge = document.querySelector('#detail-status');
  badge.textContent = STATUS_TEXT[absenz.status];
  badge.className = `badge badge--${absenz.status}`;
}

/**
 * Zeigt den Verlauf als Liste, der älteste Eintrag steht oben.
 * @param {Array} verlauf - die Verlaufseinträge vom Backend
 */
function zeigeVerlauf(verlauf) {
  const liste = document.querySelector('#history-list');
  liste.replaceChildren();

  for (const eintrag of verlauf) {
    const punkt = document.createElement('li');
    punkt.className = 'timeline__item';

    const zeit = document.createElement('time');
    zeit.className = 'timeline__time';
    zeit.dateTime = eintrag.zeitpunkt.replace(' ', 'T');
    zeit.textContent = formatiereZeitpunkt(eintrag.zeitpunkt);

    const text = document.createElement('p');
    text.className = 'timeline__text';
    text.textContent = `${STATUS_TEXT[eintrag.status]} (${ROLLE_TEXT[eintrag.rolle]})`;

    punkt.append(zeit, text);
    liste.append(punkt);
  }
}

/**
 * Prüft mit der Übergangstabelle, ob die Person die Absenz in den neuen Status setzen darf.
 * @param {Object} absenz - die Absenz mit ihrem aktuellen Status
 * @param {{rolle: string}|null} person - die angemeldete Person
 * @param {string} neuerStatus - der gewünschte Status
 * @returns {boolean} true, wenn die Aktion angeboten werden soll
 */
function darfWechseln(absenz, person, neuerStatus) {
  return person !== null && UEBERGAENGE[absenz.status]?.[neuerStatus] === person.rolle;
}

/**
 * Blendet die Aktionen ein, die zu Status und Rolle passen, und alle anderen aus.
 * @param {Object} absenz - die Absenz mit ihrem aktuellen Status
 * @param {{rolle: string}|null} person - die angemeldete Person
 */
function zeigeAktionen(absenz, person) {
  knopfAnnehmen.hidden = !darfWechseln(absenz, person, STATUS.ENTSCHULDIGT);
  knopfAnnehmen.textContent = absenz.status === STATUS.GEMELDET
    ? 'Bestätigen'
    : 'Entschuldigung akzeptieren';
  knopfAblehnen.hidden = !darfWechseln(absenz, person, STATUS.ABGELEHNT);
  // Löschen dürfen nur die Dozierenden des Unterrichts (wie im Backend)
  const istEigenerUnterricht = person?.rolle === ROLLE.DOZIERENDE && absenz.dozierende_id === person.id;
  knopfLoeschen.hidden = !istEigenerUnterricht;

  const darfBearbeiten = istEigenerUnterricht && absenz.status === STATUS.UNENTSCHULDIGT;

  knopfBearbeiten.hidden = !darfBearbeiten;
  knopfBearbeiten.href = `/erfassen.html?id=${absenz.id}`;

  aktionenBereich.hidden = knopfAnnehmen.hidden && knopfAblehnen.hidden && knopfLoeschen.hidden && knopfBearbeiten.hidden;

  entschuldigungsFormular.closest('section').hidden = !darfWechseln(absenz, person, STATUS.EINGEREICHT);
}

/**
 * Sperrt oder entsperrt alle Knöpfe, solange eine Anfrage läuft.
 * @param {boolean} gesperrt - true, um zu sperren
 */
function sperreAktionen(gesperrt) {
  knopfAnnehmen.disabled = gesperrt;
  knopfAblehnen.disabled = gesperrt;
  knopfLoeschen.disabled = gesperrt;
  entschuldigungsFormular.querySelector('button[type="submit"]').disabled = gesperrt;
}

/**
 * Lädt die Absenz neu und zeigt Angaben, Verlauf und passende Aktionen.
 * @param {number} id - die ID der Absenz
 * @param {{rolle: string}|null} person - die angemeldete Person
 */
async function zeigeAbsenz(id, person) {
  const absenz = await ladeDaten(`/api/absenzen/${id}`);
  zeigeAngaben(absenz);
  zeigeVerlauf(absenz.verlauf);
  zeigeAktionen(absenz, person);
}

/**
 * Schickt den Statuswechsel ans Backend und zeigt das Ergebnis.
 * @param {number} id - die ID der Absenz
 * @param {{rolle: string}|null} person - die angemeldete Person
 * @param {string} neuerStatus - der gewünschte Status
 * @param {string} [begruendung] - nur beim Entschuldigen
 * @returns {Promise<boolean>} true, wenn der Wechsel geklappt hat
 */
async function aendereStatus(id, person, neuerStatus, begruendung) {
  aktionsMeldung.hidden = true;
  sperreAktionen(true);

  try {
    const { ok, daten } = await sendeDaten(
      `/api/absenzen/${id}/status`,
      { status: neuerStatus, begruendung },
      'PATCH',
    );
    if (!ok) {
      zeigeAktionsmeldung(daten.fehler, true);
      return false;
    }
    await zeigeAbsenz(id, person);
    zeigeAktionsmeldung('Der Status wurde geändert.', false);
    return true;
  } catch {
    zeigeAktionsmeldung('Keine Verbindung zum Server. Bitte später erneut versuchen.', true);
    return false;
  } finally {
    sperreAktionen(false);
  }
}

/**
 * Fragt nach, löscht die Absenz samt Verlauf und leitet zur Übersicht weiter.
 * @param {number} id - die ID der Absenz
 */
async function loescheAbsenz(id) {
  const sicher = window.confirm('Willst du diese Absenz wirklich löschen? Der Verlauf wird dabei auch gelöscht.');
  if (!sicher) {
    return;
  }

  aktionsMeldung.hidden = true;
  sperreAktionen(true);
  try {
    const { ok, daten } = await sendeDaten(`/api/absenzen/${id}`, {}, 'DELETE');
    if (ok) {
      window.location.href = '/?geloescht=1';
      return;
    }
    zeigeAktionsmeldung(daten.fehler, true);
  } catch {
    zeigeAktionsmeldung('Keine Verbindung zum Server. Bitte später erneut versuchen.', true);
  } finally {
    sperreAktionen(false);
  }
}

/**
 * Verbindet die Knöpfe und das Formular mit dem Statuswechsel.
 * @param {number} id - die ID der Absenz
 * @param {{rolle: string}|null} person - die angemeldete Person
 */
function verbindeAktionen(id, person) {
  knopfAnnehmen.addEventListener('click', () => aendereStatus(id, person, STATUS.ENTSCHULDIGT));
  knopfAblehnen.addEventListener('click', () => aendereStatus(id, person, STATUS.ABGELEHNT));
  knopfLoeschen.addEventListener('click', () => loescheAbsenz(id));

  entschuldigungsFormular.addEventListener('submit', async (event) => {
    event.preventDefault();

    const text = entschuldigungsText.value.trim();
    if (text.length < MIN_BEGRUENDUNG) {
      zeigeFeldFehler('excuse-text', `Bitte mindestens ${MIN_BEGRUENDUNG} Zeichen eingeben.`);
      entschuldigungsText.focus();
      return;
    }
    entferneFeldFehler('excuse-text');

    const ok = await aendereStatus(id, person, STATUS.EINGEREICHT, text);
    if (ok) {
      entschuldigungsText.value = '';
    }
  });
}

const person = await initialisiereKopfzeile();

// ID aus der Adresse lesen, z. B. detail.html?id=3
const id = Number(new URLSearchParams(window.location.search).get('id'));

if (!Number.isInteger(id) || id < 1) {
  zeigeFehler('Es wurde keine Absenz ausgewählt. Bitte öffne die Absenz über die Übersicht.');
} else {
  try {
    await zeigeAbsenz(id, person);

    if (new URLSearchParams(window.location.search).get('bearbeitet') === '1') {
      zeigeAktionsmeldung('Änderungen gespeichert.', false);
    }

    verbindeAktionen(id, person);
  } catch (fehler) {
    if (fehler.status === 404) {
      zeigeFehler('Diese Absenz gibt es nicht, oder du darfst sie nicht ansehen.');
    } else if (fehler.status === 401) {
      zeigeFehler('Bitte wähle oben zuerst eine Person aus.');
    } else {
      zeigeFehler('Die Absenz konnte nicht geladen werden. Bitte lade die Seite neu.');
    }
  }
}
