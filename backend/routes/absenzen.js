import { STARTSTATUS, STATUS, ROLLE, UEBERGAENGE, MIN_BEGRUENDUNG, MAX_TEXTLAENGE, LEKTIONEN } from '../konstanten.js';
import { Router } from "express";
import db from "../db.js";

const router = Router();

// SQL-Ausdruck für «jetzt» in der lokalen Zeit des Servers.
// CURRENT_TIMESTAMP von SQLite wäre Weltzeit (UTC), also in der Schweiz 1 bis 2 Stunden zu früh.
const JETZT = "datetime('now', 'localtime')";

/**
 * Liefert die SQL-Bedingung, welche Absenzen eine Person sehen darf.
 * @param {{id: number, rolle: string}} benutzer - die angemeldete Person
 * @returns {{sql: string, parameter: number[]}} Bedingung und Werte für die Platzhalter
 */
function sichtbarkeit(benutzer) {
  if (benutzer.rolle === ROLLE.STUDIERENDE) {
    return { sql: 'absenzen.student_id = ?', parameter: [benutzer.id] };
  }
  if (benutzer.rolle === ROLLE.DOZIERENDE) {
    return { sql: 'unterricht.dozierende_id = ?', parameter: [benutzer.id] };
  }
  return { sql: '1 = 1', parameter: [] };
}

// GET /api/absenzen – Absenzen, die die angemeldete Person sehen darf, neueste zuerst
router.get('/', (req, res) => {
  const filter = sichtbarkeit(req.benutzer);
  const absenzen = db.prepare(`
    SELECT absenzen.*, benutzer.vorname, benutzer.nachname, faecher.fach, unterricht.fach_id
    FROM absenzen
    JOIN benutzer   ON absenzen.student_id    = benutzer.id
    JOIN unterricht ON absenzen.unterricht_id = unterricht.id
    JOIN faecher    ON unterricht.fach_id     = faecher.id
    WHERE ${filter.sql}
    ORDER BY absenzen.datum DESC
  `).all(...filter.parameter);
  res.json(absenzen);
});

// GET /api/absenzen/:id – eine Absenz mit Name, Fach, Klasse und Verlauf
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const filter = sichtbarkeit(req.benutzer);

  const absenz = Number.isInteger(id)
  ? db.prepare(`
      SELECT absenzen.*, benutzer.vorname, benutzer.nachname,
             faecher.fach, unterricht.fach_id, klassen.klasse,
             unterricht.dozierende_id
      FROM absenzen
      JOIN benutzer   ON absenzen.student_id    = benutzer.id
      JOIN unterricht ON absenzen.unterricht_id = unterricht.id
      JOIN faecher    ON unterricht.fach_id     = faecher.id
      JOIN klassen    ON unterricht.klasse_id   = klassen.id
      WHERE absenzen.id = ? AND ${filter.sql}
    `).get(id, ...filter.parameter)
  : undefined;

  if (absenz === undefined) {
    return res.status(404).json({ fehler: 'Diese Absenz gibt es nicht.' });
  }

  absenz.verlauf = db.prepare(`
    SELECT status, rolle, zeitpunkt
    FROM verlauf
    WHERE absenz_id = ?
    ORDER BY zeitpunkt, id
  `).all(id);

  res.json(absenz);
});

/**
 * Liefert das heutige Datum des Servers im Format JJJJ-MM-TT (lokale Zeitzone).
 * @returns {string} z. B. "2026-12-07"
 */
function heutigesDatum() {
  const jetzt = new Date();
  jetzt.setMinutes(jetzt.getMinutes() - jetzt.getTimezoneOffset());
  return jetzt.toISOString().slice(0, 10);
}

/**
 * Prüft, ob ein Text ein echtes Datum im Format JJJJ-MM-TT ist (z. B. nicht der 30. Februar).
 * @param {unknown} datum - der Wert aus der Anfrage
 * @returns {boolean} true, wenn das Datum gültig ist
 */
