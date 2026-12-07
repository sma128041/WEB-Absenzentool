# Codequalität

Datum: 07.12.2026 · Stand: nach dem Aufräumen und dem Gesamttest · Geprüft von Abu mit Claude (KI), siehe KI-Deklaration im README

## Ergebnis

| Prüfung | Wie geprüft | Ergebnis |
|---|---|---|
| Verbotene Muster: `var`, `==` und `!=`, `innerHTML`, `onclick=` (alle `on…=`), `style=`, `!important` | Suche in allen `.js`-, `.html`- und `.css`-Dateien | ✅ 0 Treffer |
| Funktionen höchstens 40 Zeilen (G4.4) | Skript zählt die Zeilen jeder Funktion | ✅ 97 Funktionen, die längste hat 36 Zeilen (PUT-Route in `backend/routes/absenzen.js`) |
| JSDoc | Skript prüft den Kommentar vor jeder Funktion: Beschreibung, `@param` für jeden Parameter, `@returns` bei einem Rückgabewert | ✅ alle 70 benannten Funktionen (67 mit `function`, 3 als `const`), darunter alle 17 exportierten |
| Statische Prüfung mit ESLint 10 | 20 JS-Dateien, Regeln siehe unten | ✅ 0 Probleme |
| Fehlerbehandlung | Jedes Laden und Senden (11 Aufrufe von `ladeDaten` und `sendeDaten`) steht in `try`/`catch` und zeigt eine Meldung; getestet mit gestopptem Backend und blockierter Route | ✅ kein Absturz, Meldung sichtbar |
| HTML | Skript: keine doppelten `id`, jedes Formularfeld hat ein `<label>`, alle `aria-describedby` und `aria-labelledby` zeigen auf vorhandene Elemente | ✅ 3 Seiten |
| Konstanten | Status und Rollen stehen im JavaScript nur in den beiden `konstanten.js` | ✅ Ausnahmen: Tabellen und Testdaten in `db.js` |
| Dateien | Zeilenende am Schluss, keine Leerzeichen am Zeilenende | ✅ alle Quelldateien |

ESLint-Regeln der Prüfung: `no-var`, `eqeqeq`, `prefer-const`, `no-unused-vars`, `no-undef`, `no-shadow`, `no-redeclare`, `no-unreachable`, `no-param-reassign`, `no-else-return`, `no-nested-ternary`, `curly`, `prefer-template`, `object-shorthand`, `max-lines-per-function` (40), `max-depth` (3), `complexity` (12) und ein Verbot von `innerHTML`. ESLint ist kein Teil des Projekts, es wurde nur für diese Kontrolle benutzt.

## Was aufgeräumt wurde

- `frontend/src/js/pages/erfassen.js`: Das Laden von Personen und Unterricht steht in `try`/`catch` und meldet Fehler in `#form-error`. Der Start der Seite ist in vier kurze Funktionen aufgeteilt (`ladeAbsenzZumBearbeiten`, `fuelleAuswahllisten`, `zeigeBearbeitungsModus`, `starteFormular`).
- `backend/routes/absenzen.js`: Die POST-Route (vorher 70 Zeilen) und die PATCH-Route (vorher 61 Zeilen) sind in kleine Funktionen aufgeteilt (`pruefeNeueAbsenz`, `speichereNeueAbsenz`, `ladeAbsenzMitDozierende`, `pruefeStatuswechsel`, `speichereStatus`). Das Verhalten ist gleich geblieben.
- `frontend/src/js/pages/detail.js`: Das Feld «Begründung» benutzt dieselben Funktionen für Feldfehler wie das Erfassen-Formular. Der Fehler verschwindet jetzt auch hier beim Tippen.
- `backend/routes/benutzer.js`: Die erlaubten Rollen kommen aus `konstanten.js`.
- JSDoc bei allen Funktionen ergänzt, die noch keines hatten.
- Favicon ergänzt (vorher meldete die Konsole einen 404-Fehler für `favicon.ico`), Gruppenname im Footer eingetragen.
- Falsche Kommentare korrigiert (`.gitignore`, `MIN_BEGRUENDUNG`), `package.json` mit Beschreibung und richtigem Einstiegspunkt.

## Kontrolle nach dem Aufräumen und dem Gesamttest

Nach den Änderungen wurden alle automatischen Tests wiederholt (Playwright in Chrome und direkte Anfragen ans Backend, nicht Teil des Repositories). Alle 178 Prüfungen sind bestanden:

| Bereich | Prüfungen |
|---|---|
| Behobene Fehler aus dem Gesamttest (Uhrzeit, Leerzustand, Textlängen, JSON-Fehler, Detailseite), siehe [gesamttest.md](gesamttest.md) | 52 |
| Gesamttest: ganzer Ablauf in allen Rollen | 33 |
| Formular und Validierung (Frontend und Backend) | 27 |
| Übersicht: Filter, Sortierung, Kennzahlen, Leerzustand | 19 |
| Fehlerwege beim Erfassen und Bearbeiten, Begründungsfeld | 18 |
| Statuswechsel und Rechte im Backend | 17 |
| Löschen | 12 |

Die Browser-Konsole bleibt im normalen Betrieb ohne Fehler und Warnungen.
