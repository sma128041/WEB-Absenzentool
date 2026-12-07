// middleware/benutzer.js – findet heraus, wer die Anfrage schickt (simulierte Anmeldung ohne Passwort).

import db from '../db.js';

/**
 * Liest die Person aus dem Header X-Benutzer-Id und legt sie auf req.benutzer.
 * Ohne gültige Person antwortet die Middleware mit 401.
 * @param {import('express').Request} req - die Anfrage
 * @param {import('express').Response} res - die Antwort
 * @param {import('express').NextFunction} next - ruft die nächste Funktion auf
 */
export function ladeBenutzer(req, res, next) {
  const id = Number(req.get('X-Benutzer-Id'));

  const benutzer = Number.isInteger(id)
    ? db.prepare('SELECT id, vorname, nachname, rolle, klasse_id FROM benutzer WHERE id = ?').get(id)
    : undefined;

  if (benutzer === undefined) {
    return res.status(401).json({ fehler: 'Bitte zuerst eine Person auswählen.' });
  }

  req.benutzer = benutzer;
  next();
}