function istGueltigesDatum(datum) {
  if (typeof datum !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(datum)) {
    return false;
  }
  const zeitpunkt = new Date(`${datum}T00:00:00Z`);
  return !Number.isNaN(zeitpunkt.getTime()) && zeitpunkt.toISOString().startsWith(datum);
}

/**
 * Prüft, ob ein Wert eine gültige ID ist (ganze Zahl ab 1).
 * @param {unknown} wert - der Wert aus der Anfrage
 * @returns {boolean} true, wenn der Wert eine gültige ID ist
 */
function istGueltigeId(wert) {
  return Number.isInteger(wert) && wert >= 1;
}

/**
 * Prüft einen freiwilligen Text wie den Grund: er darf fehlen, sonst muss er ein Text
 * mit höchstens MAX_TEXTLAENGE Zeichen sein.
 * @param {unknown} wert - der Wert aus der Anfrage
 * @returns {boolean} true, wenn der Wert in Ordnung ist
 */
function istGueltigerFreitext(wert) {
  if (wert === undefined || wert === null) {
    return true;
  }
  return typeof wert === 'string' && wert.trim().length <= MAX_TEXTLAENGE;
}

/**
 * Entfernt Leerzeichen am Rand eines freiwilligen Textes. Ein leerer Text wird zu null.
 * @param {string|null|undefined} wert - der geprüfte Text
 * @returns {string|null} der bereinigte Text oder null
 */
function bereinigeText(wert) {
  const text = (wert ?? '').trim();
  return text === '' ? null : text;
}

/**
 * Prüft die Eingaben für eine Absenz (gleiche Regeln wie frontend/src/js/validierung.js).
 * @param {Object} daten - der Body der Anfrage
 * @returns {{fehler: string, feld: string}|null} Fehlermeldung mit betroffenem Feld, oder null
 */
function pruefeAbsenz(daten) {
  const { studentId, unterrichtId, datum, lektionen, status, grund } = daten;

  if (!istGueltigeId(studentId)) {
    return { fehler: 'Bitte eine Person auswählen.', feld: 'studentId' };
  }
  if (!istGueltigeId(unterrichtId)) {
    return { fehler: 'Bitte einen Unterricht auswählen.', feld: 'unterrichtId' };
  }
  if (!istGueltigesDatum(datum)) {
    return { fehler: 'Bitte ein gültiges Datum eingeben.', feld: 'datum' };
  }
  if (!Number.isInteger(lektionen) || lektionen < LEKTIONEN.MIN || lektionen > LEKTIONEN.MAX) {
    return { fehler: `Die Anzahl Lektionen muss zwischen ${LEKTIONEN.MIN} und ${LEKTIONEN.MAX} liegen.`, feld: 'lektionen' };
  }
  if (!(status in STARTSTATUS)) {
    return { fehler: 'Eine neue Absenz kann nur gemeldet oder unentschuldigt sein.', feld: 'status' };
  }
  if (status === STATUS.GEMELDET && datum < heutigesDatum()) {
    return { fehler: 'Im Voraus melden geht nur für heute oder ein späteres Datum.', feld: 'datum' };
  }
  if (!istGueltigerFreitext(grund)) {
    return { fehler: `Der Grund muss ein Text mit höchstens ${MAX_TEXTLAENGE} Zeichen sein.`, feld: 'grund' };
  }
  return null;
}

/**
 * Prüft, ob die Person diese neue Absenz anlegen darf (Rolle, eigene Person, eigener Unterricht,
 * passende Klasse). Die Eingaben müssen vorher mit pruefeAbsenz geprüft sein.
 * @param {{id: number, rolle: string}} person - die angemeldete Person
 * @param {Object} daten - der geprüfte Body der Anfrage
 * @returns {{httpStatus: number, fehler: string}|null} der Fehler oder null, wenn alles passt
 */
