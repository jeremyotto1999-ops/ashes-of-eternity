# Ashes of Eternity: Projektübersicht

Stand: 24.12.2026 · Version v0.82.0 RC „Echoes of Vaelorn“ (Build 8200)

Diese Übersicht beruht auf dem Spielcode und den vorhandenen Dokumenten. Ich habe das Spiel dafür nicht gestartet. Am Spielcode wurde nichts geändert. Zeilenangaben beziehen sich auf `index.html`.

## 1. Kurz gesagt

Ashes of Eternity ist ein düsteres Action-Rollenspiel für den Browser, gedacht vor allem für das iPhone im Querformat. Es läuft mit der 3D-Bibliothek Three.js (Version r160). Fast der ganze Spielcode steckt in einer einzigen Datei: `index.html`.

- **Spielbare Figuren:** Der Gebrochene (Zweihänder) und Saren, der Blutweber (Aderstab)
- **Kapitel I:** Der vergessene Friedhof
- **Kapitel II:** Der Weg zur Abtei bis zum Heiligtum
- **Starten:** `START_WINDOWS.cmd` startet einen kleinen Webserver mit Python 3. Danach öffnet sich `http://127.0.0.1:8760/`. Ein Doppelklick auf `index.html` reicht nicht.

## 2. Aufbau des Ordners

| Ort | Inhalt |
|---|---|
| `index.html` | Das Spiel: 22,4 MB, 3.471 Zeilen. Rund 12,6 MB davon sind eingebettete Bilder. |
| `engine/` | Three.js, Lader für Modelle, Entpacker, Schriftart |
| `assets/` | Neuere Inhalte: Gegner, Waffen, Tiere, Siegelgestalten, Musik, Kapitel II |
| `audio61/` | Geräusche und deren Quellenliste |
| `world583/` | Bäume, Ruinen, Karren und weitere Deko |
| `quest664/` | Schlüssel, Fragment und Stele für Orens Aufgabe |
| `relics/` | Ausrüstung und Fundstücke |
| `environment52/` | Efeu und Ziegel, zurzeit nicht genutzt |
| `Dokumentation/` | Roadmap, Testberichte, Lore, Übergaben, Prüfwerkzeuge |
| Hauptordner | Viele einzelne Modelle, Textur-ZIPs und drei alte Spielversionen als ZIP |

Zum Einlesen sind diese Dokumente am besten: `Dokumentation/Projektindex.md`, `Roadmap.md`, `QA.md`, `Lore_Abgleich.md` und `AOE_Uebergabe_8200.md`.

## 3. Aufbau der Welt

Die Welt ist ein langer Weg von West nach Ost. Die Position wird im Code als `x` angegeben.

**Kapitel I (x von etwa −174 bis 14)**

| Bereich | Mitte (x) | Was dort ist |
|---|--:|---|
| Start | −166 | Erstes Aschenfeuer |
| Vorhof | −147 | Weg zur Kapelle |
| Kapelle | −120 | Kapelle, Stele dahinter |
| Friedhof | −94 | Gräberfeld |
| Krypta | −70 | Särge, Nischen, Lysas Fragment |
| Waldweg | −46 | Verbindung nach Osten |
| Garrans Vorhof | −6 | Bosskampf und Tor zu Kapitel II |

**Kapitel II (ab x = 14):** Pilgerweg, Aquädukt, Pilgersiedlung, Abteivorhof, Verbotene Gewölbe und Heiligtum.

**Hauptablauf:** Friedhof → Kapelle → Krypta → Garran → offenes Tor → Abtei → Ilar im Heiligtum. Garran gibt kein Siegel. Das erste Seelensiegel gibt es bei Ilar, zusammen mit 680 Asche.

## 4. Wichtigste Systeme

| System | Was es macht | Zeilen |
|---|---|---|
| Figuren | Fünf Einträge, davon zwei wählbar | 278 |
| Grafik | Kamera, Licht, Nebel, Schatten | 280, 1992 |
| Friedhof bauen | Boden, Gräber, Kapelle, Krypta | 290–300, 697–700, 2308–2435, 2546–2775 |
| Gegner | Neuere Gegner, Tiere und Gruppen | 302–520, 1790 |
| Aufgabe „Die letzte Überfahrt“ | Jorin und das Weglicht | ab 524 |
| Aufgabe „Der letzte Name“ | Oren, Stele, Schlüssel, Krypta, Lysas Fragment | 2569–2584 |
| Aschenfeuer und Reise | 12 Feuer zum Rasten und Reisen, Plätze in `engine/aschenfeuer.js` | 702, 1998–2040 |
| Kollision | Verhindert das Laufen durch Wände | 720–732 |
| Seelensiegel und Ilar | Gestalten „Der Scherbenkranz“ (Der Gebrochene, Name Entwurf) und „Die Rotvesper“ (Saren), siehe 8i | 866–1380 |
| Saren | Blutmagie und Rückfluss | 1502–1650 |
| Klang und Musik | Stimmen, Schritte, Musik je nach Ort | 1656–1781 |
| Speichern | Ein Speicherplatz je Figur, mit Sicherung, im Browser | 1796–1816 |
| Modelle laden | Erneuter Versuch bei Ladefehlern | 1833–1838 |
| Rollenspiel | 7 Werte, Inventar, 8 Ausrüstungsplätze, Schmiede | 2042–2125 |
| Kampf | Leichte und schwere Angriffe, Ausweichen, Schaden | 2145–2210 |
| Hauptschleife | Läuft bei jedem Bild | 2256 |
| Kapitel II | Gebäude, Wege, Gegner | 2791–3110 |
| Deko-Bereiche | Verteilt Gras, Moos, Bäume und Gegenstände | 3121–3348 |

**Gegner in Kapitel I:** Ruheloser (65 Leben), Aschenhetzer (90), Verfallener Koloss (115) und Garran (408).

**Steuerung:** Touch-Stick und Tasten am Handy. Am PC: WASD zum Laufen, J leichter Angriff, K schwerer Angriff, L Spezialangriff, Umschalt ausweichen, H heilen, E benutzen, I Menü, Esc Pause. Controller wird unterstützt.

## 5. Bekannte Probleme

### Zuerst ansehen

1. **Der Testmodus ist noch eingebaut.** `DEV_MODE` steht auf `true` (Zeile 702). Unentdeckte Reiseziele lassen sich als Vorschau öffnen. Im Spiel gibt es außerdem den Knopf „TEST: AUS/AN“, der die Figur unverwundbar macht. Vor einer Veröffentlichung sollte beides weg.
2. **Drei Gegnermodelle haben eine eingeschränkte Lizenz.** `enemy-grave-skeleton.glb`, `enemy-ash-hunter.glb` und `enemy-crypt-knight.glb` sind byte-gleich mit dem Paket „Dungeon Characters“ von Tiny Ember Studio. Im Spiel sind sie erlaubt, als einzelne Dateien darf man sie nicht weitergeben. In einem öffentlichen GitHub-Repository kann sie aber jeder herunterladen. Das passt wahrscheinlich nicht zusammen. Dies ist ein Hinweis, keine Rechtsberatung.
3. **18 Geräusche haben eine ungeklärte Lizenz.** In `audio61/credits.txt` steht dazu „license not verified; private test only“. Betroffen sind zum Beispiel Wind, Feuer, Glocke, Krähen, Flüstern und Schwerter.
4. **Bei weiteren Modellen fehlt ein Lizenznachweis in der Datei**, zum Beispiel bei `ranger-combat.glb`, mehreren `medieval-*`- und `knight-*`-Modellen und `chapel_gameplay01.glb`.
5. **Der Windows-Start funktioniert auf diesem PC vermutlich nicht.** Python 3 ist nicht installiert, `START_WINDOWS.cmd` braucht es aber. Die Fehlermeldung verweist außerdem auf die alte Datei `00_START_v0810.md`.

### Technik

6. **`index.html` ist sehr groß.** Bei jeder neuen Version müssen 22 MB neu geladen werden. Neuer Code überschreibt oft alte Funktionen in derselben Datei. Das macht Änderungen fehleranfällig.
7. **Rund 218 MB wirken ungenutzt.** Diese Dateinamen kommen im Code nicht vor, darunter drei alte Spielversionen und viele Textur-ZIPs. Das ist nur eine Namenssuche. Vor dem Löschen bitte einzeln prüfen.
8. **Bodennebel und schwebende Asche auf dem Friedhof sind abgeschaltet.** Die Nebelschleife in Zeile 2311 läuft null Mal, die Asche in Zeile 2313 steht hinter `if(false)`. Auch Efeu und Ziegel aus `environment52` werden nicht geladen. Der Pfad im Code passt zudem nicht zum Ordner.
9. **Erledigt in V. 0.9.22:** Normale Gegner kehren nach dem Rasten zurück (siehe 8g, Block 2).
10. **Alte Anleitungen sind irreführend.** `README.md` beschreibt noch v0.18.0 mit vier Klassen, `README.txt` nennt v0.69.

### Laut Testbericht noch offen

Diese Punkte stehen in `QA.md` und `Roadmap.md`. Ich habe sie nicht selbst getestet.

11. Test auf einem echten iPhone, Bildrate (Ziel: 60 Bilder pro Sekunde) und Speicherverbrauch
12. Kompletter normaler Durchlauf mit beiden Figuren
13. Mehrere Finger gleichzeitig, Controller und Ton nach einem App-Wechsel in Safari
14. Hörbare Übergänge in den 40 Sekunden langen Musikschleifen
15. Fußkontakt und Stoff bei schnellen Drehungen
16. Höchster gemessener Einzelwert: 584.092 Dreiecke in einem Bild. Neue Friedhof-Modelle sollten deshalb sparsam sein.

Die Meilensteine M6 bis M9 warten noch auf Abnahme. Regionen ab REG-003 gibt es nur als Entwurf.

## 6. Stand der sechs Punkte (Auftrag vom 24.12.2026)

Reihenfolge: 1 Ruckler, 2 Unsichtbares, 3 Lesbarkeit, 4 Karte, 5 Figuren, 6 Anzeige. Vor jedem Punkt Plan und Okay.

### Punkt 1: Ruckler (V. 0.9.7, wartet auf den iPhone-Test)

**Ursachen**
- Shader entstanden erst, wenn ein Objekt zum ersten Mal im Bild war (97 % der Hängerzeit im Wert G).
- Feuer in Kapitel II änderten die Zahl der Lichter. Dadurch entstanden rund 29 Shader neu.
- Kapitel II wurde erst beim Öffnen des Tors gebaut.
- Chrome bereitete Gegnerleiste und Meldungen erst im ersten Kampf auf.

**Lösung**
- `vorbereiten82()` in `index.html` lädt Gebiet, Gegner, Waffe und Kapitel II im Ladebildschirm und zeichnet Probebilder. Bei der Schnellreise läuft es hinter dem Schleier.
- `engine/shader-wache.js` zeigt ein Objekt erst, wenn Shader und Texturen bereit sind. `?vorlauf=alt` schaltet beides zum Vergleich ab.
- `lichterSammeln82()` hält die Lichterzahl fest. Neue Punktlichter gehören in `logicalLights`.

**Gemessen am PC (Chrome ohne Fenster, 844 x 390), nicht am iPhone**

| Strecke | 0.9.5 | 0.9.7 |
|---|---|---|
| Der Gebrochene, Start bis Kapelle | 24 Bilder über 33 ms, längstes 245 ms | 0 Bilder über 33 ms |
| Saren, Start bis x = -140 | 23 Bilder, längstes 239 ms | 0 Bilder, längstes 32 ms |
| Pilgerweg | 21 Bilder und ein Hänger von 5,9 s | 3 Bilder, längstes 71 ms |
| Tor nach Garran | nicht gemessen (Zwischenstand 213 ms) | längstes 32 ms |

Der Pilgerweg wurde für 0.9.7 auf einem längeren Weg mit Kampf gemessen (x = 18 bis 88 statt 66).

DC und Dreiecke blieben gleich: Start 164 DC und 406k, Vorhof 211 DC und 519k. Das ist Aufgabe von Punkt 2.

**Offen**
- Am Pilgerweg bleiben einzelne Bilder über 33 ms, sie stecken nicht in G.
- Das Laden dauert am PC rund 4,5 s länger.
- Es liegt mehr im Speicher: 545 statt 220 Geometrien und 247 statt 177 Texturen. Am iPhone prüfen, ob Safari die Seite neu lädt.

### Punkt 2: Unsichtbares (angefangen mit V. 0.9.9)

Erledigt für x ab 14, auf Jeremys Auftrag „alle Objekte außerhalb der Map, die man nicht sieht":
- 7 Bäume südlich des Pilgerwegs entfernt (`nieZuSehen82` in `buildChapter2`). Die Zufallsfolge läuft weiter, alles andere steht am alten Platz. 709 Kollisionen vorher und nachher gleich.
- 4 weitere Bäume am Rand bleiben: Man sieht sie an einzelnen Stellen doch.
- Vorsicht beim Prüfen: Das Kennfarben-Bild meldet zu viele Objekte als unsichtbar. Verlässlich ist nur, ein Objekt aus- und einzuschalten und die Bilder von allen Standorten zu vergleichen.

Gemessen am PC mit 0.9.9: Pilgerweg 161 DC und 172k Dreiecke, Nord 92 und 146k, **Süd (49, 33) 280 und 286k**, Aquädukt 134 und 111k, Siedlung 165 und 157k, Abteihof 152 und 155k, Gewölbe 119 und 133k, Heiligtum 77 und 107k.

Offen, wartet auf Jeremys Okay: am südlichen Pilgerweg gleiche Mauerteile, Quader, Säulen und Pflanzen bündeln.

Sicherung davor: `_sicherung/vor-pilgerweg-0.9.8/`.

## 7. Auftrag „Spielstart bis Garran" (V. 0.9.8, 24.12.2026)

Gilt für x = -174 bis 14. Ab x = 14 (Kapitel II) bleibt alles wie vorher. Regeln stehen in `STIL.md`, jedes geprüfte Objekt in `MAP_PRUEFUNG.md`.

| Phase | Stand | Dateien | Zum Vergleich abschalten |
|---|---|---|---|
| 1 Prüfung | fertig | `STIL.md`, `MAP_PRUEFUNG.md` | |
| 2 Welt | fertig | `engine/totenwacht-welt.js`, `engine/totenwacht-schlank.js`, `assets/totenwacht/`, `engine/friedhof-*.js` | `?welt=alt` |
| 3 Figuren | fertig | `engine/totenwacht-figuren.js` | `?figuren=alt` |
| 4 Blutzeichen, Fragment | fertig | `engine/blutzeichen.js` | `?blut=alt` |
| 5 Selbstprüfung | fertig, iPhone-Test offen | alle oben | |

**Sicherungen:** `_sicherung/vor-garran-abschnitt-0.9.7/` (Ausgangsstand) und `_sicherung/nach-phase-1/` bis `nach-phase-5/`. Zum Zurücknehmen den Inhalt eines Ordners über das Projekt kopieren.

**Merken**
- Neue Lichter nie als Licht in die Szene legen, sondern in `logicalLights` (Vorrat drei).
- Teile der alten Welt werden in `raeumen()` ausgeblendet, nicht gelöscht. Hindernisse der neuen Welt tragen `totenwacht:true`.
- Die Kamera blickt immer nach Norden. Rückseiten und Unterseiten werden beim Bündeln weggelassen.
- Der Grablose nutzt dieselbe Datei wie der Ghul aus Kapitel II, aber unter einer eigenen Kennung (`models/./ghoul.glb`), damit Kapitel II seine Bewegungen behält.
- Garran kniet mit dem Schluss seiner Sterbebewegung (14,67 bis 15,04 s).

**Fünf schwächste Stellen, verbessert:** Tageslicht in der Kapelle, zu heller Rand an den Rittern, heller Zielring, Orens Arbeitsplatz, heller Torstein.

**Gemessen am PC (Chrome ohne Fenster, 844 x 390), nicht am iPhone**

| | 0.9.7 | 0.9.8 |
|---|---|---|
| Vorhof (x = -150) | 248 DC, 572k Dreiecke | 196 DC, 313k |
| Vorhof (x = -145) | 266 DC, 494k | 199 DC, 292k |
| Friedhof (-65, 8) | 238 DC, 326k | 195 DC, 264k |
| Arena (x = 4) | 121 DC, 83k | 100 DC, 166k |

- Beide Helden von x = -166 bis -6 und Garrans ganzer Kampf: kein Bild über 33 ms (Kampf: längstes 23 ms in den letzten Läufen). Behoben: erstes Blutzeichen (186 ms), Garrans Schwert vor der Arena (50 ms), Beutewaffe bei Garrans Tod (80 ms).
- Höchstwerte im Lauf: 226 DC und 308k Dreiecke (Saren, Vorhof). Das Ziel von 180 DC ist dort noch nicht erreicht.
- Dreiecke: Der Gebrochene 12.776, Saren 17.058, Grabloser 7.012, Garran 14.996 mit Schwert (vorher 29.050).
- Ein Grafikmenü gibt es im Spiel noch nicht, deshalb hängt nichts davon ab.

**Offen:** iPhone-Test; Klänge nur auf Fehler geprüft, nicht angehört; DC im Vorhof.

**Fehlende Modelle:** Kuttenträger mit Nahkampfbewegungen für die „Klagenden Brüder" (`cultist.glb` trägt in jeder Bewegung ein Gewehr) und ein eigenes Modell für den Alten Grablosen.

### Hotfix V. 0.9.10 (24.12.2026): „Start fehlgeschlagen … material.visible"

- **Auslöser:** neue `index.html` zusammen mit einer alten `engine/friedhof-oberflaechen.js`. GitHub Pages erlaubt Browsern 10 Minuten Zwischenspeicher, Dateien können sich also nach dem Hochladen mischen. Nachgestellt mit der Datei aus 0.9.7; auf dem iPhone selbst nicht beobachtet.
- **Folge:** `ergaenzen` fehlte, `vorab()` in `engine/totenwacht-welt.js` brach vor `glutMat=…` ab. Die acht Kerzenflammen-Objekte „Totenwacht" bekamen `material=null`. Der erste Versuch meldete `wegeNeu is not a function`, jeder weitere `material.visible`.
- **Behoben:** `glutMat` entsteht sofort; Moos, Weg und Wegekarte dürfen ausfallen; eigene Module werden über die Importkarte in `index.html` mit der Versionsnummer geladen. **Neue Dateien in `engine/` dort eintragen.**
- **Absicherung:** `materialPruefen82()` prüft vor dem ersten Bild und nach einem abgebrochenen Bild, meldet den Namen in der Konsole und setzt Ersatz.
- 0.9.9 (Bäume am Pilgerweg) fehlte im Ordner und online und ist jetzt wieder enthalten.

## 8. Auftrag vom 24.12.2026: Figuren und fünf Blöcke

Eigene Entscheidungen stehen in `ENTSCHEIDUNGEN.md`, alle Texte in `NPC_DIALOGE.md`.

### Einbau Saren und Story-Figuren (V. 0.9.11)

| Datei | Inhalt | Zum Vergleich abschalten |
|---|---|---|
| `engine/saren-neu.js` | Sarens Aussehen, Mantel, Adern, Blutfäden, Rotvesper | `?npc=alt` |
| `engine/totenwacht-npc.js` | Körper, Blick, Geräusche und Aschezerfall der vier Figuren | `?npc=alt` |
| `engine/totenwacht-dialoge.js` | alle Zeilen je Figur, Held und Stand | |
| `engine/totenwacht-story.js` | Orte, Ablauf, Folgen nach Garran, Totenliste | `?npc=alt` |
| `assets/figuren/` | Modelle und Porträt | |

**Merken**
- Sicherung davor: `_sicherung/vor-npc-0.9.10/`. Bauskripte: `_sicherung/figuren-werkstatt/`.
- Der Stand der Gespräche steckt als `npc.…` in den gespeicherten Funden (`found700`). Alte Spielstände ohne diese Einträge funktionieren.
- Sprechblase und Knopf werden im Ladebildschirm einmal unsichtbar gezeichnet, sonst ruckelt das erste Gespräch.

