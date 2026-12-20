# Testbericht · 7900 RC · 20.12.2026
Privater Teststand. Die QA-Ordner enthalten Protokolle und Arbeitswerkzeuge. Kein Test auf einem echten iPhone.

## Umfang und Ergebnisse
| Prüfung | Beobachtung | Nachweis in QA |
|---|---|---|
| Start ohne Testzugriff | Lokaler HTTP-Server, Chromium mit SwiftShader, 896 × 414, Touch. Titel, Klassenauswahl, Start, automatischer Speicherplatz 0, Angriffstaste, Pause und Fortsetzen. 204 Ressourcen im gemessenen Ausschnitt, keine HTTP-Antwort ab 400. | rawfinal.log |
| Regression | Alle 47 Wahrheitsprüfungen erfolgreich, darunter Oren, Jorins Entscheidungen, einmalige Belohnung, gehaltene Todeszustände, Rudel, Elch, Entzug und sechs Verbindungen. 16 separate Blutkampfprüfungen erfolgreich. Laden einer älteren Klasse 3 geprüft. | reg79.log, corefinal.log |
| Jorin und Tiere | Touch-Durchlauf der Dialoge in zwei Fenstergrößen, Tierclips, Rudel und Abwehr im Zwischenstand. Kein vollständiger Weltlauf. | int2.log |
| Ilar | Reisevorschau gesperrt, Trefferkontakt, Halbschwelle, Schutz während des Übergangs, Ortsgedächtnis, Auszahlung nur einmal, Öffnen und Lösen beider Formen, Laden und Rasten. Der Test setzt Boss-LP durch reguläre Schadensfunktion mit hohen Testwerten herab. | final79.log |
| Simulierte Duelle | Separate Versuche ohne erzwungenen Boss-Schaden. Der Gebrochene siegte mit 28 und Saren mit 25 registrierten Schadensereignissen. Ein früher Versuch mit Saren ohne ausreichende Reserve endete tödlich. Beide Siegel per Browser-Touch aktiviert. | duel3.log, bloodfinal.log |
| Fähigkeitsgrenzen | Frontaler Kontakt lädt, Rücken-, Boden- und Spätversuch laden nicht. Fünf künstliche Nahziele, davon drei getroffen. Elite bleibt stehen, hinteres und zu entferntes Ziel ohne Schaden. Rückruf gegen drei Testziele traf zwei, 16 Reserve, insgesamt 8 Heilung. Wand und Ablauf geprüft. | final79.log, cycles.log, deep.log |
| Zustände | Viermal 3.600 Animationsschritte an den beiden Grund- und Siegelformen. Maximale Distanz rechter Handknochen zum Griffknoten je nach Form 0,073–0,093 Welteinheiten. 20 direkte Wechsel der Modellmontage mit jeweils genau einer sichtbaren Figur. Eintrittsachse X 290 bis unter 307 alle 0,25 Einheiten bei Z 0 frei. Tod hält die Freischaltung im Speicher. | deep.log, cycles.log |
| Saren und Wiederherstellung | Alle drei Zauberclips kehrten in laufendes Idle zurück. Absichtlicher Abbruch von cultist_tpose.json erzeugte den protokollierten Netzwerkfehler. Grundfigur blieb spielbar, Siegel vorhanden, erneuter Wechsel nach Freigabe erfolgreich. | safety.log |
| Dateiprüfung | 409 Ausgangsdateien gegen SHA-256, 123 GLB-Köpfe mit JSON und Dateigröße, 79 externe glTF-Verweise, 79 Pfade im Teilmanifest und 4 × 14 Bewegungsdatensätze geprüft. JavaScript-Modul mit Node syntaktisch geprüft. | Inventar_Statistik.json und Manifest_SHA256_0010.json im Elternordner |

## Wie die Tests einzuordnen sind
Der unveränderte Starttest und die instrumentierten Tests sind getrennt. Für die Funktionsprüfungen wurden im lokalen Testserver Zustände zugänglich gemacht und das Rendern meist ausgesetzt. Die Duelle beginnen im Heiligtum. Die Skripte setzen Garrans Sieg, richten die Spielfigur aus, steuern ihre Position direkt und rufen Angriff, Ausweichen und gegebenenfalls Heilen auf. Die Ergebnisse zeigen erreichbare Siege unter diesen Bedingungen. Sie messen weder menschliche Schwierigkeit noch Bildrate. Bei final79.log bezeichnet „undefined“ in Sarens Grundform den fehlenden Sonderrig-Namen des bestehenden Ranger-Modells. „false“ am Anfang des Rückruf-Arrays bedeutet Flug beendet. Getrennte Kameratests, Touch, Duelle und Langschleifen stammen aus der jeweiligen Etappe vor der letzten Absicherung des Ladefehlers. Danach wurden Start, Kernkampf, Regression, Wechsel, Gruppentest und Ladefehler separat geprüft.

## Renderaufwand
WebGL-Einzelbilder im Heiligtum, 1280 × 592. Szene gezielt vorbereitet, laufende Nachladevorgänge können die Werte verändern. Quelle real3.log.

| Figur mit Ilar | Zeichenaufrufe | Dreiecke |
|---|---:|---:|
| Gebrochener | 110 | 233.557 |
| G1 | 120 | 241.475 |
| Saren | 119 | 249.193 |
| S1 | 112 | 231.861 |

Ein erster Render zeigte einen hohen Vordergrundbogen vor Figur und Warnung. Die niedrigere Vorderseite ist in den beigefügten Bildern sichtbar. Der erste kurze Touch-Test wartete auf dem geteilten Rechner zu kurz. Wiederholungen mit längerem Testlimit erreichten beide Formen. Die zunächst sofort zurückgesetzte Begegnung erhielt nach einem fehlgeschlagenen Rückwärtsrollenversuch drei Sekunden Rückkehrfrist. Kontrolliert wurde der Erhalt der LP bei kurzer Rückkehr und Neustart nach Überschreitung.

Die Messung betrifft Einzelbilder. Keine belastbare Aussage zu Safari, Speichergrenzen, 60 FPS, Bildzeitspitzen, Temperatur, Ladezeit über Mobilfunk oder Audioqualität am Gerät. Langlauf, alle Waffenvarianten, physische Eingaben, Mehrfachkämpfe mit echten Fernkämpfern, Elite- und Minibossbalance bleiben offen. Keine vollständige Playthrough- oder Veröffentlichungsabnahme.