function pruefeNeueAbsenz(person, daten) {
  const { studentId, unterrichtId, status } = daten;

  // Studierende melden, Dozierende erfassen (die Schulleitung darf beides nicht)
  if (STARTSTATUS[status] !== person.rolle) {
    return { httpStatus: 403, fehler: 'Mit deiner Rolle kannst du diesen Status nicht setzen.' };
  }
  if (person.rolle === ROLLE.STUDIERENDE && studentId !== person.id) {
    return { httpStatus: 403, fehler: 'Du kannst nur für dich selbst eine Absenz melden.' };
  }
  if (person.rolle === ROLLE.DOZIERENDE) {
    const eigener = db.prepare('SELECT id FROM unterricht WHERE id = ? AND dozierende_id = ?')
      .get(unterrichtId, person.id);
    if (eigener === undefined) {
      return { httpStatus: 403, fehler: 'Du kannst nur in deinem eigenen Unterricht Absenzen erfassen.' };
    }
  }

  // Ist die Person in der Klasse dieses Unterrichts?
  const passt = db.prepare(`
    SELECT benutzer.id FROM benutzer
    JOIN unterricht ON unterricht.klasse_id = benutzer.klasse_id
    WHERE benutzer.id = ? AND benutzer.rolle = ? AND unterricht.id = ?
  `).get(studentId, ROLLE.STUDIERENDE, unterrichtId);

  if (passt === undefined) {
    return { httpStatus: 400, fehler: 'Diese Person besucht diesen Unterricht nicht.' };
  }
  return null;
}

/**
 * Speichert eine neue Absenz und den ersten Verlaufseintrag in einer Transaktion.
 * @param {Object} daten - der geprüfte Body der Anfrage
 * @param {string} rolle - Rolle der Person, die die Absenz anlegt (für den Verlauf)
 * @returns {number} die ID der neuen Absenz
 */
const speichereNeueAbsenz = db.transaction((daten, rolle) => {
  const { studentId, unterrichtId, datum, lektionen, status, grund } = daten;
  const result = db.prepare(`
    INSERT INTO absenzen (student_id, unterricht_id, datum, lektionen, status, grund, erstellt_am)
    VALUES (?, ?, ?, ?, ?, ?, ${JETZT})
  `).run(studentId, unterrichtId, datum, lektionen, status, bereinigeText(grund));

  db.prepare(`INSERT INTO verlauf (absenz_id, status, rolle, zeitpunkt) VALUES (?, ?, ?, ${JETZT})`)
    .run(result.lastInsertRowid, status, rolle);

  return result.lastInsertRowid;
});

// POST /api/absenzen – neue Absenz erfassen oder melden
router.post('/', (req, res) => {
  const person = req.benutzer;
  const daten = req.body ?? {};

  if (person.rolle === ROLLE.SCHULLEITUNG) {
    return res.status(403).json({ fehler: 'Die Schulleitung kann keine Absenzen erfassen.' });
  }

  const pruefFehler = pruefeAbsenz(daten);
  if (pruefFehler !== null) {
    return res.status(400).json(pruefFehler);
  }

  const berechtigung = pruefeNeueAbsenz(person, daten);
  if (berechtigung !== null) {
    return res.status(berechtigung.httpStatus).json({ fehler: berechtigung.fehler });
  }

  try {
    const neueId = speichereNeueAbsenz(daten, person.rolle);
    res.status(201).json(db.prepare('SELECT * FROM absenzen WHERE id = ?').get(neueId));
  } catch (dbFehler) {
    if (dbFehler.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ fehler: 'Für diese Person ist an diesem Tag in diesem Unterricht schon eine Absenz erfasst.' });
    }
    res.status(500).json({ fehler: 'Die Absenz konnte nicht gespeichert werden.' });
  }
});

/**
 * Lädt eine Absenz mit der ID der Dozierenden ihres Unterrichts.
 * @param {string} idText - die ID aus der Adresse
 * @returns {Object|undefined} die Absenz, oder undefined, wenn es sie nicht gibt
 */
