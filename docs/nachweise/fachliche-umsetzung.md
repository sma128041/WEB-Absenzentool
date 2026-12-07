# Fachliche Umsetzung (U1 bis U4)

Datum: 08.12.2026 · Geprüft von Abu mit Claude (KI), siehe KI-Deklaration im README · Stand: Testdaten frisch geladen (`backend/data/` gelöscht)

Jedes Akzeptanzkriterium der Must- und Should-Stories und die Prüfpunkte U2 bis U4 wurden einzeln geprüft: über die Oberfläche (Chrome, automatisch gesteuert mit Playwright) und mit direkten Anfragen ans Backend. Es waren 86 Prüfungen, alle sind bestanden. Die Prüfskripte dazu sind nicht Teil des Repositories. Die Regeln selbst prüfen zusätzlich die 40 automatischen Tests im Repository (`npm test` in `backend/` und `frontend/`).

Grundlage: [User Stories](../spezifikationen/user-stories.md) und [Zustandsdiagramm](../spezifikationen/diagramme/3_zustand_absenz.png).

## U1 Abdeckung der Spezifikation

Mindestumfang für drei Personen: 7 Must-Stories mit je 2 Akzeptanzkriterien und 4 Should-Stories. Vorhanden und umgesetzt sind 9 Must-Stories (26 Akzeptanzkriterien) und alle 5 Should-Stories (10 Akzeptanzkriterien).

