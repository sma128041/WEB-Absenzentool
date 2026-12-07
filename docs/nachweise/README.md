# Nachweise

Stand: 07.12.2026 · Geprüft von Abu mit Claude (KI), siehe KI-Deklaration im [README](../../README.md)

| Nachweis | Ergebnis | Beleg |
|---|---|---|
| HTML gültig (W3C Nu Html Checker) | ✅ 3 Seiten, 0 Fehler, 0 Warnungen | [index.html](w3c-html-index.png), [erfassen.html](w3c-html-erfassen.png), [detail.html](w3c-html-detail.png) |
| CSS gültig (W3C CSS-Validator, CSS Level 3 + SVG) | ✅ 0 Fehler, 4 Warnungen (siehe unten) | [style.css](w3c-css.png) |
| Ansicht 375 px | ✅ 3 Seiten ohne horizontales Scrollen | [Übersicht](375px-uebersicht.png), [Erfassen](375px-erfassen-mit-feldfehlern.png), [Details](375px-detail.png) |
| Browser-Konsole | ✅ keine Fehler und Warnungen im normalen Betrieb | [Übersicht](konsole-uebersicht.png), [Erfassen](konsole-erfassen.png), [Details](konsole-detail.png) |
| Barrierefreiheit (eigene Prüfung) | ✅ Kontrast überall mindestens 4.84 : 1, alle Felder mit Label | Prüfung unten |
| Lighthouse ≥ 80 | ✅ Performance 85 bis 89, Accessibility, Best Practices und SEO je 100 | [Übersicht](lighthouse-uebersicht.png), [Erfassen](lighthouse-erfassen.png), [Details](lighthouse-detail.png) |
| Codequalität | ✅ keine verbotenen Muster, Funktionen höchstens 36 Zeilen, JSDoc überall | [codequalitaet.md](codequalitaet.md) |
| Gesamttest in allen Rollen | ✅ 178 Prüfungen bestanden, 5 Fehler gefunden und behoben | [gesamttest.md](gesamttest.md) |

## W3C

Geprüft wurden die Dateien so, wie sie auf GitHub liegen (Commit `44c5aed`).

| Datei | Prüfer | Ergebnis |
|---|---|---|
| `frontend/index.html` | [Nu Html Checker](https://validator.w3.org/nu/?doc=https://raw.githubusercontent.com/sma128041/WEB-Absenzentool/main/frontend/index.html) | «No errors or warnings to show.» |
| `frontend/erfassen.html` | [Nu Html Checker](https://validator.w3.org/nu/?doc=https://raw.githubusercontent.com/sma128041/WEB-Absenzentool/main/frontend/erfassen.html) | «No errors or warnings to show.» |
| `frontend/detail.html` | [Nu Html Checker](https://validator.w3.org/nu/?doc=https://raw.githubusercontent.com/sma128041/WEB-Absenzentool/main/frontend/detail.html) | «No errors or warnings to show.» |
| `frontend/src/css/style.css` | [CSS-Validator](https://jigsaw.w3.org/css-validator/validator?uri=https://cdn.jsdelivr.net/gh/sma128041/WEB-Absenzentool@main/frontend/src/css/style.css&profile=css3svg) | «Gratulation! Es wurden keine Fehler gefunden.» |

Die Links wiederholen die Prüfung mit dem aktuellen Stand auf GitHub. Der CSS-Validator braucht die Datei mit dem Typ `text/css`. GitHub liefert Rohdateien als `text/plain`, darum wird dieselbe Datei über jsDelivr geladen, das sie unverändert aus dem Repository holt.

Die 4 Warnungen im CSS sind keine Fehler:

- Zeilen 65 und 237: Der Validator prüft Werte aus CSS-Variablen (`var(--…)`) nicht.
- Zeile 648 (zweimal): `clip: rect(0 0 0 0)` in der Hilfsklasse `.visually-hidden`. Die Eigenschaft `clip` gilt als veraltet, und der Validator erwartet Kommas in `rect()`. Die Klasse versteckt Text nur für die Augen, Screenreader lesen ihn weiter vor.

## Ansicht 375 px

Alle drei Seiten wurden mit 375 px Breite geöffnet. Die Seite ist nie breiter als der Bildschirm, die Tabelle der Übersicht scrollt in ihrem eigenen Rahmen. Die Screenshots stammen aus einem automatischen Test mit Chrome.

## Lighthouse

| Seite | Angemeldet als | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|---|
| Übersicht `/` | Sandra Huber (Schulleitung) | 85 | 100 | 100 | 100 |
| Erfassen `/erfassen.html` | Anna Weber (Dozierende) | 89 | 100 | 100 | 100 |
| Details `/detail.html?id=2` | Marco Frei (Dozierende) | 88 | 100 | 100 | 100 |

Gemessen mit Lighthouse 13.5.0 in den DevTools von Chrome 158. Einstellungen: Modus «Navigation», Gerät «Mobile» (Moto G Power, langsames 4G, CPU 4-fach gebremst). «Clear storage» war abgewählt, damit die gewählte Person angemeldet bleibt.

Die Messung lief in der Testumgebung von Claude mit demselben Code wie Commit `9515bd4`: Die Seiten kamen von einem einfachen Dateiserver, das Backend lief mit den Testdaten. Accessibility, Best Practices und SEO hängen nur vom Code ab. Die Performance hängt auch vom Computer und vom Server ab und kann auf einem anderen Gerät etwas anders ausfallen.

Der Abzug bei der Performance kommt von einem Messwert: Beim Laden verschiebt sich der Inhalt, sobald die Daten vom Backend ankommen (Cumulative Layout Shift 0.21 bis 0.28). Alle anderen Messwerte sind grün.

So lässt sich die Messung wiederholen: Seite in Chrome öffnen, F12 drücken, Reiter «Lighthouse» wählen und auf «Analyze page load» klicken.

## Browser-Konsole

Die Screenshots zeigen links die Seite und rechts die Konsole der Chrome-DevTools, direkt nach dem Neuladen: keine Meldungen, «No issues».

Ein automatischer Test (Playwright in Chrome) hat 16 Zustände der drei Seiten in zwei Bildschirmgrössen geöffnet und die Konsole mitgelesen, zum Beispiel die Übersicht in jeder Rolle, das Formular mit Feldfehlern und die Detailseite in jedem Status. Ergebnis: keine Fehler und keine Warnungen.

Eine gewollte Ausnahme: Wird eine Absenz geöffnet, die es nicht gibt (`detail.html?id=999`), meldet der Browser die 404-Antwort des Backends in der Konsole. Die Seite zeigt dazu eine verständliche Meldung.

## Barrierefreiheit (eigene Prüfung)

Dieselben 16 Zustände wurden bei 375 px und bei 1350 px Breite geprüft:

- Kontrast jedes sichtbaren Textes gegen seinen Hintergrund berechnet: kleinster Wert 4.84 : 1 (WCAG AA verlangt 4.5 : 1).
- Jedes Formularfeld hat ein Label, jeder Knopf und jeder Link einen Namen.
- Überschriften ohne Sprünge, ein `<main>` pro Seite, keine doppelten `id`.
- `lang="de"`, Titel, Meta-Beschreibung und ein Viewport ohne Zoom-Sperre sind auf jeder Seite vorhanden.

Diese Prüfung ersetzt Lighthouse nicht, sie deckt aber dessen wichtigste Punkte zur Barrierefreiheit ab.
