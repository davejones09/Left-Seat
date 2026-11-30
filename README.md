# Left Seat

Karriere-Modus für Flugsimulatoren (X-Plane, MSFS & Co.) aus Sicht des Kapitäns.
Drei getrennte Karrieren, alle in Echtzeit: **Privatjet-Charter**, **Airline (Angestellter)** und **Airline (Inhaber)**.

## Privatjet-Charter
- Auftragsbörse am Standort mit echten Abflugzeiten, passend zu Reichweite, Piste und Pax
- Folgeaufträge, Stammkunden, mehrteilige Touren, Medevac, Leerflüge
- 6 Ränge, kaufbare Qualifikationen (Steilanflug, Gebirgsflugplätze, Ozean, VVIP)
- Empty Legs: Rückführungen zur Basis und Positionierungen, bei denen bis zum Abflug Passagiere dazubuchen können
- Rückführungsbonus, wenn der Jet nach über 24 h wieder an die Basis kommt
- Großveranstaltungen (Messen, Formel 1, Festivals) mit mehr Aufträgen und 20 % Aufschlag

## Airline
- Fiktive Airline mit Zufallsnamen (🎲) oder eigenem Namen, ICAO-Kürzel und Rufzeichen
- Firmenflotte aus mehreren Typen; der Dienstplan teilt Typ und Kennzeichen zu
- Dienstplan für 8 Tage: Umläufe, Nightstops, Langstrecke mit Layover, Reserve mit Callout, freie Tage
- Tauschbörse mit Monatslimit, Dienstplan-Wünsche (früh/spät, kurze Dienste, keine Langstrecke)
- Gehalt, Flugstundenzulage, Nachtzuschlag, Spesen, Leistungsprämie, OTP

## Airline-Inhaber
- Gründung mit Geschäftsmodell (Low-Cost/Full-Service) und Schwierigkeit (Entspannt/Normal/Profi)
- Flugzeugmarkt mit täglichen Angeboten: neu oder gebraucht, kaufen oder leasen; Neubestellung inkl. eigener Muster
- Crews pro Flugzeugklasse, ein Klick auf Bedarf
- Strecken ab Hub mit Frequenz, Abflugzeit, Preisstufe und Vorschau auf Auslastung und Ergebnis
- Betrieb läuft im Hintergrund weiter und wird beim Öffnen nachgerechnet
- Jeden Flug selbst fliegen (SimBrief, Off-/On-Block), spart Crewkosten
- Monatsabschluss, Kredit, Kraftstoffpreis, Betriebsprotokoll
- Firmenart Passage, Fracht oder Mischbetrieb
- Wartung: A-Check alle 500 Blockstunden, C-Check alle 3000 mit Überführung nach Hamburg/Shannon
- Frachterumbau (P2F) in Dresden: 737-800 → 737-800BCF, A321neo → A321P2F, A300-600R → A300-600F
- Ereignisse: Kraftstoffpreis-Sprünge, Fluglotsenstreiks, Unwetter, technische Defekte (AOG), Großveranstaltungen
- Anfragen für Sonderflüge (Fußballcharter, Hilfsflüge, Fracht-Großaufträge) zum Annehmen oder Ablehnen
- Konkurrenz auf deinen Strecken, die mit günstigen Preisen und gutem Ruf wieder verschwindet

## Cargo-Ops (alle Karrieren)
- Frachter: ATR 72-600F, 737-800BCF, A321P2F, A300-600F, 767-300F, A330-200F, 777F, 747-8F
- Frachtarten mit Briefing-Hinweis und Bewertung: Stückgut, Gefahrgut (Notoc), lebende Tiere, Verderbliches, Pharma, Übergröße, Post, Wertfracht
- Fracht-Drehkreuze, u. a. Leipzig, Köln, Lüttich, Ostende, Memphis, Louisville, Cincinnati, Anchorage, Hongkong
- Privatjet: Fracht-Charter (AOG-Ersatzteile, Pharma, Wertfracht, Rennsport) nach Zuladung
- Angestellter: nächtliche Fracht-Umläufe und Langstrecken-Fracht, Überführungsflüge zur Wartung
- SimBrief bekommt die Fracht direkt mit (cargo, units=KGS)

## Multiplayer (nur in der Claude-Version)
- Inhaber-Airline online stellen → 6-stelliger Einladungscode
- Mitspieler brauchen die App geteilt mit Stufe **Editor** und treten per Code bei
- Rollen: Inhaber, Mitinhaber, Flottenchef, Netzplaner, Pilot
- Gemeinsame Flotte, Strecken, Kasse; Flüge werden für andere gesperrt, sobald jemand sie übernimmt
- Zusammen fliegen: einer als Kapitän, einer als First Officer, beide bekommen den Logbucheintrag
- Online-Status, Live-Flüge auf der Karte, Betriebsprotokoll mit Namen
- Der Hintergrundbetrieb läuft immer nur bei einem Spieler, damit nichts doppelt abgerechnet wird

## Für alle
- Echtzeit (deutsche Zeit + UTC), Off-Block/On-Block per Knopf, Ruhezeiten laufen real
- Verpasste Flüge verfallen ohne Folgen – niemand wird gezwungen
- Vereinfachte EASA-Dienstzeitgrenzen
- SimBrief-Übergabe (Flugnummer, Typ, Kennzeichen, Pax, Zeit, FL, Ausweich) und Airframe-Daten
- Flugzeug-Werkstatt für eigene, auch fiktive Muster
- Echte Weltkarte (Natural Earth, offline eingebettet), zoom- und verschiebbar
- Rund 300 Flughäfen weltweit
- Spielstand im Browser, Export/Import per Code

## Starten
`index.html` im Browser öffnen. Keine Installation nötig.

## Neue Version veröffentlichen
In `index.html` hängt an jeder Datei eine Versionsnummer (`?v=…`). Bei jedem Update wird sie erhöht, damit Browser und GitHub Pages sofort die neuen Dateien laden statt alter aus dem Zwischenspeicher.

## Aufbau
- `index.html`, `style.css`
- `js/world.js` – Kartendaten (Natural Earth 1:50m, gemeinfrei)
- `js/data.js` – Flughäfen, Flugzeuge, Kunden, Namenslisten
- `js/cargo.js` – Frachter, Frachtarten, Fracht-Drehkreuze, Wartungsdaten
- `js/core.js` – Zeit, Speicher, Karte, gemeinsame Bausteine
- `js/jet.js` – Privatjet-Karriere
- `js/airline.js` – Airline-Karriere (Angestellter)
- `js/own.js` – Airline-Inhaber
- `js/events.js` – Empty Legs, Großveranstaltungen, Ereignisse, Anfragen, Konkurrenz
- `js/mp.js` – Multiplayer (gemeinsame Datenbank der Claude-Version)
- `js/main.js` – Start, Ereignisse, Echtzeit-Takt

Gewichte und Leistungsdaten sind Richtwerte für die Simulation.
