# Balance

Stand: V. 0.9.44 (Tabellen der Testkämpfe weiter unten: V. 0.9.33). Alle Zahlen zum Nachstellen, nach Dateien sortiert. Wer hier etwas ändert, sollte danach einmal Garran und Ilar mit beiden Helden spielen.

| Was | Datei | Stelle |
|---|---|---|
| Gebiete, Friedhof, Garran, Ilar, Saren | `engine/balance.js` | `ZONEN`, `WEST`, `GARRAN`, `ILAR`, `SAREN`, `SCHLEIER` |
| Gegner aus Kapitel II, Torknecht, bleicher Hüter | `engine/totenweg-gegner.js` | `ART` (Leben, Tempo, Asche), `ANGRIFF` (Schaden, Reichweite, Pause) |
| Schmieden | `engine/schmiede.js` | `KRAFT`, `LEBEN`, `SPLITTER`, `ASCHE`, `NACHGLUT` |
| Levelkosten | `index.html` | `function cost` |

## 1. Der geplante Verlauf

| Abschnitt | Level des Helden | Waffe | Gefühl |
|---|---|---|---|
| Friedhof, Anfang | 1 bis 3 | +0 bis +1 | machbar, zwei bis drei Fehler sind erlaubt |
| Garrans Torknecht | 4 bis 5 | +2 | erste echte Prüfung |
| **Garran** | 7 | +3 | richtig schwer, Tod nach fünf bis sechs Treffern |
| Pilgerweg, Aquädukt | 8 bis 10 | +3 bis +4 | etwas Luft, neue Gegnerarten |
| Dorf, Vorhof | 10 bis 12 | +4 bis +5 | Gruppen, Fernkämpfer |
| Gewölbe, bleicher Hüter | 12 bis 13 | +5 bis +6 | eng und dunkel |
| **Ilar** | 13 bis 15 | +6 bis +7 | schwerer als Garran |

## 2. Asche und Kosten

Levelkosten: `100 × 1,23^(Level − 1)`.

| Bis Level | 3 | 5 | 7 | 9 | 11 | 13 | 15 |
|---|---|---|---|---|---|---|---|
| Asche insgesamt | 223 | 560 | 1071 | 1843 | 3011 | 4779 | 7453 |

Asche, die ein Durchgang einbringt (ohne Rückkehrer nach dem Rasten):

| Abschnitt | Asche | zusammen |
|---|---|---|
| Friedhof vor Garran, mit Funden und Orens Auftrag | 1790 | 1790 |
| Garran | 700 | 2490 |
| Pilgerweg | 605 | 3095 |
| Aquädukt | 476 | 3571 |
| Pilgerdorf | 443 | 4014 |
| Vorhof der Abtei | 1098 | 5112 |
| Gewölbe | 734 | 5846 |
| Heiligtum | 1766 | 7612 |
| Dornkrone, Rauk, bleicher Hüter, Ilar | 2700 | 10312 |
| Aufträge in Kapitel II | 630 | 10942 |

Vor Garran reicht das für Level 7 **und** Waffe +3 (225 Asche). Vor Ilar reicht es für Level 13 bis 15 und Waffe +6 (935 Asche). Wer stirbt und seine Asche nicht holt, liegt darunter und muss Gegner nach dem Rasten noch einmal besiegen.

## 3. Schmieden

| Stufe | Schaden dazu | Rüstung: Leben | Splitter | Asche | Nachglut |
|---|---|---|---|---|---|
| +1 | 5 % | 4 | 1 | 45 | |
| +2 | 10 % | 8 | 1 | 70 | |
| +3 | 18 % | 13 | 2 | 110 | 8 % |
| +4 | 24 % | 18 | 2 | 160 | 8 % |
| +5 | 30 % | 24 | 3 | 230 | 8 % |
| +6 | 40 % | 31 | 3 | 320 | 18 % |
| +7 | 48 % | 38 | 4 | 440 | 18 % |
| +8 | 56 % | 46 | 5 | 600 | 18 % |
| +9 | 66 % | 55 | 6 | 800 | 18 % |
| +10 | 85 % | 70 | 8 | 1100 | 30 % |