**Gemessen** (PC, Chrome ohne Fenster, 844 × 390, Lauf vom Start bis Garrans Tor)
- Saren: Mittel 6,5 ms, höchstens 213 DC und 295k Dreiecke. Der Gebrochene: Mittel 6,5 ms, höchstens 215 DC und 317k.
- Hänger beim ersten Gespräch (90 und 107 ms an der Kapellentür) behoben: Kontrolllauf mit dem Gebrochenen vom Start bis zur Kapelle längstes Bild 27 ms.
- Dreiecke: Saren 18.671, Oren 7.846, Kerzenfrau 6.504, Küster 6.501, Wachmann 6.920.

**Geprüft:** Gespräche, Küsterstimme und Zerfall, Garrans Tod mit Totenliste, Glocke, Wachwechsel, Lysas Grab mit und ohne Namen, Kerze, Rotvesper hin und zurück, alter Spielstand mit besiegtem Garran.

**Offen:** iPhone-Test; Klänge nicht angehört; Vorhof weiter über 180 DC; ein einzelnes Bild von 43 ms bei x = -57 nur einmal gesehen.

### Block 1: Bosse und Tod (V. 0.9.12)

Alles steht in `engine/bosse.js`, mit `?bosse=alt` läuft der Kampf wie in V. 0.9.11. Sicherung davor: `_sicherung/vor-block1-0.9.11/`.

- **Treffer passen zur Bewegung:** `HIEBE` enthält je Bewegung den gemessenen Moment, in dem die Waffe trifft. Die Ankündigung endet genau dort. Schaden, Reichweite und Zeiten sind unverändert.
- **Garran:** Fächer, Kreis oder Bahn am Boden zeigen genau die Fläche, die trifft. Risse, Steine, Staub, schwere Schritte, leichtes Beben.
- **Ilar:** schwebendes Buch, Schriftzeichen schreiben die Trefferfläche, Flüstern im Silbentakt, in Phase 2 rote Schrift und Glutrisse. Er dreht sich ruhig statt zu springen.
- **Tod:** `KINO` steuert 0,3 s Stillstand, 3 s Zeitlupe, Kamera, blasse Farben und dumpfen Ton (`ausgang82`, letzter Filter vor dem Lautsprecher). Gespeichert wird sofort beim letzten Treffer.
- Der dunkle Schleier über dem ganzen Bild (`#hud`) ist jetzt nur noch links kräftig.

**Gemessen** (PC, ganze Kämpfe samt Tod): Mittel 6,5 ms. Längstes Bild bei Garran 30 und 32 ms (Der Gebrochene, Saren), bei Ilar 11 ms. Ilars Halle höchstens 119 DC und 152k Dreiecke.

**Offen:** iPhone-Test, Klänge nicht angehört.

### Block 3: Zweites Gebiet, Aufbau (V. 0.9.13)

- **Neues Modul** `engine/totenweg-welt.js` baut Kapitel II (x 14 bis 312) aus denselben Bauteilen wie das erste Gebiet. `buildChapter2()` übergibt daran. `?kapitel2=alt` zeigt den Aufbau bis V. 0.9.12.
- **Gewölbe** liegen 3,2 m tiefer (`tiefe(x,z)`), Treppe hinab bei x 219 bis 227, hinauf bei x 256 bis 264, dritter Aufgang im Norden (x 232) zur Kryptenpassage. `rise750` rechnet die Tiefe ein, damit gilt sie für Held, Gegner, Funken und Blut.
- **Kürzere Außengänge** (`GAENGE`): Pilgertor 65 bis 128 statt 183, Wartungsgang 106 bis 140 statt 235, Kryptenpassage 180 bis 232 statt 160 bis 251, Chorgang unverändert. Kennungen und Tore sind gleich geblieben, alte Spielstände passen.
- **Aquädukt** ist 9,4 statt 24 m breit begehbar (`rand(x)`), mit zwei Einbrüchen und Schlucht darunter.
- **Wege** stehen in `WEGE` und werden in eine Karte gemalt (`kapitel2()` in `friedhof-oberflaechen.js`), statt als eigene Bänder über dem Boden zu liegen. Arten mit „2“ am Ende (`weg2`, `deck2`, `bau2`, `stein2`, `fels2`, `baum2`) gelten für Kapitel II.
- **Häuser**: `assets/totenweg/dorf.glb`, ohne Texturen. Die Bilder kommen aus `assets/totenwacht/huette.glb`.
- **Asche in alten Spielständen** (`ascheOrt82`): Liegt sie in einer Mauer oder über der Schlucht, wandert sie zum nächsten freien Fleck, sonst ans nächste Aschenfeuer.
- **Übergang** (`uebergang82`): Beim ersten Schritt durch Garrans Osttor lädt das Spiel Kapitel II hinter einem dunklen Bild ganz. Danach wird unterwegs nichts mehr nachgeladen.
- **Seelenlichter** sind ein gebündeltes Objekt (`seelenNetz82`). Bei Oren sanken die Zeichenaufrufe von 205 auf rund 168.
- **Gemessen am PC**, beide Helden, Pilgerweg bis Heiligtum: höchstens 90 DC (vorher 286), 213k Dreiecke auf dem Hauptweg und 286k am Chorgang, längstes Bild 14 ms, 0 Fehler. Alle Feuer, 18 Fundorte, Gegnerplätze, Tore und Jorins Orte sind erreichbar.

### Block 4: Zweites Gebiet, Aussehen (V. 0.9.14)
- `engine/totenweg-stimmung.js`: Werte für Licht, Nebel und Wind je Abschnitt. `friedhof-licht.js` und `friedhof-atmosphaere.js` gelten jetzt im ganzen Spiel und blenden zwischen den Abschnitten über. Lichterzahl unverändert. Der frühere Hänger an Garrans Osttor (x≈11) ist damit weg.
- `engine/totenweg-figuren.js`: baut beim Laden Kleidung (Rock, Hülle, Ärmel, Kapuze) aus dem Körper der Gegner und verbindet sie mit ihm zu einem Netz. Tiere bekommen runde Flächen, Fell und (Dornkrone) Dornen. Attribute `stoff82` und `ruhe82`. Zuordnung nach Name oder Rolle: hunger, blind, pilger, bewohner, buesser, waechter, bruder (Klagender Bruder), spiess (Hellebardiere), vogt (Rauk).
- **Fehler behoben:** Die drei Hellebardiere (Index 34, 35, 39) fehlten seit V. 0.9.8, weil ihr Modell ohne passende Bewegungen geladen wurde. Sie nutzen jetzt das Skelett der Totenwacht mit denselben Bewegungen, Zeiten und Werten.
- `assets/figuren/jorin.glb`: Jorin als alter Fährmann (7904 Dreiecke, eigenes Gesicht, Laterne, Seil). Bauskripte in `_sicherung/figuren-werkstatt/jorin*.py`.
- Angriffsflächen am Boden zeigen jetzt auch bei den einfachen Gegnern in Kapitel II Richtung, Reichweite und Zeit. Schaden und Zeiten unverändert.
- Messwerte PC: Hauptweg beide Helden höchstens 126 Zeichenaufrufe, 272k Dreiecke, längstes Bild 27,7 ms, kein Bild über 33 ms.
### Block 5: Grafikmenü und Prüfung (V. 0.9.15)
- `engine/grafik.js`: Stufen Hoch (Standard), Mittel, Niedrig in den Einstellungen und im Pausenmenü. Wirkt sofort, gespeichert unter `aoeGrafik82`, Test mit `?grafik=niedrig`. Keine Stufe ändert Lichterzahl oder Shader. Geändert werden Bildauflösung, Schattenkarte, Schattenwerfer, Menge an Gras und Farn, Sichtweite, Asche, Bodennebel und Vignette.
- **Fünf schwächste Stellen verbessert:**
  1. Vorplatz der Krypta (x −57 bis −92): Kerzen und Flammen gebündelt, 200 auf 172 Zeichenaufrufe.
  2. Startwiese (x −152): Farne gebündelt, ferne Schatten gespart, 328k auf rund 298k bis 314k Dreiecke.
  3. Bäume zwischen Kamera und Held verschwanden durch einen Shader-Fehler (Wind doppelt eingebaut), statt durchsichtig zu werden. Durchscheinende Kopien tragen jetzt `userData.sicht82`.
  4. Hänger von 45 bis 107 ms zwischen x −162 und −57: Schatten-Shader entstanden erst unterwegs. `schattenMuster` in `vorbereiten82` bereitet jede Bauart vor.
  5. Speicherabfall je Bild: eigenes Tiefenmaterial je Bauart (`tiefe()` in `friedhof-licht.js`), durchsichtige zweiseitige Flächen in einem Durchgang (`einfach82`).
- **Messwerte (PC, 844×390):** Start bis Garrans Tor höchstens 163 Zeichenaufrufe, 298k Dreiecke, längstes Bild 20 ms. Kapitel II 106, 267k, 25 ms. Garran 35 ms (einmalig, Speicherbereinigung des Browsers) und Ilar 18 ms. Niedrig: 143, 244k.
- **Noch offen:** Neben dem Weg bei (−152 | 7) bis 188 Zeichenaufrufe und 314k Dreiecke. Test auf einem echten iPhone. Klänge wurden nur technisch geprüft, nicht angehört.
## 8f. Neuer Auftrag vom 24.12.: zweites Gebiet und neue Gegner

### Teil 1: Aufbau (V. 0.9.16)
- Grundlage ist V. 0.9.15. Sie enthielt schon: Gewölbe 3,2 m tiefer mit Treppe hinab und Aufstieg zum Heiligtum, drei kürzere Außengänge, Asche aus dem Leeren wandert ans nächste Aschenfeuer. Gespeichert wird nur an Aschenfeuern, ein Speicherpunkt im Leeren ist damit nicht möglich.
- Leere Stellen haben jetzt einen Zweck (`engine/totenweg-welt.js`): Betende vor der zweiten Pilgerstation, Grabfeld ohne Namen am Ostrand der Siedlung, Joch und Balken des Glockenstuhls im Abteihof, Chorgestühl im Süden des Heiligtums. Jeder Ort bereitet einen neuen Gegner vor.
- Geprüft: Jorins Quest ganz, sechs Tore, 18 Fundorte, Speichern und Laden, Hauptweg mit 105 Zeichenaufrufen, 268k Dreiecken, längstes Bild 24 ms.

### Teil 2: Aussehen (V. 0.9.17)
- Schatten, Tone Mapping, Lichtrand, Nebel, Asche und Glut kommen seit V. 0.9.14 aus denselben Dateien wie im ersten Gebiet. Schatten je Abschnitt gemessen (Bild mit und ohne Schatten verglichen): am Helden 26 bis 50 Prozent dunkler, im ersten Gebiet 29. Nur das Gewölbe war mit 14 zu schwach, es liegt jetzt bei 18, das Mondlicht fällt dort klarer durch die Decke.
- Boden in Abtei und Heiligtum grau statt violett (`friedhof-oberflaechen.js`), Feuerschalen in Kapitel II weniger rot (`feuer` in `index.html`), Fenster hinter Ilar gedämpft.
- Hirsche und Fuchs haben jetzt Fell und runde Flächen wie die Wildtiere der Gegner. Keine Farne und Blumen mehr im Gewölbe.
- `schnitt82`: Läuft der Held hinter die Chorwand (x 281 bis 315, z unter −9,9), sinkt sie vor der Kamera zu einem Mauerrest ab. Vorher verdeckte sie Held und Gegner.
- Hauptweg: Held Saren höchstens 92 und zweiter Held 94 Zeichenaufrufe, 294k und 280k Dreiecke, längstes Bild 15,7 und 17,5 ms, 0 Fehler.

### Teil 3: Sechs neue Gegner (V. 0.9.18)
- Dateien: `engine/totenweg-gegner.js` (Werte `ART`, Plätze `ORTE`, Verhalten, Ansagen am Boden, Segen, Geläut, Griff), `engine/totenweg-gegner-plan.js` (57 Bewegungen), `engine/totenweg-bewegung.js` (rechnet sie beim Laden aus), `assets/gegner/*.glb`, `audio61/neu82_*.mp3`. `?gegner=alt` lässt sie weg.
- **`ORTE` nie umordnen, nur hinten anhängen.** Der Platz in der Liste ist der Platz im Spielstand (43 bis 60).
- Leben / Asche: Pilger 82 / 62, Ertrunkener 118 / 80, Namenloser 44 / 32, Glockenträger 236 / 165, Gruftkriecher 58 / 56, Chorsänger 96 / 95.
- Jeder tritt zuerst allein auf, die Namenlosen als kleine Gruppe. Gemischt wird im Heiligtum: Chorsänger, Glockenträger, Pilger. Diese Gruppe regt sich erst, wenn der erste Chorsänger tot ist (`nach`). Mehr als fünf greifen nie gleichzeitig an.
- Vorladen: Was in den nächsten 60 Metern steht, wird im Hintergrund geholt (`voraus`). Die Bewegungen werden dabei in kleinen Stücken gerechnet. `sichtMuster82` bereitet die durchsichtigen Fassungen der Dächer und Wände schon im Ladebildschirm vor, dazu gefundene Waffen ohne Bildkoordinaten.
- Gemessen auf dem PC, ganzer Weg durch das zweite Gebiet: höchstens 97 Zeichenaufrufe, 293k Dreiecke, längstes Bild 17 ms. Schlusskampf mit vier aktiven Gegnern, die nicht sterben: 87 Zeichenaufrufe, 304k Dreiecke, längstes Bild 32 ms.
- Geprüft mit beiden Helden: jede Art besiegt, Zerfall, Blutzeichen, Griff, Heldentod, alte Spielstände mit 43 Einträgen, Jorins Quest. Die Klänge sind nur nach Länge und Pegel geprüft, nicht angehört.

### Teil 4: Grafikmenü und Prüfung (V. 0.9.19)
- Grafikmenü (`engine/grafik.js`) mit den neuen Gegnern geprüft: Hoch, Mittel, Niedrig wirken sofort und bleiben nach dem Neuladen gespeichert. Hoch ist Standard.
- Verbesserte Stellen: Torflügel am Osttor (Holz statt schwarzer Flächen) und Mauer über der Bodenkante dahinter (`osttor` in `totenweg-welt.js`, kommt absichtlich zuletzt, damit der Zufall der übrigen Bauten gleich bleibt); Gewölbetreppen ohne schwarze Streifen (`wurf:false`); gefallene Glocke dunkel statt golden; Angriffsflächen der älteren Gegner dunkelrot wie bei den neuen; Startwiese leichter.
- `einfacher` in `friedhof-licht.js`: Schatten entstehen aus einer einfacheren Form desselben Körpers. Sichtbar gleich, spart bis 24k Dreiecke. `?schatten=voll` schaltet das ab.
- Ruckler beim Anlegen von Claymore, Elfendolch und Streitaxt (bis 49 ms): Texturen waren 2048 groß und wurden im Spiel verkleinert. Jetzt liegen sie gleich in 1024 im Ordner, höchstens 13 ms.
- Gemessen auf dem PC (Hoch, 844 x 390), beide Helden: erstes Gebiet höchstens 163 Zeichenaufrufe, 269k Dreiecke; zweites Gebiet 97 und 280k; Kampf mit vier aktiven Gegnern 90, 270k, längstes Bild 33 ms; Garran 32 ms, Ilar 12 ms. Letzter ganzer Lauf durch das zweite Gebiet: längstes Bild 16 ms. Vor der Verkleinerung der Waffen gab es einzelne Bilder bis 57 ms.

### Nachprüfung mit fünf Gegnern (V. 0.9.20)
- Geprüfte Helden sind Der Gebrochene (`sel` 0) und Saren (`sel` 4). Oren ist der Totengräber und nicht spielbar.
- Der rote Rand bei einem Treffer (`damageShade513`) wurde erst beim ersten Treffer im Kampf gezeichnet und kostete ein Bild von rund 32 ms (einzeln bis 38 ms). `anzeigeVorab82` zeichnet ihn jetzt beim Laden einmal fast unsichtbar vor.
- Gemessen auf dem PC (Hoch, 844 x 390) mit fünf gleichzeitig aktiven Gegnern, die für den Test zusammengeholt und am Leben gehalten wurden: Heiligtum längstes Bild 9,7 ms (Der Gebrochene) und 11,1 ms (Saren), höchstens 102 Zeichenaufrufe und 292k Dreiecke; Siedlung 7,9 und 7,4 ms, 117 und 242k. Beim Sterben aller fünf höchstens 11,6 ms.
- Werkzeug: `_sicherung/test-werkzeug/gegner/fuenf2.mjs`.

## 8g. Auftrag vom 25.12.2026: Wasser, Aschenfeuer, Seelenfalter, Klang

### Block 1: Wasser (V. 0.9.21)
- **Ursache:** Das Material der Rinne war eine glatte Farbe ohne Textur und ohne Wellen. Sichtbar waren nur Glanzpunkte und die Ascheflocken davor. In der Schlucht lag gar kein Wasser, dort schimmerte das kleinteilige Steinmuster des Talbodens durch den Dunst. Der Wasserschwall des Ertrunkenen bestand wirklich nur aus Punkten. Auffällig bunte Punkte ließen sich am PC nicht nachstellen.
- **Neu:** `engine/wasser.js`. Ein eigener Shader für Rinne, übergelaufenes Wasser auf dem Deck (`LACHEN`, begehbar, drei Stellen) und den Fluss in der Schlucht (Höhe `FLUSS` = -4,9). Dazu Absturz am zweiten Bruch, Schwall des Ertrunkenen und nasse Steine am Ufer. `?wasser=alt` zeigt den alten Stand.
- Die Spiegelung ist gerechnet (Himmel, Mond, Brüstung, Bögen, drei Lampen, sechs Figuren), die Szene wird nicht zweimal gezeichnet. Kein neues Licht. „Niedrig" nutzt eine kürzere Fassung (`EINFACH`), beide werden beim Laden übersetzt.
- Pfützen im Pflaster (`friedhof-oberflaechen.js`) sind unverändert.
- `wasserflaechen` läuft in `totenweg-welt.js` als letzte Funktion, mit eigenem Zufall.
- **Gemessen** (PC, 844 x 390, beide Helden, Weg durch das zweite Gebiet): Mittel 6,5 ms, am Aquädukt längstes Bild 20,6 ms, höchstens 73 Zeichenaufrufe und 280k Dreiecke dort. Ein Bild von rund 85 ms direkt nach dem Umsetzen der Figur im Test gibt es mit altem Wasser genauso.
- **Offen:** iPhone-Test.

### Block 2: Aschenfeuer (V. 0.9.22)
- **Neu:** `engine/aschenfeuer.js`. `FEUER` enthält 12 Plätze. Nur hinten anfügen, denn Spielstände merken sich die Nummern (`discovered694`, `checkpointIndex`). Neu sind Gräberfeld (8), Hinter der Krypta (9), Alte Terrasse (10) und Oberer Umgang (11). Die letzten drei liegen abseits. `?feuer=alt` zeigt die alten orangen Feuer an den neuen Plätzen.
- Zwei Sätze (Haufen, Flamme, Funken, Rauch, Schein) wandern zu den zwei nächsten Feuern. Die Zahl der Lichter in der Szene bleibt gleich. Alles wird beim Laden übersetzt.
- **Entfachen:** Der erste Druck entfacht, speichert, macht die Musik leise und zeigt „Aschenfeuer entdeckt". Erst der nächste Druck öffnet das Rasten.
- **Rückkehr:** `rueckkehr82` merkt normale Gegner vor, `rueckTick82` stellt sie außer Sicht wieder hin. Im Spielstand gelten sie sofort als lebend. Besiegt bleiben Kryptawächter, Koloss, Dornkrone, Rauk, beide Glockenträger und die Bosse.
- **Blau:** aus Jorins Schein, Klagekreis, Fundlichtern, Waffenschein und Chorzeichen entfernt. Ausgenommen sind Mondlicht, Wasser, die Leiste der Seelenenergie und die Farben der Seltenheit.
- Die gerechneten Geräusche des Feuers spielen nur noch mit `?klang=alt`.
- **Gemessen** (PC, 844 x 390): beim Entfachen längstes Bild 8,7 ms. Weg durch das zweite Gebiet und Kryptaweg einzeln gemessen: höchstens 22 ms. Liefen mehrere Tests gleichzeitig, gab es längere Bilder bis 427 ms. Allein wiederholt traten sie an den nachgemessenen Stellen nicht auf.
- **Geprüft:** alle 12 Feuer zu Fuß erreichbar, drei alte Spielstände (Der Gebrochene), Reise, Rasten und Neuladen mit beiden Helden, „Niedrig".
- **Offen:** iPhone-Test, Klänge nicht angehört. Die Kämpfe gegen Garran und Ilar sind mit V. 0.9.23 geprüft.

