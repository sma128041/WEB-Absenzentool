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

**Testdaten neu laden:** Backend stoppen, den Ordner `backend/data/` löschen und das Backend wieder starten. Die Datenbank wird dann mit den Testdaten neu erzeugt.

## Rollen und Beispielpersonen

Alle Personen sind erfunden und haben kein Passwort. Ist noch niemand gewählt, ist man als Sandra Huber (Schulleitung) angemeldet.

| Person | Rolle | Klasse / Unterricht | Sieht | Darf |
|---|---|---|---|---|
| Lena Meier | Studierende | 25A | eigene Absenzen | im Voraus melden, unentschuldigte Absenzen entschuldigen |
| Noah Keller | Studierende | 25A | eigene Absenzen | wie oben |
| Mia Schneider | Studierende | 25A | eigene Absenzen | wie oben |
| Luca Brunner | Studierende | 25B | eigene Absenzen | wie oben |
| Anna Weber | Dozierende | CYS 25A, WEB 25A, WEB 25B | Absenzen ihres Unterrichts | erfassen, bestätigen, akzeptieren, ablehnen, bearbeiten, löschen |
| Marco Frei | Dozierende | DTR 25A, LDS 25B | Absenzen seines Unterrichts | wie oben |
| Sandra Huber | Schulleitung | – | alle Absenzen und Kennzahlen | nur ansehen, filtern und sortieren |

Die Testdaten enthalten 12 Absenzen in allen fünf Status, jede mit passendem Verlauf.

**Kurz ausprobieren:**

1. Als **Lena Meier** die unentschuldigte Absenz vom 03.11.2026 öffnen und mit einer Begründung entschuldigen.
2. Zu **Anna Weber** wechseln, dieselbe Absenz öffnen und die Entschuldigung akzeptieren. Im Verlauf stehen jetzt drei Einträge.
3. Als **Sandra Huber** in der Übersicht nach Fach und Status filtern. Die Kennzahlen passen sich an.

## Daten und Status

**Tabellen** (`backend/db.js`)

| Tabelle | Inhalt |
|---|---|
| `faecher` | Fächer (CYS, DTR, WEB, LDS) |
| `klassen` | Klassen (25A, 25B, 25C) |
| `benutzer` | alle Personen mit Rolle; nur Studierende haben eine Klasse |
| `unterricht` | welche Dozierende welches Fach in welcher Klasse unterrichtet |
| `absenzen` | Person, Unterricht, Datum, Lektionen (1–10), Status, Grund und Entschuldigung (je höchstens 500 Zeichen) |
| `verlauf` | jede Statusänderung mit Status, Rolle und Zeitpunkt (lokale Zeit des Servers); wird beim Löschen der Absenz mitgelöscht |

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
| – | Gemeldet | Studierende | nur für sich selbst, Datum heute oder später |
| – | Unentschuldigt | Dozierende | nur im eigenen Unterricht, Person muss in der Klasse sein |
| Gemeldet | Entschuldigt | Dozierende des Unterrichts | «Bestätigen» |
| Unentschuldigt | Eingereicht | die betroffene Person | Begründung mit 10 bis 500 Zeichen |
| Eingereicht | Entschuldigt | Dozierende des Unterrichts | «Entschuldigung akzeptieren» |
| Eingereicht | Abgelehnt | Dozierende des Unterrichts | «Ablehnen» |

Alle anderen Wechsel, zum Beispiel Abgelehnt → Entschuldigt, blendet die Oberfläche aus, und das Backend lehnt sie mit Status 400 ab. Eine Aktion der falschen Rolle oder Person beantwortet das Backend mit 403.

## Abweichungen von der Spezifikation

Grundlage sind die [User Stories](docs/spezifikationen/user-stories.md). An einer Stelle weichen wir bewusst davon ab:

| Wo | Spezifikation | Umsetzung | Grund |
|---|---|---|---|
| M1.1 Rolle wählen | In der Kopfzeile wird die Rolle gewählt | In der Kopfzeile wird eine **Person** gewählt («Angemeldet als»); die Rolle ergibt sich aus der Person | Ohne Person kann das Backend nicht prüfen, ob es die eigene Absenz oder der eigene Unterricht ist (M6.2, M7.1, M8.1) |

An diesen Stellen lässt die Spezifikation etwas offen, und wir haben es so festgelegt:

| Wo | Offen | Festgelegt |
|---|---|---|
| M2.2 Datum beim Melden | ob «heute» noch geht | Heute ist erlaubt, gestern nicht |
| S2.1 «Offene Entschuldigungen» | welche Status zählen | nur **Eingereicht**, weil nur dort ein Entscheid aussteht |
| S4.1 Bearbeiten | ob Person und Unterricht änderbar sind | gesperrt; änderbar sind nur Datum, Lektionen und Grund |
| S5 Löschen | bei welchem Status gelöscht werden darf | bei jedem Status, aber nur durch die Dozierenden des Unterrichts |
| Status «Eingereicht» | Anzeigetext | heisst in der Oberfläche «Entschuldigung eingereicht» |
| Angemeldete Person | wo die Auswahl gespeichert wird | im `sessionStorage`: gilt pro Browser-Tab und endet mit dem Tab |

## Bonus

Umgesetzt sind alle Must-Stories (M1–M9) und alle Should-Stories (S1–S5), also auch Filtern und Sortieren, Kennzahlen, Bearbeiten und Löschen.

Zusätzlich zur Spezifikation:

- Feldfehler verschwinden, sobald im Feld getippt wird, und der Fokus springt auf das erste fehlerhafte Feld.
- Das Backend meldet bei einem Eingabefehler das betroffene Feld mit (`{ fehler, feld }`).
- Das Datum wird als echtes Datum geprüft (der 30. Februar wird abgelehnt).
- Grund und Begründung prüft auch das Backend auf Typ und Länge (höchstens 500 Zeichen, wie `maxlength` im Formular).
- Fehlerantworten des Backends sind immer JSON, auch bei unbekannter Adresse oder ungültigem JSON.
- Der Leerzustand unterscheidet «Noch keine Absenzen erfasst.» und «Keine Absenzen passen zum Filter.».
- Unter dem Filter steht, wie viele Absenzen gerade angezeigt werden (zum Beispiel «3 von 12 Absenzen angezeigt»).
- Alles lässt sich mit der Tastatur bedienen: Skip-Link, gut sichtbarer Fokusrahmen, und nach einer Aktion steht der Fokus auf der Rückmeldung.
- Testdaten mit allen Status und Verlauf werden beim ersten Start automatisch erzeugt.

Nicht umgesetzt sind die Could-Stories C1 (Anmelden mit E-Mail und Passwort), C2 (Warnung bei Absenzengrenze) und C3 (CSV-Export).

## Nachweis Basisanforderungen

Für jeden Prüfpunkt steht hier, ob er erfüllt ist und wo der Nachweis liegt. Alle Nachweise liegen im Ordner [docs/nachweise](docs/nachweise/README.md).