Rüstung kostet weniger als eine Waffe (etwa 60 %). Über +6 geht es nur beim Zwergenschmied, dort kostet alles 20 % weniger Asche.

## 4. Friedhof

| Gegner | Leben | Schaden | Asche |
|---|---|---|---|
| Grablose, Skelette | 35 bis 60 | 9 | 55 |
| Kryptawächter | 190 | 16 | 150 |
| Ruheloser | 80 | 16 / 24 | 90 |
| Aschenhetzer | 105 | 18 / 25 | 130 |
| **Garrans Torknecht** (neu, Entwurf) | 400 | Hieb 20, Bodenhieb 30, Sturm 26 | 240 und 3 Splitter |
| **Garran** | 960 (früher 408) | Hieb 33, Boden 45, Sturm 42, Grabeszorn 55, Klingen 28 | 700 (früher 450) |

Der Torknecht ersetzt den Verfallenen Koloss (115 Leben). Vom Meister hat er den Sturmangriff, aber langsamer und schwächer. Garran holt schneller aus, hängt ab halbem Leben einen zweiten Hieb an, greift schon ab 12 m an (früher 8) und wirft ab 6,5 m drei Klingen.

## 5. Kapitel II: Faktoren je Abschnitt

Leben, Schaden und Asche jedes normalen Gegners werden damit malgenommen.

| Abschnitt | x von bis | Leben | Schaden | Asche |
|---|---|---|---|---|
| Pilgerweg | 14 bis 74 | 1,20 | 1,25 | 1,15 |
| Aquädukt | 74 bis 122 | 1,35 | 1,45 | 1,25 |
| Pilgerdorf | 122 bis 173 | 1,50 | 1,60 | 1,35 |
| Vorhof der Abtei | 173 bis 219 | 1,70 | 1,80 | 1,50 |
| Gewölbe | 219 bis 264 | 1,90 | 2,00 | 1,65 |
| Heiligtum | 264 bis 313 | 2,10 | 2,20 | 1,80 |

Feste Werte ohne Faktor: **der bleiche Hüter** (1650 Leben, 34 bis 58 Schaden, 900 Asche) und **Ilar** (seit V. 0.9.43: 900 Leben, vorher 1400; Hieb 40, Ruf 34, Widerhall 31; 1100 Asche).

Neu aufgestellt: ein Stummer Chorsänger im Vorhof, ein Gruftkriecher am Eingang der Gewölbe, zwei Namenlose vor Ilar.

## 6. Saren

| Wert | jetzt | früher |
|---|---|---|
| Schaden bis 3,2 m | × 1,18 | × 1 |
| Schaden ab 5,2 m | × 0,74 | × 1 |
| Blutreserve je Treffer mit Puls: nah / mittel / fern | 9 / 6 / 3 | 8 |
| Blutreserve je Sekunde | 0,5 | 2 |
| Blutreserve nach dem Rasten | mindestens 60 | 100 |
| Lanze ohne Reserve kostet | 9 Leben | 6 Leben |

**Blutstoß (neu):** Steht jemand näher als 2,7 m, heißt die Taste „Stoß“. 22 Schaden, wirft kleine Gegner etwa 3 m zurück, große ein Stück, Bosse gar nicht. Alle 5 Sekunden.

**Gegen das Wegschießen:** Wer aus mehr als 4,4 m getroffen wird, rennt 2,6 Sekunden lang mit 1,7-fachem Tempo auf Saren zu. Garran läuft ab 5 m schneller, der Torknecht stürmt, der Hüter wirft Klingen, Ilar ruft und wirft ohnehin.

Solange der Kampf gegen Ilar läuft, mischt sich kein anderer Gegner ein.

## 7. Gemessen

Ein Testspieler weicht nur drei von vier Angriffen rechtzeitig aus und heilt unter 42 % Leben (3 Ladungen). Er zeigt, ob ein Kampf kippt. Einen Menschen ersetzt er nicht. Je Zeile nur ein bis zwei Kämpfe, also grobe Richtwerte.