### Block 3: Seelenfalter (V. 0.9.23, Lore-Entwurf)
- **Neu:** `engine/seelenfalter.js`. `SCHWAERME` enthält acht Schwärme mit 165 Faltern von x 68 bis 116. Falter, Schein und Spiegelbild sind zusammen ein Zeichenaufruf. Kein neues Licht. `?falter=aus` zeigt den Stand davor samt alter Farbstimmung.
- **Spiegelbild:** wird auf die Wasserfläche gerechnet und nur dort gezeichnet, wo Wasser liegt (Rinne, Lachen, Fluss). Der Schimmer auf dem Wasser steckt in `wasser.js` (`schein`).
- **Ausweichen:** vor Figur und Gegnern in der Nähe, stärker bei schneller Bewegung.
- **Stimmung:** `totenweg-stimmung.js`, Aquädukt dunkler und grauer.
- **Flüstern** kommt seit V. 0.9.24 aus `assets/klang/falter.mp3`.
- „Niedrig" zeigt die Hälfte der Falter.
- **Gemessen** (PC, 844 x 390, einzeln): Weg über das Aquädukt mit Kampf längstes Bild 23 ms, höchstens 81 Zeichenaufrufe und 292k Dreiecke. Garran 24,6 ms (Der Gebrochene) und 24,7 ms (Saren), Ilar 17,8 und 19,6 ms. Beide Bosse mit beiden Helden besiegt, nach dem Rasten blieb Garran besiegt.
- **Offen:** iPhone-Test, Flüstern nicht angehört, keine Referenzbilder erhalten.

### Block 4: Klang (V. 0.9.24)
- **Neu:** `engine/klang.js` und `assets/klang/` (17 MB). Jeremy hat auf der Hörseite gewählt, seine Liste steht in `ENTSCHEIDUNGEN.md`. `?klang=alt` spielt die früheren Klänge.
- **Musik:** Titel, zwei Gebiete, Garran und Ilar. Jedes Stück liegt in Teilen von rund 20 s mit 0,4 s Überlappung vor, damit höchstens zwei Teile entpackt im Speicher stehen. Im Pausenmenü halb so laut, beim Tod, nach einem Boss und beim Entfachen still. Die Titelmusik ist jetzt voreingestellt an, die Wahl wird gespeichert.
- **Zeitpunkte:** `akzent` in `EFFEKTE` ist die lauteste Stelle einer Datei. `treffen(name, sekunden)` legt sie auf den Treffer. So gemacht bei Hieb, Lanze, Garrans Schlägen, Ilars Zauber, Verwandlung und Aschenfeuer.
- **Raum:** links und rechts, leiser und dumpfer mit der Entfernung. Räumlich sind Rufe, Bosse, Sarens Treffer, Türen, Feuer, Falter und die Krähe.
- **Krypta:** Das Gitter senkt sich jetzt gut 3 s lang passend zum schleifenden Stein. Der Weg ist wie bisher sofort frei.
- **Regler:** Musik, Effekte und Atmosphäre in den Einstellungen und im Pausenmenü.
- **Lautstärke am Ausgang gemessen** (lauteste 400 ms, Regler auf Voreinstellung): schwerer Treffer -17, Garran etwa -18, Heilen -21, leichter Hieb -23, Menü -27, Schritte -34, Wind etwa -31. Musik im Gebiet etwa -26.
- **Gemessen** (PC, 844 x 390, einzeln): Friedhof mit Kampf längstes Bild 15,5 ms, Garran 25,3 ms (Der Gebrochene), Ilar 19,9 ms (Der Gebrochene) und 18,3 ms (Saren, in einem früheren Lauf einmal 36,1 ms).
- **Zeitpunkte gemessen:** lauteste Stelle bei Garran, Hieben, Sarens Treffern und Verwandlungen rund 0,1 s nach dem Einschlag oder davor, die Messung selbst verzögert um etwa 0,08 s. Sarens schwere Lanze -16.
- **Ruckler am Aquädukt und bei der Verwandlung:** behoben mit V. 0.9.25, siehe unten.
- **Offen:** iPhone-Test. Ich kann Klänge nur messen, nicht hören.
- **Werkzeug:** `_sicherung/test-werkzeug/fertig.py` baut die Dateien, `ton1.mjs`, `ton3.mjs`, `wandel.mjs`, `saren.mjs` messen. Sicherungen: `_sicherung/vor-klang-0.9.23/` und `_sicherung/arbeitsstand-0.9.24/`.
- **Lizenzen:** `CREDITS_v0924.md`. Die 18 früher ungeprüften Freesound-Dateien in `audio61/` sind CC0. Bei Sonniss bleibt offen, ob einzelne Dateien in einem öffentlichen Repository liegen dürfen.

### Ruckler behoben (V. 0.9.25)
- **Aquädukt mit Saren (rund 100 ms):** kam aus der HTML-Anzeige. Die Lebensleiste des Gegners wurde bei jedem Treffer neu gemalt, und Chrome baute dafür mitten im Kampf ein neues Grafikprogramm. `#bh` hat jetzt `will-change:transform` und wird nur noch verschoben.
- **Verwandlung des Gebrochenen (50 bis 64 ms):** `skinIndex` lag als Bytes vor. Windows (ANGLE, D3D11) baut den Shader dann beim ersten Zeichnen ein zweites Mal, trotz Shader-Wache. `knochenZahl82` wandelt beim Laden in Kommazahlen um. Gilt für alle Figuren, die über `capScene5313` laufen.
- **Nachladen im Spiel:** `bilderVerteilt82` prüft je Schritt nur eine Textur auf Doppelte (vorher rund 40 ms am Stück).
- **Kampfhinweis:** wurde in jedem Bild zweimal ins HTML geschrieben, jetzt nur bei Änderung.
- **Gemessen** (PC, 844 x 390, einzeln, längstes Bild): Aquädukt mit Saren 11 bis 12 ms, erste Verwandlung 29 ms (Der Gebrochene) und 19 ms (Saren), beide Gebiete mit beiden Helden höchstens 15,5 ms, Garran 26 und 28 ms, Ilar 24 und 22 ms.
- **Wichtig:** Die beiden Ursachen betreffen Chrome und Windows. Ob das iPhone vorher genauso hakte, ist nicht gemessen. iPhone-Test offen.
- **Werkzeug:** `spur.mjs` und `spurlies.mjs` nehmen den Browser samt Grafikprozess auf, `wspur.mjs` und `wlies.mjs` die Verwandlung. Sicherung: `_sicherung/vor-ruckler-0.9.24/`.

## 8h. Auftrag vom 25.12.2026: Stilregel, Wasser neu, Web-App, Feuer aus Video, Neongelb (V. 0.9.26)

- **Stilregel fürs ganze Spiel** steht oben in `STIL.md`, mit Tabelle der Orte und Farben.
- **Wasser, Ursache der bunten Punkte:** Die Fläche selbst war fast ohne Zeichnung, sichtbar waren nur die Falter, ihre gespiegelten Kopien, ein gelbes Schimmernetz und orange Glanzpunkte der Lampen. Der Shader in `wasser.js` ist neu: Wellen als verzerrte Sinusflächen, fast schwarze Tiefe, weicher Mondweg, Lampenstreifen, Blütenfarbe nur am gegenüberliegenden Ufer. Keine zweite Szenen-Spiegelung. Orte des Wassers: `wasser-orte.js`.
- **Pfützen:** `pfuetzen.js`, 60 Plätze, ein Zeichenaufruf und nur solange Ringe da sind. Wo Pfützen liegen, rechnet `pfuetze(x,z)` in `friedhof-oberflaechen.js` wie der Bodenshader. Beide Formeln gemeinsam ändern.
- **Web-App:** `manifest.webmanifest`, `assets/app/`, `engine/vollbild.js`. Kein Service Worker. Test am PC mit `?geraet=iphone` und `?geraet=app`. Spielstand als Datei oder Code (`AOE1.`), jeder Stand geht durch `validSave60`, der ersetzte bleibt als `.bak`.
- **Neue Version:** `version.json` wird immer frisch gelesen. Sie muss zu `SPIELVERSION` in `index.html` passen. Beide bei jeder Version hochzählen. Neu geladen wird nur im Hauptmenü und höchstens einmal je Version.
- **Feuer:** `assets/feuer/flamme.webp` (09 Blue, 8 x 6 Bilder) und `glut.webp` (07 Blue, 8 x 8). Fehlen die Dateien, brennt die gerechnete Flamme, auch mit `?flamme=gerechnet`. Kerzen: `kerzenflamme.js`.
- **Aquädukt:** `grau:.94` in `totenweg-stimmung.js`, Entfärbung in `friedhof-atmosphaere.js` vor dem Nebel, Blüten in `neonblueten.js` (`FELDER`, `?blueten=aus`), Falter neu in `seelenfalter.js` (54 Stück).
- **Ruckler:** Mit V. 0.9.24 nachgestellt, 177 ms bei x 79 im Kampf mit Saren (Lebensleiste, behoben in V. 0.9.25). Zusätzlich gefunden: Rehe und Fuchs wurden erst unterwegs geladen und ihr Fell mitten im Spiel gebaut (x 107). Jetzt im Ladebildschirm, ebenso ein Shader von Sarens Angriff.
- **Gemessen** (PC, 844 x 390, einzeln, Weg über das Aquädukt mit Angriffen, längstes Bild): Saren 10,4 ms, Der Gebrochene 9,8 ms. Mit sechsfach gebremster CPU 84 ms statt 218 ms (V. 0.9.24). Aquädukt 54 bis 77 Zeichenaufrufe, bis 329k Dreiecke.
- **Offen:** iPhone-Test in Safari und als Web-App. Vorschläge für weitere Farborte liegen bei Jeremy, nichts davon ist gebaut.
- **Sicherung vor den Änderungen:** `_sicherung/arbeitsstand-0.9.25/`.

### Nachbesserung am Aquädukt (V. 0.9.27)
- **Farben:** `grau:.50` statt `.94`. Farbstärke des Pflasters im gleichen Bildausschnitt: V. 0.9.25 0,129, V. 0.9.26 0,046, jetzt 0,081, also gut 60 Prozent. Warmes Laternenlicht und Laternenglas sind ausgenommen (`warm82`, `glut82` in `friedhof-atmosphaere.js`).
- **Blüten:** `bueschel()` mit fünf Blüten verschiedener Höhe, Größe und Öffnung, Stiellänge je Büschel (`art.w`), Ausreißer am Rand, Böen in `stand82`.
- **Lachen:** helleres, flacheres Wasser. Zu jedem Büschel am Ufer liegen vier weiche Lichtstreifen dort, wo die Kamera das Spiegelbild sieht (ein Zeichenaufruf, keine zweite Szene).
- **Falter:** Flügel rund 1,7-mal so groß, Adern, dunkler Saum, langsamerer Schlag.
- **Dreiecke:** Felsen am Rand von Kapitel II mit `grob()` vereinfacht. Aquädukt höchstens 297k (Saren) und 291k (Der Gebrochene), an der Stelle des Vorschaubilds 259k. Vorher bis 329k.
- **Gemessen** (PC, 844 x 390, einzeln): längstes Bild 10,1 ms (Saren) und 9,6 ms (Der Gebrochene), 0 Fehler. iPhone-Test offen.
- **Feuervideos:** Quelle CGHEVEN geklärt, siehe `CREDITS_v0926.md`. Die MP4-Originale nie in ZIP oder Repository.
- **Sicherung davor:** `_sicherung/arbeitsstand-0.9.26/`.

## 8i. Auftrag vom 25.12.2026: Aschenzorn, Seelensiegel, Funde, Belohnungen

Vier Etappen, nach jeder wartet Jeremy auf den Test. 1 Aschenzorn · 2 Seelensiegel · 3 Belohnungen nur planen · 4 Truhen, Einbau, Fund-Anzeige.

### Etappe 1: Aschenzorn (V. 0.9.28, gebaut, wartet auf Jeremys Test)
- Special des Gebrochenen (`sel` 0) ist jetzt ein Flächenschlag. Bild: `engine/aschenzorn.js` (Walze, Risse, Flocken, Steine, Sog). Regeln: `index.html`, Suche nach `zorn82` und `ZORN82`.
- Bewegung: Clip „Aschenzorn“ für `strong_knight` in `assets/790/zorn.json`, 1,95 s, Einschlag bei 0,95 s. Bauplan und Werkbank: `_sicherung/figuren-werkstatt/aschenzorn/` (`zorn-plan.mjs`, `werk.js`, `bogen.mjs`).
- Töne: `assets/klang/zorn_an.mp3` und `zorn.mp3`, gebaut mit `zornklang.py` (gleicher Ordner). Quellen in `CREDITS_v0928.md`.
- Aufladung liegt in `mp` (0 bis 100), nur beim Gebrochenen: leicht 10, dritter Hieb 14, schwer 17, gutes Ausweichen 18. Keine Aufladung durch Warten, Start bei 0. Rasten ändert nichts, Laden und Tod setzen auf 0. Der Schlag selbst lädt nicht.
- Gutes Ausweichen: `offen82()` ersetzt die alten `inv<=0`-Abfragen und zählt Schläge, die mitten in die Rolle treffen. `bedroht82()` erkennt Schläge, denen man knapp entkommt. Höchstens einmal je Rolle.
- Schaden 34 × Waffe, Bosse × 0,8, weiter außen × 0,85. Rückstoß etwa 2,5 m, schwere Gegner etwa 0,7 m, Bosse keiner. Mauern halten den Ring auf, schmale Kisten nicht.
- Beim Ausholen ist er standfest (35 % weniger Schaden, keine Unterbrechung). Ausweichen bricht ab, die Ladung bleibt.
- Leichte und schwere Hiebe des Gebrochenen treffen nur noch einen Gegner. Vorher trafen sie alle im Bogen.
- In der Siegelform wird daraus seit V. 0.9.29 die Splitter-Explosion, siehe Etappe 2.
- Gemessen am PC: höchstens 8 Zeichenaufrufe und rund 2.800 Dreiecke mehr. iPhone und Höreindruck sind nicht geprüft.

### Etappe 2: Seelensiegel (V. 0.9.29, gebaut, wartet auf Jeremys Test)
- Entschieden: Garran gibt kein Siegel. „Garrans Siegel“ im Auftrag meint Sarens Rotvesper.
- **Siegel des Gebrochenen, „Der Scherbenkranz“ (Name Entwurf).** Ersetzt „Die letzte Bastion“ ganz, Schild und Schildstoß sind entfernt. Bild: `engine/splitter.js` (Modul `splitter`, im Spiel `kranz82`; `splitter82` war schon vergeben). Regeln: `index.html`, Suche nach `SCHERBEN82` und `scherben82`.
  - 26 Splitter aus seiner eigenen Rüstung und Klinge: `assets/790/splitter.json`, ein Mesh für die Splitter, eines für die Spuren. Sechs Bewegungen in `assets/790/zorn.json`: Splitterzorn, Splitterwurf, Splitterruf, Splitterfaust, Bruch_an, Bruch_aus.
  - Leicht: Splitter formen die Klinge, der dritte Hieb die Faust. Trifft einen Gegner.
  - Schwer: Splitter werfen (Weite 8, 24 Ausdauer), sie bleiben stecken. Noch einmal Schwer zieht sie zurück, auf dem Rückweg treffen sie bis zu zwei Gegner. Nach 5 s kommen sie von selbst.
  - Schutz: Kreisen sie, fangen sie bis zu drei Treffer ab (55 % weniger Schaden, kein Zurücktaumeln). Eine Lage wächst in etwa 7 s nach, Treffer beschleunigen das. Geworfen oder zerbrochen schützen sie nicht.
  - Aschenzorn wird zur Splitter-Explosion, gleiche Aufladung und gleiche Stärke, eigene Bewegung und eigener Ton.
- **Sarens Rotvesper:** Umhang fahl-weiß (altes Leinen, Asche, dunkler Saum, altes und langsam laufendes Blut), reiner Shader `fahl82` in `engine/saren-neu.js`. Beim Verwandeln läuft das Blut von den Schultern zum Saum.
- **Freischaltung:** `siegelFrage82` kommt rund 3,6 s nach Ilars Tod, nach der Sterbe-Animation. „Ja“ verwandelt sofort, auch ohne Feuer in der Nähe. „Nein“ oder ✕: später am Aschenfeuer. Die Kamera gleitet dabei zum Helden zurück (`loesen` in `engine/bosse.js`).
- Ilar kämpft man immer ohne Siegel, weil es erst durch ihn entsteht.
- Werkzeuge: `_sicherung/figuren-werkstatt/splitter/`, Tests: `_sicherung/test-werkzeug/v0929/`.
- Geprüft am PC: Schaden, Schutz, Rückkehr, Abbruch durch Ausweichen, Tod und Erwachen, Schnellreise, Heldenwechsel, alte Spielstände mit und ohne Siegel, Frage mit beiden Helden und nachgebautem Controller, Garran mit Siegel. Tempo mit vierfach gebremster CPU: gleich viele lange Bilder wie ohne Siegel (5 von rund 1.570), längstes durch Speicheraufräumen des Browsers.
- **Nicht geprüft:** iPhone, echter Controller, Höreindruck der neun neuen Töne.
- Bekannt und älter als dieser Auftrag: Südliche Gruften in Gebiet 1 (x -66, z 14) liegen mit 181 Zeichenaufrufen knapp über der Grenze von 180, gleich wie in V. 0.9.27. Vor einem Fragment dort in Etappe 4 senken.
### Etappe 3: Plan für Funde und Belohnungen (freigegeben mit „bringe das update zuende“, gebaut in V. 0.9.30)

**Grundregel:** Jeder Fund hat einen sichtbaren Grund, ihn dort zu suchen. Direkt am Hauptweg liegt nur Fragment 1, alles andere verlangt einen Abstecher. Alle Namen und Geschichten sind Entwurf. Alle Orte sind im Spiel angesehen und mit einer Flutfüllung über `blocked()` auf Erreichbarkeit geprüft (`wege.mjs`). Koordinaten sind x, z.

**Was es schon gibt (bleibt, nichts doppelt bauen)**
- Gebiet 1: Starttruhe (-163, -6), Grabtruhe (-80, 12), Kryptatruhe (-62.5, -14), 9 kleine Erinnerungen (`westernFinds`), Ewigkeitsfragment am Waldweg (-54, 4), Orens Andenken an Lysa.
- Gebiet 2: 18 Verstecke (`caches700`), darin drei Waffen (camp, village, abbey2), Siegelstein der Wacht (relic) und Pilgeranhänger. Dazu Jorins Knoten, Dornkrones Geweih, Rauks Stulpen.
- Der Heiltrank hat schon beide Regler im Spielstand: `flaskCount` (3 Ladungen) und `flaskPower` (0,38).

**A · Ewigkeitsfragmente: 7 Stück, 3 im ersten und 4 im zweiten Gebiet**
Jedes neue Fragment gibt dauerhaft 4 % mehr Leben und eine kurze Erinnerung im Buch. Aussehen: der vorhandene dunkelrote Splitter. In 9 m Nähe glimmt der Boden, dazu ein leiser tiefer Ton, der beim Näherkommen lauter wird. Kein neues Licht zur Laufzeit.

