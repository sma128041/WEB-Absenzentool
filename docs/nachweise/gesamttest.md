# Gesamttest

Datum: 07.12.2026 · Geprüft von Abu mit Claude (KI), siehe KI-Deklaration im README · Stand: Testdaten frisch geladen (`backend/data/` gelöscht)

## Ablauf in allen Rollen

Der ganze Ablauf wurde in allen Rollen über die Oberfläche durchgespielt (automatisiert mit Playwright in Chrome, die Tests sind nicht Teil des Repositories). Alle 33 Prüfungen sind bestanden.

| Story | Ablauf | Ergebnis |
|---|---|---|
| M2 | Lena Meier meldet eine Absenz für den 22.12.2026; sie sieht nur Unterricht der Klasse 25A und nur sich selbst | ✅ Status «Gemeldet», Bestätigung in der Übersicht |
| M6 | Anna Weber bestätigt die Meldung | ✅ «Entschuldigt», Verlauf mit zwei Einträgen |
| M3 | Anna Weber erfasst Noah Keller in WEB 25A; Person aus 25B wird abgelehnt; Doppelklick erzeugt keine zweite Absenz | ✅ «Unentschuldigt»; Meldungen statt Speichern |
| M4 | Noah Keller entschuldigt: 5 Zeichen werden beim Feld abgelehnt, ein ganzer Satz geht durch | ✅ «Entschuldigung eingereicht», Formular verschwindet |
| M5 | Anna Weber lehnt ab; danach gibt es keine Knöpfe mehr, das Backend lehnt Abgelehnt → Entschuldigt mit 400 ab | ✅ |
| M9 | Verlauf zeigt jeden Wechsel mit Zeitpunkt und Rolle, zeitlich sortiert | ✅ (Uhrzeit: siehe Fehler 1) |
| S4 | Anna Weber ändert die Lektionen einer unentschuldigten Absenz | ✅ «Änderungen gespeichert» |
| S5 | Anna Weber löscht eine Absenz nach Rückfrage | ✅ Meldung «Die Absenz wurde gelöscht.», Verlauf mitgelöscht |
| M7, M8 | Studierende sehen nur eigene, Dozierende nur Absenzen ihres Unterrichts, neueste zuerst; fremde Absenz → verständliche Meldung | ✅ |
| S1, S2 | Filter Name, Fach, Status kombiniert, Sortierung, Reset, Kennzahlen passen sich an | ✅ (siehe auch Kennzahlen unten) |
| S3 | Schulleitung sieht alle Absenzen, hat keinen Menüpunkt «Absenz erfassen» und keine Aktionen | ✅ |
| M8.2 | Nach Neustart des Backends sind alle Änderungen noch da | ✅ |
| M8.3 | Backend gestoppt → «Die Absenzen konnten nicht geladen werden.» | ✅ |
| – | `detail.html?id=999` und `detail.html` ohne ID zeigen eine verständliche Meldung | ✅ |
| – | Browser-Konsole im Normalbetrieb ohne Fehler und Warnungen | ✅ |

**Kennzahlen von Hand nachgezählt** (Testdaten, ohne Filter)

| Angemeldet als | Absenzen | Offene Entschuldigungen | Unentschuldigt | Lektionen |
|---|---|---|---|---|
| Sandra Huber (Schulleitung) | 12 | 2 | 3 | 30 |
| Anna Weber (Dozierende) | 7 | 0 | 3 | 16 |
| Lena Meier (Studierende) | 3 | 0 | 1 | 6 |

## Gefundene und behobene Fehler

Der normale Ablauf lief ohne Fehler. Bei einer zweiten Kontrolle mit Grenzfällen (leere Datenbank, sehr lange Texte, falsche Datentypen, kaputte Anfragen direkt ans Backend) und beim Durchklicken der Detailseite sind fünf Fehler aufgefallen. Alle fünf sind behoben.