| Kampf | Held, Level, Waffe | Ergebnis | Dauer | Schaden genommen | Heilungen |
|---|---|---|---|---|---|
| Garran | Gebrochener, 7, +3 | verloren, Garran bei 4 % | 51 s | tödlich | 3 |
| Garran, 95 % ausgewichen | Gebrochener, 7, +3 | gewonnen | 50 s | 333 | 3 |
| Garran, aus der Nähe | Saren, 7, +3 | gewonnen | 33 s | 244 | 3 |
| Garran, aus der Ferne | Saren, 7, +3 | verloren, Garran bei 4 % | 38 s | tödlich | 3 |
| Bleicher Hüter | Gebrochener, 12, +6 | gewonnen | 44 s | 252 | 1 |
| Bleicher Hüter | Saren, 12, +6 | gewonnen | 40 s | 261 | 2 |
| Ilar | Gebrochener, 13, +6 | verloren, Ilar bei 7 % | 47 s | 544 | 3 |
| Ilar, 90 % ausgewichen | Saren, 13, +6 | verloren, Ilar bei 2 % | 61 s | 464 | 3 |

Ist Garran zu schwer: zuerst `GARRAN.leben` auf 850 senken, dann `pause` auf `[1.5,1.05]`. Ist er zu leicht: `ausholen` um 10 % kürzen. Für Ilar gilt dasselbe mit `ILAR.leben` und `ILAR.ausholen`.

## 8. Roter Wald (V. 0.9.39)

Gedacht für Level 15 bis 18 und Waffe +6 bis +8. Werte in `engine/wald-gegner.js`: `WALD_ART` (Leben, Tempo, Asche) und `WALD_ANGRIFF` (`s` Schaden, `k` Pause danach). Hier gelten **keine** Gebietsfaktoren, die Zahlen sind die echten.

| Gegner | Leben | stärkster Treffer | Asche |
|---|--:|--:|--:|
| Spinnenbrut | 72 | 26 | 45 |
| Verlorene Seele | 135 | 34 | 95 |
| Dornhirsch | 270 | 44 | 150 |
| Große Jägerin | 430 | 48 | 230 |
| Wurzelträger | 540 | 46 | 240 |
| Die Webmutter | 2100 | 58 | 1000 |
| Der Rote Jägermeister | 2600 | 54 | 1700 |

- **Druck auf Saren:** Netze und Fährte treffen, wer weit weg bleibt. Seelen tauchen hinter dem auf, der flieht. Der Hirsch stürmt immer wieder neu an.
- **Zu schwer?** Zuerst beim Jägermeister `hp` auf 2200 senken, dann `k` um 0,2 erhöhen.
- **Hilfe im Spiel:** Wer „Der Bruder“ löst, bekommt im Bosskampf längere Pausen, in denen der Jägermeister stillsteht.
- Noch von keinem Menschen durchgespielt.

## V. 0.9.43

- **Ilar:** 900 Leben. Testspieler mit 75 % gelungenen Ausweichern, Level 12, Waffe +4 und +5: Sieg in 34 bis 57 Sekunden mit beiden Helden, drei Tränke verbraucht. Garran und der Torknecht sind unverändert.
- **Entwicklermodus:** Jeder Treffer nimmt Ilar 26 % und großen Gegnern (über 800 Leben) 34 % ihres Lebens. Garran 51 %. Alle anderen fallen beim ersten Treffer.
- **Schmiedegrenzen** (`GRENZEN` in `engine/schmiede.js`): bis Garran +3, bis Ilar +5, danach +7, +9, +10. Die Tabelle rechnet mit fünf Gebieten oder mehr. Über +6 braucht es weiter die Glut des Berges.
- **Haltung der Gegner** (`engine/haltung.js`): Würfe `WURF` (Ausholen 0,8 s, Flug 0,85 s, Radius 1,05 m, höchstens zwei zugleich), Kreisen `KREIS`. Leben und Schaden der Gegner sind gleich geblieben.

## V. 0.9.44 · Die Schleierpirsch und die Webmutter

Werte in `balance.js` → `SCHLEIER`. 104 Leben, der schnellste der drei Helden.