| Nr. | Ort | x, z | Warum man dort sucht |
|---|---|---|---|
| 1 | Waldweg (vorhanden, +1 Ladung) | -54, 4 | liegt am Weg und zeigt, wie Fragmente klingen und glimmen |
| 2 | Südliche Gruften, zwischen den Grabplatten | -66.5, 13.2 | zwei Knochenpilger bewachen eine Reihe, die sonst leer wäre |
| 3 | Drei Gräber ohne Namen in Garrans Arena | 4, -4.4 | erst nach seinem Tod: drei Kerzen brennen vor den Gräbern |
| 4 | Dornkrones Hain | 47, 30.5 | der Hirsch steht im Kreis und geht nicht weg |
| 5 | Aquädukt, wo das Wasser abstürzt | 108, -2.7 | die Falter sammeln sich über der Stelle |
| 6 | Grablege der Äbte, Gewölbe | 251.4, -17.6 | ein Sarkophag steht als einziger offen |
| 7 | Oberer Umgang am Heiligtum | 286, -33 | man sieht das Glimmen von unten |

**B · Heiltrank**

| Fund | Ort | x, z | Wirkung | Warum man dort sucht |
|---|---|---|---|---|
| Glasflasche der Krankenpflege | Speisesaal der Abtei | 203, 17 | +1 Ladung (mit Fragment 1 also 5) | Glas blitzt auf dem Tisch, Namenlose und ein Grabhund davor |
| Salz der Letzten Ruhe | Altar in der Kapelle | -120, -12.4 | heilt 48 statt 38 % | die Kapelle öffnet sich erst, zwei Kerzen brennen am Altar |
| Bittere Tinktur | Schreibstube im Gewölbe | 231.2, 16.6 | füllt zusätzlich die Ausdauer und heilt 5 s nach | einziger warm beleuchteter Raum im Gewölbe |

**C · Weitere Vorschläge**
- **Siegel-Verbesserung, eine je Held:** in der gefallenen Glocke im Abteihof (neben 203, -9). Sie ist erst nach Ilar zu finden, dann summt die Glocke. Der Gebrochene: vierte Lage Schutz. Saren: Rückruf trifft drei statt zwei Ziele. Es ist kein neues Siegel, damit bleibt die Siegelregel der Lore gewahrt.
- **Drei Amulette, die das Spielgefühl ändern:** „Dreizehnte Kerze“ (Kerzenfrau, wenn man nach Garran zu ihr zurückkehrt: Aschenzorn startet nach dem Rasten zu einem Drittel voll, Saren trägt mehr Blutreserve), „Ring der Wasserwarte“ (Versteck am Aquädukt, 98, 5.5: Ausweichen kostet weniger), „Namensband“ (Klausurgarten, 296, 28: überlebt einmal je Rast einen tödlichen Schlag mit 1 Leben).
- **Zwei besondere Waffen, eine je Held:** „Letzter Dienst“, Garrans Klinge (liegt nach dem Sieg in der Arena, man muss zu den Gräbern gehen und sie aufheben), und „Stab des stummen Chors“ für Saren (Chorgestühl, 283, 18). Eigenes Aussehen. Keine besondere Rüstung: Die Helden sind ganze Figuren, sichtbare Rüstungsteile wären ein eigener großer Auftrag.
- **Vier Seiten der Totenliste** (Krypta, Pilgergruft 40, -15, Versteck der Flüchtlinge 153, 18, Beinhaus 236, -19). Zusammen erzählen sie, wen Garran einschloss. Wer alle hat, bekommt bei der Kerzenfrau eine neue Zeile. Wer die Liste schreibt, bleibt offen, wie in der Lore.
- **Vorhandene Funde aufwerten:** Die 9 Erinnerungen und 18 Verstecke bleiben an ihrem Platz und geben weiter Asche und Splitter. Kein Fund wird wertlos.

**D · Regeln für den Einbau (Etappe 4)**
- Neue Funde als eigene Einträge in `found700` (`ewig.2` bis `ewig.7`, `trank.glas`, `trank.salz`, `trank.tinktur`, `siegel.mehr`, `seite.1` bis `seite.4`). Fragment 1 bleibt an `secret` und `flaskFound`. So finden auch alte Spielstände alles Neue, bereits Geöffnetes bleibt offen.
- Leben und Trank aus diesen Einträgen berechnen, nicht aufaddieren, damit nichts doppelt zählt. Achtung: `flaskPower` und `flaskCount` stehen auch im Spielstand.
- Truhensorten: abgenutzt (Start, einfache Verstecke), eisenbeschlagen (Grabtruhe, camp, village, abbey, abbey2, wall750), selten mit Knochen oder Rune (Krypta, relic, cave, Grablege).
- Hinweise durch Figuren: Kerzenfrau auf 2, Wachmann auf 3, Jorin auf 5 und die Glasflasche, Oren auf die Kapelle. Neue Zeilen als Entwurf in `NPC_DIALOGE.md`.
- Keine Gegnerwerte anzeigen und keine Gegner stärker machen, nur weil etwas gefunden wurde.
- Fragment 7 genau neben, nicht in die Brüstung bei x 288 setzen.

### Etappe 4: Truhen, Funde, Fund-Anzeige (V. 0.9.30, gebaut, wartet auf Jeremys Test)
- Neu: `engine/funde.js` (drei Truhensorten, Funde in der Welt, Spuren, Fund-Anzeige). Regeln und Werte stehen in index.html im Block „Funde und Belohnungen“.
- Alle Truhen sind ersetzt, bleiben stehen und klappen auf. Die geschlossene Zier-Truhe und alte Speicherstände funktionieren wie bisher.
- 19 Funde: 6 Fragmente (+4 % Leben), 1 Heilladung, Salz (48 % Heilung), Tinktur (Ausdauer und Nachheilen), 4 Seiten, 3 Amulette, 2 Waffen, 1 Siegel-Verbesserung.
- Abweichungen vom Plan: Amulette wirken dauerhaft ohne Anlegen. Sarens Kerzen-Amulett macht die Lanze billiger. Die zwei neuen Waffen bleiben angelegt, bis man selbst wechselt. Seite 1 liegt in der Krypta bei x -67.5 (x -68.4 steckte in der Wand; in V. 0.9.30 lag sie versehentlich draußen bei x -70.3).
- Geprüft (Desktop, ohne Anzeige): alle Funde erreichbar und gespeichert, Werte mit beiden Helden, alter Spielstand, keine neuen Shader beim Öffnen und Aufheben. Zeichenaufrufe an den neuen Orten bis etwa 40 mehr je Bild (Truhen ~10 je Stück), an den Fundorten unter 180 außer in der Südgruft.
- Offen: Südgruft bei Fragment 2 liegt schon seit V. 0.9.29 bei 182 Zeichenaufrufen (über 180), nicht verringert. Nicht geprüft: iPhone, echter Controller, Hören.

### Zum Schluss: Durchspielen und Fehler (V. 0.9.31)
- Ein Testprogramm (`_sicherung/test-werkzeug/v0931/ganz.mjs`) läuft mit Wegsuche zu Fuß durch beide Gebiete, kämpft, weicht aus, heilt, rastet und hebt alles auf. Vier Läufe: neues Spiel und alter Spielstand, je Held. Kein Tod, alle Funde und Verstecke erreicht, nach dem Neuladen alles da.
- Behoben, alles Fehler aus V. 0.9.30: Sarens Rückruf blieb mit „Nachhall der gefallenen Glocke“ nach zwei Treffern hängen und war danach gesperrt (Schleife prüfte fest auf 2 statt `ziele82()`). Das Namensband wirkte nicht gegen die Schläge in `boss()` (Garran und die drei Gegner am Waldweg). Der Controller konnte die Fund-Anzeige nicht überspringen. Seite 1 lag außerhalb der Krypta. Garrans Klinge wird vorab geladen (`klinge82()`).
- Älterer Fehler, auch behoben: Etwa acht Sekunden nach Garrans Tod entfernte `retireForest692()` ein Licht aus dem festen Vorrat (`localPool`). Dadurch änderte sich die Lichterzahl, fast alle Shader entstanden neu und das Bild stand am PC 4,5 s. In V. 0.9.29 nachgewiesen. Jetzt bleiben die Vorratslichter, längstes Bild an der Stelle 40 ms.
- Im Kampf geprüft: vierte Schutzlage (vier echte Treffer abgefangen, der fünfte voll), Rückruf trifft drei von vier Gegnern, Kerzen-Amulett (nach der Rast 33, voll nach 7 statt 12 Treffern), Lanze kostet 18.
- Nicht geprüft: iPhone, echter Controller (nur nachgestellt), Hören.

### Speicher: immer nur ein Gebiet geladen (V. 0.9.32)
- Anlass: Absturz auf dem iPhone beim Wechsel nach Garran („Die Welt wird geladen“, etwa 76 %). Beide Gebiete stehen in einer Szene. Bis V. 0.9.31 blieb Gebiet 1 beim Wechsel ganz geladen, Gebiet 2 kam dazu und alle Dateien wurden gleichzeitig entpackt.
- Gemessen am PC (Grafikspeicher, Der Gebrochene): V. 0.9.30 501 am Start, 543 nach Garran, 678 MB in Gebiet 2. V. 0.9.32 481, 504, Wechsel beginnt bei etwa 150, Gebiet 2 etwa 355 MB, Gebiet 1 nach der Rückkehr 516. Saren: V. 0.9.31 731 MB, jetzt etwa 382 MB in Gebiet 2 und 543 in Gebiet 1. Sechs Wechsel hin und zurück (Saren vier): Texturen, Geometrien und Grafikspeicher bleiben gleich.
- Neu: `engine/speicher.js`. `ruhen()` blendet alles jenseits der Grenze aus (`layers.mask=0`) und gibt Geometrien, Texturen und Shader frei, die nur dort gebraucht werden. `wecken()` holt es zurück. Grenzen in index.html: `WEST82`, `OST82`. Lichter bleiben unberührt, ihre Zahl darf sich nie ändern.
- Entpackte Bilder aus GLB-Dateien werden nach dem Hochladen freigegeben und bei Bedarf aus der kleinen JPG- oder PNG-Fassung neu entpackt (`Platz`). `?speicher=alt` schaltet das ganze Entladen ab.
- `vorbereiten82()` lädt höchstens drei Dinge zugleich. `ladeSchritt82()` schreibt jeden Schritt sofort nach `localStorage.aoeLaden82`. Das Diagnose-Fenster zeigt die Schritte dieser und der letzten Sitzung, also auch nach einem Absturz.
- `uebergang82()` wirkt jetzt in beide Richtungen: Auch der Rückweg nach Gebiet 1 (x unter 4) zeigt kurz den Ladebildschirm.
- `engine/klang.js`: Wasser- und Falterklänge nur noch in Gebiet 2.
- `engine/shader-wache.js`: Material, das am Objekt schon ersetzt wurde, wird verworfen. Sonst wartete das Laden die vollen 30 Sekunden darauf.
- Truhenfehler „fitted“: `chestModel740` rief eine Funktion auf, die nur in `rebornAssets` existierte. Der Ersatzweg stellte dann alte Truhen über die neuen aus V. 0.9.30. `fitted` steht jetzt oben im Code, der alte Weg läuft nur noch ohne `funde.js`.
- Texturen nicht kleiner gerechnet und nicht auf ein GPU-Format (KTX2) umgestellt: kein Werkzeug auf dem PC, und das Entladen brachte bereits mehr als die Hälfte. Nächster Hebel, falls Gebiet 1 auf dem iPhone noch zu groß ist.
- Der Chrome-Grafikprozess wuchs über die Runden noch langsam weiter, obwohl das Spiel gleich viel belegt. Vermutlich Zwischenspeicher des Treibers, nicht nachgewiesen.
- Nicht geprüft: iPhone.

## 8j. V. 0.9.33: Fehler, Menüs und Schmiede, Quests, Balance (25.12.2026)

Auftrag in vier Etappen. Stand nach jeder Etappe steht hier.

### Etappe 1: Fehler (fertig, iPhone-Test offen)

- **Musik bricht ab:** drei Ursachen gefunden. (1) Der Takt der Musik hing am Bildtakt, im Ladebildschirm und bei langen Bildern lief er nicht, nach spätestens 20 s war Stille. (2) Eine hängende Leitung hielt das nächste Stück für immer fest. (3) Nach dem Wechsel aus Safari heraus blieb der Ton in `interrupted` stehen. Jetzt führt `engine/tonwache.js` die Musik in eigenem Takt (400 ms), hält den Ton beim Verlassen an und weckt ihn beim Zurückkommen, startet ihn neu, wenn die Tonuhr steht. `engine/klang.js` lädt 13 s vor dem Ende nach, bricht nach 12 s ab und wiederholt notfalls das letzte Stück, statt still zu werden.
- **Musik leiser:** rund 30 % (`MUSIK` in `klang.js`).
- **Stummschalter:** `navigator.audioSession.type='playback'` (Safari ab 16.4), sonst eine lautlose Schleife. Abschaltbar in den Einstellungen, „Ton trotz Stummschalter“ (`aoeStumm82`). Nebenwirkung: Musik aus anderen Apps hält an, solange das Spiel tönt.
- **Absturz auf der Brücke:** Laufen, Kämpfen und Warten auf x 74 bis 122 geprüft, kein Fehler, kein Anwachsen (Grafikkarte gleichbleibend 372 bis 376 MB). Wahrscheinlichste Ursache bleibt der Speicher von Safari, weil kurz vor der Brücke Gegner, Wasser, Falter und Klänge dazukommen. Entpackter Ton sinkt von 95 auf 54 MB (Klänge mit Ort sind mono, Gewölberauschen lädt erst bei Bedarf, doppelter Chor entfällt).
- **Quest-Bereiche:** Flutfüllung über `blocked()`/`walkable701()` mit 131 Orten: alle erreichbar, auch mit breitem Körper. Das Hindernis waren einseitig verriegelte Tore. Der Wartungsgang (Jorins Laterne) öffnet jetzt von beiden Seiten, die übrigen melden „Von der anderen Seite verriegelt“.
- **Neongelb im Pilgerdorf:** `DORF` in `neonblueten.js` (18 Felder, 4 Netze), 8 Falterschwärme mehr, Siedlung entsättigt (`grau:.46`). 84 bis 134 DC.
- Versionsnummer steht nur noch im Hauptmenü.


### Etappe 2: Menüs und Schmiede (fertig, iPhone und Controller offen)

- **Menüs neu:** `engine/menue.js` zeichnet Ausrüstung, Tasche, Attribute, Schmiede, Händler und Journal auf der ganzen Fläche. Werte stehen als „vorher, nachher“ da, bevor man Asche ausgibt. Alte Fassung bleibt als Rückfall in `renderRpg`.
- **Schmieden bis +10:** Zahlen in `engine/schmiede.js` (Kraft, Kosten, Nachglut). An Aschenfeuern bis +6, darüber nur beim Zwergenschmied, dort auch 20 % weniger Asche. Ab +3 brennen Treffer nach.
- **Waffenglut:** ab +3 leicht, ab +6 mit Funken, +10 weißglühend. Im TEST-Modus lassen sich alle Stufen umschalten, das wird nicht gespeichert.
- **Früh nutzbar:** Die erste Truhe gibt drei Splitter, damit reicht es am ersten Feuer für die ersten Stufen.
- **Zwergenschmied (Entwurf):** `engine/zwergenschmied.js`, Gewölbe bei x 246, z −7. Lava, Risse und Klinge sind ein Netz, ein Licht in Lavarot. 53 bis 66 DC. Der Bau heißt `glutschmiede()` in `totenweg-welt.js`.

### Etappe 3: Aufgaben, Personen, versteckter Boss (fertig, iPhone-Test offen)

- **`engine/aufgaben.js`** hält alle Nebenaufträge: ein Satz Ziel, ein Ort, ein Lohn. Kerzenfrau (drei Kerzen), Oren (Schlüssel, Krypta, zurück, die Gedenkplatte ist jetzt freiwillig), der Wanderer (drei Scherben), Jorin (nur noch Laterne und zurück), Zwergenschmied (Glockenerz), Sarg ohne Namen. Neue Merker beginnen mit `q.`, Oren und Jorin nutzen die alten.
- **Führung:** Lichtschein am nächsten Ziel (1 DC), ◆ und Name über Personen, Auftrag im Zielknopf, neues Journal. Der Schein verschwindet im Kampf.
- **Personen:** Der Wanderer ist neu (`assets/figuren/wanderer.glb`, bei x 30,6, z −3,9) und handelt auch ohne Feuer. Jorin steht jetzt nördlich des Weges an der Laterne (127,6, −3,9) und schaut zum Spieler.
- **Der Ring unter den Gräbern:** `engine/gruftring.js`, Mauern `kammer()` in `totenweg-welt.js`, Raum um x 342, z −80. Eingang ist der offene Sarg in der Grablege (251,6, −19,6). Boss `hueter` in `totenweg-gegner.js` (Index 61, letzter Platz), Modell `assets/gegner/hueter.glb`, wird erst beim Hinabsteigen geladen. Ab halbem Leben kommt die Welle dazu. Wer dort fällt, findet seine Asche vor dem Sarg. Fehlt das Modell, steht der Ausgang offen.
- **Gemessen** (PC, 844 x 390): Ring 20 bis 29 DC, längstes Bild 7 ms. Alle Aufgabenorte erreichbar (Flutfüllung, 140 von 145 Orten, der Rest liegt hinter Kapellentür, Kryptatür und Sarg).
- **`ROADMAP.md`** neu: 12 Bosse, 8 Gebiete, 3 Siegel.


### Etappe 4: Balance (fertig, Jeremys Test offen)

- **`engine/balance.js`** sammelt alle Stellschrauben, **`BALANCE.md`** erklärt sie mit Tabellen und Aschenrechnung.
- **Garrans Torknecht (Entwurf)** ersetzt den Verfallenen Koloss: `assets/gegner/torknecht.glb`, Bewegungen in `totenweg-gegner-plan.js`, Verhalten wie die Gegner aus Kapitel II (Index 62 in `ORTE`). Drei Angriffe, der Sturm ist von Garran. Alte Spielstände mit besiegtem Koloss: der Knecht ist auch besiegt (Merker `torknecht`).
- `walkable701` gilt jetzt auch im Friedhof, damit diese Gegner dort laufen können.
- **Garran:** mehr Leben und Schaden, zweiter Hieb ab halbem Leben, greift ab 12 m an, wirft drei Klingen gegen Abstand.
- **Kapitel II:** Leben, Schaden und Asche steigen je Abschnitt. Vier neue Gegner an den Stellen 63 bis 66.
- **Saren:** Blutstoß (`blutstoss82`), Schaden nach Abstand, weniger Blutreserve. Wer aus der Ferne getroffen wird, rennt los (`hetze82`).
- **Zeichenaufrufe:** Gleiche Felsen, Stümpfe, Ruinen und Bäume im Friedhof werden nach dem Laden je 32 m ein Objekt (`fasseSzene`). Bei über 146 Aufrufen verlieren die entferntesten Gegenstände zuerst ihren Schatten (`sparen` in `friedhof-licht.js`). Winziges in der Ferne wird gar nicht gezeichnet (`kleinesPruefen`, unter 24 Bildpunkten und über 24 m weg, nie Personen oder Lichter). Gemessen im Stand: Friedhof höchstens 148 (vorher bis 170), kurze Spitzen beim Betreten bis 156. Kapitel II 64 bis 93.
- **Ilar** erstarrte, wenn man genau an der Grenze ihres Raums stand (x 291,5). Jetzt gibt es im laufenden Kampf 2,3 m Spielraum (`room80(…,'rand')`), und andere Gegner halten sich heraus.
- **Speicher beim Gebietswechsel:** Das alte Gebiet geht weiterhin zuerst. In V. 0.9.33 steckte hier ein Fehler (527 MB im zweiten Gebiet), behoben in V. 0.9.34, siehe 8k.
- **Probekämpfe** laufen mit einem Testspieler, der nur drei von vier Angriffen ausweicht. Er ersetzt keinen Menschen, zeigt aber, ob ein Kampf kippt. Ergebnisse in `BALANCE.md`.


