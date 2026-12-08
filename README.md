# Absenzen-Tool

Webanwendung zum Erfassen, Melden und Entschuldigen von Absenzen – Projekt WEB I an der GIBB.

- **Projektname:** Absenzen-Tool
- **Gruppe:** Absenzentool
- **Mitglieder:** Sabri Mahdi, Abubakar Amiin, Muzamil Abukar
- **Online ausprobieren:** <https://absenzen-tool.onrender.com> (der erste Aufruf kann bis zu einer Minute dauern, siehe [Deployment](#deployment))

## Projekt

Heute führt jede Dozentin und jeder Dozent pro Fach eine eigene Excel-Liste. Absenzen werden über Teams, per Telefon oder mündlich über Mitstudierende gemeldet. Dadurch wird eine Absenz schnell bei der falschen Person eingetragen, und niemand hat eine zentrale Sicht. Das Absenzen-Tool ersetzt alle Excel-Listen und Meldekanäle durch eine einzige Anwendung:

- **Studierende** melden eine geplante Absenz im Voraus und entschuldigen eine unentschuldigte Absenz mit einer Begründung.
- **Dozierende** erfassen Absenzen in ihrem Unterricht, bestätigen Meldungen und akzeptieren oder lehnen Entschuldigungen ab. Falsch erfasste Absenzen können sie bearbeiten oder löschen.
- **Die Schulleitung** sieht alle Absenzen und die Kennzahlen, ändert aber nichts.

Jede Statusänderung wird mit Zeitpunkt und Rolle im Verlauf gespeichert, damit nachvollziehbar ist, wer wann was geändert hat.

Grundlage sind die User Stories und UML-Diagramme in [`docs/spezifikationen/`](docs/spezifikationen/):

