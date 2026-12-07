// db.js – Datenbank: öffnet die SQLite-Datei, legt die Tabellen an und füllt eine leere
// Datenbank mit Testdaten. Alle anderen Module holen sich die Verbindung von hier.

import Database from 'better-sqlite3';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { STATUS, ROLLE } from './konstanten.js';

// Lege Pfad zum data Ordner fest und erstelle ihn, falls er nicht existiert
const datenOrdner = resolve(import.meta.dirname, 'data');
mkdirSync(datenOrdner, { recursive: true });

// Erstelle die Datenbankverbindung und erstelle die Datenbankdatei, falls sie nicht existiert
const db = new Database(resolve(datenOrdner, 'absenzen.db'));

// Fremdschlüssel prüfen (bei SQLite standardmässig aus)
db.pragma('foreign_keys = ON');

/**
 * Macht aus festen Werten eine Liste für SQL, zum Beispiel aus { A: 'a', B: 'b' } den Text 'a', 'b'.
 * Nur für die Konstanten aus konstanten.js gedacht, nie für Eingaben von aussen.
 * @param {Object<string, string>} werte - zum Beispiel STATUS oder ROLLE
 * @returns {string} die Werte in Hochkommas, mit Komma getrennt
 */
function alsSqlListe(werte) {
  return Object.values(werte).map((wert) => `'${wert}'`).join(', ');
}

db.exec(`
  CREATE TABLE IF NOT EXISTS faecher (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    fach TEXT    NOT NULL UNIQUE
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS klassen (
    id     INTEGER PRIMARY KEY AUTOINCREMENT,
    klasse TEXT    NOT NULL UNIQUE
  )
`);

// Alle Personen in einer Tabelle, unterschieden durch die Rolle.
// klasse_id ist nur bei Studierenden gesetzt, sonst NULL.
// Die erlaubten Rollen und Status in den CHECK-Regeln kommen aus konstanten.js.
db.exec(`
  CREATE TABLE IF NOT EXISTS benutzer (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    vorname       TEXT    NOT NULL,
    nachname      TEXT    NOT NULL,
    email         TEXT    NOT NULL UNIQUE,
    passwort_hash TEXT,
    rolle         TEXT    NOT NULL CHECK (rolle IN (${alsSqlListe(ROLLE)})),
    klasse_id     INTEGER,
    FOREIGN KEY (klasse_id) REFERENCES klassen(id),
    CHECK ((rolle = '${ROLLE.STUDIERENDE}') = (klasse_id IS NOT NULL))
  )
`);

// Wer unterrichtet welches Fach in welcher Klasse
db.exec(`
  CREATE TABLE IF NOT EXISTS unterricht (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    fach_id       INTEGER NOT NULL,
    dozierende_id INTEGER NOT NULL,
    klasse_id     INTEGER NOT NULL,
    UNIQUE (fach_id, klasse_id),
    FOREIGN KEY (fach_id)       REFERENCES faecher(id),
    FOREIGN KEY (dozierende_id) REFERENCES benutzer(id),
    FOREIGN KEY (klasse_id)     REFERENCES klassen(id)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS absenzen (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id     INTEGER NOT NULL,
    unterricht_id  INTEGER NOT NULL,
    datum          TEXT    NOT NULL,
    lektionen      INTEGER NOT NULL CHECK (lektionen > 0),
    status         TEXT    NOT NULL DEFAULT '${STATUS.UNENTSCHULDIGT}' CHECK (status IN (${alsSqlListe(STATUS)})),
    grund          TEXT,
    entschuldigung TEXT,
    erstellt_am    TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    UNIQUE (student_id, unterricht_id, datum),
    FOREIGN KEY (student_id)    REFERENCES benutzer(id),
    FOREIGN KEY (unterricht_id) REFERENCES unterricht(id)
  )
`);

// Jede Statusänderung einer Absenz mit Zeitpunkt und Rolle (U2.4).
// Zeitpunkte stehen in der lokalen Zeit des Servers, nicht in Weltzeit (UTC).
db.exec(`
  CREATE TABLE IF NOT EXISTS verlauf (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    absenz_id INTEGER NOT NULL,
    status    TEXT    NOT NULL,
    rolle     TEXT    NOT NULL,
    zeitpunkt TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (absenz_id) REFERENCES absenzen(id) ON DELETE CASCADE
  )
`);

// ---------------------------------------------------------------------------
// Testdaten
// Nur erfundene Beispielpersonen, keine echten Namen und keine Passwörter.
// Sie werden nur in eine leere Datenbank geschrieben. Um sie neu zu laden:
// Ordner backend/data/ löschen und das Backend neu starten.
// ---------------------------------------------------------------------------