## 8k. V. 0.9.34: Ausweichen, Todesbildschirm, Speicher (25.12.2026)

Zweiter Auftrag vom 25.12.2026. Etappe 1 bis 4 waren mit V. 0.9.33 schon gebaut, dazu kamen Etappe 5 und 6 und eine Nachprüfung von Etappe 1.

### Nachprüfung Etappe 1 (fertig, iPhone-Test offen)

- **Fehler aus V. 0.9.33 behoben:** `kleinesPruefen` in `friedhof-licht.js` weckte Gegenstände des entladenen Gebiets wieder auf, dadurch luden ihre Texturen neu. Versteckt wird jetzt mit der eigenen Maske `1<<31`. Schlafende Objekte (`layers.mask===0`, `speicher.js`) fasst es nicht mehr an. **Regel:** Wer `layers.mask` ändert, muss die 0 in Ruhe lassen.
- **Kleinere Hilfstexturen:** Relief, Rauheit und Schattenkarte von Gegenständen werden beim Laden auf 512 Punkte verkleinert (`verkleinern` in `speicher.js`). Farbe und Figuren bleiben voll aufgelöst.
- **Gemessen** (PC, Grafikspeicher): Start 418 MB (vorher 509), Spitze beim Wechsel 478 MB (vorher 553), zweites Gebiet 374 MB (vorher 527).
- `fitted` (Truhen) ist geprüft, der Fehler tritt nicht mehr auf.

### Etappe 5: Ausweichen (fertig, iPhone-Test offen)

- **`engine/ausweichen.js`** zeichnet nur. Weite (9 m/s über 0,27 s), Unverwundbarkeit (0,32 s) und Ausdauer stehen unverändert in `dodge()`. `?ausweichen=alt` zeigt die frühere Drehung.
- **Ursache der steifen Drehung:** Der Clip „Roll“ dauert 1,47 s und beginnt mit einem Hechtsprung. Auf 0,27 s gepresst sah man nur den Sprung.
- **Bodenrolle:** Der Sprung fehlt, die Rolle läuft 0,5 s nach einer eigenen Zeitkurve (`ROLLE.kurve`). `vermessen()` misst einmal je Figur, wie hoch der tiefste Knochen liegt, danach liegt immer ein Körperteil auf. Läuft man weiter, geht es nach 0,4 s in 0,17 s weich ins Laufen über. Ein Schlag bricht die Rolle sofort ab. Staub an Schulter und Füßen.
- **Blutschritt:** Körper, Hände und Stab lösen sich im Shader auf (`fliessen()` in `saren-neu.js`), dazu Schleier, Fäden, Nebel. Zusammen 2 Zeichenaufrufe, solange die Figur weg ist, fallen ihre eigenen weg. Gilt auch für die Rotvesper.
- **Klänge:** `blutschritt` und `rolle` in `klang.js`, Quellen in `CREDITS_v0934.md`.
- **Gemessen** (PC, 844 x 390): höchstens 149 Zeichenaufrufe, längstes Bild beim ersten Ausweichen 12 ms, kein neuer Shader.

### Etappe 6: Todesbildschirm (fertig, iPhone-Test offen)

- **`engine/todesbild.js`**: Das Bild verliert in 1,9 s Farbe und Licht, dann „Du bist gestorben“ in Pirata One, mattes Dunkelrot, darunter, was mit der Asche ist. Zeiten in `TOD`. `?tod=alt` zeigt das frühere Fenster.
- **Ton:** `tod.mp3`, Jeremys Auswahl „Tod A“ von der Hörseite.
- **Zurück zum Aschenfeuer:** von selbst nach 4,2 s, ab 1,3 s auch durch Tippen, Taste oder Controller. Am PC steht man 1,3 s nach dem Tippen wieder im Spiel (vorher rund 3 s). Der Ladebildschirm kommt nur, wenn es länger als 2,6 s dauert. „Hauptmenü“ steht unten rechts.
- Auf „Niedrig“ entfällt das Entfärben, das Dunkelwerden bleibt.


### Prüfung V. 0.9.34

- Testspieler: Gebiet 1 mit beiden Helden bis hinter Garran, Gebiet 2 mit Spielständen aus einer früheren Fassung bis vor Ilar, Ilar einzeln. Ergebnis gegen Ilar wie in V. 0.9.33 (Gebrochener verliert bei 8 %, Saren gewinnt), das Ausweichen hat die Balance nicht verschoben.
- Laufen durch Gebiet 1 (PC): im Mittel 6,5 ms je Bild, 2 von 8019 Bildern über 17 ms, höchstens 148 Zeichenaufrufe.
- **Bekannt, nicht behoben:** An der Mauerecke der Krypta (um x −62, z −7) können sich Saren und ein Gegner über die Ecke gegenüberstehen, ohne sich zu treffen („Kein freies Ziel“). Die Zielsuche `clearRay780` prüft feiner als die Wegsuche der Gegner. Ein Schritt zur Seite löst es.


## 8l. Acht Etappen: Absturz bis Roter Wald (ab 25.12.2026)

Grundlage ist V. 0.9.34. Sicherung davor: `_sicherung/vor-acht-etappen-0.9.34/`. Offene Fragen stehen in `FRAGEN.md` (nicht öffentlich).

| Etappe | Stand | Version |
|---|---|---|
| 1 Absturz | geprüft, war in 0.9.32 behoben | 0.9.35 |
| 2 Leistung | fertig | 0.9.35 |
| 3 Pausemenü | fertig | 0.9.35 |
| 4 Friedhof und Spiel | fertig | 0.9.36 |
| 5 Startbildschirm | fertig | 0.9.37 |
| 6 WALD.md | fertig, nur Plan | keine neue Version |
| 7 Testfläche | fertig, iPhone-Test offen | 0.9.38 |
| 8 Roter Wald | fertig, iPhone-Test offen | 0.9.39 |

### Etappe 1: Absturz (nur geprüft)

- Drei Runden Friedhof, Gebiet 2 mit Brücke und zurück, mit beiden Helden: kein Fehler. Grafikspeicher ab Runde 2 gleich (Gebrochener 375/479 MB, Saren 392/496 MB). Kein Fehler `fitted`, alle Truhen laden.
- **Nur am PC geprüft, nicht auf dem iPhone.**

### Etappe 2: Leistung (V. 0.9.35)

Gemessen mit 844×390, Bildfaktor 1,15, „Hoch", RX 6700 XT, ohne Drosselung.

- **Was bremst:** am PC die CPU mit den Zeichenaufrufen. Vierfache Auflösung ändert die Zeit je Bild nicht. Für das iPhone ist das nicht bewiesen. Darum sagt die Anzeige im TEST-Modus jetzt unter 56 FPS selbst „CPU bremst" oder „GPU bremst".
- **`engine/ruhe-lagen.js`** (`?lagen=alt`): Three.js rechnete jedes Bild die Lage aller 4500 Teile neu, davon bewegen sich höchstens 311. Jetzt rechnet nur, was sich bewegt: 0,82 auf 0,40 ms je Bild.
- **Dreiecke:** neue Listen für Ruine, kahlen Baum und Baumstumpf in `schlanke-modelle.js`, Punkte und Dateien unverändert.
- **Ruckler vor Garran:** Der Torknecht wurde bei x −35 zum ersten Mal gezeichnet, das dauerte 52 ms. Er liegt jetzt im Ladebildschirm bereit.
- **Gleitende Schärfe** (`grafik.js`, `takt`; `?schaerfe=fest`): sinkt nur, wenn die GPU bremst, höchstens um 13 %, und nur, wenn es hilft.

| Stelle (Gebrochener, Hoch) | vorher | nachher |
|---|--:|--:|
| x −150 | 146 DC, 332k | 143 DC, 287k |
| x −138 | 316k | 270k |
| Saren, x −150 | | 144 DC, 293k |
| Längstes Bild beim Durchlaufen | 52 ms | unter 18 ms |
| Mittel, höchstens | | 144 DC, 283k |
| Niedrig, höchstens | | 131 DC, 252k |
| Gebiet 2, höchstens | | 93 DC, 290k |

### Etappe 3: Pausemenü (V. 0.9.35)

- **Ursache:** Der Kasten war mit Grafik und drei Reglern höher als das Bild, und `touch-action:none` verbot das Wischen darin. „Speichern & Hauptmenü" lag darunter.
- **Neu:** `engine/pausemenue.js` (`?pause=alt`). Links Weiter, Ausrüstung & Journal, Speichern & zum Hauptmenü. Rechts Ort, Ziel, Asche, Klang, Grafik. Passt ohne Wischen bei 844×390, 932×430, 750×331, 667×375 und 568×280.
- **Nebenbei behoben:** Derselbe Fingertipp auf „Hauptmenü" löste danach noch eine Taste im Hauptmenü aus. Die Taste reagiert jetzt auf `click`.
- Mit echten Berührungsereignissen in Chrome geprüft, nicht auf dem iPhone.

### Etappe 4: Friedhof und Spiel (V. 0.9.36)

- **Alter Grabloser** (`assets/gegner/grabloser.glb`) mit Textur, Leichentuch und Kapuze. **Kryptawächter** (`gruftwacht.glb`) mit Streitaxt, Leben 190 statt 68. Beide greifen mit roter Fläche am Boden an. `?gegner=alt`
- **Wege** (`engine/friedhof-gegner.js`, `?wege=alt`): Ein Flussfeld führt die Gegner um Mauern. An der Kryptaecke (−62, −7) stehen sie nicht mehr fest.
- **Licht** (`?hell=alt`): silberner Mond, warmer Boden, stärkeres Licht am Helden. Pilgerweg und Heiligtum sind nicht mehr blaugrau.
- **Pflanzen** (`engine/wildwuchs.js`, `?pflanzen=alt`): trockene Gräser, Farne, Stauden, Heide, ohne Texturen, mit Wind. Kupfer auf der Alten Terrasse, Altrosa am Oberen Umgang.
- **Mauern** (`verwittern` in `totenwacht-welt.js`, `?mauern=alt`): Kronen sinken und steigen, der Verband verschiebt sich.
- **Funde** (`engine/funde.js`): große Truhen mit Sprungdeckel und Licht. **Herzsplitter** (Leben) und **Träne der Ewigkeit** (Heilung) schweben groß und rot. Eine Anzeige für alles, das Spiel hält an. Beute von Gegnern erscheint als schmaler Streifen ohne Pause. Bilder selbst in Blender gerendert.
- **Scherbenkranz:** Er war seit dem neuen Licht fast überall unsichtbar. `kleinesPruefen` maß den Ursprung des Netzes statt der Splitter, und `raeumen` löschte ihn beim Aufbau. Regel: Netze mit `frustumCulled=false` werden nie ausgeblendet oder geräumt. Jetzt zwei geneigte Bahnen, Glut auf den Innenseiten, Schatten am Boden.

| Prüfung am PC (Hoch) | Ergebnis |
|---|---|
| Friedhof, beide Helden | höchstens 135 DC, 288k Dreiecke, kein Bild über 7 ms |
| Gebiet 2, beide Helden | höchstens 95 DC, rund 301k Dreiecke (vorher 317k am Ende der Brücke) |
| Alte Spielstände | vier Fälle laden, die Träne wird nicht doppelt vergeben |
| Schalter | 12 Vergleichsschalter ohne Fehler |

- **Offen:** Nach einem Sprung quer durch Gebiet 2 gibt es einmal ein Bild von rund 200 ms, beim Laufen nicht. Nichts davon ist auf dem iPhone geprüft.

### Etappe 5: Startbildschirm (V. 0.9.37)

- **Zwei eigene Bilder**, in Blender gebaut und gerendert (2048×1024, ohne Körnung, je rund 70 KB, dazu je eine Tiefenkarte mit 4 KB). **a: Ruine unter dem Mond** ist eingebaut. **b: Thron im Kirchenschiff** steht unter Einstellungen → „TEST · Startbild" oder `?start=b`. Bisheriges Bild: `?start=alt`
- **`engine/startbild.js`:** eine kleine eigene Zeichnung mit Raumtiefe, ziehendem Dunst, flackernden Kerzen, wehenden Fahnen und Glut. Sie wird beim Spielstart ganz freigegeben. Ohne WebGL bleibt das Standbild.
- **Farben:** Grau und Dunkelrot, Violett nur in Nebel, Himmel und Mond. Kein schwarzer Balken mehr, nur eine weiche Abdunklung hinter der Schrift.
- **Menü:** Heldenwahl und Einstellungen passen dazu. Der Gebrochene steht in der Heldenwahl nicht mehr schwarz vor Schwarz.
- Geprüft am PC bei 844×390, 667×375, 568×280 und 1024×768, mit und ohne Spielstand, ohne Fehler. Nicht auf dem iPhone geprüft.

### Etappe 6: Plan für den Roten Wald

- `WALD.md` (nicht öffentlich): Karte, Gegner mit Werten, Webmutter, Boss, Personen, Aufgaben, Modellliste. Alles Entwurf.
- `ROADMAP.md`: Der Rote Wald ist Gebiet 3, die übrigen rücken um eins weiter. 12 Bosse, 8 Gebiete und 3 Siegel bleiben.

### Etappe 7: Testfläche Roter Wald (V. 0.9.38)

- **Hinkommen:** an einem Aschenfeuer rasten → Schnellreise → „Roter Wald, Waldrand · Vorschau". Es wird nichts gespeichert.
- **`engine/roter-wald.js`:** x 396 bis 456, noch ohne Gegner. Boden, Weg, Bäume, Wurzelbögen, 27.000 Blütenbüschel, Seelenlichter, fallende und wirbelnde Blätter, Glühen der Blüten (`gluehen`, wird beim Tod eines Gegners aufgerufen).
- **Lilien:** Bilder der echten Blume aus genau dem Winkel der Spielkamera (34 Grad), zwei bis vier Dreiecke je Büschel. Sie teilen sich vor Held und Gegnern und richten sich hinter ihm langsam auf.
- **Drei Gebiete statt zwei:** `gebiet82(x)` liefert 0, 1 oder 2. Der Wald wird beim Betreten gebaut (`bauen`) und beim Verlassen ganz freigegeben (`abbauen`). Texturen auf der Grafikkarte: Wald 76 bis 103 MB, Friedhof und Kapitel II 260 bis 330 MB.
- **Bäume vor der Kamera** lösen sich im Shader auf, sie verdecken den Helden nicht.
- Am PC gemessen: 67 bis 82 Zeichenaufrufe, 196k bis 276k Dreiecke, 52 m Lauf, längstes Bild 8 ms. Fünf Gebietswechsel ohne Fehler, zwei alte Spielstände laden. **Nicht auf dem iPhone geprüft.**

### Etappe 8: Roter Wald fertig (V. 0.9.39)

- **Hinkommen:** nach dem Sieg über Ilar steht hinter seinem Pult ein Riss aus rotem Nebel, „Hindurchgehen“. Zurück geht es am Waldrand. Im TEST-Modus weiter über Aschenfeuer → Schnellreise → „Vorschau“ (speichert nichts, dort fehlt der Nebel).
- **Dateien:** `engine/roter-wald.js` (Karte), `wald-orte.js` (Bauten und Orte), `wald-plan.js` (Bewegungen), `wald-gegner.js` (Verhalten, Angriffe, Bosse), `wald-leben.js` (Personen, Aufträge, Truhen, Tor, große Schrift).
- **Reihenfolgen nie ändern, nur anhängen:** `WALD_ORTE`, `TRUHEN_WALD`, `FUNDE_WALD`, `FEUER` (12 Waldrand, 13 Lichtung der Namen, 14 Waldsaum).
- **Merker im Spielstand (`found700`):** `link-wald` (Baumstamm offen), `wald.webmutter`, `wald.jaegermeister`, `q.lichter`, `q.licht.1–3`, `q.bruder`, `q.bruder.frei`, `q.harz`, `q.harz.1–3`, je `….fertig`. Schließt jemand das Spiel zwischen Bosstod und Belohnung, kommt sie beim nächsten Betreten nach.
- **Klang:** 25 Gegnerklänge `audio61/neu82_*`, Waldwind, Musik `wald` (140 s) und `jagd` (120 s, Boss). Alles aus Sonniss GDC 2026 und CC0-Quellen geschnitten und gemischt, dazu gerechnete Töne. Bauskript: Arbeitsordner `wald.py`, Kopie in `_sicherung/test-werkzeug/v0939/`.
- **Am PC gemessen (844 × 390, „Hoch“):** 155 FPS, 68 bis 136 Zeichenaufrufe, 121k bis 279k Dreiecke. Der Hain lag erst bei 336k, die Wegsteine waren zu fein gebaut.
- **Speicher:** Texturen auf der Grafikkarte im Wald 105 bis 115 MB, beim Zurückgehen ist der Wald ganz entladen. Fünf Gebietswechsel hintereinander ohne Fehler.
- **Durchgespielt (automatisch):** Tor hin und zurück, alle Personen und Aufträge, beide Bosse mit Tod des Helden, Wiedererwachen, Sieg, Lohn, Speichern und Laden, mit Saren und dem Gebrochenen. Vier alte Spielstände laden.
- **Nicht geprüft:** iPhone, Klang mit echten Ohren, Schwierigkeit mit einem Menschen.

### Nachbesserung (V. 0.9.40)

- **Waffenbilder:** Neun Bilder `assets/funde/w-*.webp` (zusammen 33 KB), gerendert aus den Waffenmodellen des Spiels. Fundanzeige, Truhen und Belohnungen zeigen damit die Waffe, die man wirklich bekommt. Zuordnung in `bildVon82`.
- **Kryptawächter:** Das Axtblatt ist jetzt Stahl statt fast Schwarz (`totenweg-gegner.js`, nur sehr dunkle Flächen).
- **Dorfbrunnen:** 10.500 statt 20.500 Dreiecke (Liste in `schlanke-modelle.js`, die Datei bleibt gleich). Das zweite Gebiet erreicht jetzt höchstens 290k statt 301k.
- **Ruck von 0,2 s im unteren Gang (x 51, z −31), einmal je Start:** Eine Aufzeichnung der Grafikkarte zeigt, dass Chrome unter Windows dort zum ersten Mal ein Stück der Anzeige (HTML) zeichnet und dafür übersetzt. Es ist nicht die 3D-Szene. Ob Safari auf dem iPhone dort stockt, ist offen.
- **Hinweis „Texture marked for update but image is incomplete“** ist gewollt: Entladene Bilder kommen erst zurück, wenn sie gebraucht werden (`speicher.js`, `Platz`).
- **Ortswechsel** am PC einzeln gemessen: längstes Bild 78 ms direkt nach dem Start, sonst höchstens etwa 40 ms.

## 8m. Großer Testlauf (V. 0.9.41, 25.12.2026)

Ein Skript hat das Spiel in 844 × 390 mit echten Fingereingaben durchgespielt: Der Gebrochene und Saren, neues Spiel und alter Spielstand. Ergebnisse in Alltagssprache stehen in `TESTBERICHT.md`. Sicherung davor: `_sicherung/vor-testlauf-0.9.40/`. Testskripte: `_sicherung/test-werkzeug/v0941/` (Einstieg `spielt.mjs`, `feind.mjs`, `flaeche.mjs`, `dwald.mjs`).

