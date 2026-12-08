# Test von null

Datum: 08.12.2026 · Durchgeführt von Abu auf seinem Laptop, ausgewertet mit Claude (KI), siehe KI-Deklaration im README · Stand: `14fa1af`

Die Frage war: Lässt sich das Projekt nach der Anleitung im README frisch von GitHub holen und in höchstens 5 Minuten starten (Pflichtabgabe A02)? Und enthält es keine echten Daten oder Passwörter (A15)?

## Ablauf

Das Repository wurde in einen neuen, leeren Ordner geklont. Danach kamen genau die Befehle aus dem README. Rechner: Windows, Node.js v26.14.0. Node.js und Git waren schon installiert, ihre Installation ist nicht mitgemessen.

| Schritt | Befehl | Ergebnis |
|---|---|---|
| Start der Messung | – | 01:20:55 Uhr |
| Klonen | `git clone https://github.com/sma128041/WEB-Absenzentool.git` | 1000 Objekte, ohne Fehler |
| Pakete Backend | `npm install` in `backend/` | 67 Pakete in 17 Sekunden, 0 Sicherheitslücken |
| Pakete Frontend | `npm install` in `frontend/` | 15 Pakete in 1 Sekunde, 0 Sicherheitslücken |
| Alles installiert | – | 01:21:17 Uhr, also nach **22 Sekunden** |
| Tests Frontend | `npm test` in `frontend/` | 24 von 24 bestanden |
| Tests Backend | `npm test` in `backend/` | 16 von 16 bestanden |
| Backend starten | `npm run dev` in `backend/` | «Backend läuft auf http://localhost:3000», die Datenbank ist mit den Testdaten neu entstanden |
| Frontend starten | `npm run dev` in `frontend/` | Vite 8.3.5 bereit nach 433 Millisekunden, <http://localhost:5173/> |

Klonen und Installieren brauchten zusammen 22 Sekunden, das Starten nur einen Augenblick. Mit dem Einfügen der Befehle von Hand und den beiden Testläufen liefen beide Server um 01:24 Uhr, also rund 3 bis 4 Minuten nach dem Start der Messung. Erlaubt sind 5 Minuten.

### Warnung von npm beim Installieren

Im Backend zeigt `npm install` eine Warnung: `npm warn install-scripts … better-sqlite3@13.0.3 (install: node-gyp rebuild)`. Das ist kein Fehler. Die Datenbank-Bibliothek liefert fertige Dateien für Windows, macOS und Linux mit (Ordner `prebuilds` im Paket). Das genannte Skript braucht es darum nicht, und freigeben muss man nichts: Das Backend ist in der frischen Kopie ohne weitere Schritte gestartet. Der Hinweis steht jetzt auch im README bei «Pakete installieren».

## Kontrolle der frischen Kopie im Browser

Geprüft mit Claude im Browser (Chromium), in dieser Reihenfolge:

| Prüfung | Ergebnis |
|---|---|
| Testdaten beim ersten Start | ✅ 8 Personen, 12 Absenzen in allen 5 Status |
| Erster Besuch | ✅ angemeldet als Sandra Huber (Schulleitung), 12 Absenzen, Kennzahlen 2 / 3 / 30 |
| Jana Vogel (hat keine Absenzen) | ✅ «Noch keine Absenzen erfasst.», keine leere Tabelle, Kennzahlen 0 / 0 / 0 |
| Formular als Jana Vogel | ✅ nur «Im Voraus gemeldet», nur sie selbst, nur ihr Unterricht (LDS – 25B, WEB – 25B) |
| Jana meldet eine Absenz für gestern | ✅ abgelehnt, Meldung beim Feld Datum |
| Jana meldet eine Absenz für den 10.12.2026 | ✅ gespeichert und in ihrer Übersicht sichtbar |
| Anna Weber bestätigt die Meldung | ✅ Status «Entschuldigt», Verlauf mit 2 Einträgen |
| Anna Weber löscht die Absenz wieder | ✅ «Die Absenz wurde gelöscht.», danach wieder genau die 12 Testabsenzen, Jana hat wieder keine |

## Keine überflüssigen Dateien, keine echten Daten

Geprüft am Stand `14fa1af`:

- 75 Dateien. Nicht dabei sind `node_modules`, die Datenbank, `.env`-Dateien und Einstellungen des Editors (siehe `.gitignore`).
- Die Testdaten enthalten nur erfundene Personen mit Adressen auf `example.com`. Passwörter, Schlüssel oder Tokens gibt es nicht: Eine Suche über alle Dateien findet diese Wörter nur in Erklärungen («es gibt kein Passwort») und im leeren Feld `passwort_hash`.

## Was dieser Test nicht zeigt

- Getestet wurde auf Abus eigenem Laptop in einem neuen Ordner, nicht auf einem fremden Rechner. npm hatte die Pakete vielleicht schon im Zwischenspeicher. Auf einem anderen Rechner kann das Installieren darum länger dauern.
- Getestet wurde unter Windows mit Node.js 26 und in Chromium. macOS, Linux, Node.js 22 und Firefox sind nicht getestet.
- In alten Commits (31.10. bis 04.12.2026) stehen in früheren Testdaten noch echte Namen, in Commits vom 31.10. und 01.11.2026 auch ein Passwort im Klartext. Der aktuelle Stand ist sauber, die alten Commits bleiben aber in der Historie sichtbar.
