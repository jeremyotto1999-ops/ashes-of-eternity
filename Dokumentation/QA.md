# Prüfung · 8000 RC

Getestet mit temporärem lokalem HTTP-Server, Playwright und Chromium mit SwiftShader. Rohprotokolle unter QA. Die Logiktests verwenden eine instrumentierte Kopie mit ausgesetzter Zeichnung. Die Release-HTML enthält keinen Testzugriff. Die Bilder Ilar, Saren, G1 und S1 sind echte WebGL-Szenen mit fest gesetzter Kamera ohne DOM-HUD. Sie zeigen keine iPhone-Aufnahme.

## Nachweise

- **D · Auslieferung**. JS-Modul per Node syntaktisch geprüft. Unveränderte HTML gestartet. Bei 896 × 414 per Touch Klassenauswahl, Start, Speicherplatz 0, Angriff, Ausweichen, Pause und Fortsetzen. Keine HTTP-Fehler unter den 203 protokollierten Ressourcen. rawD.log.
- **D · Siegel**. Beide Klassen durch direkten Testschaden in Phase II und bis zur einmaligen Vergabe geführt. Vorschau gesperrt, Phasenschutz, Ruf und Wiederholung, Annehmen, Fähigkeiten, Laden, Rasten und Lösen. G1 frontal erfolgreich und von hinten wirkungslos. S1 Anker und Rückruf mit 16 Reserve und 12 s Pause. soulD.log.
- **B/C · Regression**. 47 von 47 Prüfungen in extended, 16 von 16 in core. Darunter Oren, Jorins Entscheidungen, Belohnung, gehaltene Todeszustände, Tierreaktionen, Angriffsunterbrechung, sechs Verbindungen und Zauber. Jorin per Touch in zwei Fenstergrößen. Für 20 direkte Modellwechsel jeweils ein sichtbarer Körper. G1 mit fünf Testzielen traf drei, der Elitegegner wurde nicht verschoben. B/C vor der Zusammenfassung der statischen Chorgeometrie und der Wiederverwendung des Spielerlichts getestet.
- **C · Raum und Spielstände**. Acht Positionen einschließlich langer Rückkehr bei unverändert 540 Boss-LP, anschließend Rast. Viertelraster mit 15.280 Einträgen und sieben erreichbaren Prüfpositionen, darunter der nördliche Zugang. Im 7900-Test erzeugter Saren-Slot mit Level 9, 812 Asche, Jorin-Lichtmarker, Ilar und aktiver Rotvesper unter 8000 geladen. Erstwechsel-Marker gesetzt, Zoom wieder 1. AudioContext aktiv, Titelmusik standardmäßig aus. Kein Test eines privaten Originalslots von Jerry.
- **Modelle**. 4 × 3.600 Animationsschritte ohne protokollierten Rigfehler. Größter Hand-Griff-Abstand rund 0,093 Welteinheiten. Alle drei geprüften Grundzauber kehrten ins laufende Idle zurück. Absichtlich blockierte Rotvesper-JSON erzeugt in safety einen Netzwerkfehler. Besitz blieb erhalten, Grundmodell funktionierte und der erneute Wechsel gelang nach Freigabe. Alte Sockelposition jetzt frei, neue Chorwand blockiert den Rückruf. Zwei Treffer und zusammen 84 Testschaden, Heilung einmal 8. Das ist eine Funktionsprüfung, kein umfassender Schadensvergleich.
- **Dateien**. 426 Basisdateien gegen SHA-256, 126 GLB-Container und deren JSON, 79 externe glTF-Verweise, 82 Manifestpfade. Die neue Distribution umfasst 431 Spieldateien. Werkzeuge/verify.py prüft das entpackte Ergebnis.

## Kampfversuche

Stufe 9, normale Formen, kein Seelensiegel, keine Entwicklerunverwundbarkeit. Feste Simulationsschritte mit 60 Hz. Die Teststeuerung nutzt teils direkte Positionsänderungen und programmgesteuerte Aktionen. Zeiten sind Simulationszeit. Gleiche Versuche sind keine unabhängige Statistik. Die Ausrüstung des persönlichen 191-LP-Spielstands war unbekannt.

| Versuch | Ergebnis mit den neuen Angriffen |
|---|---|
| Gebrochener, 201 LP, keine Rolle | Niederlage nach rund 16 s |
| Gebrochener, zwei Zeitfenster für Rollen | Siege nach 67,7 und 67,0 s mit 77 und 81 LP |
| Saren, 181 LP, drei direkte Versuche ohne Trank | Drei Niederlagen. Auch bei 7900 verlor die direkte Routine alle drei. |
| Saren, drei weitere Versuche mit Bewegungs- und Ressourcenroutine | Zwei Niederlagen und ein Sieg nach 42,2 s mit rund 124 LP und drei verbrauchten Tränken |

Siehe prior, balance und kite. Ein weiterer schwächerer Saren-Versuch ist in bloodduel protokolliert. Beide Klassen können regulär Schaden verursachen und gewinnen. Die Ergebnisse reichen weder für eine Fairnessgarantie noch für den Schluss, dass Sarens Stärke im Spieltest reproduziert wurde. Tendenz der Skripte für Saren eher schwer. Vor weiterem Anheben echte Kämpfe vergleichen.

## Renderaufwand

Feste Aufnahme im Chor bei 1280 × 592. Ein Standbild pro Variante, keine Zeitmessung. Historische 7900-Werte aus dem mitgelieferten QA-Protokoll. Spalten zeigen Draw Calls und Dreiecke.

| Figur | 7900 | 8000 vor Instancing | 8000 D |
|---|---|---|---|
| Gebrochener mit Ilar | 110 / 233557 | 128 / 224426 | 109 / 226954 |
| G1 | 120 / 241475 | 138 / 232134 | 120 / 234874 |
| S1 | 112 / 231861 | 132 / 223108 | 114 / 225848 |
| Saren | 119 / 249193 | 137 / 239852 | 119 / 242592 |

Gebündelte Geometrie kann beim Culling zusätzliche Dreiecke zeichnen. Gegenüber 7900 hat S1 zwei Aufrufe mehr. Keine Aussage über echte FPS oder Shader-Ruckler. Offen bleiben Safari, Controller, Speicher und Framezeitspitzen, akustische Abnahme, Kameraverdeckung in Bewegung, vollständige Spielreisen und Langzeitvergleich der Siegelformen. Zur Wiederholung der automatisierten Prüfungen sind die CJS-Skripte für Node mit Playwright in Werkzeuge enthalten. Sie benötigen ein lokal bereitgestelltes Chromium im Arbeitsordner. Die Skripte sind keine Spielabhängigkeit.