- **Figuren auf dem Boden:** `boden()` in `ausweichen.js` und `saren-neu.js` hält die Füße in jeder Haltung auf Höhe 0.
- **Trefferzeit:** `schlag82` in `index.html` legt je Gegner und Clip fest, wann der Schlag sitzt. Das Ausholen wird darauf gestreckt.
- **Zielen über Kanten:** `clearRay780` und Sarens Geschosse überspringen bis zu 2,6 m ohne Boden. Wände (`blocked`) halten weiter auf.
- **Dreiecke:** Neue kurze Listen in `totenwacht-schlank.js` für alle Gegner in Gebiet 2. `schlankeGeometrie` läuft jetzt auch über `assets/gegner`.
- **Roter Wald:** Bodennetze 24 statt 16 m, Bäume je Zelle in drei Formen, ferne Lilien zu 67 % und 50 %. Vorher im Kampf bis 168 Zeichenaufrufe und 316k Dreiecke.
- **Friedhof:** Hieb-Fächer sind zwei statt drei Netze, Kiesel je 48 m gebündelt.
- **Sparen bei vollem Bild:** `zeichnen()` in `friedhof-licht.js` zählt ab 284.000 Dreiecken wie bei zu vielen Zeichenaufrufen, dann fallen ferne Schatten und Kleinteile weg. Im Kampf in Gebiet 2 bleiben kurze Spitzen bis 311k (Orte 127/17, 135/21, 230/30).
- **Rückweg im Wald:** Der Knopf „Zurück zu Ilar“ greift nur noch bis 1,75 m (vorher 2,4), sonst verdeckte er das Aschenfeuer.
- **Blüten und Falter:** `enge` in `neonblueten.js` und `seelenfalter.js` lichtet sie bis auf die Hälfte, wenn viele Gegner in der Nähe sind. Vorher im Kampf am Dorf bis 341k Dreiecke.
- **Klang:** `HEBEN82` in `klang.js` gleicht leise Dateien an. Musik hat keine Pausen mehr zwischen den Stücken.
- **Bildnis im Menü:** `heldBild82` blendet die Flammen der Aschenfeuer kurz aus, sonst standen sie im Bild.
- **Bekannt:** Beim Tod fällt die Webmutter auf den Rücken, das kommt aus der gekauften Animation. Sarens Knopf heißt auch mit `?ausweichen=alt` „Blutschritt“.

## 8n. Leistung auf dem iPhone (V. 0.9.42, 26.12.2026)

Anlass: 35 bis 40 statt 60 Bilder pro Sekunde in Gebiet 2 mit Aschenfeuer, nassem Boden und Scherbenkranz. Sicherung davor: `_sicherung/vor-leistung-0.9.41/`. Testskripte: `_sicherung/test-werkzeug/v0942/` (Einstieg `vgl.mjs` Zeiten alt/neu, `ab.mjs` + `diff.mjs` Bildvergleich, `mess.mjs` Messknopf, `kreis.mjs` Texturen je Reise). `?schnell=alt` schaltet den ganzen Umbau ab.

- **Schatten in zwei Lagen** (`friedhof-licht.js`, `lage`): Mauern und Bäume liegen in einer festen Karte. Sie wird erst neu gezeichnet, wenn der Held 1,55 m gelaufen ist oder sich etwas ändert. Je Bild kommen nur die Figuren dazu. Festes, das sich bewegt, zählt drei Sekunden lang zu den Figuren (`festTeilen`).
- **Schatten lesen:** 4 statt 16 Zugriffe je Bildpunkt über den Vergleich der Grafikkarte, rechnerisch gleich. `kannProbe` testet das beim Start, sonst gilt der alte Weg. Zum Testen: `?schatten=hart` (alter Weg), `?schatten=ganz` (eine Lage).
- **Lampen** außer Reichweite werden im Shader übersprungen. Die Zahl der Lichter bleibt gleich.
- **Boden, Nebel, Risse:** Erdlage, Wolkenspiegelung und Rüstungsrisse rechnen nur dort, wo man sie sieht. Die Stimmung wird einmal je Bild statt je Eckpunkt gerechnet.
- **Knochen der Figuren** (`ruhe-lagen.js`) werden vor dem Zeichnen hochgeladen, drei Texturen im Wechsel. Wird eine gelöscht, gehen alle drei.
- **Schärfe** (`grafik.js`): Bleiben 60 Bilder zwölf Sekunden stabil und ist kein Gegner näher als 7 m, steigt Hoch von 1.15 auf 1.25 und 1.35. Unter 57 Bildern geht sie sofort zurück und bleibt für die Sitzung niedriger.
- **Messknopf** (`messknopf.js`): „MESSEN“ neben TEST. 14 Messungen, dazwischen immer das normale Bild. Läuft das Spiel am Anschlag, wird die Schärfe künstlich erhöht, sonst sieht man keinen Gewinn. Neue Effekte in `ARTEN` eintragen.
- **Gemessen am PC (RX 6700 XT):** Grafikzeit bei vierfacher Schärfe 77: 3,1 auf 2,5 ms, 98: 3,3 auf 2,5 ms, 146: 2,0 auf 1,7 ms. 5 bis 21 Zeichenaufrufe weniger. Bei normaler Schärfe ist der Unterschied klein, weil der PC sich langweilt.
- **Nicht nötig:** Es gibt kein Bloom und keine Nachbearbeitung. Feuer, Partikel, Splitter und Wasser kosten zusammen fast nichts, halbe Auflösung lohnt sich dafür nicht.
- **Zuwachs:** 20 Gebietswechsel und Dauerkampf ohne Anstieg von Speicher, Lichtern, Effekten oder Texturen.
- **Offen:** Messung auf Jeremys iPhone. Erst sie zeigt, was dort wirklich bremst.

## 8o. Großes Update nach Jeremys Test (V. 0.9.43, 26.12.2026)

Vorlage für Gebiet 1 und 2 ist der Look von V. 0.9.30 (Commit `3ae4816`). Alles seit 0.9.36, was dort heller machte, ist zurückgenommen. Vergleich mit dem Zwischenstand: `?look=42` (ersetzt `?hell=alt`, `?mauern=alt`, `?pflanzen=alt`).

- **Look:** Licht, Nebel, Belichtung, Schatten, Pflanzen und Mauern wieder wie 0.9.30. Die gelben Blumen östlich der Brücke bleiben.
- **Kaputte Objekte:** Brunnen, Hausruine, Burgruine, Tempelruine und Steinstapel haben neue, sauber abgewickelte Modelle in `assets/neubau/`, gebaut aus den alten Dateien. Die alten GLB liegen noch im Ordner, werden aber nicht mehr geladen.
- **Roter Wald:** `wald-baeume.js` baut sechs Wuchsformen mit Wurzeln und eigener Rinde (`assets/wald/rinde2*.webp`). Verdeckt ein Baum den Helden, wird er als Ganzes durchscheinend, keine Punkte mehr. `wald-portal.js`: Portal in einem Zeichenaufruf, Grablichter an den Truhen. Lilien in Höhen, Dichten und Lichtungen, weichen dem Helden aus. Weg aus Platten.
- **Schärfe** (`grafik.js`): Hoch startet mit Bild 1.30, nie unter 1.25, höchstens 1.50. Umgestellt wird nur in Pausen, Menüs und Fund-Fenstern, denn das Neuanlegen der Leinwand war das einzige Ereignis kurz nach einer Truhe (Verdacht für die 6 FPS, am PC nicht nachstellbar). Ist die Grafikkarte zu langsam, werden in drei Stufen Asche, Schattenobjekte und ferne Lilien weniger. `?schaerfe=fest` schaltet beides ab.
- **Lilien** werden auf ihren Umriss zugeschnitten (34 % der früheren Fläche), das Bodenrauschen kommt aus einer Textur.
- **Haltung der Gegner** (`haltung.js`): `ROLLE` je Platz, Rest nach Art: kreis, fern oder sturm. Wer in Bewegung bleibt, wird von Würfen nicht getroffen. `?haltung=alt`: alle stürmen.
- **Schmiede:** `GRENZEN` in `schmiede.js`: +3, +5, +7, +9, +10 je Gebiet. Alte Spielstände werden beim Laden gesenkt, Asche und Splitter kommen zurück, eine Meldung sagt es einmal.
- **Funde:** `ewigstein.js` ist der violette Stein in der Welt und im Fund-Fenster. Dort zeichnet ihn der Hauptrenderer auf den Platz unter der undurchsichtigen Karte und kopiert das Quadrat auf eine Leinwand. Kein zweiter Renderer. Asche und Splitter erscheinen nur noch klein neben dem Aschestand, Ausrüstung nur, wenn sie besser ist (`besser82`).
- **Führung** (`aufgaben.js`): Rune über Person und Ziel, Name erst unter 5 m, außer Sicht ein Glutfunke. Er weicht dem HUD aus (`felder`).
- **Ton:** `tonwache.js` meldet `ambient` an. Der Stummschalter gilt jetzt, der Haken „Ton trotz Stummschalter“ ist weg.
- **Ladebild:** `ladebild.js`, Bilder `assets/start/lade-1` bis `3.webp` sind Aufnahmen aus dem Spiel. Bewegt nur transform und opacity.
- **Stick:** Gibt das Spiel den Stick frei (Reise, Fenster, Fund-Karte), merkt sich `daumen82` den liegenden Daumen. Die nächste Bewegung übernimmt ihn wieder.
- **Ränder im Roten Wald:** `schraeg82` lässt den Helden an schrägen Ecken entlanggleiten.
- **Neue Dateien** in `engine/` stehen in der Importkarte von index.html.

## 8p. Dritter Held, Webmutter, Ladebild (V. 0.9.44, 26.12.2026) und Schleierpirsch neu (V. 0.9.45, 27.12.2026)

- **Held 5** „Die Schleierpirsch“: `engine/schleier.js` (Figur, Stoffe, Effekte), `engine/schleier-plan.js` (Schlüsselposen aller Bewegungen, gelöst in `totenweg-bewegung.js`). In index.html heißen seine Funktionen `pirsch…82`.
- **Bewegungen feiner:** `clip.fein` (Bilder je Sekunde beim Berechnen) und `plan.nachzug` (Zeitversatz je Körperteil) in `totenweg-bewegung.js`. Ohne diese Angaben bleibt jede andere Figur wie zuvor.
- **Rippen:** echte Körper, an die Wirbel gebunden (`rippenBinden`), laufen in Rauch aus. **Aura** ist eine Fläche hinter der Figur (`auraSetzen`), kein eigener Durchgang.
- **Klingenspuren** werden in festen Zeitschritten von 15,5 ms gezeichnet, unabhängig von der Bildrate.
- **Schatten:** Die eigene Schattenform wurde doppelt gezeichnet, weil `friedhof-licht.js` jeden Körper einer Figur einschaltet. Jetzt wirft nur der Körper selbst, vereinfacht von `einfacher`. `userData.ohneSchatten82` gilt seit V. 0.9.45 auch für Figuren.
- **Schattenschritt:** Ist hinter dem Ziel kein Platz, gleitet er nach vorn, statt nichts zu tun.
- **Webmutter:** `engine/webmutter.js` und `wald-gegner.js`. **Ladebild:** `ladebild.js`.
- **Roter Wald, größer:** nur Entwurf, nichts eingebaut. Karte und Beschreibung liegen in `_sicherung/bilder-0945/`.
- **Werkzeug:** `_sicherung/test-werkzeug/v0945/`, Stand davor: `_sicherung/vor-0.9.45/`.

## 8q. Schleierpirsch auf Endqualität (V. 0.9.46, 27.12.2026)

- **Umhang:** zwei breite Stoffbahnen mit je vier Knochenketten (`BAENDER`, `_a` bis `_d`). `bahnen` und `neben` in `federn` halten benachbarte Ketten zusammen, sonst fallen sie wie einzelne Bänder auseinander. Kleine Falten rechnet der Shader (`schStoff`, `schWehen`).
- **Farbe unter Lampen:** Orange Laternen färbten das Violett rosa. `schleier.js` begrenzt in der Siegelform das Rot auf violetten Flächen, kurz vor `opaque_fragment`.
- **Aura und Bodenschatten** sind eine einzige Zeichnung (fünfte Fläche in `scheibe`). Höchstens zwei Nachbilder gleichzeitig.
- **Reserve:** `friedhof-licht.js` kennt `werte.reserve`. Beim Assassinen verlieren die entferntesten Gegenstände früher ihren Schatten, damit seine Wirkungen in 150 Zeichenaufrufe passen. Für die anderen Helden ist der Wert 0.
- **Ausweichen:** `schemen` lässt Rauch aus den Gliedern strömen, `WEICH.tiefe` sagt, wie weit er sich auflöst.
- **Werkzeug:** `_sicherung/test-werkzeug/v0946/`, Stand davor: `_sicherung/vor-0.9.46/`.

## 8r. Roter Wald, größer, und die Große Spinne (V. 0.9.47, 27.12.2026)

- **Plan der Orte** steht oben in `engine/wald-orte.js` (`RIEGEL, WEISS, KESSEL, LICHTUNG, NEST, …`), die Wege in `WEGE` in `engine/roter-wald.js`. Boden, Lilien, Bäume und Laufgrenzen werden daraus gerechnet. Wer einen Ort verschiebt, verschiebt nur diese Zahlen und die Plätze in `WALD_ORTE` (`wald-gegner.js`).
- **`WALD_ORTE`: Reihenfolge nie ändern, Neues nur hinten anhängen.** Spielstände merken sich besiegte Gegner nach ihrer Nummer. Dasselbe gilt für `FEUER` in `aschenfeuer.js`.
- **Vier Gegenden** für Netze und Kokons (`gegend` in `wald-orte.js`): 0 Riesenspinne, 1 Weberschlucht, 2 Weißer Faden, 3 Nest. `zittern(nr)` und `reissen(nr)` wirken nur dort.
- **Weiße Blüten:** Der Anteil steigt im Shader mit x (`wf`). `heil` ist der Umkreis ums Nest, in dem sie nach dem Sieg wieder rot sind.
- **Große Spinne:** Bewegungen in `engine/nestspinne-plan.js`, Körper in `webmutter.js` (`leib` mit `art` und `gross`), Kampf in `wald-gegner.js` (`nest`, `nestWahl`, `stoss`, `sprung`). Der Beinstoß hat eine Bahn statt eines Fächers, das Bein steckt danach fest und sie nimmt ein Fünftel mehr Schaden. Trifft man sie beim Trommeln genug, bricht sie ab und taumelt.
- **Dreiecke:** Bäume wechseln früher auf die einfache Form, ferne Lilien und kleine Steine werden weniger.
- **Schmieden:** `GRENZEN` ist jetzt 3, 5, 6, 9, 10. `grenzePruefen82` nimmt niemandem ein altes +7 weg.
- **Alte Spielstände:** Liegt der gespeicherte Platz im Wald heute neben dem Weg, startet man am ersten Feuer des Waldes.
- **Werkzeug:** `_sicherung/test-werkzeug/v0947/`, Stand davor: `_sicherung/vor-0.9.47/`.

## 8s. Feinschliff (V. 0.9.48, 27.12.2026)

- **Halle der Namen** (früher „Der Ring unter den Gräbern“): Umriss, Kerzen und Gräber stehen als Zahlen in `engine/gruftring.js` (`WAND`, `KERZEN`, `GRAEBER`), die Mauern baut `kammer()` in `totenweg-welt.js` daraus, die Laufgrenze ist `ring82Frei` in `index.html`. Wer den Umriss ändert, ändert alle drei Stellen.
- **Morvan** (`hueter`): Modell `assets/gegner/morvan.glb`, Bewegungen in `totenweg-gegner-plan.js`, Gräber und gerufene Namen in `engine/morvan.js`, Werte in `ART.hueter` und `ANGRIFF.hueter`. Die alte Datei `hueter.glb` wird nicht mehr geladen und liegt noch im Ordner. Sein Platz in `ORTE` hat dieselbe Nummer wie vorher.
- **Treffer:** `engine/treffer.js`. `FARBEN` je Held, `WOVON` je Gegner (Eisen, Knochen, Holz, Geist …), `HOEHE` je Gegner. Vergleich mit `?treffer=alt`.
- **Waffenglühen:** `engine/schmiede.js`, für den Assassinen über `waffeGrund82` in `index.html` und `klinge()` in `schleier.js`. Beide Klingen sind eine Zeichnung.
- **Lava:** ein Shader in `engine/zwergenschmied.js`.
- **Stamm und Jagdzeichen:** Orte `SPERRE` und `JAGDZEICHEN` in `wald-orte.js`, Ablauf `jagdTick` in `wald-leben.js`, Auftrag `jagd` in `aufgaben.js`. Fortschritt: `q.jagd`, `jagd.1` bis `jagd.3`, `link-jagd`. Bei besiegtem Jägermeister, oder wenn Held oder verlorene Asche schon dahinter sind, geht der Stamm von selbst auf.
- **Etwas im Wald ausblenden:** `userData.fort82=true` setzen. `visible` allein wird jedes Bild überschrieben. Dadurch blieb auch der Pfropf der Abkürzung nach dem Neuladen sichtbar, das ist behoben.
- **Behoben:** Wurde der Assassine auf derselben Seite ein zweites Mal geladen (Hauptmenü, Fortsetzen), fehlte seine Siegel-Gestalt. Ursache: Beim ersten Mal wurde die Vorlage selbst verbraucht statt einer Kopie.
- **Werkzeug:** `_sicherung/test-werkzeug/v0948/`, Stand davor: `_sicherung/vor-0.9.48/`.

## 8t. Kleinigkeiten und Probe der Aschefelder (V. 0.9.49, 27.12.2026)

- **Schmiedeklang:** `amboss1` bis `amboss3` und `zischen` in `engine/klang.js`. Beide Schmiede gehen über `amboss82` in `index.html`, das nie zweimal denselben Schlag nimmt. Jede dritte Runde zischt es (`ZISCHT` in `zwergenschmied.js`, im Wald in `wald-leben.js`). Steht man direkt beim Schmied, redet er und hämmert nicht.
- **Netze am Boden:** `wirrNetz`, `WURZELN`, `wurzelwerk` und `bodenPlan` in `engine/wald-orte.js`. Die Netze hängen zwischen Wurzeln am Rand der beiden Spinnenplätze.
- **Aschefelder:** nur eine Probe, NICHT im Spiel. Sie liegt mit Karte, Bildern und Testserver in `_sicherung/test-werkzeug/v0949/`. Gebaut wird erst nach Jeremys Ja. Wichtig dann: Alles mit x > 380 gilt im Code als Wald, das braucht vorher eine obere Grenze. Neue Feuer nur hinten an `FEUER` anhängen.
- **Einmal gesehen:** In einem von vier Testläufen im Wald kam viermal die Meldung „Texture marked for update but image is incomplete“ beim Laden. Nicht wieder aufgetreten, Ursache offen.

## 8u. Die Aschefelder (V. 0.9.50, 27.12.2026)

- **Lage:** x 698 bis 941, `gebiet82(x)` gibt 3 zurück, Grenze zum Wald bei x 660. Hinein geht es am Ende des Waldes über „Hinabsteigen“.
- **Dateien:** `aschefelder.js` (Ablauf), `asche-plan.js` (Wege, Boden, Orte), `asche-bau.js` (Landschaft), `asche-wetter.js` (Regen, Blitz, Wolken), `asche-gegner.js` und `asche-gegner-plan.js` (Gegner und Bewegungen), `ysolde.js`, `asche-pferd.js`, `asche-leben.js` (Truhen, Ausgang, Siegelstelle), `feld-kante.js` (Kantenlicht nur hier), `siegel.js`.
- **Neues Siegel hinzufügen:** ein Eintrag in `SIEGEL` in `engine/siegel.js`, die Anleitung steht oben in der Datei. Merker nach Ysolde: `siegel.stelle.2`.
- **Neue Feuer, Truhen, Gegnerplätze:** nur hinten anhängen, sonst verrutschen alte Spielstände.
- **Behoben:** In Bossszenen sprang die Kamera nach kurzer Zeit auf die normale Ansicht zurück. `lookAt` rechnete die Lage neu, ohne dass `ruhe-lagen.js` es merkte. Jetzt merkt sich jede Berechnung ihre Lage. Große Bosse haben in `bosse.js` unter `WEIT` mehr Abstand, weil die Nahaufnahme jetzt wirklich zu sehen ist.
- **Behoben:** Der gemeinsame Figurenstoff kam bei den neuen Gegnern zuerst nicht an. Er heißt `stoff82` in `totenwacht-figuren.js`.
- **Meldung beim Gebietswechsel:** „Texture marked for update but image is incomplete“ ist harmlos. `speicher.js` lädt die Bilder bei Bedarf neu.
- **Werkzeug:** `_sicherung/test-werkzeug/v0950/`, Stand davor: `_sicherung/vor-0.9.50/`.

## 8w. Der Jäger und der Testmodus (V. 0.9.52, 28.12.2026)

