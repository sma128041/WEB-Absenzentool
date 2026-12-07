# Usability und Barrierefreiheit (G5.1 bis G5.5)

Datum: 07.12.2026 · Geprüft von Abu mit Claude (KI), siehe KI-Deklaration im [README](../../README.md)

## Ergebnis

| Prüfpunkt | Erfüllt | Nachweis |
|---|---|---|
| G5.1 Lighthouse Accessibility ergibt auf der Startseite mind. 80 Punkte | Ja, 100 Punkte | [Lighthouse-Bericht der Startseite](lighthouse-uebersicht.png) |
| G5.2 Der Kernprozess ist vollständig mit der Tastatur bedienbar | Ja | [Tastaturtest ohne Maus](#g52-tastaturtest-ohne-maus): der ganze Ablauf in allen Rollen, 50 Prüfungen |
| G5.3 Der Fokus ist jederzeit sichtbar (kein `outline: none` ohne Ersatz) | Ja | Suche nach `outline: none` ergibt 0 Treffer. 268 Tab-Halte geprüft, Rahmen 3 px, Kontrast mindestens 12 : 1, [Screenshots](#g53-sichtbarer-fokus) |
| G5.4 Alle informativen Bilder und Icons haben einen alt-Text oder ein aria-label | Ja | Es gibt keine informativen Bilder. Zierzeichen sind mit `aria-hidden` versteckt, alle Felder, Knöpfe und Links haben einen Namen, siehe [unten](#g54-bilder-icons-und-namen) |
| G5.5 Nach jeder Aktion erscheint eine sichtbare Rückmeldung | Ja | [Tabelle aller Aktionen](#g55-rückmeldung-nach-jeder-aktion), [Screenshot bei 375 px](tastatur-rueckmeldung-375px.png) |

## G5.1 Lighthouse

| Seite | Angemeldet als | Accessibility | Performance | Best Practices | SEO |
|---|---|---|---|---|---|
| Übersicht `/` (Startseite) | Sandra Huber (Schulleitung) | **100** | 86 | 100 | 100 |
| Erfassen `/erfassen.html` | Anna Weber (Dozierende) | 100 | 88 | 100 | 100 |
| Details `/detail.html?id=1` | Lena Meier (Studierende) | 100 | 85 | 100 | 100 |

Berichte: [Startseite](lighthouse-uebersicht.png), [Erfassen](lighthouse-erfassen.png), [Details](lighthouse-detail.png). Gemessen am 08.12.2026 (nach der Kontrolle aller Bewertungskriterien) mit Lighthouse 13.5.0 in den DevTools von Chrome 158, Gerät «Mobile», in der Testumgebung von Claude. Nachprüfen: Seite in Chrome öffnen, F12, Reiter «Lighthouse», «Analyze page load».

## G5.2 Tastaturtest ohne Maus

Der ganze Kernprozess wurde nur mit der Tastatur bedient: Tab, Umschalt+Tab, Enter, Leertaste, Pfeiltasten und Tippen. Die Maus wurde nicht benutzt, auch nicht für den Wechsel der Person.

| Nr. | Schritt | Tasten | Ergebnis |
|---|---|---|---|
| 1 | Seite öffnen | Tab | Der Link «Zum Inhalt springen» erscheint. Mit Enter springt der Fokus zum Inhalt, der nächste Tab steht im ersten Feld des Filters. |
| 2 | Person wechseln | Tab bis «Angemeldet als», dann Pfeil ↓ oder ↑ | Die Seite zeigt die Absenzen der gewählten Person. Der Fokus steht danach wieder auf dem Dropdown, man kann sofort weiter mit den Pfeiltasten wählen. |
| 3 | Lena meldet eine Absenz im Voraus | Enter auf «Absenz erfassen», Unterricht und Datum tippen, Lektionen und Grund tippen, Enter auf «Absenz speichern» | Übersicht mit der Meldung «Die Absenz wurde gespeichert.» |
| 4 | Formular leer absenden | Enter auf «Absenz speichern» | Die falschen Felder sind rot markiert, der Fokus steht im ersten falschen Feld, darunter steht der Fehlertext. |
| 5 | Anna bestätigt die Meldung | Tab bis zum Link «Details» der Absenz, Enter, Tab bis «Bestätigen», Leertaste | Status «Entschuldigt», die Meldung «Der Status wurde geändert.» hat den Fokus. Der nächste Tab geht zum nächsten Knopf. |
| 6 | Anna erfasst eine Absenz | Person und Unterricht durch Tippen wählen, Datum und Lektionen tippen, Enter im Feld | Gespeichert. Beim zweiten Mal mit denselben Angaben: rote Meldung «… schon eine Absenz erfasst.», sie hat den Fokus. |
| 7 | Anna bearbeitet die Absenz | Enter auf «Absenz bearbeiten», Lektionen ändern, Enter | Detailseite mit «Änderungen gespeichert.» und der neuen Zahl. |
| 8 | Noah reicht die Entschuldigung ein | Begründung tippen, Tab, Enter oder Leertaste auf «Entschuldigung senden» | Zu kurz: Fehlertext, Fokus zurück im Feld. Lang genug: Status «Entschuldigung eingereicht», Meldung mit Fokus. |
| 9 | Anna lehnt ab und löscht | Enter auf «Ablehnen», dann Enter auf «Absenz löschen», Rückfrage des Browsers mit Enter bestätigen (Esc bricht ab) | Status «Abgelehnt», Verlauf mit drei Einträgen. Nach dem Löschen: Übersicht mit «Die Absenz wurde gelöscht.» |
| 10 | Filtern und sortieren | Im Suchfeld tippen, Status durch Tippen wählen, Sortierung mit Pfeil ↓, Enter auf «Filter zurücksetzen» | Die Liste ändert sich sofort, darunter steht zum Beispiel «2 von 7 Absenzen angezeigt». Enter im Suchfeld lädt die Seite nicht neu. |
| 11 | Schulleitung sieht nach | Person wechseln, Enter auf «Details» | Die Absenz mit Verlauf wird angezeigt, es gibt keine Knöpfe zum Ändern. |

**Reihenfolge mit Tab** (folgt dem Bildschirm von oben nach unten, es gibt kein `tabindex` grösser als 0):

- Übersicht: Skip-Link, Logo, «Übersicht», «Absenz erfassen», «Angemeldet als», Suche, Fach, Status, Sortierung, «Filter zurücksetzen», «+ Absenz erfassen», dann die Links «Details».
- Erfassen: Kopfzeile wie oben, Art der Absenz, Person, Unterricht, Datum (Tag, Monat, Jahr, Kalender-Knopf), Lektionen, Grund, «Absenz speichern», «Abbrechen».
- Details: Kopfzeile wie oben, «Zurück zur Übersicht», dann die Knöpfe, die zu Rolle und Status passen, oder das Feld «Begründung» mit «Entschuldigung senden».

Es gibt keine Tastaturfalle: Nach dem letzten Element verlässt Tab die Seite. Versteckte Knöpfe sind nicht erreichbar.

Der Test lief automatisch mit Playwright in Chrome (nur Tastenbefehle). Danach wurden die Schritte 1 bis 5, das Löschen und der Filter auf Abus Laptop im Browser mit echten Tastendrücken wiederholt, mit demselben Ergebnis. In der Testumgebung ist Chrome englisch, das Datumsfeld will dort Monat/Tag/Jahr. In einem deutschen Browser tippt man Tag, Monat, Jahr.

## G5.3 Sichtbarer Fokus

Die Regel in `frontend/src/css/style.css` gilt für alle Elemente:

```css
:focus-visible,
input[type="date"]:focus-within,
.role-switch select:focus {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
  box-shadow: 0 0 0 2px var(--color-focus-light);
}
```

- Der Rahmen ist dunkelblau, direkt am Element liegt ein weisser Rand. Auf hellem Hintergrund sieht man den dunklen Rahmen, in der dunklen Kopfzeile den weissen Rand.
- Suche nach `outline: none` und `outline: 0` in allen Dateien von `frontend/`: 0 Treffer.
- Ein Test ist auf 11 Seitenzuständen und in zwei Breiten (1280 px und 375 px) mit Tab durch jede Seite gegangen: 268 Halte. Jeder Halt hat einen sichtbaren Rahmen und liegt im sichtbaren Bereich. Der Kontrast des Rahmens zum Hintergrund ist 12.2 : 1 bis 13.2 : 1 (WCAG verlangt 3 : 1).
- Der Fokus geht nie verloren: Verschwindet der gedrückte Knopf (zum Beispiel «Bestätigen»), steht der Fokus auf der Meldung. Nach dem Wechsel der Person steht er wieder auf dem Dropdown.
- Im Datumsfeld zeigt der Rahmen auch dann das Feld, wenn der Fokus auf dem Kalender-Knopf im Feld steht. Die Personenwahl zeigt den Rahmen immer, wenn sie den Fokus hat, auch direkt nach dem Neuladen.

Screenshots, alle nur mit der Tastatur erzeugt: [Kopfzeile](tastatur-fokus-kopfzeile.png), [Filter](tastatur-fokus-filter.png), [Liste](tastatur-fokus-liste.png), [Formular](tastatur-fokus-formular.png), [Meldung nach einer Aktion bei 375 px](tastatur-rueckmeldung-375px.png).

## G5.4 Bilder, Icons und Namen

- Die drei Seiten haben keine Bilder (`<img>`, `<svg>`), nur das Symbol im Browser-Tab. Es gibt also kein informatives Bild ohne Text.
- Vier Zierzeichen tragen keine eigene Information und sind mit `aria-hidden="true"` vor Screenreadern versteckt: das Logo «A» neben dem Namen «Absenzen-Tool», der Pfeil vor «Zurück zur Übersicht», das Plus vor «Absenz erfassen» und der rote Stern bei Pflichtfeldern.
- Pflichtfelder haben zusätzlich das Attribut `required`, und über dem Formular steht «Felder mit einem Stern (*) sind Pflichtfelder.».
- Jedes Formularfeld hat ein `<label>`, jeder Knopf und jeder Link einen Text.
- Die Links «Details» in der Liste heissen für Screenreader eindeutig, zum Beispiel «Details zur Absenz von Lena Meier, CYS, 03.11.2026» (`aria-label`).
- Der Status steht immer als Text im Badge, die Farbe kommt nur dazu.

## G5.5 Rückmeldung nach jeder Aktion

| Aktion | Sichtbare Rückmeldung | Wo |
|---|---|---|
| Seite öffnen | «Daten werden geladen …», danach die Liste. Bei einem Fehler: «Die Absenzen konnten nicht geladen werden. Bitte Seite neu laden.» | oben auf der Übersicht |
| Filtern, sortieren, zurücksetzen | Liste und Kennzahlen ändern sich sofort, dazu «3 von 12 Absenzen angezeigt». Ohne Treffer: «Keine Absenzen passen zum Filter.» mit Hinweis | direkt unter dem Filter und in der Liste |
| Person wechseln | Das Dropdown zeigt die Person, die Seite zeigt ihre Absenzen und ihre Knöpfe | Kopfzeile |
| Absenz speichern (erfassen oder melden) | «Die Absenz wurde gespeichert.» | oben auf der Übersicht |
| Falsche Eingabe im Formular | Feld rot, Fehlertext darunter, «Bitte korrigiere die markierten Felder.», Fokus im ersten falschen Feld | beim Feld |
| Fehler vom Backend, zum Beispiel doppelte Absenz | rote Meldung mit dem Grund, sie bekommt den Fokus | über dem Formular |
| Absenz bearbeiten | «Änderungen gespeichert.» | oben auf der Detailseite |
| Status ändern (bestätigen, akzeptieren, ablehnen, Entschuldigung senden) | «Der Status wurde geändert.», neues Badge, neuer Eintrag im Verlauf. Die Meldung bekommt den Fokus | oben auf der Detailseite |
| Absenz löschen | Rückfrage «Willst du diese Absenz wirklich löschen?», danach «Die Absenz wurde gelöscht.» | oben auf der Übersicht |
| Backend nicht erreichbar | «Keine Verbindung zum Server. Bitte später erneut versuchen.» | bei der Aktion |

Während eine Anfrage läuft, sind die Knöpfe gesperrt. Die Meldungen und die Trefferzahl haben `role="status"` oder `role="alert"`, Screenreader lesen sie vor. Die Fehlertexte der Felder sind über `aria-describedby` mit ihrem Feld verbunden.

Geprüft bei 375 px Breite: Nach jeder Aktion steht die Meldung im sichtbaren Bereich. Auf dem Handy lag sie vorher oberhalb des Bildschirms, wenn man unten auf einen Knopf drückte. Jetzt bekommt sie den Fokus und rückt damit ins Bild ([Screenshot](tastatur-rueckmeldung-375px.png)).

## Was für G5 geändert wurde

- Fokusrahmen: dunkelblau mit weissem Rand statt gelb. Der gelbe Rahmen hatte auf Weiss nur einen Kontrast von 2 : 1.
- Rückmeldungen nach einer Aktion bekommen den Fokus (Detailseite und Formular). So sind sie auch auf dem Handy im Bild, und der Fokus geht nicht verloren, wenn der gedrückte Knopf verschwindet.
- Nach dem Wechsel der Person steht der Fokus wieder auf dem Dropdown. Vorher musste man nach jedem Wechsel von vorne durch die Seite tabben.
- Neu steht unter dem Filter, wie viele Absenzen angezeigt werden.
- Die Links «Details» haben einen eindeutigen Namen, Pfeil und Plus sind als Zierde markiert, über dem Formular steht der Hinweis zu den Pflichtfeldern.
- Die Auswahlknöpfe «Art der Absenz» sind 24 px gross (vorher 18 px), damit man sie auf dem Handy gut trifft.

## Kontrolle

- 50 Prüfungen im Tastaturtest bestanden, dazu 326 weitere automatische Prüfungen (zusammen 376, Stand 08.12.2026).
- Eigene Prüfung der Barrierefreiheit in 32 Zuständen (16 Zustände, 375 px und 1350 px): kleinster Textkontrast 4.84 : 1, keine Probleme.
- Konsole ohne Fehler und Warnungen.

Die Tests liefen in der Testumgebung von Claude (Playwright in Chrome). Sie sind kein Teil des Repositories.

## So lässt es sich von Hand nachprüfen

1. Seite öffnen und die Maus weglegen.
2. Tab drücken: Der Link «Zum Inhalt springen» erscheint oben links.
3. Mit Tab weitergehen: Jedes Element bekommt einen dunkelblauen Rahmen.
4. Bei «Angemeldet als» mit den Pfeiltasten eine Person wählen.
5. Mit Tab und Enter eine Absenz erfassen, öffnen, den Status ändern und löschen, wie in der Tabelle oben.