| Kriterium | So geprüft | Ergebnis |
|---|---|---|
| M1.1 Rolle in der Kopfzeile wählen | «Angemeldet als» zeigt 8 Personen mit ihrer Rolle (alle drei Rollen). Nach dem Wechsel zu Lena Meier stehen nur ihre Absenzen in der Liste. | ✅ |
| M1.2 Nur die Aktionen der eigenen Rolle | Dieselbe eingereichte Absenz in drei Rollen geöffnet: Studierende sehen keine Knöpfe, die zuständige Dozentin sieht «akzeptieren», «Ablehnen» und «löschen», die Schulleitung nichts. Der Link «Absenz erfassen» fehlt bei der Schulleitung. | ✅ |
| M1.3 Backend lehnt fremde Aktionen ab | 10 Anfragen in der falschen Rolle oder ohne Person: jede mit 401 oder 403 und einer Meldung abgelehnt, nichts verändert. | ✅ |
| M2.1 Nach dem Senden «Gemeldet», in der Übersicht | Als Lena gemeldet: Status «Gemeldet», Bestätigung und neue Zeile in der Übersicht. | ✅ |
| M2.2 Datum in der Vergangenheit: Meldung beim Feld | Datum von gestern: Meldung beim Feld Datum, nichts gespeichert. | ✅ |
| M2.3 Lektionen ausserhalb 1 bis 10: Meldung beim Feld | 0, 11, -2, 2.5 und leer: jedes Mal die Meldung beim Feld, nichts gespeichert. | ✅ |
| M2.4 Nur Unterricht der eigenen Klasse | Lena (25A) sieht CYS, DTR und WEB der 25A, Luca (25B) LDS und WEB der 25B. Das Backend lehnt fremden Unterricht und fremde Personen ab. | ✅ |
| M3.1 Nach dem Speichern «Unentschuldigt», Bestätigung in der Übersicht | Als Anna erfasst: Status «Unentschuldigt», Meldung «Die Absenz wurde gespeichert.». | ✅ |
| M3.2 Person nicht in der Klasse: Fehlermeldung, nichts gespeichert | Luca (25B) im Unterricht CYS – 25A: Meldung oben und beim Feld «Studierende/r», Anzahl Absenzen unverändert. | ✅ |
| M3.3 Keine doppelte Absenz, auch nicht per Doppelklick | Dieselbe Absenz noch einmal: abgelehnt, Meldung beim Feld Datum. Doppelklick, zweimal Enter und drei Absendungen im selben Augenblick: je 1 Anfrage und 1 neue Absenz. | ✅ |
| M3.4 Lektionen ausserhalb 1 bis 10: Meldung beim Feld | 0 und 11: Meldung beim Feld. | ✅ |
| M4.1 Nach dem Senden «Eingereicht» | Als Lena entschuldigt: Status «Entschuldigung eingereicht», Begründung gespeichert, Rückmeldung sichtbar. | ✅ |
| M4.2 Begründung unter 10 Zeichen: Meldung beim Feld | Leer, 7 Zeichen, 9 Zeichen, nur Leerzeichen: Meldung beim Feld, Status bleibt. Das Backend lehnt 9 Zeichen ebenfalls ab. | ✅ |
| M4.3 Entschuldigen nur bei «Unentschuldigt» | Das Formular erscheint nur bei «Unentschuldigt». Bei den vier anderen Status lehnt das Backend mit 400 ab. | ✅ |
| M5.1 Akzeptieren und Ablehnen | Akzeptieren setzt «Entschuldigt», Ablehnen setzt «Abgelehnt». | ✅ |
| M5.2 Beurteilen nur bei «Eingereicht» | Die Knöpfe «akzeptieren» und «Ablehnen» gibt es nur bei «Eingereicht». Bei den anderen Status lehnt das Backend das Ablehnen mit 400 ab. | ✅ |
| M5.3 Abgelehnt bleibt abgelehnt | Bei «Abgelehnt» gibt es keinen Knopf zum Akzeptieren, das Backend antwortet mit 400, der Status bleibt. | ✅ |
| M6.1 Bestätigen: «Gemeldet» wird «Entschuldigt» | Als Anna bestätigt, Verlauf: Gemeldet, Entschuldigt. | ✅ |
| M6.2 Nur Dozierende des Unterrichts | Marco sieht die Absenz aus Annas Unterricht nicht (Meldung statt Detailseite) und bekommt beim Versuch 403. | ✅ |
| M7.1 Nur eigene Absenzen mit Datum, Fach, Lektionen, Status | Für alle vier Studierenden mit Absenzen: Die Liste stimmt Zeile für Zeile mit der Datenbank überein. | ✅ |
| M7.2 «Noch keine Absenzen erfasst» statt leerer Tabelle | Jana Vogel hat keine Absenz: Der Hinweis steht da, die Tabelle ist ausgeblendet. | ✅ |
| M8.1 Nur eigener Unterricht, neueste zuerst | Anna und Marco sehen je nur ihren Unterricht, sortiert nach Datum absteigend. | ✅ |
| M8.2 Nach dem Neuladen noch vorhanden | Backend gestoppt und neu gestartet, Seite neu geladen: alle Absenzen, Status und Verläufe unverändert. | ✅ |
| M8.3 Backend nicht erreichbar: verständliche Meldung | «Die Absenzen konnten nicht geladen werden. Bitte Seite neu laden.» Keine leere Tabelle, keine Kennzahlen mit 0. | ✅ |
| M9.1 Verlauf mit Zeitpunkt, Status und Rolle | Jeder Eintrag hat Datum und Uhrzeit, den neuen Status und die Rolle. Bei allen 19 Absenzen des Tests ist der letzte Eintrag der aktuelle Status. | ✅ |
| M9.2 Verlauf beginnt beim Erfassen oder Melden, zeitlich sortiert | Erster Eintrag «Unentschuldigt (Dozierende)» oder «Gemeldet (Studierende)», Zeitpunkte aufsteigend. | ✅ |
| S1.1 Filter Fach, Status und Name kombinieren | 8 Kombinationen: Zeilen, Kennzahlen und Trefferzahl stimmen mit der Nachrechnung überein. | ✅ |
| S1.2 Sortieren nach Datum, Name, Lektionen | Alle vier Sortierungen mit der erwarteten Reihenfolge verglichen. | ✅ |
| S2.1 Drei Kennzahlen | Offene Entschuldigungen, Unentschuldigt, Lektionen total: für alle 8 Personen von Hand nachgerechnet. | ✅ |
| S2.2 Kennzahlen passen sich dem Filter an | Bei jeder der 8 Filter-Kombinationen neu nachgerechnet. | ✅ |
| S3.1 Schulleitung sieht alle Klassen und Fächer | Alle Absenzen beider Klassen und aller vier Fächer. | ✅ |
| S3.2 Schulleitung kann nichts ändern | Keine Knöpfe bei keinem Status, die Seite «Absenz erfassen» zeigt nur eine Meldung. Das Backend lehnt alle fünf Aktionen mit 403 ab. | ✅ |
| S4.1 Datum, Lektionen und Grund ändern, solange «Unentschuldigt» | Geändert und gespeichert, die Detailseite zeigt die neuen Werte. Bei einer entschuldigten Absenz lehnt das Backend ab. | ✅ |
| S4.2 Dieselben Prüfungen wie beim Erfassen | Datum in der Zukunft, 12 Lektionen, leeres Datum und ein doppeltes Datum werden abgelehnt, je mit Meldung beim Feld. | ✅ |
| S5.1 Rückfrage vor dem Löschen | Die Rückfrage erscheint. Bei «Abbrechen» bleibt die Absenz. | ✅ |
| S5.2 Absenz samt Verlauf verschwindet | Nach dem Löschen: Bestätigung, eine Absenz weniger, die Detailseite gibt es nicht mehr. | ✅ |

