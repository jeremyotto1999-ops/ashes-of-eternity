# Die verstummte Wacht · v0.76.0 RC
19.12.2026 · Build 7600 · Entwicklungszweig M6

## Änderungen seit Build 7500

- Das Aquädukt trägt ein einziges begehbares Deck. Der alte Straßenbelag und das zusätzliche Wegband wurden auf der Brücke entfernt. Die Pfeiler und die höchsten Felsvarianten enden nun unter dem Belag. Das Mauerwerk verwendet das vorhandene Pflaster mit gleich skalierten Materialkarten. Die nördliche Wasserrinne liegt oberhalb der Oberfläche. Anschlüsse des Wartungsgangs stoßen am Rand an. Überlappungen der beiden Paare von Außengängen wurden entfernt.
- 19 jüngere Wegführungen und acht ältere Verzweigungen wurden an die Kollisionen angepasst. In den Mauerreihen gibt es gezielte Durchgänge mit seitlichen Säulen. Die vier alten Verbindungen und zwei Terrassentore behalten Freischaltseite und Speicherkennung. Die Höhen laufen an den Anschlüssen aus. Die Routenabnahme wertet den tatsächlichen Mittelpunkt aus. Ein blockierter Wächter der Siedlung steht jetzt eine Einheit weiter westlich.
- Todesausschnitte von Ghoul, Seelenhungrigem und Garran wurden anhand der Skelettposen begrenzt. Die alte Ghoulsequenz sprang nach dem Sturz nahezu auf Standhöhe. Die Monstersequenz lief in eine andere Bewegung unter dem Boden. Bei Garran lag der Fall an einer anderen Stelle der Sammelanimation. Der Mixer beendet andere Aktionen, hält die neue Endpose und akzeptiert keine Rückkehr in eine aktive Animation. Tote werden aus der lebenden Figurenliste entfernt. Der Seitenkampf beendet Angriffe und Warnflächen vor der Auszahlung. Treffer auf veraltete Gegnerobjekte und verzögerte Treffer mit der falschen Begegnungs-ID werden zurückgewiesen.
- Bei einer Rast bleiben die besiegten Gegner gemäß bisherigem Spielverhalten tot. Kein neuer Respawn-Timer. Ein neues Spiel beginnt mit frischem Zustand. Beim Fortsetzen prüft der Start nur die tatsächlich nahen Modelle der ersten Gruppe.
- Der Gebrochene behält sein Rüstungsmodell. Seelenweber, Urverdorbener und Blutmonarch nutzen das bestehende animierte Ranger-Rig mit jeweils eigenem Stab oder Sense und passender Kampfhaltung. Ihre Vorschau nutzt dieselbe Modellquelle. Der Ausweichvorgang verzerrt die Körper nicht länger. Die gegenwärtigen Outfits teilen sich eine Grundsilhouette. Die drei Klassen haben keine vollständig eigenen Körpermodelle.
- Drei neue reguläre Rollen an acht Orten und zwei optionale Minibosse ergänzen die 21 vorhandenen Gegner hinter Garran. Neu sind gebundene Angriffswinkel, sichtbare Warnflächen, unterbrechbare Gesänge, ein Schildfenster, Vorstöße mit Kollisionsprüfung, jeweils eigene Klangkombinationen und Konterfenster. Bestehende Gruppensperre für Nahkampfangriffe erweitert. Gegner laden nur in der Nähe. Neue Modelle werden geklont, Warnflächen beim Abbruch freigegeben.
- Drei bislang fehlende Dateiverweise für Fels, Baumstumpf und Farn nutzen vorhandene Modelle. Zehn veraltete Audioanforderungen wurden auf die acht vorhandenen Varianten zusammengeführt. Das Vorladen erfolgt schrittweise. Three.js r160 mit benötigten Modulen, Decodern und Pirata One werden lokal ausgeliefert. Im Browser-Tab steht die richtige Build-Version. Korrektur des fehlenden Overlord-Credits.
- Neue Quest mit Gespräch, Entscheidung, Rückkehr, Tagebucheintrag und dauerhaftem Zustand. Die Interaktionsschaltfläche funktioniert weiterhin für Rasten und Abkürzungen. Die neue Quest greift erst nach Garran.

## Begegnungen und Kampfhinweise

| Gegner | Fundort im Spielraster X/Z | Verhalten und Konter |
|---|---|---|
| Grabhund | 48/−15, 60/11, 201/12 | Geduckter Wolf, Galopp, Biss. Springt nach 0,68 s entlang der angezeigten Richtung. Seitlich ausweichen oder mit einem schweren Treffer abfangen. |
| Hellebardier | 90/−3, 181/−13, 284/−15 | Langwaffe und enger Stoß nach 1,04 s. Unter 1,04 Einheiten bleibt ein toter Winkel. Die Wache setzt zurück, um wieder Reichweite zu gewinnen. |
| Klagender Bruder | 195/16, 232/−16 | Gebeugter Stabträger. Das Ziel des Gesangs bleibt am ursprünglichen Ort. Kreis verlassen oder innerhalb von 1,57 s treffen. Im Abteihof erschwert ein Grabhund den direkten Zugang. |
| Dornkrone · Hirsch des Pilgerhains | 58/17 | Im südlichen Grabhain zwischen Gräbern, Farnen und Blüten. Frontaler Geweihstoß nach 1,27 s mit bis zu 3,8 Einheiten Anlauf. Huftritt nach hinten nach 0,87 s. Flanke und Erholungsphase nutzen. 310 Asche, 3 Material und Abgeworfene Geweihspitze. |
| Rauk · Vogt der Gewölbe | 245/15 | Grabwacht vor dem südlichen Gewölbebogen, zwischen Urnen und Sarkophagen. Schild reduziert leichte Fronttreffer. Schwere oder seitliche Treffer öffnen die Deckung. Enger Beilschlag nach 1,38 s und weiter Rundhieb nach 1,05 s wechseln. 390 Asche, 4 Material und Stulpen des Vogts. |

Die Namen bezeichnen lokale Begegnungen dieses Builds. Dornkrone verteidigt den Grabhain, Rauk hält Wache am Gewölbe. Beide bleiben optional und vergeben gewöhnliche Ausrüstung. Sie ersetzen keinen Hauptboss. Die Gegner verwenden vorhandene Tier- und Humanoidenrigs mit passenden Waffen und Animationsauswahl. Die frühen Kämpfe, die Makrostruktur der sechs Gebiete, die Feuer und die vorhandenen Questobjekte bleiben erhalten.

## Gestaltungsstandard

Die Totenwacht behält den Kontrast von Aschenfeuer und kühlem Stein. Der Pilgerwald erhält Vegetation an der Grabumfassung, das Aquädukt gut lesbares altes Pflaster und die Siedlung einen Rastplatz mit Karren und Bank. Der Hof setzt auf eine Kombination aus Gesang und Nahkampf. Der südliche Gewölbeplatz nutzt eine eigene Bodenfläche vor dem Bogen. Im Heiligtum bleiben die Terrassen und der Klausurgarten erhalten. Die Hellebarde markiert den nördlichen Zugang. Materialübergänge und Lesbarkeit aus der tatsächlichen Spielkamera bleiben vor dichterer Dekoration vorrangig.
