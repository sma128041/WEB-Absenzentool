// pages/detail.js – Einstiegspunkt der Seite «Absenz-Details»: zeigt eine Absenz mit Verlauf und
// bietet die Aktionen an, die laut prozess.js zu Status und Rolle passen.
import { ladeDaten, sendeDaten } from '../api.js';
import { initialisiereKopfzeile } from '../kopfzeile.js';
import { formatiereDatum, zeigeStatusBadge, zeigeFeldFehler, entferneFeldFehler } from '../darstellung.js';
import { darfWechseln, darfBearbeiten, istZustaendig } from '../prozess.js';
import { istGueltigeId, pruefeBegruendung } from '../validierung.js';
import { merkeHinweis, nimmHinweis } from '../sitzung.js';
import { STATUS, STATUS_TEXT, ROLLE_TEXT, MELDUNG, HINWEIS } from '../konstanten.js';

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
 * Zeigt die Rückmeldung nach einem Klick auf dieser Seite und setzt den Fokus darauf.
 * So rückt die Meldung sicher ins Bild (auch auf dem Handy), und wer mit der Tastatur arbeitet,
 * verliert seinen Platz nicht, wenn der gedrückte Knopf verschwindet.
 * @param {string} text - die Meldung
 * @param {boolean} istFehler - true für eine Fehlermeldung
 */
function meldeNachAktion(text, istFehler) {
  zeigeAktionsmeldung(text, istFehler);
  aktionsMeldung.focus();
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
  zeigeStatusBadge(document.querySelector('#detail-status'), absenz.status);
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
  knopfLoeschen.hidden = !istZustaendig(absenz, person);
  knopfBearbeiten.hidden = !darfBearbeiten(absenz, person);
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
      meldeNachAktion(daten.fehler, true);
      return false;
    }
    await zeigeAbsenz(id, person);
    meldeNachAktion('Der Status wurde geändert.', false);
    return true;
  } catch {
    meldeNachAktion(MELDUNG.KEINE_VERBINDUNG, true);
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
  let geloescht = false;
  try {
    const { ok, daten } = await sendeDaten(`/api/absenzen/${id}`, {}, 'DELETE');
    geloescht = ok;
    if (ok) {
      // Die Übersicht zeigt die Bestätigung. replace: «Zurück» führt nicht mehr auf die gelöschte Absenz.
      merkeHinweis(HINWEIS.GELOESCHT);
      window.location.replace('/');
    } else {
      meldeNachAktion(daten.fehler, true);
    }
  } catch {
    meldeNachAktion(MELDUNG.KEINE_VERBINDUNG, true);
  } finally {
    // Nach dem Löschen bleiben die Knöpfe gesperrt, bis die Übersicht geladen ist
    sperreAktionen(geloescht);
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
    const fehlerText = pruefeBegruendung(text);
    if (fehlerText !== null) {
      zeigeFeldFehler('excuse-text', fehlerText);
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
// Hinweis von der Seite «Absenz bearbeiten» (wird nur einmal geliefert)
const hinweis = nimmHinweis();

// ID aus der Adresse lesen, z. B. detail.html?id=3
const id = Number(new URLSearchParams(window.location.search).get('id'));

if (!istGueltigeId(id)) {
  zeigeFehler('Es wurde keine Absenz ausgewählt. Bitte öffne die Absenz über die Übersicht.');
} else {
  try {
    await zeigeAbsenz(id, person);

    if (hinweis === HINWEIS.BEARBEITET) {
      zeigeAktionsmeldung('Änderungen gespeichert.', false);
    }

    verbindeAktionen(id, person);
  } catch (fehler) {
    if (fehler.status === 404) {
      zeigeFehler('Diese Absenz gibt es nicht, oder du darfst sie nicht ansehen.');
    } else if (fehler.status === 401) {
      zeigeFehler(MELDUNG.KEINE_PERSON);
    } else {
      zeigeFehler('Die Absenz konnte nicht geladen werden. Bitte lade die Seite neu.');
    }
  }
}
document.querySelector('#status-message').hidden = true;
