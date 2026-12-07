// routes/unterricht.js – Adresse /api/unterricht: der Unterricht, den die angemeldete Person sehen darf.

import { Router } from 'express';
import db from '../db.js';
import { ROLLE } from '../konstanten.js';

const router = Router();

/**
 * Liefert die SQL-Bedingung, welchen Unterricht eine Person sehen darf.
 * @param {{id: number, rolle: string, klasse_id: number|null}} person - die angemeldete Person
 * @returns {{sql: string, parameter: number[]}} Bedingung und Werte für die Platzhalter
 */
function sichtbarerUnterricht(person) {
  if (person.rolle === ROLLE.STUDIERENDE) {
    return { sql: 'unterricht.klasse_id = ?', parameter: [person.klasse_id] };
  }
  if (person.rolle === ROLLE.DOZIERENDE) {
    return { sql: 'unterricht.dozierende_id = ?', parameter: [person.id] };
  }
  return { sql: '1 = 1', parameter: [] };
}

// GET /api/unterricht – Unterricht der angemeldeten Person mit lesbarem Namen, z. B. "WEB – 25A"
router.get('/', (req, res) => {
  const filter = sichtbarerUnterricht(req.benutzer);
  const unterricht = db.prepare(`
    SELECT unterricht.id, faecher.fach || ' – ' || klassen.klasse AS name
    FROM unterricht
    JOIN faecher ON unterricht.fach_id   = faecher.id
    JOIN klassen ON unterricht.klasse_id = klassen.id
    WHERE ${filter.sql}
    ORDER BY faecher.fach, klassen.klasse
  `).all(...filter.parameter);
  res.json(unterricht);
});

export default router;