// Reihenfolge = ID: CYS = 1, DTR = 2, WEB = 3, LDS = 4
const FAECHER = ['CYS', 'DTR', 'WEB', 'LDS'];

// Reihenfolge = ID: 25A = 1, 25B = 2, 25C = 3
const KLASSEN = ['25A', '25B', '25C'];

// [id, vorname, nachname, rolle, klasse_id]
const BENUTZER = [
  [1, 'Lena', 'Meier', ROLLE.STUDIERENDE, 1],
  [2, 'Noah', 'Keller', ROLLE.STUDIERENDE, 1],
  [3, 'Mia', 'Schneider', ROLLE.STUDIERENDE, 1],
  [4, 'Luca', 'Brunner', ROLLE.STUDIERENDE, 2],
  [5, 'Anna', 'Weber', ROLLE.DOZIERENDE, null],
  [6, 'Marco', 'Frei', ROLLE.DOZIERENDE, null],
  [7, 'Sandra', 'Huber', ROLLE.SCHULLEITUNG, null],
  [8, 'Jana', 'Vogel', ROLLE.STUDIERENDE, 2], // hat noch keine Absenz: zeigt den Leerzustand
];

// [id, fach_id, dozierende_id, klasse_id]
const UNTERRICHT = [
  [1, 1, 5, 1], // CYS – 25A, Anna Weber
  [2, 2, 6, 1], // DTR – 25A, Marco Frei
  [3, 3, 5, 1], // WEB – 25A, Anna Weber
  [4, 4, 6, 2], // LDS – 25B, Marco Frei
  [5, 3, 5, 2], // WEB – 25B, Anna Weber
];

