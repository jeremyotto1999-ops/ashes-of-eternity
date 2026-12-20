# Testprotokoll · 7800 RC

## Tatsächlich ausgeführt
- Ausgangsstand 7700 laut 408 SHA-256-Werten geprüft, separat belassen. JavaScript mit Node syntaktisch geprüft. 64 Pfade im Teilmanifest vorhanden. 114 GLB-Köpfe, Dateilängen und JSON-Blöcke gelesen. 79 externe glTF-Verweise aufgelöst. Die statische Suche konnte 124 erfasste wörtliche Pfade oder Dateinamen zuordnen, teilweise als Pfadende. Das beweist keinen vollständigen dynamischen Ladevorgang. Siehe scan.log.
- Lokaler HTTP-Aufruf über Chromium mit SwiftShader und Touch-Emulation bei 896 × 414, ohne Testzugriff im Spielmodul. Beim ersten parallelen Lauf einmal „Modellladen: Zeitlimit“ als Warnung. Spielstart trotzdem möglich. Separater Lauf ohne diese Warnung. Jeweils Gebrochener, Stufe 1, Speicherstand, leichte Attacke, Rolle, Pause und Fortsetzen. 209 bzw. 207 erfasste Ressourcen ohne gemeldeten HTTP-Fehler im Messfenster. Siehe raw.log und raw2.log. Beide vor reinem CSS-Nachtrag zum Gebietstitel.
- Die folgenden Funktionstests steuern gezielt Zustände und Positionen über eine nur im Test eingefügte Schnittstelle. 3D-Zeichnen dabei abgeschaltet. Keine vollständigen Durchläufe und keine Kopie eines echten Safari-Speicherstands.
- lastcore.log enthält 16 bestandene Saren-Prüfungen für Handobjekt, Zeichen, Heilung, Abklingzeit, Ersatzkosten, geringen Lebensvorrat, Reichweite, Hindernis, nachträglich geschlossenes Tor und Nebengegner. Zwei Reisen mit getrennten Aschewerten 432 und 210. Saren mit 432 neu geladen. Synthetischer Altstand der Klasse 2 mit 839 als dritter Eintrag erkannt.
- confirm.log enthält neun erfolgreiche Einzelprüfungen für Schaden, Kraftentzug, Journal, Unterbrechung, Erstattung, einmalige Auszahlung, Sichtübergang und Wiederherstellung sowie gespeichertes Fundflag. 18 Fundstellen registriert. Acht mögliche Kleindetails am Kapellenrand nach Korrektur im Positionsfilter. 75 Varianten des UV-Caches. 3.600 simulierte Animationsschritte bei Saren mit Handprüfung, keine vom Test gemeldeten Probleme. Dies ist keine Sichtprüfung aller Zauberclips.
- Am Stand B vor Licht- und Sprintabstimmung wurden in finalQA.log 47 Einzelprüfungen bestanden. Unter anderem Oren, Jorin, Belohnung, zwölf Todesposen, Wächter, Schild, Unterbrechung, Rast und sechs Abkürzungen. Auf 31 Weglinien bei geöffneten Verbindungen 16.288 Bewegungs- und Kollisionsschritte ohne Korrektur, dazu vier Hauptbegegnungen und 43 Nebenfiguren im Todes- und Belohnungstest. Die Linien decken nicht die gesamte Fläche ab.
- integration.log am Stand B zeigt beide Jorin-Entscheidungen mit emulierten Touch-Tipps einschließlich Aufschieben, Schließen, Belohnung, Folgegespräch und Laden. Jeweils zwei Materialien und ein Talisman. Weiterhin Flucht von Rehen und Fuchs, Rudelalarm und neutrale Reaktion mit anschließender Gegenwehr. In menu.log Attributansicht bei 896 × 414, 667 × 320 und 390 × 824, keine überlaufenden geprüften Schaltflächen, manuell und automatisch aufgewertet und andere Tabs aufgerufen.
- Auswahl und Spielbild von Saren über die WebGL-Testseite aufgenommen. Die Bildschirmfotos in QA sind lokale Software-Renderings. Die nachgelagerten Rechteckmessungen erfolgten teilweise nach Ablauf der Meldungen und belegen keine vollständige Überlappungsfreiheit.

## Vergleich der Renderlast
Gleiches Testskript mit identischen Kamerapositionen und manuellen WebGL-Einzelbildern, Gebrochener, pausiert, fester Ablauf. Die Umgebung lädt asynchron nach. Das sind Momentaufnahmen beim Einstieg und keine Langzeitwerte. Zahlen aus renderer.info, Dateien before.log und after.log. Die letzte CSS-Anpassung ändert keine 3D-Geometrie.

| X | Dreiecke 7700 | Dreiecke 7800 | Zeichenaufrufe 7700 | Zeichenaufrufe 7800 |
|---:|---:|---:|---:|---:|
| −144 | 801.992 | 614.390 | 327 | 328 |
| −104 | 925.117 | 660.802 | 183 | 185 |
| 48 | 362.891 | 268.560 | 146 | 147 |
| 102 | 401.956 | 307.303 | 172 | 172 |
| 129 | 444.752 | 319.451 | 167 | 167 |
| 185 | 366.864 | 247.765 | 144 | 147 |
| 245 | 363.196 | 284.869 | 166 | 161 |
| 283 | 319.096 | 225.419 | 69 | 70 |

Über acht Bilder 3.985.864 auf 2.928.559 Dreiecke, 26,5 % weniger. Zeichenaufrufe in Summe 1.374 auf 1.377. Am letzten Messpunkt 419 statt 385 Geometrien und 225 statt 222 Texturen im Renderer. Mehr Varianten und asynchrone Ladezustände sind beim Speichervergleich zu berücksichtigen. Keine gemessene Verbesserung der Laufzeit oder des Speichers. In meshes.json stehen Eingangs- und Ausgangsdreiecke und der vom Offline-Werkzeug gemeldete Fehlerwert. Die Indexfolgen sind im HTML enthalten, es ist kein zusätzlicher Laufzeitdecoder nötig.

## Offen
Echtes Safari und WebGL auf dem iPhone, Controller, Langzeitverhalten, Bildzeitspitzen, Temperatur, Speicherlecks, sämtliche Kameraachsen, musikalischer Gesamteindruck und komplette Balance beider Reisen. Keine GitHub-Bereitstellung getestet. Die auf dem Gerät nötigen Schritte stehen in der Übergabe. Die allgemeine Veröffentlichungsfreigabe für ältere Modelle, Musik und weitere Altressourcen fehlt.