- **Held 6** in `C` (`index.html`). Kampf: `engine/jaeger-spiel.js`, Figur: `engine/jaeger.js` mit `jaeger-plan.js` (Bewegungen), Werte: `JAEGER` in `engine/balance.js`. `mp` ist bei ihm der Köcher.
- **Gemeinsam für alle neuen Formen:** `engine/held-kern.js` (Skelett, Stoff mit Federn, Bewegungen, Beine getrennt vom Oberkörper) und `engine/wirkung.js` (Rauch, Funken, Splitter, Flächen, Ringe, Spuren, Geschosse in acht Farben, höchstens 6 Zeichenaufrufe).
- **Tür zum Spiel:** `tuer82` in `index.html` gibt einem Heldenmodul alles, was es vom Spiel braucht. Neue Helden und Siegel sollen nur darüber gehen.
- **Köcher** wird erst beim Loslassen des Pfeilregens bezahlt, ein Treffer davor kostet nichts.
- **Testmodus:** `probeHeld82` und `heldWechsel82(held,siegel)`. `save()` schreibt immer den eigenen Helden. `wirkungLeer82()` räumt Rauch und Pfeile des vorigen Helden weg.
- **Neuer Held heißt:** `C`, `weapons`, `armors`, `lore`, die Grenze in `reset()` (`saved.sel`), `validSave60`, Bosswaffen, Beute und `totenwacht-dialoge.js` ergänzen. Fehlt `weapons`, bricht die Beute ab.
- **Werkzeug:** `_sicherung/test-werkzeug/v0952/`: `sp/` spielt mit Held 6 durch (`spielt.mjs`), duelliert (`duell48.mjs`) und misst alle Gebiete (`fps.mjs`), `t3/zeit.mjs` hält die Uhr an und geht Bild für Bild. Höchstens drei Spiele gleichzeitig starten, bei sieben lädt die Seite nicht mehr. Stand davor: `_sicherung/vor-0.9.52/`.

## 8x. Jäger neu und Glutschütze (V. 0.9.53, 28.12.2026)

- **Jäger:** `assets/figuren/jaeger.glb` neu (19.679 Dreiecke). Bogen auf dem Rücken: `bogenHand(an)` in `engine/jaeger.js`, die Bewegung `Wegstecken` und die Uhr `L.bogUhr` in `jaeger-spiel.js` regeln den Wechsel. Der Stoff hält hinten Abstand (`ruecken` in `held-kern.js`).
- **Treffer:** `strahl` und `kranz` in `engine/wirkung.js` (Schnittlinie und Splitterkranz, kein neuer Zeichenaufruf), eigene Farbe `jagd` in `engine/treffer.js`.
- **Klangreihen:** Dateien `name_1.mp3`, `name_2.mp3` … heißen im Spiel nur `name`. `klang.js` wählt eine Fassung und nimmt nie zweimal dieselbe hintereinander. Neue Reihe: `...reihe('name',3,{laut:.4})` in `EFFEKTE`.
- **Glutschütze:** `glut-spiel.js` (Kampf), `glutschuetze.js` und `glut-plan.js` (Figur), `siegel-wandel.js` (Verwandlung, auch für die nächsten Siegel), `knall` in `wirkung.js` (Explosionen), Werte: `GLUT` in `balance.js`.
- **Behoben:** Waren zwölf Käfer draußen und kamen neue dazu, lief eine Schleife endlos und das Spiel fror ein.
- **Gemessen** (PC, Dauerfeuer mit Käfern): höchstens 136 Zeichenaufrufe und 295.000 Dreiecke (Roter Wald, 492/26). Dort ist kaum noch Luft.
- **Werkzeug:** `_sicherung/test-werkzeug/v0953/`. Die Ziele für den Roten Wald in `sp/spielt.mjs` stammen noch von vor V. 0.9.47 und passen nicht mehr. Stand davor: `_sicherung/vor-0.9.53/`.

## 8y. Bodenzeichen und Stimmen (V. 0.9.54, 28.12.2026)

- **Bodenzeichen:** `engine/warnung.js`, zwei Draw Calls für alles. `warnung82.neu({an|x,z,w,r,halb|bahn+breite,wie:[Art,Farbe]})` gibt ein Zeichen zurück, der Aufrufer setzt `v` von 0 bis 1, `weg(zeichen,getroffen)` beendet es. `woge()` ist eine Druckwelle, `welle(ort,farbe,radius)` die kurze Form für alte Aufrufe. Wer welche Art bekommt, steht in `WER`. Bild: `assets/wirkung/boden.webp`, acht graue Felder.
- **Alte Kreise:** Bauteile in `bosse.js`, `totenweg-gegner.js`, `totenwacht-figuren.js`, `haltung.js` sind nur noch Ersatz, falls `warnung.js` nicht lädt.
- **Stimmen:** `mehr82()` in index.html macht aus `neu82_art_ruf` die Fassungen `_2` und `_3`. `stimmen82()` wirft beim Gebietswechsel die Stimmen des alten Gebiets aus dem Speicher.
- **Bauen der Klänge:** `_sicherung/test-werkzeug/v0954/kl/stimmen.py` und `helden.py` (Blender). Neue Aufnahmen werden in Länge, Klangfarbe und Lautheit an das Vorbild angeglichen.
- **Leistung:** zehn Kampfplätze, höchstens 143 Draw Calls und 265.000 Dreiecke, am PC 154 FPS.
- Stand davor: `_sicherung/vor-0.9.54/`.

## 8z. Aschefelder-Gruppen und Ysolde in drei Gestalten (V. 0.9.55, 28.12.2026)
- **Neue Gegner:** `versunken`, `schuetze`, `fahne` (Pläne in `asche-gegner-plan.js`, Verhalten in `asche-gegner.js`). Neue Plätze stehen am Ende von `ASCHE_ORTE`, die Reihenfolge davor darf sich wegen der Spielstände nie ändern. `YSOLDE3_ORT` ist der letzte Eintrag und trägt `ruf:true`: wacht nur mit `z.gerufen`.
- **`engine/ysolde3.js`** ist die dritte Gestalt: scheinbarer Sieg (`beginnen`), Auftritt, Angriffe, Feuerwand, Glutrisse im Boden, Ende. Bewegungen in `ysolde-plan.js`. Der Sieg zählt erst hier (`api.sieg('ysolde')`). Bis dahin wird `sideCleared` von Ysolde nicht gespeichert.
- **`engine/ysolde-buehne.js`**: Totenglocken (zwei Zeichenaufrufe, Rand und Fallglocken) und die ersten Schwingen. **`engine/ysolde-stoff.js`**: gerechnete Glutrisse, dunklere Kohle, Feuerschein von unten; `YWANDEL.u.an` blendet ihn in Phase 2 ein. Rot in der Glutkarte von `ysolde3.glb` ist die Maske für die Risse, Grün leuchtet selbst.
- **Behoben:** Das Skelett eines Gegners hängt nicht an `e.g`, sondern an `api.figur(e.g)`. Darum war Ysoldes Schleier in Phase 2 nie gefallen. Die Schrift in den Bodenkreisen war spiegelverkehrt.
- **Musik:** `ysolde` und `ysolde3` in `klang.js`. Werkzeug und Bauskripte in `_sicherung/test-werkzeug/v0955`.

## 8za. Der Splitterring (V. 0.9.56, 28.12.2026)
- **Dateien:** `engine/splitter-figur.js` (Figur, Kern aus `held-kern.js`), `splitter-plan.js` (Bewegungen), `splitter-spiel.js` (Auswahl der Bewegungen, Ausfallschritt, Dornen, Wirkungen; im Spiel `splitterHeld82`), `splitter.js` (Kranz, neu gebaut; im Spiel `kranz82`). Werte: `SPLITTER` in `balance.js`, Wurf, Schild und Zorn weiter `SCHERBEN82` und `ZORN82` in `index.html`.
- **Verwandlung:** `splitterWandel82` in `index.html` über `siegel-wandel.js`. Die alte Rüstung löst sich mit `form82` auf (`aufloesen` in `splitter.js`), `ritterTeil82` macht den alten Ritter für die Szene passend.
- **Kranz:** Alle 24 Splitter sind ein Netz, Spuren und Bahnen ein zweites, Schatten ein drittes. Teile 0 bis 7 sind Klingen (innere Bahn), der Rest Platten in drei Schutzlagen. Neue Zustände `dorn` und `sammeln` über der linken Hand.
- **Klang:** Splitterklänge werden erst geholt, wenn das Siegel getragen wird. Die einzelnen alten Dateien `splitter_wurf`, `_treffer`, `_ruf`, `_schutz` und `_form` werden nicht mehr gespielt, `splitter_an` nur noch beim Aufladen des Zorns.
- **Testen:** Im Testmodus ist der Held unverwundbar und jeder Treffer tötet. Für echte Schadenswerte `dev=false` setzen und `found700` um `ilar.79` und `wear79.0` ergänzen (`k1.mjs`). Werkzeug und Bauskripte in `_sicherung/test-werkzeug/v0956`.

## 8zb. Heldenlicht, Hohler Anführer, Bodenzeichen (V. 0.9.57, 28.12.2026)
- **Heldenlicht: ausgebaut in V. 0.9.61.** Jeremys Entscheidung vom 28.12.2026: kein Randlicht, keine Aufhellung, jede Figur behält ihren dunklen Charakter. Nicht wieder einbauen. Alte Datei: `_sicherung/vor-0.9.61/heldenlicht-ausgebaut.js`.
- **Hohler Anführer:** Modell `assets/gegner/hohler.glb` (17.454 Dreiecke, 48 Gelenke, ein Stoff), Stoff und Leben der Maske in `engine/hohler-stoff.js`, Bewegungen weiter in `asche-gegner-plan.js` (`mild` neigt den Kopf weniger, sonst taucht die Maske in den Kragen). Bauskripte in `_sicherung/hohler-bau/`, alte Fassung in `_sicherung/vor-0.9.57-hohler/`.
- **Bodenzeichen:** vier neue Arten in `engine/warnung.js`: `bolzen` (Schuss), `sturm` (Ansturm), `gespinst` (Webmutter), `grabplatte` (Garran). `stoss` ist neu gezeichnet. Ränder langer Bahnen sind dunkler und gebrochen.
- **Aschefelder:** Punktmuster (`LOCH`) durch weiche Durchsichtigkeit ersetzt (`FREI` in `aschefelder.js`).
- **Ysolde, dritte Gestalt:** Federn sind gewölbte Brennfedern mit eigenem Stoff (`Brennfeder` in `ysolde3.js`).
- **Ausweichen:** `weichen_g`, `weichen_s`, `weichen_v` und `rutschen` mit je drei Fassungen (`klang.js`, Aufruf in `sound('dodge')`).

## 8zc. Die Rotvesper (V. 0.9.58, 28.12.2026)
- **Figur:** `assets/figuren/rotvesper.glb` (20.779 Dreiecke, 91 Gelenke), gebaut in `engine/vesper-figur.js`, Bewegungen in `engine/vesper-plan.js`, Bauskripte in `_sicherung/saren-bau/`. Die alte Fassung in `saren-neu.js` (`fahl82`) wird nicht mehr geladen, solange `vesperHeld82` da ist.
- **Blut:** `engine/vesper-blut.js`, ein Netz und ein Schein für alles: acht Klauen, zwei Fadenrohre, zwei Kugeln, vier Wirbel, 16 Tropfen (0 bis 5 Geschosse und Stränge, ab 6 Spritzer). Form entsteht im Vertex-Shader, eine negative Größe biegt einen Tropfen zum Strang. Rauschen je Punkt nur einmal: Die erste Fassung brauchte 3,5 s zum Übersetzen, jetzt 0,6 s.
- **Spiel:** `engine/vesper-spiel.js` (Klauenhiebe, Treffer, Rückruf), Werte in `balance.js` unter `VESPER`. Einbau in `index.html`: `vesperHeld82`, `kleidVesper82`, `vesperWandel82`.
- **Zerfließen:** `engine/blut-fliess.js`, aus `saren-neu.js` herausgelöst, gilt für beide Gestalten.
- **Klang:** Gruppe `vesper` in `klang.js`, 23 Dateien, kommen erst, wenn die Gestalt getragen wird. Bauskripte in `_sicherung/test-werkzeug/v0958/`.
- **Behoben:** Nach dem Ablegen blieb die Figur unsichtbar, wenn sie schon am Helden hing (`dress79`).

## 8zd. Der Nachtschleier (V. 0.9.59, 28.12.2026)
- **Figur:** `assets/figuren/nachtschleier.glb` (23.987 Dreiecke, 77 Gelenke), gebaut in `engine/nachtschleier.js` (`nachtBauen`), Bewegungen in `engine/nacht-plan.js`, Bauskripte in `_sicherung/nacht-bau/` (`GROB=4500 node baue.mjs nacht …`). `schleier-siegel.glb` wird nicht mehr geladen, die alte Siegelfigur ist aus `schleier.js` entfernt.
- **Grobe Fassung:** Am Ende des Index hängen 8.746 Dreiecke für Schatten und Nachbilder (`grob` in `held-kern.js`, `userData.voll`). Lässt sich für weitere Figuren nutzen.
- **Wirkungen:** `nachtWirkung`: acht Rippen zu je drei Gliedern in einer Zeichnung, Sichelscheine, Risse und Bodenspalten in einer zweiten. Ablauf je Angriff in `nachtHieb82`, Verwandlung in `pirschWandel82` (`index.html`).
- **Klang:** `nacht_sichel`, `nacht_rippen`, `nacht_riss` je dreifach, `wandel_v` neu (Riss bei 1,28 s), Gruppe `schatten` in `klang.js`. Skript: `_sicherung/test-werkzeug/v0959/nacht.py`.
- **Wald:** `einzelnZeigen` in `roter-wald.js` zeichnet von Baumgruppen ohne Schatten nur die Bäume im Bild. Die Sparstufe greift jetzt ab 276.000 Dreiecken.
- **Rotvesper:** Blutklauen werfen keinen eigenen Schatten mehr (`vesper-blut.js`).

## 8ze. Der Wildhüter und die Siegel 2 bis 4 (V. 0.9.60, 28.12.2026)
- **Siegel-System:** `engine/siegel.js` (Texte und Freischaltung), `GEST82[held][nummer]` in `index.html` (Spielteil). Ein weiteres Siegel braucht nur einen Eintrag in beiden. Merker: `siegel.stelle.N` (Boss besiegt), `siegel.N.held` (erhalten), `siegel.an.held.N` (getragen). Alte Stände: Aus `asche.ysolde` wird beim Laden `siegel.stelle.2`, `siegelSpaeter82` fragt in einem ruhigen Augenblick. Auswahl am Feuer: `siegelWahl82`.
- **Offen für 7 bis 9:** `siegelWechsel82` spielt die Verwandlung zu Siegel 2 bisher nur beim Jäger (`jaegerWandel82`). Für die anderen Helden gleich aufbauen.
- **Figur:** `assets/figuren/wildhueter.glb` (26.827 Dreiecke, grob 4.481), `engine/wildhueter.js`, Bewegungen in `engine/wild-plan.js`, Bauskripte in `_sicherung/wild-bau/`.
- **Geister:** `assets/figuren/tiergeister.glb`, `engine/tiergeist.js` (`geisterBauen`, `ruf`). Je Geist zwei Zeichnungen, kein Licht. Die Punkte im GLB dürfen nicht quantisiert werden, der Shader rechnet in Metern.
- **Spiel:** `engine/wild-spiel.js`, Werte in `balance.js` unter `WILD`. Die Datei ist das Muster für alle weiteren Gestalten.
- **Klang:** Gruppe `wild` in `klang.js`, 40 Dateien, Skript `_sicherung/test-werkzeug/v0960/wild.py`.
- **Ruckler:** Im Testmodus wärmt `heldWechsel82` Geister und Wurfholz jetzt vor. Vorher standen beim ersten Ruf zwei Bilder von 118 und 133 ms am PC.

## 8zf. Wildhüter überarbeitet, Krallenspuren und Warnränder (V. 0.9.62, 28.12.2026)
- **Figur:** `assets/figuren/wildhueter.glb` neu gebaut (30.087 Dreiecke, grob 4.468). Bauskripte in `_sicherung/wild-bau-0962/`, neue Einzelteile in `b1e.py`, Bemalung in `b3.py`. Haltung in `engine/wild-plan.js`.
- **Bär verdeckt niemanden:** `fern` in `wild-spiel.js` wählt die Seite, die weiter von der Kamera weg ist. `freihalten` gibt dem Shader in `tiergeist.js` den Helden und bis zu fünf Gegner, davor wird der Geist auf 12 Prozent ausgeblendet. Läuft auch in der Verwandlung.
- **Krallenspuren:** Art `kralle` in `warnung.js` zeichnet jetzt Furchen mit aufgeworfener Erde, Licht- und Schattenseite, Glut nur unten im Riss. `furchen` in `wild-spiel.js` legt sie nach Bär und Wolf auf den Boden (`held:true`, ohne Warnrand).
- **Warnränder:** Kein durchgehender Lichtstreifen mehr, sondern verkohlte Erde mit einzelnen glimmenden Körnern. Gilt für alle Gegner. Auch `stoss`, `bolzen`, `bruch` und die Beine im Netz der Webmutter glühen nur noch stellenweise.
- **Offen:** In den Aschefeldern steht beim ersten Kampf nach der Ankunft manchmal ein Bild rund 125 ms (PC). Das gab es schon in V. 0.9.60 und bei jedem Helden. Kein neuer Shader, kein neu sichtbares Objekt, im Profil Zeit außerhalb des Spielcodes. Ursache nicht gefunden. Prüfskripte: `h62.mjs`, `h62s.mjs`, `h62p.mjs` in `_sicherung/wild-bau-0962/`.

## 8zg. Nachtschleier überarbeitet (V. 0.9.63, 28.12.2026)
- **Figur:** `assets/figuren/nachtschleier.glb` neu gebaut (25.123 Dreiecke, grob 8.746, Farbe 2048, Normalen 1024). Bauskripte in `_sicherung/nacht-bau-0963/`: `b2.py` Netz (Tuchlagen über dem Umhang, neue Klingenform), `b3.py` Bemalung. Bauen: `NG=1024 GROB=4500 node baue.mjs nacht aus/nacht.glb 2048 1024 512`.
- **Schattenrippen:** `engine/nachtschleier.js`. Acht gebogene Knochen, jeder eine weiche Kurve durch vier Stützpunkte (`RIPPE`, `STOSS`, `AUF`, `ZU`), im Shader mit Grat, Dornen und Rauchspitze gezeichnet. Dieselbe Form gibt es ein zweites Mal als Aura. Zusammen zwei Zeichenaufrufe.
- **Schattenarme:** `arme(ort, zu, auf)` baut aus denselben Knochen die Hülle der Verwandlung, `stacheln(ort, richtung)` den Ausbruch beim Todesstoß. Ohne Arme werden nur die acht Rippen gezeichnet.
- **Entfernt:** `klingen` in `engine/schleier.js`, die flachen schwarzen Zacken. Die Grundform nutzte sie nicht.
- **Risse in der Luft:** schmaler, mit feinen Sprüngen, violettem Nebel dahinter und rauchendem Rand.