function ladeAbsenzMitDozierende(idText) {
  const id = Number(idText);
  if (!Number.isInteger(id)) {
    return undefined;
  }
  return db.prepare(`
    SELECT absenzen.*, unterricht.dozierende_id
    FROM absenzen
    JOIN unterricht ON absenzen.unterricht_id = unterricht.id
    WHERE absenzen.id = ?
  `).get(id);
}

/**
 * Prüft die Begründung beim Entschuldigen: ein Text mit MIN_BEGRUENDUNG bis MAX_TEXTLAENGE Zeichen.
 * @param {unknown} begruendung - der Wert aus der Anfrage
 * @returns {{httpStatus: number, fehler: string, feld: string}|null} der Fehler oder null
 */
function pruefeBegruendung(begruendung) {
  const laenge = typeof begruendung === 'string' ? begruendung.trim().length : 0;
  let fehler = null;

  if (laenge < MIN_BEGRUENDUNG) {
    fehler = `Die Begründung muss mindestens ${MIN_BEGRUENDUNG} Zeichen lang sein.`;
  } else if (laenge > MAX_TEXTLAENGE) {
    fehler = `Die Begründung darf höchstens ${MAX_TEXTLAENGE} Zeichen lang sein.`;
  }
  return fehler === null ? null : { httpStatus: 400, fehler, feld: 'begruendung' };
}

/**
 * Prüft einen Statuswechsel: erlaubter Übergang, richtige Rolle, eigene Absenz bzw. eigener
 * Unterricht und beim Entschuldigen eine Begründung mit passender Länge.
 * @param {Object} absenz - die Absenz mit dozierende_id
 * @param {{id: number, rolle: string}} person - die angemeldete Person
 * @param {string} neuerStatus - der gewünschte Status
 * @param {unknown} begruendung - die Begründung (nur beim Entschuldigen nötig)
 * @returns {{httpStatus: number, fehler: string, feld?: string}|null} der Fehler oder null
 */
function pruefeStatuswechsel(absenz, person, neuerStatus, begruendung) {
  const erlaubteRolle = UEBERGAENGE[absenz.status]?.[neuerStatus];
  if (erlaubteRolle === undefined) {
    return { httpStatus: 400, fehler: 'Dieser Statuswechsel ist nicht erlaubt.' };
  }

  const istBetroffen = person.rolle === ROLLE.STUDIERENDE
    ? absenz.student_id === person.id
    : absenz.dozierende_id === person.id;
  if (person.rolle !== erlaubteRolle || !istBetroffen) {
    return { httpStatus: 403, fehler: 'Du darfst diesen Statuswechsel nicht durchführen.' };
  }

  return neuerStatus === STATUS.EINGEREICHT ? pruefeBegruendung(begruendung) : null;
}

/**
 * Speichert den neuen Status und den Verlaufseintrag in einer Transaktion.
 * @param {number} id - die ID der Absenz
 * @param {string} neuerStatus - der neue Status
 * @param {string|null} entschuldigung - die (evtl. neue) Entschuldigung
 * @param {string} rolle - Rolle der Person, die den Status ändert
 */
const speichereStatus = db.transaction((id, neuerStatus, entschuldigung, rolle) => {
  db.prepare('UPDATE absenzen SET status = ?, entschuldigung = ? WHERE id = ?')
    .run(neuerStatus, entschuldigung, id);
  db.prepare(`INSERT INTO verlauf (absenz_id, status, rolle, zeitpunkt) VALUES (?, ?, ?, ${JETZT})`)
    .run(id, neuerStatus, rolle);
});

