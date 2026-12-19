# Änderungsübersicht · 7700
## 1 · M6
- Bestehende Angriffssperre für Nachbarn ergänzt. Nach einem ausgelösten Angriff vergeht ein kurzes Zeitfenster bis zur nächsten Bindung der Gruppe an einen Angriff. Bei den Rollen aus 7600 sind es 0,48 Sekunden, bei den älteren Gegnern des zweiten Abschnitts 0,45 Sekunden. Unterbrechungen bleiben möglich. Unterschiedliche Schwellen zwischen Gehen, Laufen und Ruhe reduzieren ständiges Umschalten. Der Schwert-Leerlauf des Blutmonarchen läuft in Schleife.
- Ein zusätzlicher Grabhund am nordwestlichen Hain verwendet den letzten freien Folgeindex 42. Bestandsgegner 0–41, Fähigkeiten, Questgegenstände und Siegelregeln bleiben erhalten. Die Gruppe meldet Sichtkontakt, deckt seitliche Winkel und wartet mit dem Folgeangriff. Kein globaler Schwierigkeitsaufschlag. Abnahme im echten Kampf offen.

## 2 · Bestand
- Keine Beschaffung erforderlich. Zwei neue Laufzeitdateien aus AOE AS5.zip, zusammen 1.967.792 Byte. Deer zweimal mit gemeinsamem Quellmodell und separaten Skeletten. Fox einmal. Die vorhandenen Modelle Wolf und Stag sowie Positionsklänge aus dem Bestand werden weitergenutzt. Credits und Inventar verweisen auf die Herkunft. Keine neue externe Abhängigkeit.

## 3 · Jorin und übrige Dialoge
- Vorher blockierte der globale Touch-Filter beide Berührungsereignisse außerhalb der alten Menübereiche. Jorins Antworten setzten einen daraus abgeleiteten Klick voraus. Der Vergleich am unveränderten Dialogcode reproduzierte den Stillstand. Ein direkter programmatischer Klick hatte ihn in 7600 verdeckt.
- Dialoge und Menüs lassen native Bedienung zu. Die Spielfläche und die ursprüngliche Interaktionstaste behalten ihren Schutz vor Folgeereignissen. So kann das Öffnen nicht sofort die nächste Antwort betätigen. Jede Antwort gilt nur für die aktuelle Auswahl. ×, Escape und die Abbrechen-Aktion schließen ohne automatische Entscheidung. Tastaturfokus per Tab. Text ist bei Platzmangel separat scrollbar, Antworten bleiben erreichbar.
- Stick, Bewegung und Tastenzustand werden beim Gespräch zurückgesetzt. Beide Enden, Abbruch, Aufschub, Rückgabe und erneutes Gespräch geprüft. Nach Annahme oder Lichtwahl bleibt der bereits erreichte Stand erhalten. Auch Oren und die Gedenktafel getestet. Keine neue Questgeschichte. Die Lösung steht gesondert in Quest_Die_letzte_Ueberfahrt.md.

## 4 · Tiere
- Grabhunde gehen bei Sichtkontakt zum Angriff über. Das neue Paar am Pilgerweg hat getrennte Anlaufwinkel. Bereits besiegte Tiere kehren durch Rasten nicht zurück.
- Dornkrone ist im vorhandenen Bestand ein Hirsch, kein Elch. Er patrouilliert neutral, wird bei einem Treffer wehrhaft, greift abhängig von der Spielerposition mit Geweih oder Huf an und beruhigt sich nach Rückkehr bzw. Rast. Neutrale Anwesenheit löst keine Kampfmusik aus und sperrt keine Schnellreise. Feindliche Ziele haben beim Anvisieren Vorrang. Unbeabsichtigte Flächentreffer können ihn provozieren.
- Zwei friedliche Tiere am Pilgerhain und ein Fuchs am bewachsenen Dorfrand. Äsen, Aufmerken, Wandern, Gruppenflucht, kürzere Haken beim Fuchs, Rückkehr und räumliches Rascheln. Spielerdistanz, Angriff, nahe Bedrohung, Sichtlinie und begehbarer Boden werden berücksichtigt. Wild ist als nicht angreifbare Umgebung gestaltet, ohne Beute, Blockade, Todes- oder Farmzustand. Lokale Ausweichschritte, keine globale Wegsuche. Bei langen Hindernissen sind Restfälle möglich.

## 5 · Menü
- Attribute gruppiert, einheitliche Linienzeichen, Wertevergleich, Guthaben und nächste Kosten. Am Feuer Attribut antippen oder automatische Verteilung für alle bezahlbaren Stufen wählen. Der Algorithmus bewertet nach jeder geplanten Stufe neu. Erst die goldene Bestätigung verbraucht Asche. Wechsel der Auswahl kostet nichts. Außerhalb des Feuers nur Ansicht. Die bestehende Auto-Ausrüstung ist davon getrennt.
- Horizontale Navigation mit erreichbarer Zurück-Taste und automatischer Ausrichtung. Journal und Ausrüstungsautomatik eindeutiger benannt. Tabs auf kleinem Querformat und Kaufzustände geprüft. Keine vollständige Neugestaltung der übrigen Menüs.

## 6 · Sprache und Welt
- Garrans Frage „Sind sie … endlich eingeschlafen?“ stammt aus Kapitel X. Sie bleibt. Zwei Phasenmeldungen und die zusätzliche Siegzeile entfallen. Der Torhinweis beschreibt den Zugang zum Pilgerweg. Jorins Brunnen- und Lichttexte gekürzt, Materialbezeichnungen angeglichen. Eigener Journaleintrag für Abschnitt II. Identische noch sichtbare Kurzmeldungen starten nicht erneut.
- Textstellen.txt umfasst heuristisch gefundene Textfragmente, einschließlich Altcode und interner Bezeichner. Die stillgelegten Begegnungen hinter Stufe 3 sind keine freigegebenen neuen Bosse. Die alte Gegenstandsbezeichnung Siegelstein der Wacht bleibt für die Migration erhalten. Keine Umdeutung zum klassenspezifischen Seelensiegel. Eine vollständige redaktionelle Freigabe sämtlicher dynamisch kombinierter Varianten steht aus.

## 7–10 · Leistung, Schutz und Lieferung
- Räumliche Suche mit Zellen von vier Welteinheiten statt eines Vollvergleichs pro Bewegung. Nachgeladene Hindernisse werden fortlaufend erfasst. Verweise auf Türen und Tore lesen den aktuellen Sperrzustand. Bei künftigen beweglichen Hindernissen muss der Index neu aufgebaut werden, wenn sich Position oder Maße ändern.
- Figuren über stabilen Index zuordnen. Temporäre Listen und wiederholte Suchläufe pro Bild reduziert. Interaktions- und Lebensanzeige schreiben bei Wertänderung. Entfernte Animationen seltener aktualisieren, Kampf in der Nähe und Treffer voll auswerten. Wild nach Nähe laden und außerhalb der Sichtdistanz ausblenden. Keine Verringerung der Texturauflösung oder der Lichtqualität.
- Vollversion und Ergänzung separat prüfbar. Dokumentation der Tests und Grenzen in QA.md, Wiederanlauf in Wiederherstellung.md. Änderungen nicht auf GitHub veröffentlicht.
