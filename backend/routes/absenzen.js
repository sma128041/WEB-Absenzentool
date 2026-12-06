import { STARTSTATUS, STATUS, ROLLE, UEBERGAENGE, MIN_BEGRUENDUNG } from '../konstanten.js';
import { Router } from "express";
import db from "../db.js";

const router = Router();

// GET /api/absenzen – alle Absenzen mit Name und Fach, neueste zuerst
router.get('/', (req, res) => {
  const absenzen = db.prepare(`
    SELECT absenzen.*, benutzer.vorname, benutzer.nachname, faecher.fach, unterricht.fach_id
    FROM absenzen
    JOIN benutzer   ON absenzen.student_id    = benutzer.id
    JOIN unterricht ON absenzen.unterricht_id = unterricht.id
    JOIN faecher    ON unterricht.fach_id     = faecher.id
    ORDER BY absenzen.datum DESC
  `).all();
  res.json(absenzen);
});
// GET /api/absenzen/:id – eine Absenz mit Name, Fach, Klasse und Verlauf
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);

  const absenz = Number.isInteger(id)
    ? db.prepare(`
        SELECT absenzen.*, benutzer.vorname, benutzer.nachname,
               faecher.fach, unterricht.fach_id, klassen.klasse
        FROM absenzen
        JOIN benutzer   ON absenzen.student_id    = benutzer.id
        JOIN unterricht ON absenzen.unterricht_id = unterricht.id
        JOIN faecher    ON unterricht.fach_id     = faecher.id
        JOIN klassen    ON unterricht.klasse_id   = klassen.id
        WHERE absenzen.id = ?
      `).get(id)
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
 * Prüft die Eingaben für eine neue Absenz.
 * @param {Object} daten - der Body der Anfrage
 * @returns {string|null} Fehlermeldung oder null, wenn alles stimmt
 */
function pruefeAbsenz(daten) {
  const { studentId, unterrichtId, datum, lektionen, status } = daten;

  if (!Number.isInteger(studentId) || !Number.isInteger(unterrichtId)) {
    return 'Bitte eine Person und einen Unterricht auswählen.';
  }
  if (typeof datum !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(datum)) {
    return 'Bitte ein gültiges Datum eingeben.';
  }
  if (!Number.isInteger(lektionen) || lektionen < 1 || lektionen > 10) {
    return 'Die Anzahl Lektionen muss zwischen 1 und 10 liegen.';
  }
  if (!(status in STARTSTATUS)) {
    return 'Eine neue Absenz kann nur gemeldet oder unentschuldigt sein.';
  }
  return null;
}

// POST /api/absenzen – neue Absenz erfassen
router.post('/', (req, res) => {
  // 1. Eingaben prüfen
  const fehler = pruefeAbsenz(req.body);
  if (fehler !== null) {
    return res.status(400).json({ fehler });
  }

  const { studentId, unterrichtId, datum, lektionen, status, grund } = req.body;

  // 2. Prüfen, ob die Person in der Klasse dieses Unterrichts ist
  const passt = db.prepare(`
    SELECT benutzer.id FROM benutzer
    JOIN unterricht ON unterricht.klasse_id = benutzer.klasse_id
    WHERE benutzer.id = ? AND benutzer.rolle = 'studierende' AND unterricht.id = ?
  `).get(studentId, unterrichtId);

  if (passt === undefined) {
    return res.status(400).json({ fehler: 'Diese Person besucht diesen Unterricht nicht.' });
  }

  // 3. Absenz und ersten Verlaufseintrag gemeinsam speichern
  const speichern = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO absenzen (student_id, unterricht_id, datum, lektionen, status, grund)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(studentId, unterrichtId, datum, lektionen, status, grund ?? null);

    db.prepare('INSERT INTO verlauf (absenz_id, status, rolle) VALUES (?, ?, ?)')
      .run(result.lastInsertRowid, status, STARTSTATUS[status]);

    return result.lastInsertRowid;
  });

  // 4. Ausführen, Fehler abfangen, neue Absenz zurückgeben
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
export default router;