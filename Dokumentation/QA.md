# Prüfbericht · 8001 RC

## So wurde geprüft

Die Originalarchive 7900 und 8000 blieben unangetastet. 426 bzw. 431 Spieldateien wurden mit den vorhandenen SHA-256-Listen abgeglichen. Der 8001-Modulcode bestand die Syntaxprüfung. In der neuen Distribution enthalten 126 GLB-Dateien gültige Header mit passender Länge und lesbarem JSON. Auch die 18 glTF-Dateien wurden eingelesen. 79 externe Bild-/Pufferpfade und 82 Manifestangaben existieren mit exakter Schreibweise. Wolf, Stag, Deer und Fox verwenden Farbmaterialien ohne externe Bildtextur. Die fehlenden Karten sind hier im Originalmodell so angelegt.

Die Browserprüfungen liefen lokal in Chromium mit Playwright unter dem Unterpfad /Ashes-Game/. Vergleichsfehler wurden auch am lokalen Serverstamm geprüft. Die isolierten Browserkontexte hatten keinen Zugriff auf persönliche Speicherstände. Die Testdateien liegen im Ordner QA. Die Testlogik wird nur vom lokalen Testserver in die zum Prüfen abgerufene Kopie eingefügt und ist kein Teil der ausgelieferten index.html. Für eine Wiederholung Node, Playwright und eine kompatible lokale Chromium-Binärdatei bereitstellen. Unter QA die Browserdatei in pages.cjs anpassen und zum Beispiel `node pages.cjs ../.. gate` ausführen. Für visual zuvor einen Ordner visual anlegen. Für cross zuerst den Pfad zur entpackten Version 8000 angeben und danach 8001. Die Testdaten bleiben lokal. Bei der Auswertung die Messwerte prüfen, ein Prozessende allein belegt kein bestandenes Szenario.

## Ergebnisse

| Prüfung | Beobachtung |
|---|---|
| raw | Unveränderter Einstieg mit WebGL und simuliertem Touch bei 896 × 414. Charakterwahl, Start, erster Speicherstand, leichte Attacke und Ausweichen angetippt, Pause und Fortsetzen sichtbar geprüft. 205 Ressourcen im beobachteten Zeitfenster, kein gemeldeter HTTP-Status ab 400. |
| visual | Vier bewusst positionierte Ansichten über den echten Renderer und die Spielkamera mit gesetzter Pose bei 928 × 444. Kapelle 100 Draw Calls, Koloss 84, Garran 215, Wächterhaus 228. Koloss texturiert, Garran samt Schwert sichtbar. Blick durch die vordere Kapellenstruktur möglich. Am Rand des Wächterhausdaches kann ein Teil der Figur noch verdeckt werden. |
| fault | Skelett-GLB ständig HTTP 404, erster Garran-Abruf mit ungültigem Inhalt und Status 200. Unter 8000 nur runner geladen, Koloss als Grundkörper und Garran ohne gebundenes Rig. Unter 8001 runner, elite und brute verfügbar, Koloss als elite, Garran nach erneutem Abruf als boss. Die absichtlichen HTTP-Fehler im Log sind Teil dieser Probe. |
| gate | Pro Klasse neuer Slot, dev aus, reguläre Angriffe und Lebenspunkte, Positionen abschnittsweise gesetzt. Jeweils die vier Hauptbegegnungen einschließlich Koloss und Garran besiegt. Torhöhe 8, beide Figuren bis hinter x=22 bewegt. Gespeicherter Sieg, kein Siegel bei Garran, Ilar beim anschließenden Setzen in die Abtei aktiv. |
| roster, extended | 43/43 Nebenfiguren mit passendem Modellschlüssel, sichtbarer Instanz, vier Kernclips und freiem Startpunkt. Alle acht Feuer an ihrer Position erkannt und frei. 47/47 Einzelprüfungen u. a. Oren, Jorin, Reihenfolge, Abschluss, Einmalbelohnung, Tierreaktionen und Animationsendzustände. 43 Todesproben und Rastprüfung. Sechs Verbindungen geöffnet, 31 Weglinien mit 16.288 Stichproben ohne gemeldete Sperre nach Freigabe. |
| preview | Alle sieben weiteren Feuer nacheinander vom ersten aus als unbekannte Entwicklungsziele besucht. Der gespeicherte Slot blieb bei jeder Station bytegleich. Ilar vor Garran im Test besiegt, keine Siegel- oder Aschegutschrift. Zurück am ersten Feuer blieben beide Siege offen. |
| soul, deep | Beide Klassen, Ilar aktiv und gesperrt, Treffer, Phasenschwelle 310, Schutz und Angriffsmuster, kurze und längere Rückkehr, einmalige 680 Asche und Siegel. Testtreffer teils direkt eingespeist. G1 mit Abfangen, Gegenangriff und Fehlzeitpunkt. S1 mit Anker, Rückruf, Kosten, Begrenzung, Hindernis und Ablauf. Wechsel, Speichern, Laden, Rasten, Rückverwandlung und Tod geprüft. Vier Animationsläufe mit je 3.600 Schritten ohne gemeldete Rig-Probleme. |
| cycle, core | 20 Modellwechsel mit jeweils einem sichtbaren Körper. 16 Saren-Prüfungen u. a. Reichweite, Kosten, Markierungen und Tor. Getrennte Slots, Wechsel, Rückladen und alter Speicherpfad. |
| cross | Eine mit dem Originalcode 8000 erzeugte Testreise von Saren wurde mit Stufe 9, 812 Asche, Jorin-Marker und aktiver Rotvesper in 8001 übernommen. Der Suchlauf in der Abtei erreichte 15.280 Rasterpunkte und alle sieben Prüfziele. |

