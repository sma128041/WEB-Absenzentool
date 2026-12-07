# Absenzen-Tool

Webanwendung zum Erfassen, Melden und Entschuldigen von Absenzen – Projekt WEB I an der GIBB, Gruppe Muza, Abu und Sabri.

## Projekt

Im Unterricht fehlen immer wieder Studierende. Heute laufen Meldungen, Entschuldigungen und Entscheide über E-Mail und Papier, und niemand hat den Überblick. Das Absenzen-Tool sammelt alles an einem Ort:

- **Studierende** melden eine geplante Absenz im Voraus und entschuldigen eine unentschuldigte Absenz mit einer Begründung.
- **Dozierende** erfassen Absenzen in ihrem Unterricht, bestätigen Meldungen und akzeptieren oder lehnen Entschuldigungen ab. Falsch erfasste Absenzen können sie bearbeiten oder löschen.
- **Die Schulleitung** sieht alle Absenzen und die Kennzahlen, ändert aber nichts.

Jede Statusänderung wird mit Zeitpunkt und Rolle im Verlauf gespeichert, damit nachvollziehbar ist, wer wann was geändert hat.

Grundlage sind die User Stories und UML-Diagramme in [`docs/spezifikationen/`](docs/spezifikationen/):

- [User Stories](docs/spezifikationen/user-stories.md) (Must M1–M9, Should S1–S5, Could C1–C3)
- [UML-Diagramme](docs/spezifikationen/UML_Diagramme_Absenzen-Tool.pdf): Use Case, Aktivität, Zustand, Sequenz (einzeln als Bilder in [`diagramme/`](docs/spezifikationen/diagramme/))
- [Digital Transformation Canvas](docs/spezifikationen/digital-transformation-canvas.png)

## Technik

| Teil | Technik | Wofür |
|---|---|---|
| Frontend | HTML, CSS, JavaScript (ES-Module, ohne Framework) | drei Seiten: Übersicht, Erfassen/Bearbeiten, Details |
| Entwicklungsserver | [Vite](https://vite.dev/) 8 | liefert das Frontend aus und leitet `/api` an das Backend weiter (Proxy) |
| Backend | [Node.js](https://nodejs.org/) (LTS) mit [Express](https://expressjs.com/) 5 | REST-API mit JSON |
| Datenbank | SQLite über [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) 13 | Datei `backend/data/absenzen.db`, wird beim ersten Start mit Testdaten erzeugt |

**Anmeldung (simuliert):** Es gibt kein Passwort. Oben rechts wählt man unter «Angemeldet als» eine Person. Das Frontend merkt sich die Auswahl im `sessionStorage` und schickt die ID bei jeder Anfrage im Header `X-Benutzer-Id` mit. Das Backend liest die Person in der Middleware `ladeBenutzer` und prüft bei jeder Aktion Rolle und Zuständigkeit.

**Prüfungen an zwei Orten:** Das Formular wird im Browser geprüft (`validierung.js`, Fehler direkt beim Feld). Das Backend prüft dieselben Regeln noch einmal und antwortet bei einem Fehler mit `{ fehler, feld }`.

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

### 4. Starten (zwei Terminals)

```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

Danach im Browser öffnen: http://localhost:5173

Server stoppen: `Ctrl + C`

## Quellen

- Express 5: <https://expressjs.com/>
- better-sqlite3: <https://github.com/WiseLibs/better-sqlite3>
- SQLite: <https://sqlite.org/docs.html>
- Vite: <https://vite.dev/>
- Node.js: <https://nodejs.org/docs/latest/api/>
- MDN Web Docs (HTML, CSS, JavaScript, `FormData`, `fetch`, `aria-invalid`): <https://developer.mozilla.org/de/>
- Unterlagen des Moduls WEB I an der GIBB
- KI: siehe [KI-Deklaration](#ki-deklaration)