// PATCH /api/absenzen/:id/status – Status ändern (entschuldigen, beurteilen, bestätigen)
router.patch('/:id/status', (req, res) => {
  const { status: neuerStatus, begruendung } = req.body ?? {};
  const absenz = ladeAbsenzMitDozierende(req.params.id);
  if (absenz === undefined) {
    return res.status(404).json({ fehler: 'Diese Absenz gibt es nicht.' });
  }

  const pruefFehler = pruefeStatuswechsel(absenz, req.benutzer, neuerStatus, begruendung);
  if (pruefFehler !== null) {
    const { httpStatus, ...antwort } = pruefFehler;
    return res.status(httpStatus).json(antwort);
  }

  const entschuldigung = neuerStatus === STATUS.EINGEREICHT ? begruendung.trim() : absenz.entschuldigung;
  try {
    speichereStatus(absenz.id, neuerStatus, entschuldigung, req.benutzer.rolle);
    res.json(db.prepare('SELECT * FROM absenzen WHERE id = ?').get(absenz.id));
  } catch {
    res.status(500).json({ fehler: 'Der Status konnte nicht gespeichert werden.' });
  }
});

/**
 * Lädt eine Absenz zum Ändern oder Löschen und prüft, ob die Person das darf.
 * @param {string} idText - die ID aus der Adresse
 * @param {{id: number, rolle: string}} person - die angemeldete Person
 * @returns {{absenz?: Object, httpStatus?: number, fehler?: string}} die Absenz oder der Fehler
 */
function ladeAenderbareAbsenz(idText, person) {
  const absenz = ladeAbsenzMitDozierende(idText);

  if (absenz === undefined) {
    return { httpStatus: 404, fehler: 'Diese Absenz gibt es nicht.' };
  }
  if (person.rolle !== ROLLE.DOZIERENDE || absenz.dozierende_id !== person.id) {
    return { httpStatus: 403, fehler: 'Nur die Dozierenden des Unterrichts dürfen das.' };
  }
  return { absenz };
}

// PUT /api/absenzen/:id – Datum, Lektionen und Grund einer unentschuldigten Absenz ändern
router.put('/:id', (req, res) => {
  const { absenz, httpStatus, fehler } = ladeAenderbareAbsenz(req.params.id, req.benutzer);
  if (absenz === undefined) {
    return res.status(httpStatus).json({ fehler });
  }

  if (absenz.status !== STATUS.UNENTSCHULDIGT) {
    return res.status(400).json({ fehler: 'Nur unentschuldigte Absenzen können bearbeitet werden.' });
  }

  const { datum, lektionen, grund } = req.body ?? {};

  // Dieselben Prüfungen wie beim Erfassen, Person, Unterricht und Status bleiben gleich
  const pruefFehler = pruefeAbsenz({
    studentId: absenz.student_id,
    unterrichtId: absenz.unterricht_id,
    status: absenz.status,
    datum,
    lektionen,
    grund,
  });
  if (pruefFehler !== null) {
    return res.status(400).json(pruefFehler);
  }

  try {
    db.prepare('UPDATE absenzen SET datum = ?, lektionen = ?, grund = ? WHERE id = ?')
      .run(datum, lektionen, bereinigeText(grund), absenz.id);
    res.json(db.prepare('SELECT * FROM absenzen WHERE id = ?').get(absenz.id));
  } catch (dbFehler) {
    if (dbFehler.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ fehler: 'Für diese Person ist an diesem Tag in diesem Unterricht schon eine Absenz erfasst.' });
    }
    res.status(500).json({ fehler: 'Die Absenz konnte nicht gespeichert werden.' });
  }
});

// DELETE /api/absenzen/:id – Absenz samt Verlauf löschen
router.delete('/:id', (req, res) => {
  const { absenz, httpStatus, fehler } = ladeAenderbareAbsenz(req.params.id, req.benutzer);
  if (absenz === undefined) {
    return res.status(httpStatus).json({ fehler });
  }

  try {
    db.prepare('DELETE FROM absenzen WHERE id = ?').run(absenz.id);
    res.json({ geloescht: true, id: absenz.id });
  } catch {
    res.status(500).json({ fehler: 'Die Absenz konnte nicht gelöscht werden.' });
  }
});

export default router;