| Nr. | Fehler | Ursache | Behebung |
|---|---|---|---|
| 1 | Die Uhrzeit im Verlauf war eine Stunde zu früh (17:43 statt 18:43), betrifft M9.1 | SQLite speichert `CURRENT_TIMESTAMP` in Weltzeit (UTC) | Zeitpunkte werden mit `datetime('now', 'localtime')` in der lokalen Zeit des Servers gespeichert (`backend/routes/absenzen.js`, `backend/db.js`) |
| 2 | Ohne Absenzen stand bei der Schulleitung der kaputte Satz «Über kannst du die erste Absenz eintragen.» | Der Link mitten im Satz wird für die Schulleitung ausgeblendet | Neuer Text «Sobald eine Absenz erfasst ist, erscheint sie hier.», der Link steht dahinter (`frontend/index.html`) |
| 3 | Das Backend prüfte Grund und Begründung nicht auf Typ und Länge: 20 000 Zeichen wurden gespeichert, eine Zahl wurde als Text gespeichert, ein Objekt ergab den Status 500 | Die Prüfung gab es nur im Formular (`maxlength="500"`) | `MAX_TEXTLAENGE = 500` in `backend/konstanten.js`; das Backend lehnt falsche Werte mit 400 und `{ fehler, feld }` ab und entfernt Leerzeichen am Rand |
| 4 | Bei ungültigem JSON oder einer unbekannten API-Adresse kam eine HTML-Fehlerseite von Express | Es gab keine eigene Fehlerbehandlung | `backend/server.js` antwortet mit JSON: 404 «Diese Adresse gibt es nicht.», 400 bei unlesbarer Anfrage, 500 bei einem Fehler im Server |
| 5 | Die Detailseite zeigte den Grund unter der Überschrift «Entschuldigung»; gab es beides, war nur die Entschuldigung sichtbar | Es gab nur ein Feld für beide Texte | Zwei getrennte Felder «Grund / Bemerkung» und «Entschuldigung» (`frontend/detail.html`, `frontend/src/js/pages/detail.js`) |

**Kontrolle nach der Behebung**

- 52 neue automatische Prüfungen zu den fünf Fehlern, alle bestanden (zum Beispiel: Grund mit 500 Zeichen wird gespeichert, mit 501 abgelehnt; Uhrzeit weicht höchstens eine Minute von der Uhr ab; Leerzustand in allen drei Rollen; Grund und Entschuldigung stehen getrennt).
- Alle bisherigen Tests wiederholt: zusammen 178 Prüfungen bestanden, siehe [codequalitaet.md](codequalitaet.md).
- Auf dem Laptop mit dem echten Backend (Windows, Express, better-sqlite3) nachgeprüft: 26 Anfragen ans Backend und 16 Prüfungen über die Oberfläche, alle bestanden. Die Detailseite wurde mit allen 12 Testabsenzen und mit einer Absenz geprüft, die Grund und Entschuldigung hat. Die Testabsenzen wurden danach wieder gelöscht.
- Schlusskontrolle am Stand `da9469f` (07.12.2026, 20 Uhr): Der ganze Ablauf wurde auf dem Laptop im Browser nochmals in allen Rollen durchgespielt, von M1 bis M9 und S1 bis S5, dazu die Rechte jeder Rolle direkt am Backend. 44 Prüfungen, keine neuen Fehler. Danach waren wieder genau die 12 Testabsenzen vorhanden.

## Bekannte Punkte vom 07.12.2026 (am 08.12.2026 behoben)

| Punkt | Was geändert wurde |
|---|---|
| Dozierende konnten eine unentschuldigte Absenz auch für ein Datum in der Zukunft erfassen | Neue Regel in Frontend und Backend: Erfassen geht nur für heute oder früher (höchstens ein Jahr zurück), Melden für heute oder später (höchstens ein Jahr im Voraus). Die Meldung steht beim Feld Datum. |
| Die Meldung «gespeichert» oder «gelöscht» erschien nach dem Neuladen der Seite noch einmal | Der Hinweis steht nicht mehr in der Adresse. Die Seite merkt ihn sich für genau eine Anzeige (`merkeHinweis` und `nimmHinweis` in `sitzung.js`). Nach dem Neuladen oder dem Wechsel der Person ist die Meldung weg. |
| Bei 320 px Breite war die Seite 12 px zu breit | Die Auswahl «Angemeldet als» wird nie breiter als die Seite. Bei 320, 375, 768, 1024, 1280 und 1920 px gibt es kein horizontales Scrollen. |

Die Kontrolle aller Bewertungskriterien vom 08.12.2026 steht in [fachliche-umsetzung.md](fachliche-umsetzung.md).

## Ansicht 375 px

Alle drei Seiten ohne horizontales Scrollen der Seite; die Tabelle scrollt in ihrem eigenen Rahmen. Screenshots: [Übersicht](375px-uebersicht.png), [Erfassen mit Feldfehlern](375px-erfassen-mit-feldfehlern.png), [Details](375px-detail.png).
