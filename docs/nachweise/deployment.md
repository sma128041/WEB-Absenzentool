# Deployment (Bonus X4)

Datum: 08.12.2026 · Durchgeführt von Abu (Konto bei Render, Deployment gestartet) mit Claude (KI: Vorbereitung und Tests), siehe KI-Deklaration im README · Stand: `6909e25`

**Adresse:** <https://absenzen-tool.onrender.com>

## Was gemacht wurde

| Schritt | Ergebnis |
|---|---|
| `backend/server.js` angepasst | liest den Port aus der Umgebungsvariable `PORT` (sonst 3000) und liefert den Ordner `frontend/dist` aus |
| `render.yaml` erstellt | ein Web Service `absenzen-tool` im kostenlosen Tarif, Region Frankfurt, Node.js 24.22.1, Build- und Start-Befehl, Prüfadresse `/api/health` |
| Lokal geprüft, vor dem Commit | `npm run build` auf Abus Laptop: 17 Module, 3 Seiten, fertig in 291 Millisekunden. Danach lief die ganze Anwendung nur mit dem Backend unter `http://localhost:3000`: 41 Prüfungen bestanden (Seiten, Dateien, API, Übersicht, bestätigen, löschen) |
| Bei Render veröffentlicht | 08.12.2026, 15:43 Uhr: Render hat `render.yaml` aus dem Repository gelesen und den Dienst erstellt. Nach rund 2 Minuten war die Seite erreichbar. [Screenshot von Render](deployment-render.png) |
| Veröffentlichte Seite geprüft | 48 Prüfungen bestanden, siehe unten. [Screenshot der Seite](deployment-seite.png) |

## Prüfung der veröffentlichten Seite

Geprüft mit Claude im Browser (Chromium) direkt auf <https://absenzen-tool.onrender.com>, am 08.12.2026 um 15:45 Uhr.

| Prüfung | Ergebnis |
|---|---|
| Seiten `/`, `/index.html`, `/erfassen.html`, `/detail.html?id=1` und `favicon.svg` | ✅ Antwort 200 mit dem richtigen Typ, über HTTPS |
| 6 Dateien unter `/assets` (JavaScript und CSS aus dem Build) | ✅ alle 200 |
| unbekannte Seite, unbekannte API-Adresse, API ohne Person | ✅ 404, 404 als JSON, 401 als JSON |
| Testdaten | ✅ 8 Personen, 12 Absenzen |
| Übersicht als Sandra Huber | ✅ 12 Zeilen, Kennzahlen 2 / 3 / 30, keine Fehlermeldung |
| Übersicht als Jana Vogel | ✅ «Noch keine Absenzen erfasst.», keine leere Tabelle, Kennzahlen 0 / 0 / 0 |
| Formular als Jana Vogel | ✅ nur «Im Voraus gemeldet», nur ihr Unterricht (LDS – 25B, WEB – 25B) |
| Absenz für gestern melden | ✅ abgelehnt, Meldung beim Feld Datum |
| Absenz für in zwei Tagen melden | ✅ gespeichert, Bestätigung in der Übersicht |
| Anna Weber bestätigt die Meldung | ✅ Status «Entschuldigt», Rückmeldung, Verlauf mit 2 Einträgen |
| Anna Weber löscht die Absenz wieder | ✅ Bestätigung, danach wieder genau die 12 Testabsenzen |
| Filter «Unentschuldigt» | ✅ 3 von 12 Absenzen |
| Detailseite mit unbekannter Nummer | ✅ Fehlermeldung |
| JavaScript-Fehler in den Seiten | ✅ keine |

## Beobachtung beim lokalen Test

Beim Test auf Abus Laptop lief das Backend noch mit `npm run dev` (`node --watch`). Es hat einmal von selbst neu gestartet, obwohl niemand eine Datei geändert hatte. Die Meldung im Terminal nannte die Datei `win32-x64.node` von better-sqlite3. Eine Anfrage in diesem Moment schlug fehl. Dasselbe war in der Nacht davor (08.12.2026, 01:41 Uhr) schon einmal direkt nach dem Start zu sehen. Darum steht im README beim Starten jetzt `npm start`. Damit läuft das Backend ohne Überwachung der Dateien, so wie bei Render.

## Grenzen

- Kostenloser Tarif: Die Seite schläft nach 15 Minuten ohne Besuch ein, der erste Aufruf danach dauert bis zu einer Minute (Angabe von Render, nicht selbst gemessen).
- Die Datenbank-Datei bleibt bei Render nicht erhalten. Nach jedem Neustart gelten wieder die Testdaten.
- Es gibt keine echte Anmeldung. Wer die Adresse kennt, kann die Testdaten ändern.
- Geprüft wurde in Chromium. Firefox ist nicht getestet.
- Das Konto bei Render gehört Abu. Ob Render spätere Commits von selbst übernimmt, ist nicht geprüft.
