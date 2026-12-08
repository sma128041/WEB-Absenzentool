# Nachweise

Stand: 08.12.2026 · Geprüft von Abu mit Claude (KI), siehe KI-Deklaration im [README](../../README.md)

| Nachweis | Ergebnis | Beleg |
|---|---|---|
| HTML gültig, W3C-Validator pro Seite (G1.1) | ✅ 3 Seiten, 0 Fehler, 0 Warnungen (geprüft am 08.12.2026, Stand `1768e4e`) | [index.html](w3c-html-index.png), [erfassen.html](w3c-html-erfassen.png), [detail.html](w3c-html-detail.png) |
| CSS gültig (W3C CSS-Validator, CSS Level 3 + SVG) | ✅ 0 Fehler, 4 Warnungen (geprüft am 08.12.2026, Stand `1768e4e`, siehe unten) | [style.css](w3c-css.png) |
| Jede Seite bei 375 px (G3.2, G3.4, G3.5) | ✅ 3 Seiten ohne horizontales Scrollen | [Übersicht](375px-uebersicht.png), [Erfassen](375px-erfassen-mit-feldfehlern.png), [Details](375px-detail.png) |
| Konsole nach vollständigem Prozessdurchlauf (G4.1) | ✅ keine Fehler, keine Warnungen | [nach dem Prozessdurchlauf](konsole-nach-prozessdurchlauf.png), dazu pro Seite: [Übersicht](konsole-uebersicht.png), [Erfassen](konsole-erfassen.png), [Details](konsole-detail.png) |
| Usability und Barrierefreiheit (G5.1 bis G5.5) | ✅ Tastaturtest ohne Maus bestanden, Fokus überall sichtbar, Rückmeldung nach jeder Aktion | [usability-barrierefreiheit.md](usability-barrierefreiheit.md), Screenshots: [Fokus im Filter](tastatur-fokus-filter.png), [Kopfzeile](tastatur-fokus-kopfzeile.png), [Liste](tastatur-fokus-liste.png), [Formular](tastatur-fokus-formular.png), [Rückmeldung bei 375 px](tastatur-rueckmeldung-375px.png) |
| Barrierefreiheit (eigene Prüfung) | ✅ Kontrast überall mindestens 4.84 : 1, alle Felder mit Label | Prüfung unten |
| Lighthouse-Bericht der Startseite (G5.1) | ✅ Accessibility 100, Performance 86, Best Practices und SEO je 100 (gemessen am 08.12.2026) | [Startseite](lighthouse-uebersicht.png), dazu [Erfassen](lighthouse-erfassen.png) und [Details](lighthouse-detail.png) |
| Codequalität | ✅ keine verbotenen Muster, Funktionen höchstens 38 Zeilen, JSDoc überall | [codequalitaet.md](codequalitaet.md) |
| Codearchitektur (U5.1 bis U5.5) | ✅ 22 ES-Module mit klarer Aufgabe, Statuswerte nur in den Konstanten, gemeinsame Funktionen statt kopierter Stellen | [codearchitektur.md](codearchitektur.md) |
| Gesamttest in allen Rollen | ✅ 5 Fehler gefunden und behoben; nach allen Änderungen 376 automatische Prüfungen bestanden | [gesamttest.md](gesamttest.md) |
| Fachliche Umsetzung (U1 bis U4) | ✅ jedes Akzeptanzkriterium von M1 bis M9 und S1 bis S5 einzeln geprüft, dazu Statusübergänge, Daten und Falscheingaben (86 Prüfungen) | [fachliche-umsetzung.md](fachliche-umsetzung.md) |
| Automatische Tests im Repository (Bonus X3) | ✅ 40 Tests bestanden (`npm test` in `backend/` und `frontend/`), auch auf dem Laptop unter Windows | [backend/tests](../../backend/tests), [frontend/tests](../../frontend/tests) |
| Test von null (A02) | ✅ auf Abus Laptop frisch geklont und installiert in 22 Sekunden, Anwendung läuft, Testdaten vorhanden. Zusätzlich auf zwei fremden Rechnern mit Linux: Server von Render (gebaut und gestartet) und Testumgebung (Tests) | [test-von-null.md](test-von-null.md) |
| Deployment (Bonus X4) | ✅ öffentlich erreichbar unter <https://absenzen-tool.onrender.com>, 48 Prüfungen an der veröffentlichten Seite bestanden | [deployment.md](deployment.md), Screenshots: [Seite](deployment-seite.png), [Render](deployment-render.png) |

