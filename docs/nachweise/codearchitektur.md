# Codearchitektur und Best Practices (U5.1 bis U5.5)

Datum: 07.12.2026 · Zahlen nachgeführt nach den Änderungen für G5 · Geprüft von Abu mit Claude (KI), siehe KI-Deklaration im [README](../../README.md)

## Ergebnis

| Prüfpunkt | Ergebnis | Nachweis |
|---|---|---|
| U5.1 ES-Module, mindestens 4 Module mit je einer klaren Verantwortung | ✅ 11 Module im Frontend, 11 im Backend, alle mit `import` und `export` | [Module](#u51-module-und-ihre-verantwortung) |
| U5.2 Datenzugriff, Prozesslogik und DOM-Darstellung in getrennten Modulen | ✅ `fetch` nur in `api.js`, Speicher nur in `sitzung.js`, Regeln ohne DOM in `prozess.js`, `validierung.js` und `filter.js` | [Trennung](#u52-trennung-von-datenzugriff-logik-und-darstellung) |
| U5.3 Status, Rollen und feste Werte zentral als Konstanten | ✅ Projektsuche: Statuswerte und Rollen stehen nur in den beiden `konstanten.js` | [Projektsuche](#u53-konstanten-und-projektsuche) |
| U5.4 Wiederkehrende Logik in wiederverwendbaren Funktionen | ✅ keine kopierten Blöcke innerhalb von Frontend oder Backend | [Wiederverwendung](#u54-wiederverwendbare-funktionen) |
| U5.5 Einheitliche Benennung in camelCase, JSDoc bei jeder exportierten Funktion | ✅ 0 Namen ausserhalb der Regel, 35 von 35 exportierten Funktionen mit JSDoc | [Benennung](#u55-benennung-und-jsdoc) |

## U5.1 Module und ihre Verantwortung

Jede HTML-Seite lädt genau ein Skript mit `<script type="module">`. Beide `package.json` haben `"type": "module"`. Jede Datei beginnt mit einem Kommentar, der ihre Aufgabe nennt.

**Frontend** (`frontend/src/js/`)

| Modul | Verantwortung | Exportiert |
|---|---|---|
| `api.js` | Datenzugriff: schickt Anfragen ans Backend | `ladeDaten`, `sendeDaten` |
| `sitzung.js` | Zustand: merkt sich im `sessionStorage` die angemeldete Person, ob der Fokus nach dem Wechsel der Person auf das Dropdown soll, und einen Hinweis für die nächste Seite (zum Beispiel «gespeichert») | `holeBenutzerId`, `setzeBenutzerId`, `merkeFokusAufPersonenwahl`, `sollFokusAufPersonenwahl`, `merkeHinweis`, `nimmHinweis` |
| `konstanten.js` | feste Werte: Status, Rollen, Anzeigetexte, Übergänge, Grenzwerte, gemeinsame Meldungen | 10 Konstanten |
| `prozess.js` | Prozesslogik: wer darf erfassen, den Status wechseln, bearbeiten, löschen | `darfErfassen`, `darfWechseln`, `istZustaendig`, `darfBearbeiten` |
| `validierung.js` | Validierung der Eingaben | `pruefeAbsenzFormular`, `pruefeBegruendung`, `istGueltigeId`, `heutigesDatum` |
| `filter.js` | Filtern, Sortieren und Kennzahlen der Liste | `filtereAbsenzen`, `sortiereAbsenzen`, `berechneKennzahlen` |
| `darstellung.js` | Darstellung: schreibt Daten ins DOM | `fuelleDropdown`, `zeigeAbsenzenListe`, `zeigeKennzahlen`, `zeigeTrefferzahl`, `zeigeStatusBadge`, `zeigeFeldFehler`, `entferneFeldFehler`, `formatiereDatum` |
| `kopfzeile.js` | Kopfzeile jeder Seite: «Angemeldet als» und der Link «Absenz erfassen» | `initialisiereKopfzeile`, `sindPersonenGeladen` |
| `pages/uebersicht.js`, `pages/erfassen.js`, `pages/detail.js` | Einstiegspunkt je Seite: verbindet die Module oben und reagiert auf Klicks und Eingaben | – |

**Backend** (`backend/`)

| Modul | Verantwortung |
|---|---|
| `server.js` | Einstiegspunkt: startet Express, bindet Routen und Fehlerbehandlung ein, liefert beim Deployment das gebaute Frontend aus |
| `db.js` | Datenbank: Verbindung, Tabellen, Testdaten |
| `konstanten.js` | feste Werte: Status, Rollen, Übergänge, Grenzwerte |
| `validierung.js` | Validierung der Eingaben aus der Anfrage (ohne Datenbank) |
| `prozess.js` | Prozesslogik: erlaubte Statuswechsel und Zuständigkeit (ohne Datenbank) |
| `middleware/benutzer.js` | liest die angemeldete Person aus dem Header `X-Benutzer-Id` |
| `routes/absenzen.js`, `benutzer.js`, `unterricht.js`, `faecher.js`, `klassen.js` | je eine Datei pro Adresse der API: Anfrage lesen, Datenbank lesen oder schreiben, antworten |

## U5.2 Trennung von Datenzugriff, Logik und Darstellung

Ein Skript hat in jedem Frontend-Modul gezählt, wie oft `fetch`, `sessionStorage` und DOM-Zugriffe (`document.…`, `querySelector`, `textContent`, `hidden` usw.) vorkommen:

| Modul | `fetch` | `sessionStorage` | DOM-Zugriffe | Art |
|---|---|---|---|---|
| `api.js` | 2 | 0 | 0 | Datenzugriff |
| `sitzung.js` | 0 | 8 | 0 | Zustand |
| `konstanten.js` | 0 | 0 | 0 | feste Werte |
| `prozess.js` | 0 | 0 | 0 | Logik |
| `validierung.js` | 0 | 0 | 0 | Logik |
| `filter.js` | 0 | 0 | 0 | Logik |
| `darstellung.js` | 0 | 0 | 39 | Darstellung |
| `kopfzeile.js` | 0 | 0 | 5 | Darstellung |
| `pages/uebersicht.js` | 0 | 0 | 17 | Seite |
| `pages/erfassen.js` | 0 | 0 | 35 | Seite |
| `pages/detail.js` | 0 | 0 | 65 | Seite |

Kein Modul enthält alle drei. `fetch` steht nur in `api.js`, `sessionStorage` nur in `sitzung.js`. Die Regeln des Prozesses stehen in Modulen ohne DOM und ohne `fetch`. Die drei Seiten-Module rufen diese Module nur auf: laden über `api.js`, entscheiden über `prozess.js`, `validierung.js` und `filter.js`, anzeigen über `darstellung.js`.

Im Backend gilt dieselbe Aufteilung: `validierung.js` und `prozess.js` kennen keine Datenbank, SQL steht nur in `db.js`, in den Routen und in der Middleware.

**Importstruktur Frontend**

| Modul | importiert | wird importiert von |
|---|---|---|
| `api.js` | `sitzung.js` | `kopfzeile.js`, `pages/detail.js`, `pages/erfassen.js`, `pages/uebersicht.js` |
| `sitzung.js` | – | `api.js`, `kopfzeile.js`, alle drei Seiten |
| `konstanten.js` | – | `darstellung.js`, `filter.js`, `kopfzeile.js`, `prozess.js`, `validierung.js`, alle drei Seiten |
| `prozess.js` | `konstanten.js` | `kopfzeile.js`, `pages/detail.js`, `pages/erfassen.js` |
| `validierung.js` | `konstanten.js` | `pages/detail.js`, `pages/erfassen.js` |
| `filter.js` | `konstanten.js` | `pages/uebersicht.js` |
| `darstellung.js` | `konstanten.js` | `kopfzeile.js`, `pages/detail.js`, `pages/erfassen.js`, `pages/uebersicht.js` |
| `kopfzeile.js` | `api.js`, `darstellung.js`, `sitzung.js`, `prozess.js`, `konstanten.js` | alle drei Seiten |
| `pages/uebersicht.js` | `api.js`, `darstellung.js`, `filter.js`, `kopfzeile.js`, `sitzung.js`, `konstanten.js` | – (Einstiegspunkt von `index.html`) |
| `pages/erfassen.js` | `api.js`, `darstellung.js`, `validierung.js`, `prozess.js`, `kopfzeile.js`, `sitzung.js`, `konstanten.js` | – (Einstiegspunkt von `erfassen.html`) |
| `pages/detail.js` | `api.js`, `kopfzeile.js`, `darstellung.js`, `prozess.js`, `validierung.js`, `sitzung.js`, `konstanten.js` | – (Einstiegspunkt von `detail.html`) |

**Importstruktur Backend**

| Modul | importiert | wird importiert von |
|---|---|---|
| `server.js` | `express`, `node:path`, die fünf Routen, `middleware/benutzer.js` | – (Einstiegspunkt) |
| `db.js` | `better-sqlite3`, `node:path`, `node:fs`, `konstanten.js` | `middleware/benutzer.js`, alle fünf Routen |
| `konstanten.js` | – | `db.js`, `prozess.js`, `validierung.js`, `routes/absenzen.js`, `routes/benutzer.js`, `routes/unterricht.js` |
| `validierung.js` | `konstanten.js` | `prozess.js`, `routes/absenzen.js` |
| `prozess.js` | `konstanten.js`, `validierung.js` | `routes/absenzen.js` |
| `middleware/benutzer.js` | `db.js` | `server.js` |
| `routes/absenzen.js` | `express`, `db.js`, `konstanten.js`, `validierung.js`, `prozess.js` | `server.js` |
| `routes/benutzer.js`, `routes/unterricht.js` | `express`, `db.js`, `konstanten.js` | `server.js` |
| `routes/faecher.js`, `routes/klassen.js` | `express`, `db.js` | `server.js` |

Die Importe bilden keinen Kreis. Jeder importierte Name wird benutzt, und jeder Export wird von mindestens einem anderen Modul gebraucht (Ausnahme: `heutigesDatum` im Frontend, das nur `validierung.js` selbst braucht).

## U5.3 Konstanten und Projektsuche

Gesucht wurde in allen Dateien von `backend/` und `frontend/` nach den Statuswerten und Rollen in Anführungszeichen (zum Beispiel `'unentschuldigt'`, `"unentschuldigt"`), ohne `node_modules` und ohne die Lock-Dateien:

| Suchwort | Treffer |
|---|---|
| `gemeldet` | `backend/konstanten.js:6`, `frontend/src/js/konstanten.js:6` |
| `unentschuldigt` | `backend/konstanten.js:7`, `frontend/src/js/konstanten.js:7` |
| `eingereicht` | `backend/konstanten.js:8`, `frontend/src/js/konstanten.js:8` |
| `entschuldigt` | `backend/konstanten.js:9`, `frontend/src/js/konstanten.js:9` |
| `abgelehnt` | `backend/konstanten.js:10`, `frontend/src/js/konstanten.js:10` |
| `studierende` | `backend/konstanten.js:15`, `frontend/src/js/konstanten.js:33` |
| `dozierende` | `backend/konstanten.js:16`, `frontend/src/js/konstanten.js:34` |
| `schulleitung` | `backend/konstanten.js:17`, `frontend/src/js/konstanten.js:35` |

Die Werte stehen also nur dort, wo sie festgelegt werden. Überall sonst steht `STATUS.…` oder `ROLLE.…`. Das gilt auch für:

- `backend/db.js`: Die `CHECK`-Regeln der Tabellen und die Testdaten benutzen die Konstanten.
- `frontend/index.html`: Der Status-Filter hat im HTML nur «Alle Status». Die fünf Status füllt `pages/uebersicht.js` aus `STATUS_TEXT` ein.
- `frontend/erfassen.html`: Die beiden Arten der Absenz haben im HTML keinen Wert. `pages/erfassen.js` setzt ihn aus `STATUS`.
- `frontend/src/css/style.css`: Die Farbklassen der Badges heissen nach der Farbe (`badge--info`, `badge--danger`, `badge--warning`, `badge--success`, `badge--neutral`). Welche Klasse zu welchem Status gehört, steht in `STATUS_KLASSE`.

Weitere feste Werte in den Konstanten: Anzeigetexte (`STATUS_TEXT`, `ROLLE_TEXT`), erlaubte Übergänge (`UEBERGAENGE`), Startstatus je Rolle (`STARTSTATUS`, `ERFASSUNGSSTATUS`), Grenzwerte (`MIN_BEGRUENDUNG`, `MAX_TEXTLAENGE`, `LEKTIONEN`) und Meldungen, die auf mehreren Seiten gleich lauten (`MELDUNG`).

Zwei Hinweise zur Suche:

- Sucht man ohne Anführungszeichen, findet man die Wörter auch in ganzen Sätzen und Beschriftungen, zum Beispiel in der Kachel «Unentschuldigt» oder in der Meldung «Nur unentschuldigte Absenzen können bearbeitet werden.». Das sind Texte für Menschen und keine Werte, mit denen der Code arbeitet.
- Es gibt zwei Dateien `konstanten.js`, weil Frontend und Backend zwei getrennte Programme sind (je ein eigenes `package.json`). Ein Test vergleicht beide: `STATUS`, `ROLLE`, `UEBERGAENGE`, `MIN_BEGRUENDUNG` und `LEKTIONEN` sind gleich.

## U5.4 Wiederverwendbare Funktionen

Ein Skript hat alle JS-Dateien nach kopierten Stellen durchsucht (vier oder mehr gleiche Code-Zeilen hintereinander). Innerhalb des Frontends und innerhalb des Backends gibt es keine mehr. Diese Funktionen ersetzen Stellen, die vorher kopiert waren oder sonst mehrfach geschrieben würden:

| Funktion oder Konstante | Modul | Benutzt in |
|---|---|---|
| `fuelleDropdown` | `darstellung.js` | Fach-Filter und Status-Filter (`pages/uebersicht.js`), Unterricht und Person (`pages/erfassen.js`), «Angemeldet als» (`kopfzeile.js`): 6 Aufrufe |
| `zeigeStatusBadge` | `darstellung.js` | jede Zeile der Liste und die Detailseite |
| `zeigeFeldFehler`, `entferneFeldFehler` | `darstellung.js` | Formular «Absenz erfassen» und Feld «Begründung» der Detailseite |
| `formatiereDatum` | `darstellung.js` | Liste, Detailseite, Verlauf |
| `istZustaendig`, `darfBearbeiten` | `prozess.js` | Knöpfe der Detailseite und Zugangsprüfung beim Bearbeiten (`pages/erfassen.js`) |
| `darfErfassen` | `prozess.js` | Link in der Kopfzeile und Zugangsprüfung der Seite «Absenz erfassen» |
| `darfWechseln` | `prozess.js` | drei Aktionen der Detailseite (annehmen, ablehnen, entschuldigen) |
| `istGueltigeId` | `validierung.js` | Formularprüfung (Person, Unterricht), ID in der Adresse von `detail.html` und `erfassen.html` |
| `zeigeMeldung` | `pages/erfassen.js` | 5 Stellen, die eine Meldung über dem Formular zeigen |
| `pruefeAbsenz` | `backend/validierung.js` | Erfassen (POST) und Bearbeiten (PUT) |
| `antworteAufSpeicherfehler` | `backend/routes/absenzen.js` | POST und PUT (vorher derselbe `catch`-Block zweimal) |
| `ladeAbsenz` | `backend/routes/absenzen.js` | Antwort von POST, PATCH und PUT (vorher dieselbe Abfrage dreimal) |
| `ABSENZ_MIT_ANGABEN` | `backend/routes/absenzen.js` | Liste und einzelne Absenz (vorher dieselben `JOIN`-Zeilen zweimal) |
| `ladeAenderbareAbsenz` | `backend/routes/absenzen.js` | Bearbeiten (PUT) und Löschen (DELETE) |
| `sichtbarkeit` | `backend/routes/absenzen.js` | Liste und einzelne Absenz |
| `istZustaendig` | `backend/prozess.js` | Bearbeiten und Löschen |

Bewusst doppelt, einmal im Frontend und einmal im Backend, sind nur die Konstanten und die Datumsprüfung (`heutigesDatum`, `istGueltigesDatum`). Der Browser prüft für eine schnelle Rückmeldung, das Backend prüft noch einmal, weil es dem Browser nicht vertrauen darf.

## U5.5 Benennung und JSDoc

| Was | Regel | Beispiele |
|---|---|---|
| Funktionen und Variablen | deutsch, camelCase, Funktionen beginnen mit einem Verb | `ladeDaten`, `zeigeAbsenzenListe`, `pruefeStatuswechsel`, `istZustaendig`, `darfBearbeiten` |
| Felder in Anfragen und Antworten der API | deutsch, camelCase | `studentId`, `unterrichtId`, `vollerName`, `begruendung` |
| Konstanten auf oberster Ebene | GROSSBUCHSTABEN mit Unterstrich | `STATUS`, `UEBERGAENGE`, `MIN_BEGRUENDUNG` |
| Dateien | klein, nach ihrer Aufgabe benannt | `validierung.js`, `prozess.js`, `darstellung.js` |
| HTML-`id` und CSS-Klassen | englisch mit Bindestrich (CSS nach BEM) | `#absence-form`, `.badge--warning`, `.filter-form__actions` |
| Spalten der Datenbank | klein mit Unterstrich, darum heissen Felder aus der Datenbank auch im JavaScript so | `student_id`, `dozierende_id`, `erstellt_am` |

Ein Skript hat alle 124 Funktionen der Anwendung geprüft (Stand 08.12.2026):

- Namen: alle Funktionen, Variablen und Parameter sind in camelCase, 0 Abweichungen.
- JSDoc: alle 91 benannten Funktionen haben einen JSDoc-Kommentar mit Beschreibung, `@param` für jeden Parameter und `@returns` bei einem Rückgabewert. Darunter sind alle 35 exportierten Funktionen.
- Jede exportierte Konstante hat einen Kommentar.

## Was für U5 geändert wurde

- Neu: `frontend/src/js/prozess.js`, `backend/prozess.js`, `backend/validierung.js`. Die Regeln standen vorher in `pages/detail.js`, `pages/erfassen.js` und `routes/absenzen.js`.
- `backend/db.js`: Statuswerte und Rollen kommen aus den Konstanten. Tabellen und Testdaten sind gleich geblieben (geprüft: Schema und alle 54 Zeilen der sechs Tabellen sind vor und nach der Änderung identisch).
- `frontend/index.html`, `frontend/erfassen.html`, `frontend/src/css/style.css`: keine Statuswerte mehr im HTML und im CSS.
- Kopierte Stellen durch gemeinsame Funktionen ersetzt (siehe Tabelle bei U5.4).
- Jede JS-Datei hat einen Kommentar am Anfang, der ihre Aufgabe nennt.

Das Verhalten ist gleich geblieben. Zwei kleine Änderungen an der API:

- `GET /api/absenzen` liefert pro Absenz zusätzlich `klasse` und `dozierende_id` (wie `GET /api/absenzen/:id` schon vorher).
- `GET /api/benutzer` nennt den ganzen Namen jetzt `vollerName` statt `fullname`, passend zu den anderen deutschen Feldnamen.

## Kontrolle nach dem Umbau

- Alle 178 bisherigen automatischen Prüfungen bestanden (siehe [codequalitaet.md](codequalitaet.md)).
- 62 neue Prüfungen bestanden: die Regeln aus `prozess.js` und `validierung.js` direkt (alle 75 Kombinationen aus Status, Rolle und Zielstatus, Frontend und Backend entscheiden gleich), Status-Filter, Badges mit Klasse und Farbe, «Angemeldet als», Knöpfe der Detailseite je Rolle und Status, Erfassen je Rolle, gleiche Antworten von POST und PUT.
- Antworten der API vor und nach dem Umbau verglichen: 139 Anfragen in allen Rollen, 128 sind identisch, 7 haben nur die zwei neuen Felder der Liste, 4 nur den neuen Feldnamen `vollerName`.
- Die drei Screenshots bei 375 px sind Pixel für Pixel gleich wie vor dem Umbau.
- Lighthouse erneut gemessen (08.12.2026): Performance 86, 88 und 85, Accessibility, Best Practices und SEO je 100.
- ESLint: 29 JS-Dateien (23 der Anwendung, 6 Testdateien), 0 Probleme. Konsole ohne Fehler und Warnungen.
- Seit dem 08.12.2026 prüfen 40 automatische Tests im Repository die Regeln aus `prozess.js`, `validierung.js` und `filter.js` und vergleichen die Konstanten von Frontend und Backend (`npm test`).

Die Prüfskripte und Tests liefen in der Testumgebung von Claude (Playwright in Chrome und direkte Anfragen ans Backend). Sie sind kein Teil des Repositories.
