// server.js – Einstiegspunkt des Backends: startet Express, bindet die Routen ein und
// sorgt dafür, dass auch Fehler als JSON beantwortet werden. Beim Deployment liefert
// es zusätzlich das gebaute Frontend aus.

import { resolve } from 'node:path';
import express from 'express';
import faecherRouter from './routes/faecher.js';
import absenzenRouter from './routes/absenzen.js';
import benutzerRouter from './routes/benutzer.js';
import unterrichtRouter from './routes/unterricht.js';
import klassenRouter from './routes/klassen.js';
import { ladeBenutzer } from './middleware/benutzer.js';

const app = express();
// Beim Deployment gibt der Anbieter den Port in der Umgebungsvariable PORT vor, sonst gilt 3000
const PORT = process.env.PORT || 3000;
// Ordner mit dem gebauten Frontend. Er entsteht mit «npm run build» im Ordner frontend.
const FRONTEND_ORDNER = resolve(import.meta.dirname, '../frontend/dist');

app.use(express.json());
app.use('/api/faecher', faecherRouter);
app.use('/api/absenzen', ladeBenutzer, absenzenRouter);
app.use('/api/benutzer', benutzerRouter);
app.use('/api/unterricht', ladeBenutzer, unterrichtRouter);
app.use('/api/klassen', klassenRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Unbekannte API-Adresse: Antwort als JSON statt als HTML-Fehlerseite
app.use('/api', (req, res) => {
  res.status(404).json({ fehler: 'Diese Adresse gibt es nicht.' });
});

// Deployment: Das Backend liefert auch das gebaute Frontend aus. Beim Entwickeln gibt es
// den Ordner nicht. Dann passiert hier nichts, und das Frontend kommt wie bisher von Vite.
app.use(express.static(FRONTEND_ORDNER));

/**
 * Fängt Fehler aus allen Routen ab und antwortet mit JSON statt mit einer HTML-Fehlerseite.
 * Eine Anfrage, die nicht gelesen werden kann (zum Beispiel ungültiges JSON), ergibt den
 * Status 4xx, alles andere 500. Express erkennt diese Funktion an ihren vier Parametern.
 * @param {Error & {status?: number}} fehler - der aufgetretene Fehler
 * @param {import('express').Request} req - die Anfrage
 * @param {import('express').Response} res - die Antwort
 * @param {import('express').NextFunction} next - gibt den Fehler weiter, falls schon geantwortet wurde
 */
function behandleFehler(fehler, req, res, next) {
  if (res.headersSent) {
    return next(fehler);
  }

  const istEingabefehler = Number.isInteger(fehler.status) && fehler.status >= 400 && fehler.status < 500;
  if (!istEingabefehler) {
    console.error(fehler);
  }
  res.status(istEingabefehler ? fehler.status : 500).json({
    fehler: istEingabefehler
      ? 'Die Anfrage konnte nicht gelesen werden (zum Beispiel ungültiges JSON).'
      : 'Auf dem Server ist ein Fehler passiert.',
  });
}

app.use(behandleFehler);

app.listen(PORT, () => {
  console.log(`Backend läuft auf http://localhost:${PORT}`);
});