## 8zh. Weitere Punkte und zwei neue Gegner (V. 0.9.64, 28.12.2026)
- **Streitross und Aschenkrähen:** `engine/ross-schwarm.js` (Stoff, Krähennetz, Flug, Sturmwerte `STURM`), Verhalten und Plätze in `engine/asche-gegner.js` (`sturmAn`, `sturmVor`, `rossGang`, `schwarmTick`). Neue Plätze stehen am Ende von `ASCHE_ORTE`, die Reihenfolge darf sich wegen alter Spielstände nie ändern.
- **Streitross:** `assets/gegner/streitross.glb`, 11.209 Dreiecke, elf Bewegungen, gebaut mit `_sicherung/d-bau-0964/ross.py` und `bild.mjs`. Läuft es im Sturm gegen ein Hindernis, taumelt es. Hinter ihm tritt es aus.
- **Krähen:** kein Modell, ein Netz für alle Schwärme und ein Zeichenaufruf, höchstens drei Schwärme mit je 13 Vögeln zugleich. Je weniger Leben, desto weniger Vögel.
- **Ausweichen im Sturm** zählt als gutes Ausweichen (`droht` in `totenweg-gegner.js`).
- **Zerfall toter Gegner:** `engine/totenwacht-figuren.js`. Verkohlt erst, dann frisst sich ein Glutrand von den Füßen zum Kopf. Vorher war es das graue Punktmuster. Zweite Quelle: Der Gebrochene und einige Waffen hatten Bilder ohne Glättung (Pixelklötze, Flimmern), `glatt` in derselben Datei stellt sie auf weich.
- **Randlicht in den Aschefeldern:** `feld-kante.js` und `totenwacht-figuren.js`, bei allen Figuren stark gesenkt. Die Landschaft ist unverändert.
- **Glutkäfer:** gerechnet in `engine/glutschuetze.js`, `glutkaefer.glb` wird nicht mehr geladen. Glutregen über `regen` in `sprengen`.
- **Glutschütze weicht ohne Schuss aus**, die acht anderen Formen hatten beim Messen kein Schussgeräusch.

## 8v. Menüs auf dem iPhone (V. 0.9.51, 28.12.2026)

- **Schnellreise:** Ein lebender Gegner im Umkreis von 5 m sperrte die Reise, auch wenn er nur neben dem Feuer stand. Die Meldung dazu lag unsichtbar hinter dem Menü. Am Aschenfeuer greift ohnehin niemand an, die Sperre ist weg (`travel694` in `index.html`). Andere Gründe stehen jetzt sichtbar oben im Menü.
- **Garrans Tor:** Wer reiste, bevor das Tor ganz offen war, landete bei x = 12. Die Reise öffnet es jetzt ganz.
- **Waldrand:** Neben dem Feuer hieß die Taste „Zurück zu Ilar“ statt „Rasten“. Der Rückweg gilt erst links vom Feuer (x < 401,3, `wald-leben.js`).
- **Menü:** „Zurück“ steht fest oben rechts, alle Tasten sind mindestens 36 Punkte hoch (auf sehr kleinen iPhones 34), die Reiseliste ist nach Gebieten geordnet und hat zwei Spalten.
- **Werkzeug:** `_sicherung/test-werkzeug/v0951/`: `m2.mjs` reist per Fingertipp durch alle Feuer, `m4.mjs` und `pruef.js` prüfen jede Taste (verdeckt, zu klein, außerhalb), `m7.mjs` das Wischen. Mit `TOUCH=1` und `SICHER=oben,rechts,unten,links` für die Aussparung. Stand davor: `_sicherung/vor-0.9.51/`.

## 9. Zu diesem Ordner

Der Ordner heißt „AOE BACKUP 1 24.12“ und hat keine Versionsverwaltung (Git). Alle 439 Dateien aus `Manifest_SHA256_0014.json` sind vorhanden und unverändert. Es ist also der vollständige Stand von Build 8200.

Die Lore und die internen Dokumente in `Dokumentation/` sollten laut Übergabe nicht öffentlich werden. Dasselbe empfehle ich für diese Datei und für `ASSETS_FRIEDHOF.md`.

Passende Modelle, Texturen und Sounds für den Friedhof stehen in `ASSETS_FRIEDHOF.md`.

## 8zi. Aschenlanzer, zweites Siegel des Gebrochenen (V. 0.9.65, 28.12.2026)
- Figur `engine/aschenlanzer.js` (Flügel als Federn je Wert, Spitzen hinken nach), Bewegungen `engine/lanzer-plan.js` (21, die Lanze führt beide Hände), Spiel `engine/lanzer-spiel.js`, Werte `LANZER` in `engine/balance.js`, Text `SIEGEL[0][2]`.
- Regeln: `spitze.ab` = Abstand, ab dem die Klinge trifft (sonst Schaft, weniger Schaden und Auftrieb). Sturzflug und Himmelsturz heben nur `gruppe.position.y`, die Spielposition bleibt am Boden. `tuer82.schutz` setzt die Unverwundbarkeit im Flug.
- `gestaltWandel82(ziel)` in index.html: allgemeiner Siegelwechsel für die Helden 0, 4 und 5, sobald Siegel 2 oder höher beteiligt ist. Neue Siegel brauchen nur `GEST82[held][nr]` und `SIEGEL[held][nr]`. HUD-Klassen stehen in der Liste neben `wild83`.
- Klänge `assets/klang/lanze_*`, `wandel_l`, Gruppe `LANZE` in `engine/klang.js`.
- Gemessen am PC (1688 x 780, Dauerkampf): Friedhof 132 Zeichenaufrufe und 273.000 Dreiecke, Roter Wald 120 und 255.000, Aschefelder 70 und 281.000, Ysoldes Platz 51 und 132.000; im Mittel 6,5 ms je Bild.
- Bekannt: rund eine Zehntelsekunde Hänger kurz nach der Ankunft in den Aschefeldern, mit jedem Siegel, Ursache offen.

## 8zj. Blutflut, zweites Siegel von Saren (V. 0.9.66, 28.12.2026)
- Figur `engine/blutflut.js`, Bewegungen `engine/flut-plan.js`, Blut `engine/flut-blut.js` (Arme als Federketten, Wellen auf Kreisbögen, Säulen, Lachen, alles im Shader, drei Zeichenaufrufe), Spiel `engine/flut-spiel.js`, Werte `FLUT` in `engine/balance.js`, Text `SIEGEL[4][2]`.
- Regeln: Eine Welle trifft jeden Gegner einmal. Lachen (höchstens 6) nehmen Gegnern einen Teil ihres Wegs (`zaeh`, `schwer`, `boss`) und schaden ohne Zucken.
- Neu in `tuer82`: `gross(h)` (klein, schwer, boss), `still(h,n)` leiser Schaden, `schieben(h,x,z,v)` Stoß, Bosse bleiben stehen. HUD-Beschriftung für das Ausweichen über `hud.weich`.
- Klänge `assets/klang/flut_*`, `wandel_f`, Gruppe `FLUT` in `engine/klang.js`.
- Gemessen am PC (1688 x 780, Dauerkampf): Friedhof 119 Zeichenaufrufe und 269.000 Dreiecke, Roter Wald 117 und 273.000, Aschefelder 71 und 299.000, Ysoldes Platz 47 und 134.000; im Mittel 6,5 ms je Bild.

## 8zk. Seelenernte, zweites Siegel des Assassinen (V. 0.9.67, 28.12.2026)
- Figur `engine/seelenernte.js`, Bewegungen `engine/ernte-plan.js`, Schattenklinge `engine/ernte-schatten.js` (ein Streifen am Gelenk der Sense, ein Zeichenaufruf), Spiel `engine/ernte-spiel.js`, Werte `ERNTE` in `engine/balance.js`, Text `SIEGEL[5][2]`.
- `mp` sind die Seelen, Start 0, kein Nachfluss. Stufe = `mp/25`: mehr Schaden, mehr Reichweite, längere Klinge. `risse` merkt sich Entseelte.
- Neu in index.html: `gestaltWandel82` kann auch zum Nachtschleier und zur Schleierpirsch zurück (Schattenrippen über `RP`), `anfang` im Spielteil setzt den Startwert der Leiste nach Wandel und Rast.
- Klänge `assets/klang/ernte_*`, `wandel_e`, Gruppe `ERNTE` in `engine/klang.js`.
- Gemessen am PC (1688 x 780, Dauerkampf): Friedhof 133 Zeichenaufrufe und 269.000 Dreiecke, Roter Wald 122 und 251.000, Aschefelder 72 und 281.000, Ysoldes Platz 40 und 106.000; im Mittel 6,5 ms je Bild.

## 8zl. Wildhüter, gemeinsamer Ruf und neue Figur (V. 0.9.68, 28.12.2026)
- Werte `WILD` in `engine/balance.js` (`ruf`, `wolf`, `baer`, `hirsch`, `hilfe`, `kraft`), Spiel `engine/wild-spiel.js` (`spezial`, `faehrtEin`, `beistand`, `anzeigen`), Bewegung `Ruf` in `engine/wild-plan.js`.
- `L.rest` ist die gemeinsame Restzeit. Sie bleibt beim Rasten und über Gebietsgrenzen, endet bei Tod und Siegelwechsel. Anzeige `#geister83` in `#stats`, Symbole `assets/effects/geisterzeichen.webp`.
- `engine/warnung.js`: Zeichen `kralle` mit `held:true` zeichnet echte Furchen, das Zeichen der Gegner ist unverändert.
- `engine/held-kern.js`: `heldStoff({glanz})` regelt den Glanz nichtmetallischer Teile, Vorgabe 1 lässt alle anderen Figuren gleich.
- Figur `assets/figuren/wildhueter.glb` mit 41.557 Dreiecken, Schattenfassung 4.479. Bauskripte in `_sicherung/wild-bau-0968/`.
- Gemessen am PC (1688 x 780, Dauerkampf): Friedhof 124 Zeichenaufrufe und 275.000 Dreiecke, Roter Wald 116 und 281.000, Aschefelder 67 und 298.000, Ysoldes Platz 41 und 138.000; im Mittel 6,5 ms je Bild. Die Aschefelder liegen damit knapp unter der Grenze.

## 8zm. Aschenlanzer dunkler, Flügelschatten, Startmenü (V. 0.9.69, 28.12.2026)
- `engine/wirkung.js`: neue Bodenfläche `art:3` (Schatten eines Geflügelten, `glut` 0 bis 1 = kommt näher). Stoßringe und Lachen haben zerrissene statt glatter Ränder, das gilt für alle Helden.
- `engine/lanzer-spiel.js`: Himmelsturz ohne Lichtstrahl, Glut statt Goldstaub. Textur neu gemalt, Skripte in `_sicherung/lanzer-bau-0969/`.
- `engine/glut-spiel.js`: Glutkäfer Größe .585 bis .69 (vorher .39 bis .46).
- Startmenü: `#save59[data-zahl]` ist ein Raster (2 Spalten, ab 5 Spielständen 3), Stil in `engine/startbild.js`.
- Gemessen am PC (1688 x 780, Dauerkampf, Aschenlanzer): Friedhof 129 Zeichenaufrufe und 264.000 Dreiecke, Roter Wald 122 und 268.000, Aschefelder 69 und 281.000; im Mittel 6,5 ms je Bild.

## 8zn. Blutflut: flüssiges Blut (V. 0.9.70, 28.12.2026)
- `engine/flut-blut.js` neu: Kern, drei lose Stränge und drei Enden je Arm, 56 Tropfen, Wellen, Fontänen (Wurfbahnen) in einem Netz; dazu dunkler Hauch und Lachen. Lache 0 ist der Saum, der unter ihm mitläuft.
- Haltungen `ARME`: jede hat eine zweite Fassung (`ruhe2` usw.) für den anderen Arm, beide gleiten langsam ineinander.
- Neue Aufrufe: `blut.tropfen`, `blut.schwall`, `blut.boden(fn)`. Bauskripte in `_sicherung/flut-bau-0970/`.
- Gemessen am PC (1688 x 780, Dauerkampf): Friedhof 127 Zeichenaufrufe und 278.000 Dreiecke, Roter Wald 116 und 276.000, Aschefelder 65 und 267.000, Ysolde 40 und 136.000; im Mittel 6,5 ms je Bild, längstes Bild 10,5 ms.

## 8zo. Seelenernte ohne Neonglas, Aussetzer beim Anlegen (V. 0.9.71, 28.12.2026)
- `engine/wirkung.js`: Farbe `schatten`; Funken (Art 1) laufen als Nadel in Flugrichtung, für alle Helden; neue Art 3 = taumelnde Schattenfetzen.
- `engine/ernte-spiel.js`: `bruch()` ersetzt die violetten `V.knall`-Wolken. Der Sensenbogen ist nur im Hieb sichtbar (`klinge()`), die Reichweite im Spiel ist unverändert.
- `engine/treffer.js`: eigene Trefferfarbe `ernte` mit schwachem Blitz.
- Aussetzer beim Anlegen, gemessene Ursachen: Bewegungen in einem Stück berechnet (jetzt höchstens 5 ms am Stück), Abfrage der Shader-Protokolle (jetzt nur mit `?shader=pruefen`), 2048er-Bilder wurden im Spiel auf 1024 verkleinert (jetzt gleich in 1024 in den GLB-Dateien, Skript `bild1024.cjs`), vier Bilder auf einmal hochgeladen (jetzt einzeln, `bilderHoch82`), beim Jäger fehlte `wache82.alles` vor der Szene.
- Gemessen am PC (Aschefelder): Wechsel vorher ein Bild mit 174 bis 241 ms, jetzt längstes Bild Seelenernte 52, Blutflut 80, Glutschütze 66, Wildhüter 128 ms, alle hinter dem Ladetext. In der Szene selbst bleiben Splitterring 55 und Glutschütze 53 ms.
- Dauerkampf Seelenernte (1688 x 780): Aschefelder 64 Zeichenaufrufe und 231.000 Dreiecke, Roter Wald 132 und 280.000, Friedhof 67 und 156.000; im Mittel 6,5 ms, längstes Bild 10,4 ms.

## 8zp. Glutschütze: Büchse statt Blüte (V. 0.9.72, 28.12.2026)
- `assets/figuren/jaeger-glut.glb`: 416 Dreiecke der alten Krone raus, 1.076 neue rein (Skript `muend.cjs`, liest die Sicherung vor-0.9.72). Mündung reicht bis y = -.86 im Raum des Knochens `waffe_r`, weiter geht der Zahlenbereich der Datei nicht.
- `engine/glutschuetze.js`: Farbe, Metall und Glut der Mündung kommen aus dem Shader (Lage im Büchsenraum), dazu Glutschlitze im alten Lauf. `mat.userData.krone` steuert die Hitze.
- `engine/wirkung.js`: Kern der Explosionen orange statt weiß, gilt für alle Explosionen.
- Gemessen am PC (1688 x 780, Dauerkampf): Aschefelder 68 Zeichenaufrufe und 235.000 Dreiecke, Roter Wald 129 und 277.000, Friedhof 59 und 132.000; im Mittel 6,5 ms je Bild. Einmal je Sitzung ein Bild mit rund 125 ms: Die Aufzeichnung zeigt dort Chromes eigene Oberflächengrafik (Dawn), keinen Aufruf des Spiels.

## 8zq. Krähen, Rossfeuer, Zerfall, Hohler Anführer (V. 0.9.73, 28.12.2026)
- `assets/gegner/kraehe.bin`: Punkte, Dreiecke und 20 Haltungen aus `crow.glb` (Skript `c2.py`). Haltungen 0 bis 15 Flügelschlag, 16 Gleiten, 17 Sitzen, 18 Picken, 19 Sturzflug. `engine/ross-schwarm.js` legt sie in zwei Zahlenbilder, der Shader mischt je Vogel. Ein Zeichenaufruf für alle Schwärme.
- `engine/ross-feuer.js` (neu, steht in der Importkarte): Flammen, Funken und Rauch für bis zu vier Figuren in einem Zeichenaufruf. Beim Ross sitzen sie auf Mähne und Schweif, beim Hohlen Anführer auf der Linie von Schulter zu Schulter. Mit dem Leben gehen sie aus.
- `engine/totenwacht-figuren.js`: Zerfall läuft als Front am Körper entlang, dahinter verkohlt, davor ein haarfeiner Glutsaum, dazu wehende Ascheflocken. 1,7 Sekunden. Gilt in allen Gebieten.
- `engine/asche-gegner.js`: Hohler Anführer h 5,7 statt 4,7, Reichweite der Nahangriffe um rund 15 Prozent mitgewachsen.
- Erzeugt werden `ross-schwarm.js` und `asche-gegner.js` aus der Sicherung vor-0.9.73 mit `r1.mjs` und danach `r2.mjs`, `totenwacht-figuren.js` mit `z1.mjs`.
- Gemessen am PC (1688 x 780, Dauerkampf): Aschefelder 78 Zeichenaufrufe und 285.000 Dreiecke, beim Hohlen Anführer 82 und 265.000, Roter Wald 133 und 273.000, Friedhof 84 und 150.000; im Mittel 6,5 ms je Bild.

## 8zr. Totenglocken, Bruchboden, Pfützen, Spinnenseide (V. 0.9.74, 28.12.2026)
- `engine/ysolde-buehne.js`: Glocken als Drehkörper mit Krone, Holzjoch, Klöppel, umlaufender Inschrift, Bögen mit Kerzen, Patina, Sprung und ausgebrochenem Rand. Ketten aus gekreuzten Flächen. Jede Glocke hat eigene Schieflage und Tiefe, der Erdwall liegt als InstancedMesh darum.
- `engine/warnung.js`: Stil `bruch` zeichnet Schollen mit Kanten, dunkel sind nur die Risse. Stil `netz` als Bahn ist ein Schleier aus Fasern und blitzt beim Treffer nicht mehr weiß.
- `engine/aschefelder.js`: Die Pixelquadrate in den Pfützen kamen von Regenringen, die feiner als ein Bildpunkt waren. Die Ringe sind größer und werden nach ihrer Größe am Bildschirm ausgeblendet.
- `engine/wald-gegner.js`: Seide aus drei verdrehten Strängen, Haltefäden und zwei zerrissenen Schleiern, alles ein Netz je Bahn. Geworfene und liegende Netze nutzen zwei gezeichnete Gespinste mit Rissen und verklebten Stellen.
- Erzeugt aus der Sicherung vor-0.9.74 mit `g1.mjs`, `w1.mjs`, `f1.mjs`, `s1.mjs`.
- Gemessen am PC (1688 x 780, Dauerkampf, im Mittel 6,5 ms je Bild): Ysoldes Arena 53 Zeichenaufrufe und 135.000 Dreiecke, Webmutter 101 und 201.000.

## 8zs. Bodenzeichen je Charakter, Nachtschleier, Ysoldes Schleier (V. 0.9.75, 29.12.2026)
- `engine/warnung.js`: `schnitt` zeichnet ungleiche Furchen mit Erdwällen statt gleichmäßiger Rillen. Neu sind `schwaden` (Hohler Anführer, Fahnenträger, Masken, Ysoldes Schwinge) und `binden` (Ysolde). `wasser` und `glut` neu, Farbe `wasser` ist graugrün, weil Blau der Aschenflamme gehört. Bahnen laufen ausgefranst an und zerfasern an den Seiten. Zeichen in der Farbe `geluebde` dunkeln den Boden ab, damit sie auf dem Rissboden lesbar bleiben.
- `engine/nachtschleier.js`, `engine/schleier.js`, `engine/treffer.js`: Klingenspur und Mondsichel als Schattenriss, Umhang dunkler mit Falten, Bodenrisse und Luftriss ohne Neonrand.
- `engine/siegel-wandel.js`: `farbe.glut` regelt, wie stark der Boden in der Verwandlung leuchtet. In `index.html` steht er beim Nachtschleier auf 0,22, die runden Funken sind dort Splitter und Schattenfetzen.
- `engine/ysolde.js`: Der fallende Schleier weht im Shader und verbrennt in gut drei Sekunden vom Saum her.
- `engine/aschefelder.js`: Trümmer liegen in Feldern von 16 x 12 statt 20 x 24 Metern, dadurch fällt mehr außerhalb des Bildes weg. `engine/ross-schwarm.js`: Nur jede zweite Krähe wirft Schatten.
- Gemessen am PC (1688 x 780, Dauerkampf, im Mittel 6,5 ms je Bild): Lager des Hohlen Anführers mit Nachtschleier vorher bis 314.000 Dreiecke, jetzt bis 290.000 bei 97 Zeichenaufrufen. Zwölf große Bodenzeichen zugleich in doppelter Auflösung kosten gut 2 ms mehr als vorher; im echten Kampf sind es zwei bis drei. Auf dem iPhone nicht gemessen.
- Erzeugt mit `n1.mjs`, `n2.mjs`, `n3.mjs`, `w2.mjs`, `y1.mjs`, `d1.mjs`.