Die automatisierten Logiktests außer raw und visual unterdrücken den WebGL-Zeichenaufruf. Bewegungen, Ausrüstung, Treffer und Questzustände werden teilweise über Testfunktionen gesetzt. Das ermöglicht gezielte Zustandsprüfungen und ersetzt keinen lückenlosen Durchlauf von Hand. Die Tests messen weder Reaktionszeiten eines Spielers noch die Schwierigkeit. Die Werte der vier Standbilder sind keine FPS-Messung.

## Grenzen

Kein echter iPhone-Safari-Test, kein Zugriff auf den veröffentlichten Dateibaum oder die persönlichen Browser-Slots, keine belastbare Aussage zu 60 FPS, Speichergrenzen, 30-Minuten-Lauf, Controller, allen Kamerawinkeln oder Audio über Handylautsprecher. Keine Freigabe für eine öffentliche Veröffentlichung. Die ersten parallelen Versuche für Vorschau und Jorin überschritten ihre Zeitlimits. Die Wiederholungen mit größerem Zeitfenster sind separat protokolliert.

## Wiederholungen und Ausfallproben

- **preview und touchQA**. Die beiden Wiederholungen mit größerem Zeitfenster liefen durch. Jorins Annahme, Ablehnen, Abbrechen, späteres Fortsetzen, Auswahl beider Enden und die Belohnung wurden per Browser-Touch bei 896 × 414 und 667 × 320 geprüft. Getrennte Läufe, Queststufe 4, ein Questgegenstand und zwei Materialien nach Laden. Die tatsächliche Touch-Latenz auf einem iPhone bleibt offen.
- **Tierwelt**. Zwei Rehe und ein Fuchs wechselten den Bewegungszustand. Zwei Wölfe griffen im Rudelversuch versetzt an. In den geprüften Bewegungsfolgen wurde kein gesperrter Punkt registriert. Der neutrale Geweihträger begann seine Verteidigung erst nach Schaden.
- **legacy**. Vier konstruierte alte Vorschauzustände auf Basis der originalen Testreise 8000, beide Klassen mit und ohne bossDead. Ohne Sieg erfolgte die Rückkehr zum ersten Feuer, mit Sieg zum letzten Feuer und aktiver Begegnung mit Ilar. Questmarker, Stufe und Asche blieben erhalten. Keine Freischaltung per Datenreparatur.
- **safety**. Sarens Eintritts-, Schuss- und Abschlussclip wechselten jeweils in eine laufende Idle-Sequenz zurück. Bei absichtlich vollständig gesperrter Animationsdatei der Rotvesper blieb das Siegel erhalten. Das Spiel startete in Sarens Grundform. Nach Freigabe und erneutem Wechsel am Feuer war die Rotvesper wieder aktiv. Die protokollierten Netzfehler wurden hierfür absichtlich erzeugt.

Die Endung .D der ursprünglichen internen Protokolle bezeichnet die geprüfte Fassung. Die ausgegebenen Textprotokolle tragen .txt. Die zwei ersten Zeitüberschreitungen wurden zur Nachvollziehbarkeit aufbewahrt. Zur Reproduktion von legacy zuerst cross mit 8000 ausführen. Die Versionsnummer im historischen Testdateinamen trial790.json besitzt hierbei keine Aussagekraft.
