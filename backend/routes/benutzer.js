// routes/benutzer.js – Adresse /api/benutzer: Personen für «Angemeldet als» und das Formular.

import { Router } from 'express';
import db from '../db.js';
import { ROLLE } from '../konstanten.js';

const router = Router();
const ERLAUBTE_ROLLEN = Object.values(ROLLE);

// GET /api/benutzer            → alle Benutzer
// GET /api/benutzer?rolle=...  → nur Benutzer dieser Rolle
router.get('/', (req, res) => {
  const { rolle } = req.query;

  if (rolle !== undefined && !ERLAUBTE_ROLLEN.includes(rolle)) {
    return res.status(400).json({ fehler: 'Bitte eine gültige Rolle angeben.' });
  }

  // Ohne Rolle alle Personen, mit Rolle nur die Personen dieser Rolle
  const filter = rolle === undefined
    ? { sql: '1 = 1', parameter: [] }
    : { sql: 'rolle = ?', parameter: [rolle] };

  const benutzer = db.prepare(`
    SELECT id, vorname, nachname, vorname || ' ' || nachname AS vollerName, rolle
    FROM benutzer
    WHERE ${filter.sql}
    ORDER BY nachname, vorname
  `).all(...filter.parameter);

  res.json(benutzer);
});

export default router;
