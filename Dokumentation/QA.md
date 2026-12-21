# Testbericht · Build 8200 RC
21.12.2026 · Lokaler HTTP-Server, Chromium mit Playwright, WebGL über SwiftShader. Protokolle unter Dokumentation/QA/C-*.log. Die F-Dateien gehören zu 8100. Testfälle aus dem Vorgänger wurden weiterbenutzt. Die Spielversion enthält keine Testinjektion.

## Ausgeführt

| Prüfung | Beobachtung | Grenze |
|---|---|---|
| raw | Unveränderte index.html gestartet, Titel 0.82.0, Klasse, neuer Slot, Angriff und Rolle angetippt, Pause und Fortsetzen. 207 Ressourceneinträge, leere Fehlerliste. | Nur Startstrecke. |
| frames | Neun gerenderte Ansichten einschließlich Kapelle, Koloss, Garran und vier Formen. S1 vorn, hinten und schräg gesichtet. Durchgehende Rückansicht, der Ring wird seitlich perspektivisch schmal. 83–226 Draw Calls, höchster Einzelwert 584.092 Dreiecke bei G1. | Gezielte Positionen. Keine Dauerlastmessung. |
| voices | AudioContext running. WAV 38,823 s, 53 Zeitbereiche innerhalb der Bank, drei Musikdateien dekodiert. Sechs unmittelbar doppelt ausgelöste Klanggruppen ergaben sechs aktive Stimmen, nach 4,8 s null. Krypta wählte Incantation. | Keine Hörabnahme aller Varianten oder tatsächlicher Lautsprechervergleich. |
| voices und layout | Erzwungener gleichzeitiger Rückruf und langer Gegnername. Vertikaler Abstand 20,06 px bei 896×414, 8,06 bei 667×320 und 568×320. | Browsermaße ohne echte Safari-Leiste. |
| deep und safety | Je 3.600 Animationsschritte bei Gebrochenem, G1, Saren und S1. Hand gefunden, keine gemeldeten Prüffehler. Drei Zauberzustände kehrten zu Idle zurück. Absichtlicher S1-Ladefehler, Grundgestalt und erneuter Versuch erfolgreich. | Keine Aussage über jede einzelne Stoff- oder Griffüberschneidung. |
| gate und fault | Mit beiden Klassen über die Kampfstationen einschließlich Koloss und Garran zum geöffneten Tor ohne erstes Siegel. Ilar anschließend aktivierbar. Absichtlich erzeugte 404 verhinderten nicht das Laden der übrigen getesteten Modelle. | Versetzte Startpositionen, kein Spaziergang durch das ganze Spiel. |
| combined, soul und preview | Beide Klassen, Testmodus aus, an und wieder aus. Bei erfüllter Voraussetzung sechs Mal je einmal Siegel und 680 Asche, Laden geprüft. Sieben Vorschauziele ohne dauerhaften Ertrag. Ilar-Kontakt, Phasenwechsel, Ruf, Schutz, G1-Abfangen und Antwort, S1-Rückruf, Rasten, Rückwechsel. | Vorbedingungen teils gesetzt, Schaden teils direkt ausgelöst. Kein Balancingnachweis. |
| core, deep und cycle | 16 positive Saren-Prüfungen. Rückruf gegen zwei Ziele, Kosten, Ablauf und Hindernis. Tod, Distanzverhalten und 20 Gestaltwechsel als technische Stichproben. | Keine Speichergarantie auf realer Hardware. |
| extended und roster | 47 positive Prüfungen. 31 Strecken mit 16.288 Punkten, null gesperrte Prüfpunkte bei geöffneten Abkürzungen. 43 Akteure auf Modellzuordnung und Zustand geprüft, 43 Todesfälle und Rast erfasst. | Keine vollständige geometrische oder visuelle Abnahme. |
| touchQA | Jorins Dialoge, Verschieben, beide Weglichtentscheidungen, Rückkehr, Belohnung und Neuladen per simuliertem Touch. Wildtier-, Rudel- und Verteidigungszustände erfasst. | Einzelne Zustände gezielt vorbereitet. |
| legacy und cross | Vier synthetische ältere Zustände und älterer S1-Fall mit 812 Asche und Stufe 9 geladen. Sieben Zielpunkte im Heiligtum erreichbar. | Keine persönlichen Safari-Spielstände gelesen. |

Außer raw nutzen die Prüfungen einen instrumentierten Browserlauf, in dem das kontinuierliche Zeichnen für Logiktests unterdrückt wird. frames zeichnet gezielt einzelne Bilder. Fehler in safety und fault wurden absichtlich erzeugt. Protokolle enthalten Messwerte und Beobachtungen, keine pauschale Bestandsgarantie.

## Offen vor Abnahme

Echter Spielstand, normaler kompletter Durchlauf mit beiden Klassen ohne gesetzte Zustände, Oren und weitere Nebenpfade von Anfang bis Ende, Mehrfachtouch, Controller, Safari-Audio nach App-Wechsel, Lautheit, Schleifennähte, Fußkontakt, Verdeckung bei Bewegung, Stoff bei schnellen Drehungen, reale Framezeiten und Speicher. Keine gemessene Verbesserung der iPhone-FPS. Die kurzen Musikschleifen können sich bei langen Aufenthalten bemerkbar machen. Keine neuen Aussagen zur Schwierigkeit aus dem einzelnen früheren 30-Sekunden-Kampf.
