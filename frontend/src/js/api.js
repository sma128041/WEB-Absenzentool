// api.js – Datenzugriff: die einzige Stelle im Frontend, die mit fetch Anfragen ans Backend schickt.
// Kein DOM. Jede Anfrage bekommt den Header X-Benutzer-Id mit der angemeldeten Person.

import { holeBenutzerId } from './sitzung.js';

/**
 * Baut die Header, die bei jeder Anfrage mitgehen.
 * @param {boolean} mitBody - true, wenn JSON mitgeschickt wird
 * @returns {Object} die Header
 */
function baueHeader(mitBody) {
  const header = { 'X-Benutzer-Id': String(holeBenutzerId()) };
  if (mitBody) {
    header['Content-Type'] = 'application/json';
  }
  return header;
}

/**
 * Lädt Daten mit GET vom Backend.
 * @param {string} url - z. B. '/api/faecher'
 * @returns {Promise<any>} die Antwort als JavaScript-Wert
 * @throws {Error} wenn das Backend nicht erreichbar ist oder einen Fehler meldet
 */
export async function ladeDaten(url) {
  const antwort = await fetch(url, { headers: baueHeader(false) });
  if (!antwort.ok) {
    const fehler = new Error(`Laden von ${url} fehlgeschlagen (Status ${antwort.status})`);
    fehler.status = antwort.status;
    throw fehler;
  }
  return antwort.json();
}

/**
 * Schickt Daten an das Backend (Standard: POST).
 * @param {string} url - z. B. '/api/absenzen'
 * @param {Object} daten - wird als JSON mitgeschickt
 * @param {string} [methode='POST'] - 'POST', 'PUT', 'PATCH' oder 'DELETE'
 * @returns {Promise<{ok: boolean, daten: any}>} ok ist true bei Erfolg (Status 200–299)
 */
export async function sendeDaten(url, daten, methode = 'POST') {
  const antwort = await fetch(url, {
    method: methode,
    headers: baueHeader(true),
    body: JSON.stringify(daten),
  });
  return { ok: antwort.ok, daten: await antwort.json() };
}
