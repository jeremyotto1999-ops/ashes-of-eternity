# Testbericht · 8100 F · 21.12.2026

**Freigabeempfehlung für einen privaten Playtest.** Chromium mit Playwright, lokaler HTTP-Unterpfad und getrennte Browserkontexte. Keine Messung auf einem iPhone. Die Protokolle F-* stehen in Dokumentation/QA. base-* sind Vergleichsproben von 8001. Ausnahmefälle und botgesteuerte Niederlagen sind enthalten.

## Browser und Darstellung

- raw startete die unveränderte HTML-Datei mit WebGL und simuliertem Touch. Klassenauswahl, Start, Slot 0 auf Stufe 1, Angriff und Ausweichen angetippt, Pause und Fortsetzen geprüft. Im erfassten Fenster 205 Ressourceneinträge ohne gemeldeten Fehler.
- visual zeichnete sieben Einzelbilder per WebGL mit Software-Renderer in 800 × 384. Position und Kamera wurden gesetzt. Garran mit Waffe, Koloss und die vier verschiedenen Spielergestalten waren im Bild erkennbar. Je nach Szene 83–226 Draw Calls und 160.458–557.604 Dreiecke. Das sind Momentaufnahmen. Die Dauer enthält teils auch Bildausgabe und ist kein FPS-Benchmark.
- layout prüfte das DOM bei 896 × 414, 667 × 320 und 568 × 320. Kompakte Anzeige mit langer Aschezahl und aktiver Form visuell gegengeprüft. Keine Simulation der echten Safari-Leisten und Aussparungen.
- geo fand im untersuchten Szenenzustand zwei lange, schmale untexturierte Bauteile bei x −65 und z −9,6. Beide gehören zum Kryptentor. Der gemeldete helle Balken ist nicht sicher identifiziert und wurde nicht auf Verdacht gelöscht.

## Instrumentierte Prüfungen

Diese Läufe steuern Spielcode im Browser, meist ohne Bildausgabe. Sie setzen für einzelne Szenarien Positionen, Gegnerzustände und Testdaten. Kein vollständiger manueller Durchlauf.

| Prüfung | Beobachtung |
|---|---|
| gate, roster | Beide Klassen über vorgegebene Kampfstationen bis Garran, Tor passierbar, kein Siegel, Ilar erreichbar. 43 Einträge mit erwarteter Modellzuordnung. |
| extended, core | 47 positive Einzelprüfungen einschließlich Oren, Jorin, Gegnerzuständen und Verbindungen. 31 Strecken mit 16.288 Prüfpunkten ohne Blockade bei geöffneten Verbindungen. 43 Todesfälle untersucht, Rast geprüft. 16 weitere Prüfungen zu Saren und Slots. |
| touchQA | Jorin mit simuliertem Touch in zwei Querformaten, Abbruch, Dialogschritte, beide Ausgänge und Neuladen. Außerdem Flucht, Rudel und provozierte Verteidigung stichprobenartig. |
| combined, preview | 8001 startete den Besuch mit einem Tipp, 8100 wartet auf Bestätigung. Sieben Vorschauziele, Ilar ohne Belohnung, Rückkehr mit unverändertem Slot. Sechs reguläre Belohnungsfälle mit gesetztem Garran-Sieg und gezieltem Schaden, beide Klassen mit Testmodus aus, an und an→aus. Jeweils 680 Asche und ein gespeichertes Siegel, auch nach erneutem Laden. |
| cross, legacy | Synthetischer Saren-Slot aus 8001 mit aktiver Rotvesper, Jorin-Fortschritt, Stufe 9 und 812 Asche geladen. Vier konstruierte frühere Vorschauzustände vor und nach Garran geprüft. Keine echten Kundenspielstände. |
| soul, deep, cycle | Ilar-Phasen, keine Doppelvergabe, Schadensstand bei Austritt und Rückkehr erhalten. G1 frontal, verspätet und von hinten, Konter und Kosten. S1 mit mehreren Zielen, Wand und Ablauf. Wechsel, Tod, Rast und Ablegen. Je 3.600 Simulationsschritte für vier Rigs ohne gemeldeten Rechenfehler, 20 Formwechsel ohne gemeldete doppelte sichtbare Figur. Das schließt kurze Überschneidungen der Ausrüstung und Speicherlecks nicht aus. |
| safety, fault | Drei Zauberclips kehrten in Idle zurück. Absichtlich erzeugte Ladefehler einschließlich 404 und ausgefallener S1-Datei. Weitere Modelle luden, Koloss und Garran erhielten ihre Zuordnung. Nach S1-Fehler blieb die Grundfigur nutzbar und erneuter Wechsel gelang. |
| geo, cross | Audiokontext aktiv und Wechselklänge verfügbar. Keine gehörbasierte Abnahme der Lautstärke oder Latenz. |

## Ilar · Kampf ohne Siegel

Stufe 9, Testmodus aus, Garran als besiegt gesetzt, vier Punkte Leben und vier Klassenattribut. Spielupdate in 1/60-Sekunden-Schritten. Gebrochener mit 213, Saren mit 169 LP. Zeiten sind simulierte Kampfzeit.

- duels führte ohne Heilung bei beiden Klassen mit und ohne Ausweichlogik in Phase zwei zu Niederlagen nach 16,0–26,1 Sekunden.
- tactic mit Ausdauerreserve und seitlichem Ausweichen brachte Saren nach 69,7 Sekunden den Sieg. Der Gebrochene überlebte 96 Sekunden ohne Sieg.
- flask mit offensiverer Spielweise und Heilung brachte dem Gebrochenen nach 32,9 Sekunden den Sieg. Saren blieb außerhalb der gültigen Kampfzone und siegte im Zeitlimit nicht. Die vielen Angriffsversuche im Log sind keine Treffer.
- reentry schickte Saren bei einer Kampfunterbrechung zur Raummitte zurück. Nach 19 pausierten Simulationsschritten im Auswärtszustand gelang die Fortsetzung, Sieg nach 31,4 Sekunden. Die separate Grenzprüfung deep bestätigte gleichbleibende Boss-LP beim Wiedereintritt.

Der persönliche Versuch mit 191 LP und etwa 30 Sekunden ist nicht gleich konfiguriert. Keine pauschale Änderung der Schwierigkeit. Die Läufe belegen mögliche Siege, keine endgültige Balance.

## Wiederholung und Grenzen

In einer lokalen Kopie von QA mit Node, Playwright, Chromium unter dem Namen chromium und einem Unterordner visual lassen sich etwa „node pages.cjs ../.. raw“ oder „node pages.cjs ../.. soul“ ausführen. Die Skripte sind lokale Prüfwerkzeuge für vertrauenswürdige Projektdateien. trial790.json ist trotz des historischen Namens ein künstlicher 8001-Slot. Python-Prüfer liegen in Werkzeuge.

Offen bleiben insbesondere echter Safari-Speicherdruck, Wärme, Mikro-Ruckler, Framezeitverteilung, Dauerlast, gleichzeitiger Mehrfachtouch, Controller, alle Ausrüstungskombinationen, Hörvergleich, lückenlose Begehung und alle Sonderfälle abgebrochener Schreibvorgänge. Keine Daten auf dem Gerät verändert.