| Prüfpunkt | Erfüllt | Nachweis |
|---|---|---|
| G5.1 Lighthouse Accessibility ergibt auf der Startseite mind. 80 Punkte | Ja | 100 Punkte, [Lighthouse-Bericht der Startseite](docs/nachweise/lighthouse-uebersicht.png) |
| G5.2 Der Kernprozess ist vollständig mit der Tastatur bedienbar | Ja | Tastaturtest ohne Maus in allen Rollen (melden, erfassen, bearbeiten, entschuldigen, beurteilen, löschen, filtern), [Protokoll](docs/nachweise/usability-barrierefreiheit.md#g52-tastaturtest-ohne-maus) |
| G5.3 Der Fokus ist jederzeit sichtbar (kein outline none ohne Ersatz) | Ja | Suche nach `outline: none` ergibt 0 Treffer. Fokusrahmen 3 px mit Kontrast über 12 : 1 an allen 268 geprüften Tab-Halten, [Screenshot](docs/nachweise/tastatur-fokus-filter.png) |
| G5.4 Alle informativen Bilder und Icons haben einen alt-Text oder ein aria-label | Ja | Die Seiten haben keine informativen Bilder. Zierzeichen (Logo, Pfeil, Plus, Stern) sind mit `aria-hidden` versteckt, alle Felder haben ein Label, die Links «Details» ein `aria-label`, siehe [Prüfung](docs/nachweise/usability-barrierefreiheit.md#g54-bilder-icons-und-namen) |
| G5.5 Nach jeder Aktion erscheint eine sichtbare Rückmeldung (Bestätigung, Fehler, Status) | Ja | [Tabelle aller Aktionen mit ihrer Rückmeldung](docs/nachweise/usability-barrierefreiheit.md#g55-rückmeldung-nach-jeder-aktion), [Screenshot bei 375 px](docs/nachweise/tastatur-rueckmeldung-375px.png) |

## Struktur

```text
WEB-Absenzentool/
├── README.md
├── backend/
│   ├── package.json           Abhängigkeiten und Scripts (npm run dev)
│   ├── server.js              Express-Server, bindet die Routen ein (Port 3000)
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
│   └── data/                  SQLite-Datei (nicht im Repository)
├── frontend/
│   ├── package.json           Abhängigkeiten und Scripts (npm run dev)
│   ├── vite.config.js         Proxy /api → Backend, Build mit drei Seiten
│   ├── index.html             Übersicht mit Kennzahlen, Filter und Liste
│   ├── erfassen.html          Absenz erfassen, melden oder bearbeiten
│   ├── detail.html            Angaben, Aktionen und Verlauf einer Absenz
│   ├── public/favicon.svg     Symbol im Browser-Tab
│   └── src/
│       ├── css/style.css      Gestaltung aller Seiten
│       └── js/
│           ├── api.js         ladeDaten, sendeDaten (mit Header X-Benutzer-Id)
│           ├── sitzung.js     angemeldete Person im sessionStorage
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
    ├── spezifikationen/       User Stories, UML-Diagramme, Canvas
    └── nachweise/             Nachweise (Screenshots, Prüfberichte)
```

**Aufteilung im Code:** Datenzugriff (`api.js`, `sitzung.js`), Regeln (`prozess.js`, `validierung.js`, `filter.js`) und Darstellung (`darstellung.js`, `kopfzeile.js`) sind getrennte Module. Die drei Dateien in `pages/` verbinden sie. Statuswerte und Rollen stehen nur in den beiden `konstanten.js`. Die Einzelheiten stehen in [docs/nachweise/codearchitektur.md](docs/nachweise/codearchitektur.md).

## Aufgaben

Die Arbeit ist in einer gemeinsamen To-do-Liste aufgeteilt. Die Tabelle zeigt, wer wofür zuständig ist.

| Bereich | Sabri | Muza | Abu |
|---|---|---|---|
| Backend | Server und Datenbank aufgesetzt, Tabellen, erste Routen (Fächer, Klassen, Benutzer, Unterricht, GET und POST `/api/absenzen`) | Konstanten, Middleware `ladeBenutzer`, Filter nach Rolle, `fach_id` in GET `/api/absenzen`, Routen GET `/:id`, PATCH `/status`, PUT und DELETE | Testdaten in `db.js`, Prüfungen mit `{ fehler, feld }`, Datum beim Melden prüfen |
| Frontend | HTML- und CSS-Grundgerüst, `api.js`, Erfassen-Formular, Übersicht lädt die Liste | Konstanten, `sitzung.js`, Kopfzeile «Angemeldet als», Detailseite mit Aktionen und Verlauf, Erfassen je Rolle, Bearbeiten-Modus | `filter.js`, Übersicht mit Filter, Sortierung, Kennzahlen und Leerzustand, `validierung.js`, Feldfehler, Löschen-Knopf |
| Qualität | – | – | Aufräumen (JSDoc, Funktionslänge, verbotene Muster), Codearchitektur (Module, Konstanten, gemeinsame Funktionen), Gesamttest, Nachweise, Test von null |
| Dokumentation | Installationsanleitung, Spezifikationen im Repository | Nachweisordner | README |

Das Grundgerüst aus Oktober und November wurde über Sabris Konto `sma128041` committet. Seit Dezember committen Muza und Abu ihre Teile selbst.

Hinweise zu einzelnen Commits von Abu:

- `cda25eb` (Testdaten) und `ca7a49b` (Test-Commit) vom 04.12.2026 laufen unter einem falschen Git-Konto, das auf Abus Laptop noch eingestellt war.
- `97f5fe0` (`filter.js`) hat eine englische Meldung, weil sie automatisch erzeugt wurde.

## KI-Deklaration

Wir haben KI-Werkzeuge eingesetzt. Die Tabelle zeigt, wer welches Werkzeug wofür benutzt hat.

| Wer | Werkzeug | Wofür |
|---|---|---|
| Abu | Claude (Anthropic) | Code, automatische Tests im Browser und README-Texte für die Aufgaben in Abus Spalte oben. Abu hat sich die Änderungen zeigen und erklären lassen und sie selbst committet. |
| Sabri | KI laut Commit-Meldungen (*Werkzeug bitte ergänzen*) | HTML- und CSS-Grundgerüst, Ordnerstruktur des Frontends |
| Muza | *(bitte ergänzen)* | *(bitte ergänzen)* |

## Quellen

- Express 5: <https://expressjs.com/>
- better-sqlite3: <https://github.com/WiseLibs/better-sqlite3>
- SQLite: <https://sqlite.org/docs.html>
- Vite: <https://vite.dev/>
- Node.js: <https://nodejs.org/docs/latest/api/>
- MDN Web Docs (HTML, CSS, JavaScript, `FormData`, `fetch`, `aria-invalid`): <https://developer.mozilla.org/de/>
- Unterlagen des Moduls WEB I an der GIBB
- KI: siehe [KI-Deklaration](#ki-deklaration)