## U2 Prozesslogik und Zustände

| Prüfpunkt | So geprüft | Ergebnis |
|---|---|---|
| U2.1 Mind. 3 Status mit Übergängen wie im Zustandsdiagramm | Fünf Status. Die Übergänge im Code (`UEBERGAENGE`) sind dieselben wie im Diagramm: Start → Gemeldet, Start → Unentschuldigt, Gemeldet → Entschuldigt, Unentschuldigt → Eingereicht, Eingereicht → Entschuldigt, Eingereicht → Abgelehnt. | ✅ |
| U2.2 Unzulässige Übergänge werden verhindert | Alle 25 Paare von Status mit allen 8 Personen probiert (200 Versuche direkt am Backend): Es klappen genau die vier Wechsel des Diagramms und nur durch die richtige Person. Jeder andere Versuch wird abgelehnt und verändert weder Status noch Verlauf. Die Oberfläche bietet nur die erlaubten Knöpfe an. | ✅ |
| U2.3 Mind. 2 Rollen mit unterschiedlichen Rechten | Drei Rollen. Sicht und Knöpfe je Rolle geprüft (siehe M1.2, M7.1, M8.1, S3), die Rechte zusätzlich am Backend (M1.3, S3.2). | ✅ |
| U2.4 Jede Statusänderung mit Zeitpunkt und Rolle im Verlauf | Nach jedem erlaubten Wechsel hat der Verlauf genau einen Eintrag mehr, mit Zeitpunkt, Status und Rolle. Die Detailseite zeigt ihn. | ✅ |
| U2.5 Konsistent nach mehreren Wechseln und Neuladen | Erfasst, entschuldigt, abgelehnt, dann Seite neu geladen und Backend neu gestartet: Status, Verlauf und Begründung sind gleich, die Übersicht zeigt denselben Status. | ✅ |

## U3 Datenmodell und Datenverarbeitung

| Prüfpunkt | So geprüft | Ergebnis |
|---|---|---|
| U3.1 Mind. 2 verknüpfte Entitäten mit eindeutigen IDs | Sechs Tabellen mit Fremdschlüsseln (siehe README, «Daten und Status»). Jede Absenz zeigt auf eine vorhandene Person und einen vorhandenen Unterricht, keine ID kommt doppelt vor. | ✅ |
| U3.2 Erfassen, Bearbeiten und Löschen | Über die Oberfläche durchgespielt (M2, M3, S4, S5). | ✅ |
| U3.3 Nach mind. 2 Kriterien kombiniert filtern und sortieren | Drei Filter (Name, Fach, Status) in 8 Kombinationen, vier Sortierungen, dazu Filter und Sortierung zusammen. | ✅ |
| U3.4 Auswertung stimmt | Die drei Kennzahlen wurden für alle 8 Personen und für jede Filter-Kombination aus den Daten nachgerechnet. | ✅ |
| U3.5 Daten mit fetch aus der API, Lade- und Fehlerzustand sichtbar | Die Übersicht lädt Personen, Fächer und Absenzen als JSON. Solange Daten unterwegs sind, steht auf allen drei Seiten «Daten werden geladen …». Bei einem Fehler steht eine Meldung (siehe U4.5). | ✅ |

## U4 Validierung und Robustheit

Alle Prüfungen des Formulars macht das Backend selbst noch einmal und meldet das betroffene Feld (`{ fehler, feld }`).

| Falscheingabe | Meldung beim Feld |
|---|---|
| Pflichtfeld leer (Person, Unterricht, Datum, Lektionen) | «Bitte eine Person auswählen.», «Bitte einen Unterricht auswählen.», «Bitte ein gültiges Datum eingeben.», «Die Anzahl Lektionen muss zwischen 1 und 10 liegen.» |
| Lektionen 0, 11, 100, -2, 0.5, 2.5 | «Die Anzahl Lektionen muss zwischen 1 und 10 liegen.» |
| Melden für gestern | «Im Voraus melden geht nur für heute oder ein späteres Datum.» |
| Melden für mehr als ein Jahr im Voraus (zum Beispiel 31.12.9999) | «Im Voraus melden geht höchstens ein Jahr im Voraus.» |
| Erfassen für ein Datum in der Zukunft | «Erfassen geht nur für heute oder ein früheres Datum.» |
| Erfassen für ein Datum vor mehr als einem Jahr (zum Beispiel 01.01.2020) | «Erfassen geht höchstens ein Jahr zurück.» |
| Person aus einer anderen Klasse | «Diese Person besucht diesen Unterricht nicht.» (Feld «Studierende/r») |
| Dieselbe Absenz ein zweites Mal | «Für diese Person ist an diesem Tag in diesem Unterricht schon eine Absenz erfasst.» (Feld «Datum») |
| Begründung leer, zu kurz oder nur Leerzeichen | «Bitte mindestens 10 Zeichen eingeben.» |