| Angriff | Schaden | Kosten | Hinweis |
|---|---:|---|---|
| Dolchkombo | 6,6 · 7 · 18,5 | 8 · 8 · 12 Ausdauer | Schnitt 1 und 2 treffen je zweimal |
| Schattenschritt | 23 | 20 Schattenkraft, 14 Ausdauer | taucht am Ziel auf |
| Todesstoß (Siegel) | 46 + 40 | 20 Ausdauer | von hinten oder aus der Tarnung |
| Schattenwunde (Siegel) | 20 + 36 in 4,5 s | 20 Ausdauer | wirkt nach |
| Tarnung (Siegel) | – | 45 Schattenkraft | 6 s, bei Bossen 2,4 s |

Kritisch: 20 % Grundwert, 0,6 % je Geschick, 15 % mehr von hinten, höchstens 50 %, 1,9-facher Schaden.

Webmutter: 2200 Leben, 1700 Asche. Schläge 42 bis 50, Netz 24.

Testkämpfe mit einem Skript, das etwa jeden vierten oder fünften Schlag nicht ausweicht:

| Held | Garran | Ilar | Webmutter |
|---|---|---|---|
| Der Gebrochene | siehe oben | Sieg, 34 bis 37 s | lebt, sie bei 42 % nach 63 s |
| Saren | siehe oben | Sieg, 50 s | mit 2700 Leben noch 13 % nach 57 s, danach gesenkt |
| Schleierpirsch | Sieg, 35 bis 44 s | Sieg, 25 s | Sieg, 64 s |

## V. 0.9.47 · Größerer Roter Wald und die Große Spinne

- **Schmiedegrenzen:** +3, +5, dann +6 im Roten Wald, danach +9 und +10. Wer vorher schon +7 hatte, behält es.
- **Riesenspinne** (früher Webmutter, freiwillig): 1850 Leben, 1200 Asche. Schläge unverändert.
- **Große Spinne:** 2400 Leben, 2200 Asche. Beinstoß 54, Sprung 66, Bodenwelle 34, Netz 24, Stampf 54. Phase zwei ab der Hälfte: drei Beinstöße, zwei Sprünge, fünf Netze, der Platz schrumpft auf 9,3 m Halbmesser.
- **Hilfe für den Spieler:** Nach dem Beinstoß steckt das Bein fest, dann nimmt sie 20 % mehr Schaden. Wer sie beim Trommeln um 2,8 % ihres Lebens trifft, bricht den Ruf ab und lässt sie taumeln.
- **Zu schwer?** Zuerst `hp` in `WALD_ART` auf 2000 senken, dann `s` bei `Sprung`.

Testkämpfe gegen die Große Spinne, Testspieler mit 80 % gelungenen Ausweichern, zwei Attribute auf 8, Waffe +6:

| Held | Ergebnis | Dauer | Tränke |
|---|---|---|---|
| Der Gebrochene | Sieg | 110 s | 3 |
| Saren | Sieg | 87 s | 3 |
| Schleierpirsch | Sieg | 61 s | 1 |

## V. 0.9.48 · Morvan, der bleiche Hüter

- **Leben und Asche unverändert:** 1650 und 900.
- **Schaden:** Spatenhieb 50, Laternenkreis 46, Spatenstich 58, Erdwurf 32, Gräber 40, Namen 42. Gräber ab 92 % Leben, Namen ab 68 %, unter 50 % drei statt zwei Runden.
- **Zu schwer?** Zuerst `k` (Pause) bei `Graeber` und `Namen` in `ANGRIFF.hueter` erhöhen, dann `hp` senken.

Testkämpfe, Testspieler mit 75 % gelungenen Ausweichern, Attribute 6 und 5, Waffe +6:

| Held | Ergebnis | Dauer | Schaden bekommen | Tränke |
|---|---|---|---|---|
| Der Gebrochene | Sieg | 41 s | 166 | 1 |
| Saren | Sieg | 41 s | 328 | 3 |
| Schleierpirsch | Sieg | 34 s | 245 | 2 |
