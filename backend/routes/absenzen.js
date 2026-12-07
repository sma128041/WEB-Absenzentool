import { STARTSTATUS, STATUS, ROLLE, UEBERGAENGE, MIN_BEGRUENDUNG, LEKTIONEN } from '../konstanten.js';
import { Router } from "express";
import db from "../db.js";

const router = Router();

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
 * Prüft die Eingaben für eine Absenz (gleiche Regeln wie frontend/src/js/validierung.js).
 * @param {Object} daten - der Body der Anfrage
 * @returns {{fehler: string, feld: string}|null} Fehlermeldung mit betroffenem Feld, oder null
 */
function pruefeAbsenz(daten) {
  const { studentId, unterrichtId, datum, lektionen, status } = daten;

  if (!Number.isInteger(studentId) || studentId < 1) {
    return { fehler: 'Bitte eine Person auswählen.', feld: 'studentId' };
  }
  if (!Number.isInteger(unterrichtId) || unterrichtId < 1) {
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
  return null;
}

// POST /api/absenzen – neue Absenz erfassen oder melden
router.post('/', (req, res) => {
  const person = req.benutzer;

  // 1. Die Schulleitung darf keine Absenzen anlegen
  if (person.rolle === ROLLE.SCHULLEITUNG) {
    return res.status(403).json({ fehler: 'Die Schulleitung kann keine Absenzen erfassen.' });
  }

  // 2. Eingaben prüfen
  const pruefFehler = pruefeAbsenz(req.body ?? {});
  if (pruefFehler !== null) {
    return res.status(400).json(pruefFehler);
  }

  const { studentId, unterrichtId, datum, lektionen, status, grund } = req.body;

  // 3. Darf diese Rolle diesen Startstatus setzen? (Studierende melden, Dozierende erfassen)
  if (STARTSTATUS[status] !== person.rolle) {
    return res.status(403).json({ fehler: 'Mit deiner Rolle kannst du diesen Status nicht setzen.' });
  }

  // 4. Studierende nur für sich selbst, Dozierende nur im eigenen Unterricht
  if (person.rolle === ROLLE.STUDIERENDE && studentId !== person.id) {
    return res.status(403).json({ fehler: 'Du kannst nur für dich selbst eine Absenz melden.' });
  }
  if (person.rolle === ROLLE.DOZIERENDE) {
    const eigener = db.prepare(
      'SELECT id FROM unterricht WHERE id = ? AND dozierende_id = ?'
    ).get(unterrichtId, person.id);
    if (eigener === undefined) {
      return res.status(403).json({ fehler: 'Du kannst nur in deinem eigenen Unterricht Absenzen erfassen.' });
    }
  }

  // 5. Prüfen, ob die Person in der Klasse dieses Unterrichts ist
  const passt = db.prepare(`
    SELECT benutzer.id FROM benutzer
    JOIN unterricht ON unterricht.klasse_id = benutzer.klasse_id
    WHERE benutzer.id = ? AND benutzer.rolle = 'studierende' AND unterricht.id = ?
  `).get(studentId, unterrichtId);

  if (passt === undefined) {
    return res.status(400).json({ fehler: 'Diese Person besucht diesen Unterricht nicht.' });
  }

  // 6. Absenz und ersten Verlaufseintrag gemeinsam speichern
  const speichern = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO absenzen (student_id, unterricht_id, datum, lektionen, status, grund)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(studentId, unterrichtId, datum, lektionen, status, grund ?? null);

    db.prepare('INSERT INTO verlauf (absenz_id, status, rolle) VALUES (?, ?, ?)')
      .run(result.lastInsertRowid, status, person.rolle);

    return result.lastInsertRowid;
  });

  // 7. Ausführen, Fehler abfangen, neue Absenz zurückgeben
  try {
    const neueId = speichern();
    const neueAbsenz = db.prepare('SELECT * FROM absenzen WHERE id = ?').get(neueId);
    res.status(201).json(neueAbsenz);
  } catch (dbFehler) {
    if (dbFehler.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ fehler: 'Für diese Person ist an diesem Tag in diesem Unterricht schon eine Absenz erfasst.' });
    }
    res.status(500).json({ fehler: 'Die Absenz konnte nicht gespeichert werden.' });
  }
});

// PATCH /api/absenzen/:id/status – Status ändern (entschuldigen, beurteilen, bestätigen)
router.patch('/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const { status: neuerStatus, begruendung } = req.body ?? {};

  // 1. Absenz laden (mit der Dozierenden des Unterrichts)
  const absenz = Number.isInteger(id)
    ? db.prepare(`
        SELECT absenzen.*, unterricht.dozierende_id
        FROM absenzen
        JOIN unterricht ON absenzen.unterricht_id = unterricht.id
        WHERE absenzen.id = ?
      `).get(id)
    : undefined;

  if (absenz === undefined) {
    return res.status(404).json({ fehler: 'Diese Absenz gibt es nicht.' });
  }

  // 2. Ist der Übergang erlaubt?
  const erlaubteRolle = UEBERGAENGE[absenz.status]?.[neuerStatus];
  if (erlaubteRolle === undefined) {
    return res.status(400).json({ fehler: 'Dieser Statuswechsel ist nicht erlaubt.' });
  }

  // 3. Darf diese Person das? (richtige Rolle und die eigene Absenz bzw. der eigene Unterricht)
  const person = req.benutzer;
  const istBetroffen = person.rolle === ROLLE.STUDIERENDE
    ? absenz.student_id === person.id
    : absenz.dozierende_id === person.id;

  if (person.rolle !== erlaubteRolle || !istBetroffen) {
    return res.status(403).json({ fehler: 'Du darfst diesen Statuswechsel nicht durchführen.' });
  }

  // 4. Beim Entschuldigen: Begründung prüfen
  let neueEntschuldigung = absenz.entschuldigung;
  if (neuerStatus === STATUS.EINGEREICHT) {
    if (typeof begruendung !== 'string' || begruendung.trim().length < MIN_BEGRUENDUNG) {
      return res.status(400).json({
        fehler: `Die Begründung muss mindestens ${MIN_BEGRUENDUNG} Zeichen lang sein.`,
        feld: 'begruendung',
      });
    }
    neueEntschuldigung = begruendung.trim();
  }

  // 5. Status und Verlaufseintrag gemeinsam speichern
  const speichern = db.transaction(() => {
    db.prepare('UPDATE absenzen SET status = ?, entschuldigung = ? WHERE id = ?')
      .run(neuerStatus, neueEntschuldigung, id);
    db.prepare('INSERT INTO verlauf (absenz_id, status, rolle) VALUES (?, ?, ?)')
      .run(id, neuerStatus, person.rolle);
  });

  try {
    speichern();
    res.json(db.prepare('SELECT * FROM absenzen WHERE id = ?').get(id));
  } catch (dbFehler) {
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
  const id = Number(idText);

  const absenz = Number.isInteger(id)
    ? db.prepare(`
        SELECT absenzen.*, unterricht.dozierende_id
        FROM absenzen
        JOIN unterricht ON absenzen.unterricht_id = unterricht.id
        WHERE absenzen.id = ?
      `).get(id)
    : undefined;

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
  });
  if (pruefFehler !== null) {
    return res.status(400).json(pruefFehler);
  }

  try {
    db.prepare('UPDATE absenzen SET datum = ?, lektionen = ?, grund = ? WHERE id = ?')
      .run(datum, lektionen, grund ?? null, absenz.id);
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
  } catch (dbFehler) {
    res.status(500).json({ fehler: 'Die Absenz konnte nicht gelöscht werden.' });
  }
});

export default router;