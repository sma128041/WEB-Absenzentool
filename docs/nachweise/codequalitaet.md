# Codequalität

Datum: 07.12.2026 · Stand: nach dem Aufräumen, dem Gesamttest und den Änderungen für U5 und G5 · Geprüft von Abu mit Claude (KI), siehe KI-Deklaration im README

## Ergebnis

| Prüfung | Wie geprüft | Ergebnis |
|---|---|---|
| Verbotene Muster: `var`, `==` und `!=`, `innerHTML`, `onclick=` (alle `on…=`), `style=`, `!important` | Suche in allen `.js`-, `.html`- und `.css`-Dateien | ✅ 0 Treffer |
| Funktionen höchstens 40 Zeilen (G4.4) | Skript zählt die Zeilen jeder Funktion | ✅ 117 Funktionen, die längste hat 38 Zeilen (`initialisiereKopfzeile` in `frontend/src/js/kopfzeile.js`) |
| JSDoc | Skript prüft den Kommentar vor jeder Funktion: Beschreibung, `@param` für jeden Parameter, `@returns` bei einem Rückgabewert | ✅ alle 87 benannten Funktionen (84 mit `function`, 3 als `const`), darunter alle 32 exportierten |
| Statische Prüfung mit ESLint 10 | 23 JS-Dateien, Regeln siehe unten | ✅ 0 Probleme |
| Fehlerbehandlung | Jedes Laden und Senden (11 Aufrufe von `ladeDaten` und `sendeDaten`) steht in `try`/`catch` und zeigt eine Meldung; getestet mit gestopptem Backend und blockierter Route | ✅ kein Absturz, Meldung sichtbar |
| HTML | Skript: keine doppelten `id`, jedes Formularfeld hat ein `<label>`, alle `aria-describedby` und `aria-labelledby` zeigen auf vorhandene Elemente | ✅ 3 Seiten |
| Konstanten | Projektsuche nach den Statuswerten und Rollen in allen Dateien von `backend/` und `frontend/` | ✅ nur in den beiden `konstanten.js`, auch `db.js`, HTML und CSS benutzen die Konstanten, siehe [codearchitektur.md](codearchitektur.md) |
| Dateien | Zeilenende am Schluss, keine Leerzeichen am Zeilenende | ✅ alle Quelldateien |

ESLint-Regeln der Prüfung: `no-var`, `eqeqeq`, `prefer-const`, `no-unused-vars`, `no-undef`, `no-shadow`, `no-redeclare`, `no-unreachable`, `no-param-reassign`, `no-else-return`, `no-nested-ternary`, `curly`, `prefer-template`, `object-shorthand`, `max-lines-per-function` (40), `max-depth` (3), `complexity` (12) und ein Verbot von `innerHTML`. ESLint ist kein Teil des Projekts, es wurde nur für diese Kontrolle benutzt.

## Was aufgeräumt wurde

- `frontend/src/js/pages/erfassen.js`: Das Laden von Personen und Unterricht steht in `try`/`catch` und meldet Fehler in `#form-error`. Der Start der Seite ist in vier kurze Funktionen aufgeteilt (`ladeAbsenzZumBearbeiten`, `fuelleAuswahllisten`, `zeigeBearbeitungsModus`, `starteFormular`).
- `backend/routes/absenzen.js`: Die POST-Route (vorher 70 Zeilen) und die PATCH-Route (vorher 61 Zeilen) sind in kleine Funktionen aufgeteilt (`pruefeNeueAbsenz`, `speichereNeueAbsenz`, `ladeAbsenzMitDozierende`, `pruefeStatuswechsel`, `speichereStatus`). Das Verhalten ist gleich geblieben.
- `frontend/src/js/pages/detail.js`: Das Feld «Begründung» benutzt dieselben Funktionen für Feldfehler wie das Erfassen-Formular. Der Fehler verschwindet jetzt auch hier beim Tippen.
- `backend/routes/benutzer.js`: Die erlaubten Rollen kommen aus `konstanten.js`.
- JSDoc bei allen Funktionen ergänzt, die noch keines hatten.
- Für U5 (Codearchitektur): Regeln in eigene Module ausgelagert (`prozess.js`, `validierung.js`), kopierte Stellen durch gemeinsame Funktionen ersetzt, Statuswerte auch in `db.js`, HTML und CSS nur noch über die Konstanten. Einzelheiten in [codearchitektur.md](codearchitektur.md).
- Favicon ergänzt (vorher meldete die Konsole einen 404-Fehler für `favicon.ico`), Gruppenname im Footer eingetragen.
- Falsche Kommentare korrigiert (`.gitignore`, `MIN_BEGRUENDUNG`), `package.json` mit Beschreibung und richtigem Einstiegspunkt.

## Kontrolle nach dem Aufräumen, dem Gesamttest und den Änderungen für U5 und G5

Nach den Änderungen wurden alle automatischen Tests wiederholt (Playwright in Chrome und direkte Anfragen ans Backend, nicht Teil des Repositories). Alle 290 Prüfungen sind bestanden:

| Bereich | Prüfungen |
|---|---|
| Tastaturtest ohne Maus: ganzer Ablauf nur mit Tasten, Fokus an jedem Tab-Halt, Rückmeldungen im Bild, siehe [usability-barrierefreiheit.md](usability-barrierefreiheit.md) | 50 |
| Codearchitektur: Regeln aus `prozess.js` und `validierung.js`, Status-Filter, Badges, Kopfzeile, Knöpfe je Rolle und Status, siehe [codearchitektur.md](codearchitektur.md) | 62 |
| Behobene Fehler aus dem Gesamttest (Uhrzeit, Leerzustand, Textlängen, JSON-Fehler, Detailseite), siehe [gesamttest.md](gesamttest.md) | 52 |
| Gesamttest: ganzer Ablauf in allen Rollen | 33 |
| Formular und Validierung (Frontend und Backend) | 27 |
| Übersicht: Filter, Sortierung, Kennzahlen, Leerzustand | 19 |
| Fehlerwege beim Erfassen und Bearbeiten, Begründungsfeld | 18 |
| Statuswechsel und Rechte im Backend | 17 |
| Löschen | 12 |

Die Browser-Konsole bleibt im normalen Betrieb ohne Fehler und Warnungen.