// Der Status einer Absenz ist immer der letzte Eintrag im Verlauf.
// Verlauf: [status, rolle, zeitpunkt]
const ABSENZEN = [
  {
    id: 1, student: 1, unterricht: 1, datum: '2026-11-03', lektionen: 2,
    verlauf: [[STATUS.UNENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-11-03 08:20:00']],
  },
  {
    id: 2, student: 2, unterricht: 2, datum: '2026-11-05', lektionen: 3,
    entschuldigung: 'Ich hatte Fieber und war beim Arzt, das Zeugnis liegt bei.',
    verlauf: [
      [STATUS.UNENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-11-05 10:05:00'],
      [STATUS.EINGEREICHT, ROLLE.STUDIERENDE, '2026-11-06 19:40:00'],
    ],
  },
  {
    id: 3, student: 3, unterricht: 3, datum: '2026-11-10', lektionen: 2,
    entschuldigung: 'Notfalltermin beim Zahnarzt, Bestätigung ist abgegeben.',
    verlauf: [
      [STATUS.UNENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-11-10 13:15:00'],
      [STATUS.EINGEREICHT, ROLLE.STUDIERENDE, '2026-11-10 20:10:00'],
      [STATUS.ENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-11-12 07:55:00'],
    ],
  },
  {
    id: 4, student: 4, unterricht: 4, datum: '2026-11-12', lektionen: 4,
    entschuldigung: 'Ich habe den Wecker nicht gehört.',
    verlauf: [
      [STATUS.UNENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-11-12 08:30:00'],
      [STATUS.EINGEREICHT, ROLLE.STUDIERENDE, '2026-11-13 12:00:00'],
      [STATUS.ABGELEHNT, ROLLE.DOZIERENDE, '2026-11-16 09:10:00'],
    ],
  },
  {
    id: 5, student: 1, unterricht: 3, datum: '2026-11-17', lektionen: 2,
    grund: 'Aushebung für den Militärdienst, Aufgebot liegt vor.',
    verlauf: [
      [STATUS.GEMELDET, ROLLE.STUDIERENDE, '2026-11-10 18:30:00'],
      [STATUS.ENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-11-11 08:00:00'],
    ],
  },
  {
    id: 6, student: 2, unterricht: 1, datum: '2026-11-19', lektionen: 1,
    verlauf: [[STATUS.UNENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-11-19 08:25:00']],
  },
  {
    id: 7, student: 3, unterricht: 2, datum: '2026-11-24', lektionen: 2,
    entschuldigung: 'Familiärer Notfall, ich musste kurzfristig nach Hause.',
    verlauf: [
      [STATUS.UNENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-11-24 10:10:00'],
      [STATUS.EINGEREICHT, ROLLE.STUDIERENDE, '2026-11-25 17:45:00'],
    ],
  },
  {
    id: 8, student: 4, unterricht: 5, datum: '2026-11-26', lektionen: 3,
    entschuldigung: 'Ich habe den Zug verpasst.',
    verlauf: [
      [STATUS.UNENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-11-26 13:20:00'],
      [STATUS.EINGEREICHT, ROLLE.STUDIERENDE, '2026-11-27 08:05:00'],
      [STATUS.ABGELEHNT, ROLLE.DOZIERENDE, '2026-11-30 16:30:00'],
    ],
  },
  {
    id: 9, student: 1, unterricht: 2, datum: '2026-12-01', lektionen: 2,
    entschuldigung: 'Ich lag mit Grippe im Bett, das Arztzeugnis ist abgegeben.',
    verlauf: [
      [STATUS.UNENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-12-01 10:00:00'],
      [STATUS.EINGEREICHT, ROLLE.STUDIERENDE, '2026-12-02 18:15:00'],
      [STATUS.ENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-12-03 09:05:00'],
    ],
  },
  {
    id: 10, student: 2, unterricht: 3, datum: '2026-12-02', lektionen: 4,
    verlauf: [[STATUS.UNENTSCHULDIGT, ROLLE.DOZIERENDE, '2026-12-02 13:30:00']],
  },
  {
    id: 11, student: 3, unterricht: 1, datum: '2026-12-14', lektionen: 2,
    grund: 'Vorstellungsgespräch bei einer neuen Firma.',
    verlauf: [[STATUS.GEMELDET, ROLLE.STUDIERENDE, '2026-12-02 20:00:00']],
  },
  {
    id: 12, student: 4, unterricht: 4, datum: '2026-12-17', lektionen: 3,
    grund: 'Umzug der Familie, der Termin steht schon fest.',
    verlauf: [[STATUS.GEMELDET, ROLLE.STUDIERENDE, '2026-12-03 19:15:00']],
  },
];

/** Fügt die Fächer und Klassen ein. */
function fuegeStammdatenEin() {
  const fachEinfuegen = db.prepare('INSERT INTO faecher (fach) VALUES (?)');
  for (const fach of FAECHER) {
    fachEinfuegen.run(fach);
  }

  const klasseEinfuegen = db.prepare('INSERT INTO klassen (klasse) VALUES (?)');
  for (const klasse of KLASSEN) {
    klasseEinfuegen.run(klasse);
  }
}

/** Fügt die Personen ein. Die E-Mail wird aus dem Namen gebildet, ein Passwort gibt es nicht. */
function fuegeBenutzerEin() {
  const benutzerEinfuegen = db.prepare(`
    INSERT INTO benutzer (id, vorname, nachname, email, passwort_hash, rolle, klasse_id)
    VALUES (?, ?, ?, ?, NULL, ?, ?)
  `);
  for (const [id, vorname, nachname, rolle, klasseId] of BENUTZER) {
    const email = `${vorname}.${nachname}@example.com`.toLowerCase();
    benutzerEinfuegen.run(id, vorname, nachname, email, rolle, klasseId);
  }
}

/** Fügt den Unterricht ein (welche Dozierende welches Fach in welcher Klasse unterrichtet). */
function fuegeUnterrichtEin() {
  const unterrichtEinfuegen = db.prepare(`
    INSERT INTO unterricht (id, fach_id, dozierende_id, klasse_id) VALUES (?, ?, ?, ?)
  `);
  for (const eintrag of UNTERRICHT) {
    unterrichtEinfuegen.run(...eintrag);
  }
}

/** Fügt die Absenzen ein, jede mit ihrem Verlauf. Der Status ist der letzte Verlaufseintrag. */
function fuegeAbsenzenEin() {
  const absenzEinfuegen = db.prepare(`
    INSERT INTO absenzen
      (id, student_id, unterricht_id, datum, lektionen, status, grund, entschuldigung, erstellt_am)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const verlaufEinfuegen = db.prepare(
    'INSERT INTO verlauf (absenz_id, status, rolle, zeitpunkt) VALUES (?, ?, ?, ?)'
  );

  for (const absenz of ABSENZEN) {
    const [letzterStatus] = absenz.verlauf.at(-1);
    const erstelltAm = absenz.verlauf[0][2];

    absenzEinfuegen.run(
      absenz.id, absenz.student, absenz.unterricht, absenz.datum, absenz.lektionen,
      letzterStatus, absenz.grund ?? null, absenz.entschuldigung ?? null, erstelltAm
    );
    for (const [status, rolle, zeitpunkt] of absenz.verlauf) {
      verlaufEinfuegen.run(absenz.id, status, rolle, zeitpunkt);
    }
  }
}

/** Fügt alle Testdaten in einer Transaktion ein: entweder alle oder gar keine. */
const fuegeTestdatenEin = db.transaction(() => {
  fuegeStammdatenEin();
  fuegeBenutzerEin();
  fuegeUnterrichtEin();
  fuegeAbsenzenEin();
});

const anzahlBenutzer = db.prepare('SELECT COUNT(*) AS anzahl FROM benutzer').get().anzahl;
if (anzahlBenutzer === 0) {
  fuegeTestdatenEin();
}

export default db;