- [User Stories](docs/spezifikationen/user-stories.md) (Must M1–M9, Should S1–S5, Could C1–C3)
- [UML-Diagramme](docs/spezifikationen/UML_Diagramme_Absenzen-Tool.pdf): Use Case, Aktivität, Zustand, Sequenz (einzeln als Bilder in [`diagramme/`](docs/spezifikationen/diagramme/))
- [Digital Transformation Canvas](docs/spezifikationen/digital-transformation-canvas.png)
- [Mockup](docs/spezifikationen/mockup.png): Wireframes der drei Seiten (nachträglich erstellt, siehe [Abweichungen](#abweichungen-von-der-spezifikation))

## Technik

| Teil | Technik | Wofür |
|---|---|---|
| Frontend | HTML, CSS, JavaScript (ES-Module, ohne Framework) | drei Seiten: Übersicht, Erfassen/Bearbeiten, Details |
| Entwicklungsserver | [Vite](https://vite.dev/) 8 | liefert das Frontend aus und leitet `/api` an das Backend weiter (Proxy) |
| Backend | [Node.js](https://nodejs.org/) (LTS) mit [Express](https://expressjs.com/) 5 | REST-API mit JSON |
| Datenbank | SQLite über [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) 13 | Datei `backend/data/absenzen.db`, wird beim ersten Start mit Testdaten erzeugt |
| Tests | Testrunner von Node.js (`node --test`, ohne zusätzliche Pakete) | 40 automatische Tests für die Regeln, siehe [Bonus](#bonus) |

Es sind keine Frameworks im Einsatz: kein JavaScript-Framework (React, Vue, Angular) und kein CSS-Framework (Bootstrap, Tailwind). Im Browser läuft nur eigenes HTML, CSS und JavaScript. Die einzigen Bibliotheken sind Express und better-sqlite3 im Backend und Vite als Entwicklungsserver und für den Build.

**Anmeldung (simuliert):** Es gibt kein Passwort. Oben rechts wählt man unter «Angemeldet als» eine Person. Das Frontend merkt sich die Auswahl im `sessionStorage` und schickt die ID bei jeder Anfrage im Header `X-Benutzer-Id` mit. Das Backend liest die Person in der Middleware `ladeBenutzer` und prüft bei jeder Aktion Rolle und Zuständigkeit.

**Prüfungen an zwei Orten:** Das Formular wird im Browser geprüft (`validierung.js`, Fehler direkt beim Feld). Das Backend prüft dieselben Regeln noch einmal und antwortet bei einem Fehler mit `{ fehler, feld }`. Fehler kommen immer als JSON zurück, auch bei einer unbekannten Adresse (404) oder wenn die Anfrage kein gültiges JSON ist (400).

**API**

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/absenzen` | Absenzen, die die angemeldete Person sehen darf |
| GET | `/api/absenzen/:id` | eine Absenz mit Verlauf |
| POST | `/api/absenzen` | Absenz erfassen (Dozierende) oder im Voraus melden (Studierende) |
| PUT | `/api/absenzen/:id` | Datum, Lektionen und Grund ändern (nur unentschuldigt, nur Dozierende des Unterrichts) |
| DELETE | `/api/absenzen/:id` | Absenz samt Verlauf löschen (nur Dozierende des Unterrichts) |
| PATCH | `/api/absenzen/:id/status` | Status ändern: entschuldigen, akzeptieren, ablehnen, bestätigen |
| GET | `/api/unterricht` | Unterricht der angemeldeten Person |
| GET | `/api/benutzer`, `/api/benutzer?rolle=…` | Personen (für «Angemeldet als» und das Formular) |
| GET | `/api/faecher`, `/api/klassen` | Stammdaten |

## Installation und Start

### 1. Node.js und Git installieren (einmalig)

**Windows** (PowerShell):

```powershell
winget install OpenJS.NodeJS.LTS
winget install Git.Git
```

Danach das Terminal schliessen und neu öffnen.

**macOS** (Terminal, mit [Homebrew](https://brew.sh)):

```bash
brew install node git
```

Ohne Homebrew: Node.js von [nodejs.org](https://nodejs.org) (LTS-Version) installieren. Git ist auf dem Mac meist vorhanden, sonst bietet macOS beim ersten `git`-Befehl die Installation an.

**Prüfen:**

```bash
node -v
git --version
```

Nötig ist Node.js 22.12 oder neuer (`node -v` zeigt dann zum Beispiel `v22.12.0` oder `v24.…`). Mit einer älteren Version lassen sich die Pakete nicht installieren.

### 2. Projekt klonen

```bash
git clone https://github.com/sma128041/WEB-Absenzentool.git
cd WEB-Absenzentool
```

### 3. Pakete installieren (einmalig)

```bash
cd backend
npm install
cd ../frontend
npm install
```

Zeigt `npm install` im Backend eine Warnung zu `install-scripts` bei `better-sqlite3`, ist das in Ordnung. Die Bibliothek bringt fertige Dateien für Windows, macOS und Linux mit, man muss nichts freigeben.

### 4. Starten (zwei Terminals)

```bash
# Terminal 1
cd backend
npm start

# Terminal 2
cd frontend
npm run dev
```

Danach im Browser öffnen: http://localhost:5173

Server stoppen: `Ctrl + C`

Zum Entwickeln gibt es im Backend auch `npm run dev`. Dann startet das Backend nach jeder Änderung am Code von selbst neu. Unter Windows haben wir beobachtet, dass es so gelegentlich auch ohne Änderung kurz neu startet. Darum steht oben `npm start`: Damit läuft das Backend durch, bis man es stoppt.

**Testdaten neu laden:** Backend stoppen, den Ordner `backend/data/` löschen und das Backend wieder starten. Die Datenbank wird dann mit den Testdaten neu erzeugt.

### 5. Automatische Tests starten (freiwillig)

```bash
cd backend
npm test

cd ../frontend
npm test
```

Die Tests brauchen keinen laufenden Server und keine Datenbank. Am Schluss steht `pass 16` (Backend) und `pass 24` (Frontend).

### 6. Ohne Vite starten, wie beim Deployment (freiwillig)

```bash
cd frontend
npm run build

cd ../backend
npm start
```

`npm run build` legt das fertige Frontend in den Ordner `frontend/dist`. Das Backend liefert diesen Ordner mit aus. Die ganze Anwendung läuft dann unter http://localhost:3000, ein zweites Terminal braucht es nicht. Wer danach am Frontend etwas ändert, startet wieder wie in Schritt 4 oder baut neu.

## Rollen und Beispielpersonen

Alle Personen sind erfunden und haben kein Passwort. Ist noch niemand gewählt, ist man als Sandra Huber (Schulleitung) angemeldet.

| Person | Rolle | Klasse / Unterricht | Sieht | Darf |
|---|---|---|---|---|
| Lena Meier | Studierende | 25A | eigene Absenzen | im Voraus melden, unentschuldigte Absenzen entschuldigen |
| Noah Keller | Studierende | 25A | eigene Absenzen | wie oben |
| Mia Schneider | Studierende | 25A | eigene Absenzen | wie oben |
| Luca Brunner | Studierende | 25B | eigene Absenzen | wie oben |
| Jana Vogel | Studierende | 25B | eigene Absenzen (hat noch keine) | wie oben |
| Anna Weber | Dozierende | CYS 25A, WEB 25A, WEB 25B | Absenzen ihres Unterrichts | erfassen, bestätigen, akzeptieren, ablehnen, bearbeiten, löschen |
| Marco Frei | Dozierende | DTR 25A, LDS 25B | Absenzen seines Unterrichts | wie oben |
| Sandra Huber | Schulleitung | – | alle Absenzen und Kennzahlen | nur ansehen, filtern und sortieren |

Die Testdaten enthalten 12 Absenzen in allen fünf Status, jede mit passendem Verlauf. Jana Vogel hat absichtlich keine Absenz: Bei ihr zeigt die Übersicht den Leerzustand «Noch keine Absenzen erfasst.».

**Rolle wechseln:** Oben rechts unter «Angemeldet als» eine andere Person wählen. Die Seite lädt neu und zeigt nur noch, was diese Person sehen und tun darf.

**Kurz ausprobieren:**

1. Als **Lena Meier** die unentschuldigte Absenz vom 03.11.2026 öffnen und mit einer Begründung entschuldigen.
2. Zu **Anna Weber** wechseln, dieselbe Absenz öffnen und die Entschuldigung akzeptieren. Im Verlauf stehen jetzt drei Einträge.
3. Als **Sandra Huber** in der Übersicht nach Fach und Status filtern. Die Kennzahlen passen sich an.
4. Als **Jana Vogel** die leere Übersicht ansehen und eine Absenz im Voraus melden.

## Daten und Status

**Datenmodell** (`backend/db.js`, SQLite)

Jede Tabelle hat eine eindeutige `id` (Primärschlüssel, wird automatisch vergeben). Die Tabellen sind über Fremdschlüssel verknüpft.

| Entität (Tabelle) | Felder | Beziehungen |
|---|---|---|
| Fach (`faecher`) | `id`, `fach` (CYS, DTR, WEB, LDS) | – |
| Klasse (`klassen`) | `id`, `klasse` (25A, 25B, 25C) | – |
| Person (`benutzer`) | `id`, `vorname`, `nachname`, `email`, `passwort_hash` (leer, es gibt kein Passwort), `rolle`, `klasse_id` | `klasse_id` → `klassen.id` (nur Studierende haben eine Klasse) |
| Unterricht (`unterricht`) | `id`, `fach_id`, `dozierende_id`, `klasse_id` | `fach_id` → `faecher.id`, `dozierende_id` → `benutzer.id`, `klasse_id` → `klassen.id` |
| Absenz (`absenzen`) | `id`, `student_id`, `unterricht_id`, `datum`, `lektionen` (1–10), `status`, `grund`, `entschuldigung` (je höchstens 500 Zeichen), `erstellt_am` | `student_id` → `benutzer.id`, `unterricht_id` → `unterricht.id` |
| Verlauf (`verlauf`) | `id`, `absenz_id`, `status`, `rolle`, `zeitpunkt` (lokale Zeit des Servers) | `absenz_id` → `absenzen.id`; wird beim Löschen der Absenz mitgelöscht |

In Worten: Eine Klasse hat mehrere Studierende. Ein Unterricht ist ein Fach in einer Klasse bei einer Dozentin oder einem Dozenten. Eine Absenz gehört zu genau einer Person und einem Unterricht. Zu jeder Absenz gibt es einen oder mehrere Einträge im Verlauf.

Pro Person, Unterricht und Datum gibt es höchstens eine Absenz (auch bei schnellem Doppelklick).

**Status** (siehe [Zustandsdiagramm](docs/spezifikationen/diagramme/3_zustand_absenz.png))

| Status | Bedeutung |
|---|---|
| Gemeldet | Studierende haben die Absenz im Voraus gemeldet |
| Unentschuldigt | Dozierende haben die Absenz im Unterricht erfasst |
| Eingereicht | Studierende haben eine Entschuldigung eingereicht, sie wartet auf den Entscheid |
| Entschuldigt | bestätigt oder Entschuldigung akzeptiert (Endzustand) |
| Abgelehnt | Entschuldigung abgelehnt (Endzustand) |

**Erlaubte Übergänge** (`UEBERGAENGE` in `backend/konstanten.js` und `frontend/src/js/konstanten.js`)

| Von | Nach | Wer | Bedingung |
|---|---|---|---|
| – | Gemeldet | Studierende | nur für sich selbst, Datum heute oder später (höchstens ein Jahr im Voraus) |
| – | Unentschuldigt | Dozierende | nur im eigenen Unterricht, Person muss in der Klasse sein, Datum heute oder früher (höchstens ein Jahr zurück) |
| Gemeldet | Entschuldigt | Dozierende des Unterrichts | «Bestätigen» |
| Unentschuldigt | Eingereicht | die betroffene Person | Begründung mit 10 bis 500 Zeichen |
| Eingereicht | Entschuldigt | Dozierende des Unterrichts | «Entschuldigung akzeptieren» |
| Eingereicht | Abgelehnt | Dozierende des Unterrichts | «Ablehnen» |

Alle anderen Wechsel, zum Beispiel Abgelehnt → Entschuldigt, blendet die Oberfläche aus, und das Backend lehnt sie mit Status 400 ab. Eine Aktion der falschen Rolle oder Person beantwortet das Backend mit 403.

## Abweichungen von der Spezifikation

Grundlage sind die [User Stories](docs/spezifikationen/user-stories.md) und das [Zustandsdiagramm](docs/spezifikationen/diagramme/3_zustand_absenz.png) aus DTR II.

**User Stories:** An einer Stelle weichen wir bewusst davon ab:

| Wo | Spezifikation | Umsetzung | Grund |
|---|---|---|---|
| M1.1 Rolle wählen | In der Kopfzeile wird die Rolle gewählt | In der Kopfzeile wird eine **Person** gewählt («Angemeldet als»); die Rolle ergibt sich aus der Person | Ohne Person kann das Backend nicht prüfen, ob es die eigene Absenz oder der eigene Unterricht ist (M6.2, M7.1, M8.1) |

**Zustandsdiagramm:** keine Abweichung. Die fünf Status und die sechs Übergänge des Diagramms stehen genau so in `UEBERGAENGE` (siehe [Daten und Status](#daten-und-status)). Bearbeiten und Löschen ändern den Status nicht.

**Mockup:** In DTR II gab es kein Mockup. Im Modul WEB I haben wir nachträglich ein [Mockup](docs/spezifikationen/mockup.png) mit Wireframes der drei Seiten und der Übersicht bei 375 px erstellt (mit Claude, siehe [KI-Deklaration](#ki-deklaration)). Es zeigt den Aufbau der umgesetzten Anwendung. Abweichungen dazu gibt es deshalb keine.

An diesen Stellen lässt die Spezifikation etwas offen, und wir haben es so festgelegt:

| Wo | Offen | Festgelegt |
|---|---|---|
| M2.2 Datum beim Melden | ob «heute» noch geht und wie weit im Voraus | Heute ist erlaubt, gestern nicht; höchstens ein Jahr im Voraus |
| M3 Datum beim Erfassen | welches Datum erlaubt ist | Heute oder früher, höchstens ein Jahr zurück (eine Absenz kann erst erfasst werden, wenn der Unterricht stattgefunden hat) |
| M3.2 und M3.3 Fehlermeldung | wo die Meldung steht | oben auf der Seite und beim betroffenen Feld (falsche Klasse: Feld «Studierende/r», doppelte Absenz: Feld «Datum») |
| S2.1 «Offene Entschuldigungen» | welche Status zählen | nur **Eingereicht**, weil nur dort ein Entscheid aussteht |
| S4.1 Bearbeiten | ob Person und Unterricht änderbar sind | gesperrt; änderbar sind nur Datum, Lektionen und Grund |
| S5 Löschen | bei welchem Status gelöscht werden darf | bei jedem Status, aber nur durch die Dozierenden des Unterrichts |
| Status «Eingereicht» | Anzeigetext | heisst in der Oberfläche «Entschuldigung eingereicht» |
| Angemeldete Person | wo die Auswahl gespeichert wird | im `sessionStorage`: gilt pro Browser-Tab und endet mit dem Tab |
| M7.2 Leerzustand | – | Die Testdaten enthalten mit Jana Vogel eine Person ohne Absenz, damit sich der Leerzustand direkt prüfen lässt |

## Bonus

| Nr. | Zusatzleistung | Umgesetzt | Kurzbeschrieb | Wo im Repository |
|---|---|---|---|---|
| X1 | Eigenes Backend mit REST-API und persistenter Datenbank | Ja | Node.js mit Express: 10 Adressen unter `/api` (GET, POST, PUT, PATCH, DELETE), Antworten immer als JSON. Die Daten liegen in einer SQLite-Datei und sind nach einem Neustart noch da. Fremdschlüssel, eindeutige Schlüssel und Transaktionen halten die Daten sauber. | `backend/`, Übersicht der API unter [Technik](#technik) |
| X2 | Anmeldung mit Rollen, serverseitig geprüft | Teilweise | Rolle und Zuständigkeit prüft das Backend bei jeder Anfrage (ohne gültige Person 401, ohne Recht 403). Die Anmeldung selbst ist simuliert: Man wählt eine Person, es gibt kein Passwort. | `backend/middleware/benutzer.js`, `backend/prozess.js`, `backend/routes/absenzen.js` |
| X3 | Automatisierte Tests, lauffähig im Repository | Ja | 40 Tests mit dem Testrunner von Node.js: Eingabeprüfung, Statusübergänge und Rechte, Filter, Sortierung, Kennzahlen und gleiche Konstanten in Frontend und Backend. Start mit `npm test` in `backend/` und in `frontend/`. | `backend/tests/`, `frontend/tests/` |
| X4 | Deployment | Ja | Die Anwendung ist öffentlich erreichbar: <https://absenzen-tool.onrender.com>. Sie läuft beim Anbieter Render als ein einziger Web Service: Das Backend beantwortet dort die API und liefert auch das gebaute Frontend aus. Mehr unter [Deployment](#deployment). | `render.yaml`, `backend/server.js`, [Nachweis](docs/nachweise/deployment.md) |
| X5 | Weitere Leistung | Ja | Alle fünf Should-Stories sind umgesetzt (verlangt ist die Hälfte). Die ganze Anwendung lässt sich mit der Tastatur bedienen, Lighthouse Accessibility ergibt auf allen drei Seiten 100. Das Backend prüft jede Eingabe selbst noch einmal und meldet das betroffene Feld (`{ fehler, feld }`). | [docs/nachweise](docs/nachweise/README.md) |

Nicht umgesetzt sind die Could-Stories C1 (Anmelden mit E-Mail und Passwort), C2 (Warnung bei Absenzengrenze) und C3 (CSV-Export).

## Deployment

Die Anwendung ist öffentlich erreichbar: **<https://absenzen-tool.onrender.com>**

Sie läuft beim Anbieter [Render](https://render.com/) im kostenlosen Tarif. Alle Einstellungen stehen in der Datei `render.yaml` in diesem Repository.

So funktioniert es:

1. Render holt den Code aus diesem Repository (Branch `main`).
2. Build: Render installiert die Pakete und baut das Frontend mit `npm run build`. Das Ergebnis liegt im Ordner `frontend/dist`.
3. Start: Render startet das Backend mit `npm start`. Das Backend beantwortet die API unter `/api` und liefert zusätzlich den Ordner `frontend/dist` aus (`express.static` in `backend/server.js`). Darum braucht es nur einen Dienst und keinen Proxy.
4. Den Port gibt Render in der Umgebungsvariable `PORT` vor. `server.js` liest ihn. Ohne diese Variable gilt wie bisher 3000.

Gut zu wissen:

- Im kostenlosen Tarif schläft die Seite nach 15 Minuten ohne Besuch ein. Der erste Aufruf danach dauert bis zu einer Minute ([Angabe von Render](https://render.com/docs/free)).
- Die Datenbank-Datei bleibt bei Render nicht erhalten. Nach jedem Neustart gelten wieder die Testdaten.
- Wie lokal gibt es keine echte Anmeldung. Wer die Adresse kennt, kann die Testdaten ansehen und ändern. Es sind nur erfundene Daten.
- Erste Veröffentlichung: 08.12.2026 mit dem Commit `6909e25`. Geprüft wurde die veröffentlichte Seite mit 48 Prüfungen, siehe [Nachweis](docs/nachweise/deployment.md).

## Nachweis Basisanforderungen

Für jeden Prüfpunkt steht hier, ob er erfüllt ist und wo der Nachweis liegt. Alle Nachweise liegen im Ordner [docs/nachweise](docs/nachweise/README.md). «Suche» heisst: Projektsuche im Editor in `frontend/` und `backend/` (ohne `node_modules`).

| Prüfpunkt | Erfüllt | Nachweis |
|---|---|---|
| G1.1 W3C-Validator meldet auf allen Seiten 0 Fehler (Warnungen zulässig) | Ja | 0 Fehler und 0 Warnungen auf allen drei Seiten, geprüft am 08.12.2026 am Stand `1768e4e`: [index.html](docs/nachweise/w3c-html-index.png), [erfassen.html](docs/nachweise/w3c-html-erfassen.png), [detail.html](docs/nachweise/w3c-html-detail.png). Links zum Wiederholen unter [W3C](docs/nachweise/README.md#w3c). |
| G1.2 Jede Seite hat genau ein main und ein h1, keine Überschriftenebene wird übersprungen | Ja | Jede Seite: 1 `main`, 1 `h1`. Reihenfolge der Überschriften: Übersicht h1, h2, h3; Erfassen h1, h2; Details h1, h2. In 12 Zuständen geprüft (alle Rollen, mit Meldungen). |
| G1.3 Mind. 4 verschiedene semantische Elemente sind sinnvoll eingesetzt | Ja | 8 verschiedene: `header`, `nav`, `main`, `section`, `article`, `footer`, `form`, `table` (Übersicht alle 8, Erfassen und Details je 6). |
| G1.4 Jedes Eingabefeld hat ein verknüpftes label und einen passenden type | Ja | Alle 15 Felder haben ein `label` mit `for`. Typen: `search` (Name), `date` (Datum), `number` (Lektionen), `radio` (Art der Absenz), dazu `select` und `textarea`. |
| G1.5 Klickbare Elemente sind button oder a, kein Klick-Handler auf div oder span | Ja | Klick-Handler gibt es nur auf drei `button` (Akzeptieren, Ablehnen, Löschen). Alles andere Klickbare sind Links (`a`) und Formulare mit `button type="submit"`. Suche nach `onclick`: 0 Treffer. |
| G2.1 Nur externe Stylesheets, die Suche nach style= im HTML ergibt 0 Treffer | Ja | Ein Stylesheet für alle Seiten (`frontend/src/css/style.css`). Suche nach `style=` in den drei HTML-Dateien: 0 Treffer. Kein `<style>`-Block, kein `.style` im JavaScript. |
| G2.2 Mind. 5 Custom Properties für Farben, Abstände oder Schrift definiert und verwendet | Ja | 34 Custom Properties in `:root` (Farben, Abstände, Schrift, Radius, Schatten). Alle werden verwendet, zusammen 154 Mal `var(--…)`. |
| G2.3 Seitenlayout mit Grid oder Flexbox, kein float und keine absolute Positionierung für das Layout | Ja | `display: flex` 15 Mal, `display: grid` 6 Mal. Suche nach `float`: 0 Treffer. `position: absolute` nur in `.visually-hidden` und `.skip-link` (Hilfen für Screenreader und Tastatur, kein Layout). |
| G2.4 Kein !important im gesamten CSS | Ja | Suche nach `!important`: 0 Treffer. |
| G2.5 Gleiche Komponenten (Buttons, Formularfelder, Karten) sehen auf allen Seiten gleich aus | Ja | Alle Seiten benutzen dieselben Klassen aus einem Stylesheet (`.btn`, `.card`, `.form-field`, `.alert`, `.badge`). Die berechneten Stile von Knöpfen, Karten, Formularfeldern, Meldungen, Badges, Kopf- und Fusszeile wurden im Browser auf allen Seiten verglichen: überall gleich. |
| G3.1 viewport-Meta-Tag ist gesetzt | Ja | `<meta name="viewport" content="width=device-width, initial-scale=1">` in allen drei HTML-Dateien (Zeile 5). |
| G3.2 Bei 375 px Breite entsteht auf keiner Seite horizontales Scrollen | Ja | Screenshots bei 375 px: [Übersicht](docs/nachweise/375px-uebersicht.png), [Erfassen](docs/nachweise/375px-erfassen-mit-feldfehlern.png), [Details](docs/nachweise/375px-detail.png). Gemessen in 12 Zuständen (alle Seiten und Rollen, mit Fehlermeldungen), auch bei 320, 768, 1024, 1280 und 1920 px: Die Seite ist nie breiter als der Bildschirm. |
| G3.3 Mind. eine Media Query bewirkt einen sinnvollen Layoutwechsel | Ja | Mobile First mit zwei Media Queries (`min-width: 48rem` und `64rem`): Kennzahlen 1 → 3 Spalten, Filter 1 → 2 → 5 Spalten, Formular 1 → 2 Spalten, Detailseite 1 → 2 Spalten. |
| G3.4 Die Navigation ist bei 375 px vollständig bedienbar | Ja | Logo, «Angemeldet als» und beide Links stehen bei 375 px untereinander im Bild und lassen sich antippen (getestet: Seite wechseln, Person wechseln), siehe [Screenshot](docs/nachweise/375px-uebersicht.png). |
| G3.5 Listen und Tabellen sind bei 375 px lesbar (Umbruch, Scroll-Container oder Kartenansicht) | Ja | Die Tabelle liegt in einem Scroll-Container (`.table-wrap` mit `overflow-x: auto`): Sie scrollt in ihrem Rahmen, die Seite nicht. Schrift 16 px, kein Text abgeschnitten. Angaben und Verlauf der Detailseite brechen um, siehe [Screenshot](docs/nachweise/375px-detail.png). |
| G4.1 Beim vollständigen Prozessdurchlauf zeigt die Konsole keine Fehler aus eigenem Code | Ja | Ganzer Prozess in allen Rollen mit offener Konsole: 0 Fehler, 0 Warnungen, [Screenshot](docs/nachweise/konsole-nach-prozessdurchlauf.png). |
| G4.2 Nur const und let, kein var und keine Inline-Handler (onclick= im HTML) | Ja | Suche nach `var ` im JavaScript: 0 Treffer. Suche nach `onclick` und anderen `on…=` im HTML: 0 Treffer. ESLint-Regel `no-var`: 0 Probleme. |
| G4.3 Vergleiche ausschliesslich mit === und !==, kein == und kein != | Ja | Suche nach `==` und `!=` ohne drittes Zeichen: 0 Treffer. ESLint-Regel `eqeqeq`: 0 Probleme. |
| G4.4 Keine Funktion ist länger als 40 Zeilen | Ja | 124 Funktionen gezählt, die längste hat 38 Zeilen (`initialisiereKopfzeile` in `kopfzeile.js`), siehe [Codequalität](docs/nachweise/codequalitaet.md). |
| G4.5 Benutzereingaben werden mit textContent oder createElement ausgegeben, nicht ungefiltert mit innerHTML | Ja | Suche nach `innerHTML`, `outerHTML`, `insertAdjacentHTML` und `document.write`: 0 Treffer. Ausgegeben wird mit `textContent`, `createElement` und einer `<template>`-Vorlage. |
| G5.1 Lighthouse Accessibility ergibt auf der Startseite mind. 80 Punkte | Ja | 100 Punkte, [Lighthouse-Bericht der Startseite](docs/nachweise/lighthouse-uebersicht.png) |
| G5.2 Der Kernprozess ist vollständig mit der Tastatur bedienbar | Ja | Tastaturtest ohne Maus in allen Rollen (melden, erfassen, bearbeiten, entschuldigen, beurteilen, löschen, filtern), [Protokoll](docs/nachweise/usability-barrierefreiheit.md#g52-tastaturtest-ohne-maus) |
| G5.3 Der Fokus ist jederzeit sichtbar (kein outline none ohne Ersatz) | Ja | Suche nach `outline: none` ergibt 0 Treffer. Fokusrahmen 3 px mit Kontrast über 12 : 1 an allen 268 geprüften Tab-Halten, [Screenshot](docs/nachweise/tastatur-fokus-filter.png) |
| G5.4 Alle informativen Bilder und Icons haben einen alt-Text oder ein aria-label | Ja | Die Seiten haben keine informativen Bilder. Zierzeichen (Logo, Pfeil, Plus, Stern) sind mit `aria-hidden` versteckt, alle Felder haben ein Label, die Links «Details» ein `aria-label`, siehe [Prüfung](docs/nachweise/usability-barrierefreiheit.md#g54-bilder-icons-und-namen) |
| G5.5 Nach jeder Aktion erscheint eine sichtbare Rückmeldung (Bestätigung, Fehler, Status) | Ja | [Tabelle aller Aktionen mit ihrer Rückmeldung](docs/nachweise/usability-barrierefreiheit.md#g55-rückmeldung-nach-jeder-aktion), [Screenshot bei 375 px](docs/nachweise/tastatur-rueckmeldung-375px.png) |

Wie die fachlichen Kriterien (User Stories, Statusübergänge, Validierung) geprüft wurden, steht in [docs/nachweise/fachliche-umsetzung.md](docs/nachweise/fachliche-umsetzung.md).

## Struktur

```text
WEB-Absenzentool/
├── README.md
├── render.yaml                Einstellungen für das Deployment auf Render
├── backend/
│   ├── package.json           Abhängigkeiten und Scripts (npm start, npm run dev, npm test)
│   ├── server.js              Express-Server, bindet die Routen ein (Port 3000), liefert das gebaute Frontend aus
│   ├── db.js                  Tabellen anlegen und Testdaten einfügen
│   ├── konstanten.js          Status, Rollen, Übergänge, Grenzwerte
│   ├── validierung.js         Eingaben prüfen: pruefeAbsenz, pruefeBegruendung
│   ├── prozess.js             Regeln: pruefeStatuswechsel, istZustaendig
│   ├── middleware/
│   │   └── benutzer.js        ladeBenutzer: Person aus X-Benutzer-Id lesen
│   ├── routes/
│   │   ├── absenzen.js        GET, POST, PUT, DELETE, PATCH /status
│   │   ├── benutzer.js        Personen, optional nach Rolle
│   │   ├── unterricht.js      Unterricht der angemeldeten Person
│   │   ├── faecher.js         Fächer
│   │   └── klassen.js         Klassen
│   ├── tests/                 automatische Tests für validierung.js und prozess.js
│   └── data/                  SQLite-Datei (nicht im Repository)
├── frontend/
│   ├── package.json           Abhängigkeiten und Scripts (npm run dev, npm test)
│   ├── vite.config.js         Proxy /api → Backend, Build mit drei Seiten
│   ├── index.html             Übersicht mit Kennzahlen, Filter und Liste
│   ├── erfassen.html          Absenz erfassen, melden oder bearbeiten
│   ├── detail.html            Angaben, Aktionen und Verlauf einer Absenz
│   ├── public/favicon.svg     Symbol im Browser-Tab
│   ├── tests/                 automatische Tests für validierung.js, prozess.js, filter.js, konstanten.js
│   └── src/
│       ├── css/style.css      Gestaltung aller Seiten
│       └── js/
│           ├── api.js         ladeDaten, sendeDaten (mit Header X-Benutzer-Id)
│           ├── sitzung.js     angemeldete Person und Hinweis für die nächste Seite (sessionStorage)
│           ├── kopfzeile.js   Dropdown «Angemeldet als»
│           ├── konstanten.js  Status, Rollen, Übergänge, Anzeigetexte, Meldungen
│           ├── prozess.js     Regeln: darfErfassen, darfWechseln, darfBearbeiten
│           ├── darstellung.js Dropdowns, Tabelle, Kennzahlen, Badges, Feldfehler
│           ├── filter.js      filtereAbsenzen, sortiereAbsenzen, berechneKennzahlen
│           ├── validierung.js pruefeAbsenzFormular, pruefeBegruendung
│           └── pages/
│               ├── uebersicht.js   Einstiegspunkt der Übersicht
│               ├── erfassen.js     Einstiegspunkt Erfassen und Bearbeiten
│               └── detail.js       Einstiegspunkt der Detailseite
└── docs/
    ├── spezifikationen/       User Stories, UML-Diagramme, Canvas, Mockup
    └── nachweise/             Nachweise (Screenshots, Prüfberichte)
```

**Aufteilung im Code:** Datenzugriff (`api.js`, `sitzung.js`), Regeln (`prozess.js`, `validierung.js`, `filter.js`) und Darstellung (`darstellung.js`, `kopfzeile.js`) sind getrennte Module. Die drei Dateien in `pages/` verbinden sie. Statuswerte und Rollen stehen nur in den beiden `konstanten.js`. Die Einzelheiten stehen in [docs/nachweise/codearchitektur.md](docs/nachweise/codearchitektur.md).

**So hängen die Module zusammen** (am Beispiel «Absenz erfassen»): `pages/erfassen.js` liest das Formular, lässt die Werte von `validierung.js` prüfen und zeigt Fehler mit `darstellung.js` beim Feld an. Stimmt alles, schickt `api.js` die Daten mit `fetch` an `POST /api/absenzen`. Im Backend liest `middleware/benutzer.js` die Person, `routes/absenzen.js` lässt die Eingaben von `validierung.js` und die Rechte von `prozess.js` prüfen und speichert über `db.js`. Die Antwort geht als JSON zurück, und die Übersicht zeigt die Bestätigung.

## Aufgaben

Die Arbeit ist in einer gemeinsamen To-do-Liste aufgeteilt. Die Tabelle zeigt, wer wofür zuständig ist.

| Bereich | Sabri | Muza | Abu |
|---|---|---|---|
| Backend | Server und Datenbank aufgesetzt, Tabellen, erste Routen (Fächer, Klassen, Benutzer, Unterricht, GET und POST `/api/absenzen`) | Konstanten, Middleware `ladeBenutzer`, Filter nach Rolle, `fach_id` in GET `/api/absenzen`, Routen GET `/:id`, PATCH `/status`, PUT und DELETE | Testdaten in `db.js`, Prüfungen mit `{ fehler, feld }`, Datum beim Melden prüfen |
| Frontend | HTML- und CSS-Grundgerüst, `api.js`, Erfassen-Formular, Übersicht lädt die Liste | Konstanten, `sitzung.js`, Kopfzeile «Angemeldet als», Detailseite mit Aktionen und Verlauf, Erfassen je Rolle, Bearbeiten-Modus | `filter.js`, Übersicht mit Filter, Sortierung, Kennzahlen und Leerzustand, `validierung.js`, Feldfehler, Löschen-Knopf |
| Qualität | – | – | Aufräumen (JSDoc, Funktionslänge, verbotene Muster), Codearchitektur (Module, Konstanten, gemeinsame Funktionen), Usability und Barrierefreiheit, automatische Tests (`npm test`), Gesamttest, Kontrolle aller Bewertungskriterien, Nachweise, Test von null, Deployment bei Render |
| Dokumentation | Installationsanleitung, Spezifikationen im Repository | Nachweisordner | README |

Das Grundgerüst aus Oktober und November wurde über Sabris Konto `sma128041` committet. Seit Dezember committen Muza und Abu ihre Teile selbst.

Hinweise zu einzelnen Commits von Abu:

- `cda25eb` (Testdaten) und `ca7a49b` (Test-Commit) vom 04.12.2026 laufen unter einem falschen Git-Konto, das auf Abus Laptop noch eingestellt war.
- `97f5fe0` (`filter.js`) hat eine englische Meldung, weil sie automatisch erzeugt wurde.

## KI-Deklaration

Wir haben KI-Werkzeuge eingesetzt. Die Tabelle zeigt pro Bereich, ob und wofür, und wie wir das Ergebnis geprüft haben.

| Bereich | KI eingesetzt? | Wofür | Wie das Ergebnis geprüft wurde |
|---|---|---|---|
| HTML | Ja | Sabri mit Claude: Grundgerüst der drei Seiten (siehe unten). Abu mit Claude (Anthropic): Rückmeldungen, Feldfehler, Leerzustand, Barrierefreiheit (Labels, `aria`-Attribute, Skip-Link). | W3C-Validator, Lighthouse, Tastaturtest ohne Maus, Durchspielen im Browser in allen Rollen |
| CSS | Ja | Sabri mit Claude: Grundgerüst des Stylesheets (siehe unten). Abu mit Claude: Fokusrahmen, Kontraste, Ansicht bei 375 px, einheitliche Formularfelder. | W3C CSS-Validator, Vergleich der Seiten bei 375, 768 und 1280 px, Kontraste nachgemessen |
| JavaScript | Ja | Abu mit Claude: `filter.js`, `validierung.js`, Übersicht mit Filter, Sortierung und Kennzahlen, Feldfehler, Aufteilung in Module, JSDoc, automatische Tests. | ESLint, automatische Tests (`npm test`), Tests im Browser in allen Rollen, Konsole ohne Fehler |
| Daten | Ja | Abu mit Claude: Testdaten in `db.js` (12 Absenzen in allen Status mit Verlauf, erfundene Personen). | Kennzahlen von Hand nachgerechnet, Verlauf jeder Absenz mit ihrem Status verglichen, Kontrolle auf echte Namen und Passwörter |
| Backend | Ja | Abu mit Claude: Eingabeprüfung mit `{ fehler, feld }`, Datumsregeln, Aufteilung in `validierung.js` und `prozess.js`, automatische Tests, Deployment bei Render (`render.yaml`, Ausliefern des gebauten Frontends in `server.js`). | automatische Tests, alle Statusübergänge mit allen Personen über die API probiert, Anfragen mit falschen Werten, veröffentlichte Seite im Browser durchgespielt |

Abu hat sich die Änderungen von Claude zeigen und erklären lassen und sie selbst committet. Die Texte in diesem README und im Ordner `docs/nachweise` sind ebenfalls mit Claude entstanden.

**Sabri** (Claude von Anthropic)

| Bereich | Wofür | Wie das Ergebnis geprüft wurde |
|---|---|---|
| HTML und CSS | Grundgerüst der drei Seiten und das gemeinsame Stylesheet mit Claude erstellt. Später die Pfade und die Einbindung der Skripte für Vite angepasst. | Seiten im Browser bei 375 und 1280 px angeschaut, Suche nach `style=` und `!important` |
| Projektaufbau | Anleitung für Vite und Express, `vite.config.js` (drei Seiten, Proxy für `/api`), `.gitignore`, Installationsanleitung im README | Frontend und Backend lokal gestartet, Proxy mit `/api/health` getestet, Anleitung auf dem eigenen Rechner durchgespielt |
| Datenbank | `db.js`: Aufbau und Tabelle `faecher` mit Erklärungen von Claude selbst geschrieben. Die Tabellen `klassen`, `unterricht` und `absenzen` selbst entworfen und von Claude korrigieren lassen. Den Umbau auf eine Tabelle `benutzer` mit Rolle und die Tabelle `verlauf` hat Claude geschrieben. | Backend gestartet, Fehlermeldungen (Syntax, SQL, Fremdschlüssel) selbst nachverfolgt |
| Backend-Routen | Aufbau mit dem Express-Router von Claude erklärt, `faecher.js` und `klassen.js` nach diesem Muster. Rollenfilter in `benutzer.js` mit Claude. `POST /api/absenzen` (Prüfung, Transaktion mit Verlauf, Fehlerbehandlung) auf Basis eines eigenen Entwurfs von Claude überarbeitet. `GET /api/absenzen` mit `JOIN` und `unterricht.js` von Claude. | Anfragen im Browser und in der Konsole geschickt, auch mit falschen Werten und doppelten Absenzen |
| Frontend-JavaScript | Erste Versionen von `api.js`, `darstellung.js` (Dropdowns, Tabellenzeilen aus der Vorlage), Formular in `erfassen.js` und Liste in `uebersicht.js` mit Claude | Im Browser durchgespielt, Konsole auf Fehler geprüft |
| Spezifikation | User Stories, UML-Diagramme (Use Case, drei Aktivitätsdiagramme, Zustand, Sequenz) und das nachträgliche Mockup von Claude erstellt, auf Grundlage unseres Canvas und des Codes | Diagramme und User Stories mit dem Canvas und der Umsetzung abgeglichen |

Claude hat mir ausserdem die Konzepte erklärt (Module, Proxy, `fetch`, SQL, Router) und bei der Fehlersuche geholfen. Die Erklärungen habe ich nachvollzogen, viele Teile selbst eingetippt und angepasst.

**Muza:** *(Offen, bitte ergänzen: ob, womit und wofür KI eingesetzt wurde und wie das Ergebnis geprüft wurde.)*

## Quellen

| Was | Quelle | Lizenz |
|---|---|---|
| Express 5 (Bibliothek für das Backend) | <https://expressjs.com/> | MIT |
| better-sqlite3 13 (Bibliothek für den Zugriff auf SQLite) | <https://github.com/WiseLibs/better-sqlite3> | MIT |
| SQLite (Datenbank, in better-sqlite3 enthalten) | <https://sqlite.org/> | Public Domain |
| Vite 8 (Entwicklungsserver und Build des Frontends) | <https://vite.dev/> | MIT |
| Node.js (Laufzeit und Testrunner) | <https://nodejs.org/> | MIT |
| Render (Anbieter für das Deployment, kostenloser Tarif) | <https://render.com/> | Dienst, kein Code im Projekt |
| Schriften | keine eigenen Schriftdateien, es wird die Systemschrift des Geräts verwendet (`system-ui`) | – |
| Bilder und Icons | keine fremden Bilder oder Icons. Das Symbol im Browser-Tab (`frontend/public/favicon.svg`, Kreis mit dem Buchstaben A) ist selbst erstellt, mit Claude. Pfeil, Plus und Stern sind Textzeichen. | – |
| Fremder Code | kein kopierter Code aus anderen Projekten. Weitere Pakete in `node_modules` kommen als Abhängigkeiten von Express, better-sqlite3 und Vite mit (Lizenzen laut `package-lock.json`: MIT, ISC, BSD-3-Clause, Apache-2.0, MPL-2.0). | – |

Zum Nachschlagen:

- MDN Web Docs (HTML, CSS, JavaScript, `FormData`, `fetch`, `aria-invalid`): <https://developer.mozilla.org/de/>
- Dokumentation von Node.js (Testrunner): <https://nodejs.org/docs/latest/api/test.html>
- Dokumentation von Render (Datei `render.yaml`, kostenloser Tarif): <https://render.com/docs/blueprint-spec>, <https://render.com/docs/free>
- Unterlagen des Moduls WEB I an der GIBB
- KI: siehe [KI-Deklaration](#ki-deklaration)