| Prüfpunkt | So geprüft | Ergebnis |
|---|---|---|
| U4.1 Fachliche Validierung über Pflichtfelder hinaus | Datum passend zur Art der Absenz, Lektionen 1 bis 10, Person gehört zur Klasse, keine doppelte Absenz, Begründung mit mindestens 10 Zeichen. | ✅ |
| U4.2 Falscheingaben mit Meldung beim Feld | Alle Eingaben der Tabelle oben probiert. Die Meldung steht rot unter dem Feld, das Feld ist markiert und hat den Fokus. Sobald man es korrigiert, verschwindet die Meldung. | ✅ |
| U4.3 Zweimaliges schnelles Absenden ohne doppelten Datensatz | Doppelklick, zweimal Enter, drei Absendungen im selben Augenblick und ein langsames Backend: jedes Mal 1 Anfrage und 1 Datensatz. Der Knopf ist gesperrt, solange die Anfrage läuft. Zusätzlich verhindert die Datenbank doppelte Absenzen (zwei gleiche Anfragen gleichzeitig: 201 und 409). Bei «Entschuldigung senden» und «akzeptieren» ergibt ein Doppelklick 1 Anfrage und 1 Eintrag im Verlauf. | ✅ |
| U4.4 Verständlicher Leerzustand | Keine Absenzen: «Noch keine Absenzen erfasst.» Filter ohne Treffer: «Keine Absenzen passen zum Filter.» Beide Male ohne leere Tabelle. Fehlende Angaben zeigt die Detailseite als «–». Unbekannte oder fehlende ID: Meldung statt leerer Seite. | ✅ |
| U4.5 Fehlgeschlagener Datenzugriff mit Meldung statt Absturz | Backend gestoppt und einzelne Anfragen blockiert: Auf jeder Seite und bei jeder Aktion steht eine Meldung, die Eingaben im Formular bleiben, ein zweiter Versuch klappt. Ungültiges JSON, unbekannte Adressen und IDs wie «abc» beantwortet das Backend mit 400 oder 404. | ✅ |

## Was bei dieser Kontrolle verbessert wurde

| Vorher | Jetzt |
|---|---|
| «Person nicht in der Klasse» und «doppelte Absenz» standen nur oben auf der Seite | Die Meldung steht auch beim betroffenen Feld (U4.2, Aktivitätsdiagramm 2a) |
| Erfassen war für jedes Datum möglich | Datum passend zur Art der Absenz, siehe Tabelle oben |
| Bei einer leeren Liste blieb der Tabellenkopf stehen | Die Tabelle wird ausgeblendet, es steht nur der Hinweis (M7.2) |
| Keine Testperson ohne Absenzen | Jana Vogel (25B) hat keine Absenz, so lässt sich M7.2 direkt prüfen |
| Die Meldung «gespeichert» erschien nach dem Neuladen und nach dem Wechsel der Person nochmals | Die Meldung erscheint genau einmal |
| Nach dem Speichern war der Knopf sofort wieder frei | Er bleibt gesperrt, bis die nächste Seite geladen ist; «Zurück» führt nicht mehr auf das abgeschickte Formular |
| Knöpfe und Links erschienen beim Laden kurz für jede Rolle | Sie sind im HTML ausgeblendet und erscheinen erst, wenn die Rolle sie benutzen darf |
| Lademeldung nur auf der Übersicht | «Daten werden geladen …» auf allen drei Seiten, das Formular erscheint erst, wenn es bereit ist |
| Bei einem Ladefehler zeigte die Übersicht Kennzahlen mit 0 | Es steht nur die Fehlermeldung |
| Seite «Absenz erfassen» ohne Backend: «Bitte wähle oben zuerst eine Person aus.» | «Keine Verbindung zum Server. Bitte später erneut versuchen.» |
| Ein ungenutzter Platzhalter für eine Could-Story (Warnung Absenzengrenze) und eine ungenutzte Meldung standen im HTML | Entfernt |
| Bei 320 px war die Seite 12 px zu breit, das Datumsfeld war 2 px höher als die anderen Felder | Kein horizontales Scrollen ab 320 px, alle einzeiligen Felder sind gleich hoch |
| Keine automatischen Tests im Repository | 40 Tests, Start mit `npm test` |