## W3C

Geprüft wurden die Dateien so, wie sie auf GitHub liegen: Stand `1768e4e` vom 08.12.2026. Das ist der letzte Stand, an dem HTML und CSS geändert wurden. Die vier Screenshots zeigen die Ergebnisseiten dieser Prüfung. In jedem Screenshot steht die geprüfte Adresse mit der Nummer des Commits.

| Datei | Prüfer | Ergebnis | Screenshot |
|---|---|---|---|
| `frontend/index.html` | [Nu Html Checker](https://validator.w3.org/nu/?doc=https://raw.githubusercontent.com/sma128041/WEB-Absenzentool/main/frontend/index.html&parser=html&laxtype=yes) | «Document checking completed. No errors or warnings to show.» | [w3c-html-index.png](w3c-html-index.png) |
| `frontend/erfassen.html` | [Nu Html Checker](https://validator.w3.org/nu/?doc=https://raw.githubusercontent.com/sma128041/WEB-Absenzentool/main/frontend/erfassen.html&parser=html&laxtype=yes) | «Document checking completed. No errors or warnings to show.» | [w3c-html-erfassen.png](w3c-html-erfassen.png) |
| `frontend/detail.html` | [Nu Html Checker](https://validator.w3.org/nu/?doc=https://raw.githubusercontent.com/sma128041/WEB-Absenzentool/main/frontend/detail.html&parser=html&laxtype=yes) | «Document checking completed. No errors or warnings to show.» | [w3c-html-detail.png](w3c-html-detail.png) |
| `frontend/src/css/style.css` | [CSS-Validator](https://jigsaw.w3.org/css-validator/validator?uri=https://cdn.jsdelivr.net/gh/sma128041/WEB-Absenzentool@main/frontend/src/css/style.css&profile=css3svg) | «Gratulation! Es wurden keine Fehler gefunden.» | [w3c-css.png](w3c-css.png) |

Die Links wiederholen die Prüfung mit dem aktuellen Stand auf GitHub. Dazu zwei Hinweise:

- GitHub liefert Rohdateien mit dem Typ `text/plain` statt `text/html`. Ohne Zusatz bricht der HTML-Validator darum mit «IO Error: Non-XML Content-Type: text/plain» ab, bevor er etwas prüft. Der Zusatz `&parser=html&laxtype=yes` in den Links sagt ihm, dass er die Datei trotzdem als HTML prüfen soll. Dasselbe erreicht man, wenn man auf <https://validator.w3.org/nu/> «Check by text input» wählt und den Inhalt der Datei einfügt.
- Der CSS-Validator braucht die Datei mit dem Typ `text/css`. Darum wird dieselbe Datei über jsDelivr geladen, das sie unverändert aus dem Repository holt.

Die 4 Warnungen im CSS sind keine Fehler:

- Zeilen 66 und 249: Der Validator prüft Werte aus CSS-Variablen (`var(--…)`) nicht.
- Zeile 670 (zweimal): `clip: rect(0 0 0 0)` in der Hilfsklasse `.visually-hidden`. Die Eigenschaft `clip` gilt als veraltet, und der Validator erwartet Kommas in `rect()`. Die Klasse versteckt Text nur für die Augen, Screenreader lesen ihn weiter vor.

## Ansicht 375 px

Alle drei Seiten wurden mit 375 px Breite geöffnet. Die Seite ist nie breiter als der Bildschirm, die Tabelle der Übersicht scrollt in ihrem eigenen Rahmen. Die Screenshots stammen aus einem automatischen Test mit Chrome und zeigen den Stand vom 08.12.2026.

## Lighthouse

| Seite | Angemeldet als | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|---|
| Übersicht `/` (Startseite) | Sandra Huber (Schulleitung) | 86 | 100 | 100 | 100 |
| Erfassen `/erfassen.html` | Anna Weber (Dozierende) | 88 | 100 | 100 | 100 |
| Details `/detail.html?id=1` | Lena Meier (Studierende) | 85 | 100 | 100 | 100 |

Gemessen mit Lighthouse 13.5.0 in den DevTools von Chrome 158. Einstellungen: Modus «Navigation», Gerät «Mobile» (Moto G Power, langsames 4G, CPU 4-fach gebremst). «Clear storage» war abgewählt, damit die gewählte Person angemeldet bleibt.

Die Messung lief in der Testumgebung von Claude, zuletzt am 08.12.2026 nach der Kontrolle aller Bewertungskriterien: Die Seiten kamen von einem einfachen Dateiserver, das Backend lief mit den Testdaten. Accessibility, Best Practices und SEO hängen nur vom Code ab. Die Performance hängt auch vom Computer und vom Server ab und kann auf einem anderen Gerät etwas anders ausfallen.

Der Abzug bei der Performance kommt von einem Messwert: Beim Laden verschiebt sich der Inhalt, sobald die Daten vom Backend ankommen (Cumulative Layout Shift 0.24 bis 0.29). Alle anderen Messwerte sind grün.

So lässt sich die Messung wiederholen: Seite in Chrome öffnen, F12 drücken, Reiter «Lighthouse» wählen und auf «Analyze page load» klicken.

## Browser-Konsole

**Nach vollständigem Prozessdurchlauf (G4.1):** Die Konsole der Chrome-DevTools war die ganze Zeit offen, mit «Preserve log», damit sie beim Seitenwechsel nicht geleert wird. Dann wurde der ganze Prozess über die Oberfläche durchgespielt:

1. Lena Meier meldet eine Absenz im Voraus, Anna Weber bestätigt sie.
2. Anna Weber erfasst Noah Keller und ändert die Lektionen (Bearbeiten).
3. Noah Keller reicht eine Entschuldigung ein, Anna Weber akzeptiert sie. Der Verlauf hat drei Einträge.
4. Anna Weber erfasst eine weitere Absenz und löscht sie wieder.
5. Filtern, Sortieren und Zurücksetzen in der Übersicht, zum Schluss die Ansicht der Schulleitung.

Der [Screenshot](konsole-nach-prozessdurchlauf.png) zeigt die Konsole danach: 15 Einträge «Navigated to …» für die besuchten Seiten, keine Fehler, keine Warnungen, «No issues».

**Pro Seite:** Die drei weiteren Screenshots zeigen links die Seite und rechts die Konsole, direkt nach dem Neuladen: keine Meldungen, «No issues».

Ein automatischer Test (Playwright in Chrome) hat 16 Zustände der drei Seiten in zwei Bildschirmgrössen geöffnet und die Konsole mitgelesen, zum Beispiel die Übersicht in jeder Rolle, das Formular mit Feldfehlern und die Detailseite in jedem Status. Ergebnis: keine Fehler und keine Warnungen.

Eine gewollte Ausnahme: Wird eine Absenz geöffnet, die es nicht gibt (`detail.html?id=999`), meldet der Browser die 404-Antwort des Backends in der Konsole. Die Seite zeigt dazu eine verständliche Meldung.

## Barrierefreiheit (eigene Prüfung)

Dieselben 16 Zustände wurden bei 375 px und bei 1350 px Breite geprüft:

- Kontrast jedes sichtbaren Textes gegen seinen Hintergrund berechnet: kleinster Wert 4.84 : 1 (WCAG AA verlangt 4.5 : 1).
- Jeder Knopf und jedes Formularfeld ist mindestens 24 px hoch und breit. Kleiner sind nur Links, die als Text in einer Zeile stehen.
- Jedes Formularfeld hat ein Label, jeder Knopf und jeder Link einen Namen.
- Überschriften ohne Sprünge, ein `<main>` pro Seite, keine doppelten `id`.
- `lang="de"`, Titel, Meta-Beschreibung und ein Viewport ohne Zoom-Sperre sind auf jeder Seite vorhanden.

Diese Prüfung ersetzt Lighthouse nicht, sie deckt aber dessen wichtigste Punkte zur Barrierefreiheit ab.
