# Ashes of Eternity · Projektindex 0009
20.12.2026 · v0.78.0 RC · Build 7800 · Blut und Gelübde

- Letzte vom Spieler grundsätzlich positiv bewertete Basis ist 7700. 7800 ist ein überprüfbarer Testkandidat. Vorabpatch A und Zwischenstand B sind überholt.
- Einstieg, GitHub und persönlicher Test in AOE_Uebergabe_7800.md. Details in Aenderungen_und_Playtest.md, QA.md, Roadmap.md und Wiederherstellung.md.
- Lore_Bible_v1.1_Originalseite.md bleibt unverändert. Kapitel XI lässt den zweiten Boss offen. Nach Nutzerentscheidung bleiben Boss und Siegel bis nach dem Playtest offen. Klagende Brüder sind bestehende Gegner. Saren deutet eine Totenliste aus eigener Perspektive. Über deren Urheber oder das Schicksal seiner Seele ist nichts entschieden.
- Ein HTML-Modul mit lokalem Three.js, engine und Asset-Ordnern. Tests verwenden nur lokalen HTTP-Zugriff. Normale Speicherplätze aoe780.slot.0 und aoe780.slot.4, jeweilige Kopie .bak, zuletzt gespeicherte Figur aoe780.last. Alte Schlüssel aoe09 und aoe09backup60 werden als Rückfall gelesen. Altfiguren 1–3 sind bei vorhandenem Stand im Archiv ladbar.
- Asset-Inventar als CSV mit 8.225 Zeilen. Die 8.224 bisherigen Datensätze stammen aus dem mitgelieferten Gesamtindex. Prüfung aller 408 Basisdateien per SHA-256, gezielte Prüfung der Quellpakete AS 1 und AS 2. Die alten Archivquellen wurden nicht sämtlich erneut einzeln geöffnet. Status und Rechte sind getrennt zu beurteilen. „Integriert“ kann einen Quellbeleg oder Export bezeichnen. Die Anzahl ist keine Objektzahl. Vier geplante Einträge sind kein aktueller Downloadauftrag. ASSET_MANIFEST.json ist ein Teilverzeichnis. Für den exakten Paketinhalt Manifest_SHA256_0009.json heranziehen.
- Nächste Ergänzung 0010. Keine automatische Speicherung von Arbeiten außerhalb der tatsächlich abgelegten Dateien. Die folgenden älteren Einträge bezeichnen jeweils ihren damaligen Stand.

## Archiv ab 0008
# Ashes of Eternity · Spuren im Hain
19.12.2026 · v0.77.0 RC · Build 7700 · Ergänzung 0008 · privater Test

Start über 00_START_v0770.md im Spielordner. Die Vollversion enthält die Spielbasis. Keine weiteren Downloads für das Spiel. Der Projektindex gilt jeweils für die mitgelieferte Version. Die neue ZIP selbst muss für den nächsten Chat verfügbar bleiben.

## Versionshistorie und Stand
- 7600 wurde laut Playtest grundsätzlich gespielt. Jorin blockierte Touch, gelegentliche Ruckler wurden gemeldet. Die Archivfassung Die verstummte Wacht ist die unveränderte Rückfallbasis. Die Abweichung zwischen einem möglicherweise separat angepassten Live-Stand und dieser Archivfassung ist unbekannt.
- 7700 behebt die Touch-Blockade, führt die M6-Gruppen- und Animationsarbeit fort und enthält die zusätzlichen Playtest-Änderungen. Technischer Testkandidat. Keine Änderung der Veröffentlichungsumgebung, keine Gerätefreigabe. Die ältere Historie steht unten.
- Maßgebliche Unterlagen sind Roadmap.md, Aenderungen_und_Playtest.md, QA.md mit Rohdaten in QA, Wiederherstellung.md und Quest_Die_letzte_Ueberfahrt.md. Die übernommene Lore_Bible_v1.1_Originalseite.md bleibt unverändert. Relevant sind insbesondere III, V und VII–XIII. Keine neue Fraktion, kein neuer Hauptboss, kein vorgezogenes Siegel.
- Art-Direction bleibt verbindlich. Lokale warme und kalte Farbakzente, differenzierte Vegetation, glaubwürdige Materialien und klare Silhouetten aus der schrägen Kamera. Keine Änderung der Wege, Welttexturen, Schatten, Lichter oder Auflösung. Der visuelle Gerätevergleich steht aus.
- AOE_Asset-Inventar_v0.77.0.csv enthält 8.224 Archiv-, Quell- und Laufzeitzeilen einschließlich Duplikaten. 352 integriert, 2.395 vorhanden, 4 geplant, 1.828 Duplikate, 3.278 ungeeignet, 367 ungeklärt. Neue Zuordnungen für Deer und Fox über Dateihash. Die Kategorien enthalten historische Einschätzungen. Das vollständige Laufzeitverzeichnis mit Hashwerten ist Manifest_SHA256_0008.json. ASSET_MANIFEST.json ist nur das ältere Teilverzeichnis. Keine erneute Einzelabnahme jedes früheren Roharchivs oder aller Rechte. Vor dem nächsten Update beide Indizes und alle neuen Eingänge abgleichen. Nur echte Lücken mit geprüften kostenlosen Quellen melden.
- Aktuelle Prüfung aus der Sicherung 0007 und dem Tierpaket AOE AS5.zip. Master-Prompt, übermittelte Playtests und Chatvorgaben gelten. Ältere Chat- oder Repository-Stände außerhalb dieser Unterlagen sind nicht automatisch wiederhergestellt.
- 0 € Zusatzbudget. Vor jeder Änderung Rückfallbasis sichern. Keine Versionsnummer als Beweis der Freigabe behandeln. Privattests beibehalten, bis alle Rechte für eine Veröffentlichung geklärt sind.

## Archiv der früheren Versionshistorie
Die folgenden Aussagen beziehen sich ausschließlich auf die jeweiligen Altstände.
- 0.74.0 RC · 7400 · World Refinement, historische Basis der Sonderupdates.
- 0.75.0 RC · 7500 · Interwoven World. SHA-256 der HTML-Datei 9692127adc51c2d0925beefccaee7a9cf0e54dfbd8debaef2e4d0c00cc076e28.
- 0.76.0 RC · 7600 · Die verstummte Wacht. SHA-256 der HTML-Datei 5eba7124de7341e56dd7f011a974483a7492e8ec13f51965412c261257dbc083. Vollständiger Laufzeitstand mit 404 Dateien. 33 neue oder geänderte Pfade gegenüber dem erfassten Spielverzeichnis.

## Frühere Übergabe · 0006 und Vorgeschichte
# Ashes of Eternity – Zentraler Projektindex | 0006
**19.12.2026 · v0.75.0 RC (Build 7500), Interwoven World**
- Vorhandene Ausgangsbasis v0.74.0 RC, SHA-256 `ba51c23493d1836df87d3f476f93608e041283c744f247ec8320ddd45601977c`; vorhandene lokale Kopie unverändert. Letzte ausdrücklich nachgewiesene frühere bestätigte Basis: v0.71.1 gemäß historischer Dokumentation. Nutzer nennt v0.74.0 die zuletzt erreichte Weltqualität; kein neuer expliziter Geräte-QA-Nachweis vorliegend.
- Vollständige ursprüngliche Lore Bible v1.1 im Sicherungsbestand 0005 (13 Kapitel; offizielle Seite https://chatgpt.com/space/page_b5a6d87953ec81918ba331bef6f0bc36). Neu auf Grundlage des dort gesicherten Originaltextes, nicht einer Zusammenfassung. Kanon unverändert.
- Archivbestand: 18 vorhandene alte/neuere ZIPs im Workspace; vorherige verifizierte Inventarzeilen übernommen. Ergänzung 0002 nicht separat verfügbar; Vorgeschichte in späteren Sicherungen vorhanden. Vollständiger externer GitHub-Spielordner weiterhin nicht zugänglich. Keine fehlenden Downloads zwingend für diese Änderungen.
- Asset-Inventar: 8197 Zeilen, inklusive 19 hinzugefügter Runtime-Dateien; ausgewählte Quellzeilen aktualisiert. Nicht alle Altdateien erneut einzeln gehasht, keine pauschale Lizenzfreigabe. 2 CC-BY-Modelle, 15 Kenney-CC0-Konvertierungen, 1 eigener Ember-Loop, 1 gerenderte Menüszene. Nicht geeigneter Cultist wegen modernem SMG ausgesondert.
- Kapitel II: sechs bestehende Sektoren, vier seitliche Geländeausläufer bis 3 m, 19 Wegführungen mit vorhandenen PBR-Materialien, 10 zusätzliche Funde (insgesamt 18), zwei neue Abkürzungen (insgesamt 6), sechs Feuer behalten. 21 neue patrouillierende Gegnerpositionen, 2 erprobte Quellrigs. Neue Beute gewöhnliche Ausrüstung, Asche, Material; keine neuen Siegel.
- Spieleindruck: Animationen, Timing/Trefferprüfung, Ausdauer, Trefferklang, Startmenü, Touch + Keyboard/Standard-Gamepad, adaptive Musik und Feuer überarbeitet. Vorhandene drei Nicht-Ritter-Modelle bleiben Übergangsmodelle und wurden nicht durch neue fertige Rigs ersetzt; NPC-Talk nur bei passendem Clip. Bewegungsclips aus vorhandenen Sequenzen, echtes visuelles Animations-QA offen.
- Tatsächliche QA: JS-Syntax; AST 682 unveränderte, 44 geänderte, 37 hinzugefügte, 0 entfernte Top-Level-Deklarationen; 31/31 isolierte Tests. Raster: 6/6 Feuer, 18/18 Caches, 6/6 Abkürzungen mit korrekter Öffnungsseite, 21/21 Spawnpunkte. 53953 → 62836 erreichbare 0,5-m-Rasterzellen vor Öffnen. Keine FPS- oder echten Browser-/Gerätetests.
- Sicherung: kombinierter Update-Ordner auf Grundlage des bisherigen vollständigen GitHub-Ordners; keine Neuinstallation. Ältere Dateien nicht löschen. 0006 enthält nur neue/geänderte Laufzeitdateien und Dokumentation; keine Rohasset- oder Video-Duplikate.
- Nächste Priorität: live Playtest auf iPhone/PC, kritische Regressionen zuerst; dann richtige Animation-/Charakter- und Kampf-Abnahme. Kein pauschales weiteres Assetpaket.
- Verbindliche Begleitdateien: AOE_Asset-Inventar_v0.75.0.csv, Gebietsgestaltung, Roadmap, Art-Direction, Playtest-Status, QA, Versionsverlauf, Entscheidungen, Manifest.

## Historische Projektgrundlage (0005)
Vorherige Statusangaben historisch; die vorstehenden Angaben überschreiben nur Entwicklungs- und QA-Status. Kanon/Entscheidungen bleiben erhalten.

# Ashes of Eternity – Zentraler Projektindex | 0005
**19.12.2026 · v0.74.0 (Build 7400), World Refinement & Playtest RC.**
Ausgangsbasis: v0.73.0 von Jerry tatsächlich gespielt, mit gemeldeten Designmängeln. Nicht fehlerfrei freigegeben. Ältere bestätigte Rückfallbasis: v0.71.1. Baseline unverändert.
- Archivbestand: 18 lokal verfügbare ZIPs aus alten Sicherungen, AS 1–7, Audio, 0001, 0003, 0004 und kombinierter v0.73.0. SHA-256 und ZIP-Verzeichnisse im Archivnachweis. 0002 nicht separat erneut vorliegend; dessen Runtime und Vorgeschichte sind in v0.73.0/0004 erhalten. Vollständiger externer GitHub-Spielordner bleibt nicht übermittelt. Historische ZIPs nicht verändert.
- Original-Lore: alle 13 Kapitel der Lore Bible v1.1 von 17.12.2026 erneut gelesen: https://chatgpt.com/space/page_b5a6d87953ec81918ba331bef6f0bc36 . Lokaler Lesestand als Text in dieser Sicherung (keine Änderung des Kanons).
- Inventar: 8178 Zeilen, aus 8134 geprüften Vorinventarzeilen + fünf GLB-Runtime-Einträgen + 39 eingebetteten Materialderivaten. Quelle und Status der ausgewählten Altassets aktualisiert, Duplikate erhalten. Keine neuen Downloads; keine pauschale Lizenzfreigabe. Nicht sämtliche 8134 Altzeilen wurden diesmal einzeln neu gehasht.
- v0.74.0: 14 bestehende Zonen bearbeitet; Feuer, Materiallade-Reihenfolge, Kapellenwege, Grabstätten, Krypta, Garran-Vorfeld, Landschafts-/Straßenübergänge und Waffenmodell. Drei gewöhnliche Ritter-Waffen an vorhandenen Kapitel-II-Fundstellen. Keine neuen Regionen, Bossphasen, Fraktionen, Questschritte, Siegel oder Lore.
- SHA256 v0.73.0 index.html: `e57134c0f3569a52de2ecd9ef4a58800ce5ec17e3799b6ae42ce8f27da060f78`
- SHA256 v0.74.0 index.html: `ba51c23493d1836df87d3f476f93608e041283c744f247ec8320ddd45601977c`
- Tatsächliche QA: Node-Modulsyntax, Acorn-Vergleich (666 unveränderte Top-Level-Deklarationen, 36 geändert, 24 ergänzt, 0 entfernt), Blender-Quellmodellanalyse/Truhen-Reimport, isoliertes Raster Kapitel II (6/6 Feuer, 8/8 Caches, 4/4 Abkürzungen). Reale Shader/WebGL-, Bild-, Geräte-, Save- und Kampf-Abnahme fehlen.
- Verbindliche Begleitdateien: AOE_Asset-Inventar_v0.74.0.csv; AOE_Gebietsgestaltung_v0.74.0.md; AOE_Art_Direction_v0.74.0.md; AOE_Playtest_Fehlerliste_v0.74.0.md; AOE_Roadmap_v0.74.0.md; Entscheidungen_0005.md; Versionsverlauf_0005.md.
- Wiederherstellung: historische Originaldateien plus 0001–0005 in der Reihenfolge anwenden. Kombinierte Update-ZIP enthält alte Runtime-Delta-Assets und neue. Nicht Standalone; alle zuvor vorhandenen GitHub-Dateien erhalten. Ergänzung 0005 enthält nur neue/geänderte Laufzeitdateien und Dokumentation; keine Videos, keine erneuten Rohpakete.
- Nächste Freigabeschranke: echte Ingame-Abnahme dieser Version; danach Animation/Kampf/Gegner/HUD/Audio nach bisherigen Plänen. Nur echte Blocker begründen erneute Downloads.

## Historische Projektgrundlage (0004 und darin enthaltene Vorstände)
Frühere Statusangaben sind historisch; die vorstehenden aktuellen Angaben überschreiben nur den Versions-/QA-Status, nicht bestätigte Entscheidungen.
# ASHES OF ETERNITY – Zentraler Projektindex | 0004
19.12.2026. **Letzte bestätigte Version v0.71.1; jüngster Build v0.73.0 (RC, World Quality).** v0.72.0 bleibt unveränderte vorherige RC-Wiederherstellungsbasis.
- Alle 34 vorgesehene Gratispositionen durch vier neue ZIPs eingetroffen; Godot-Parallelformat und identische Tierpaket-Kopie zusätzlich. 2.615 innere Dateien, 133 Byte-Duplikat-Treffer; Inventar 8.134 Zeilen.
- Echt implementierter Weltpass in 14 Zonen, 43 importierte und weiterverwendete GLB-Dateien, 12 Materialkarten, 1 räumliches Wasser-Audio. 19 Quellpakete teilweise genutzt; übrige sind verfügbar, nicht blind integriert. 805 Kandidatenplatzierungen, bedingt und ohne Ingame-Sichtgarantie.
- Alle früheren bestätigten Lore- und Gameplayentscheidungen gelten weiter (Original-Lore v1.1 in 0002). Keine Animation-/Charakter-/Boss-/Siegel-Erweiterung. Schwerpunkt bestehende Welt, nicht neue Regionen. Keine manuelle Blender-Arbeit nötig.
- Tatsächlich geprüft: neue Archiv-/SHA256-Eingänge, GLB-Reimport, JS-Syntax, inverse Patch-Quellcodevergleich und Kapitel-II-Kollisionsraster 6/6 Feuer, 8/8 Caches, 4/4 Abkürzungen. Kein echter Browser-, Save-/iPhone-/FPS-Test. Regel: v0.71.1 bestätigt und Rückfallbasis weiter schützen.
- Aktuelle Referenzen: AOE_Asset-Inventar_v0.73.0.csv, v0.73.0_Entwicklungsbericht.md, AOE_Roadmap_v0.73.0.md, Quellcode_Regression_730.json, Kollisionsraster_730.json, Runtime_Asset_Herkunft_730.json. Vorherige Originaldokumente aus allen Ergänzungen verbindlich.
- Wiederherstellung: 12 alte Eingaben inkl. Basis-ZIPs, AS 1–3, Audio, Ergänzung 0001 und HTML; AS 4–7 separat, Ergänzungen 0002, 0003 und 0004. 0004 enthält ausschließlich neu veränderte Runtime/Docs; kombinierte Update-ZIP enthält nötige v0.72.0-Delta-Assets + v0.73.0. Keine Videos, keine Rohpakete wiederholt.
- Offene technische Hürde: vollständiger bisheriger GitHub-Spielordner nicht übermittelt. Vollständiger Laufzeittest vor Release notwendig. Nächste Ergänzung 0005 bei tatsächlich nächsten Änderungen.
---
## Historie und Planungsgrundlage 0003/0002
Vorige Statusangaben sind historischer Nachweis und werden durch obenstehende aktuelle Information ersetzt. Kanon unverändert.
# ASHES OF ETERNITY – Zentraler Projektindex | World Quality
**Stand:** 19.12.2026 · Ergänzung 0003 · Planung und Asset-Recherche; keine neue Spielversion. Letzte bestätigte Basis: v0.71.1. Neuester erstellter Stand: v0.72.0 The Dying World (RC, Laufzeitfreigabe offen).

## Aktueller Auftrag – Ergänzung 0003
- Vollständige Original-Lore v1.1 (13 Kapitel) erneut gelesen und frühere Gespräche abgeglichen. Bestätigt REG-001 Totenwacht und REG-002 Abtei mit sechs Teilbereichen. Spätere Regionen und Enden bleiben offen. Frühere Nutzerpräferenz: dunkler Wald, leuchtende stark gesättigte Blumen, nicht blassweiß; aktueller Auftrag: glaubwürdige Gärten, Landwirtschaft, vielfältige menschliche Lebensspuren, keine Farming-Mechanik festgelegt.
- Weltqualitätsauftrag gilt für **REG-001 und REG-002 vollständig**, nicht nur Pilgerweg oder Kapitel II. Kanonische Figuren/Fraktionen und spätere Questmotive sind berücksichtigt. Keine weiteren Regionen, Bosse, Siegel oder Lore-Fakten beschlossen.
- 34 neue, derzeit nicht gesichert vorhandene Beschaffungskandidaten geprüft (17 P1 Weltpass, 17 P2 Ergänzung). Keine bezahlten Varianten; Anbieterseiten/-Lizenzen und 0-Dollar-Auswahl soweit angeboten geprüft. Binärdateien nicht erhalten; Ultimate Crops Drive-Backend nicht verifiziert, Poly Pizza Alternative im Register. Kein Dateiimport, kein Spieltest, kein Spielcode-Update. Quellen und technische Grenzen im Beschaffungsregister.
- Inventar 5.423 Zeilen, davon 5.389 Altzeilen unverändert und 34 Beschaffungsplanzeilen (geplant/nicht vorhanden). Neu: insgesamt 39 geplant, 172 integriert bzw. nachgewiesen, 1.576 vorhanden ohne direkte Zuordnung, 1.694 Byte-Duplikate, 1.577 technisch nicht direkt geeignet / konvertierbare Quellen, 365 ungeklärt. Diese Zahlen sind keine 5.423 unterschiedlichen spielbaren Assets.
- Neuer verbindlicher Arbeitsablauf: Repo-Kopie/echte RC-Basisabnahme, Eingang der benötigten Gratisdateien, SHA-/Lizenz-/GLB-/LOD-Pipeline, gemeinsame Art-Direction, ein kontrolliert intern unterteiltes Weltupdate über beide Kapitel, echte QA und anschließend neue Spielversion + platzsparende Ergänzung. Keine Entwicklung vor Eingang (Nutzerauftrag).
- Neueste Dokumente: AOE_Downloadliste_World_Quality.html (interaktive Offline-Abhakliste), AOE_Weltqualitaet_Analyse_0003.md (Zonenmatrix & Befunde), AOE_Roadmap_World_Quality_0003.md, AOE_Beschaffungsregister_0003.md, AOE_Asset-Inventar_v0.72.0_Planung_0003.csv. Diese ergänzen bzw. aktualisieren die bisherigen Referenzen. Historische Meilensteine, alte bestätigte Entscheidungen und Artefakte bleiben erhalten.
- Wiederherstellung: Basisarchive + Ergänzung 0001 + Ergänzung 0002 + **AOE_Ergaenzung_0003_World_Quality_Planung.zip**. Diese 0003 enthält ausschließlich neue/geänderte Planungsdokumentation, aktualisierte kompakte Inventardatei, Prüfnachweis und Manifest; keine Binärassets oder Spielcode erneut. Nächste Ergänzungsnummer 0004, nach tatsächlich umgesetztem Update. Referenz-Hash analysis/build/index.html 673eb444ea495de2af5ec391c1ceab21495360c20f3a3e6c7cd77db4b8ca51e7.

---

## Historische Projektübernahme / Ergänzung 0002 (Stand bleibt als Nachweis erhalten)
Die folgenden Abschnitte beschreiben den bereits erfassten Altstand. Bei Widerspruch des Arbeitsablaufs gelten die oben genannte neue Planung und neue Roadmap. Die früheren bestätigten Lore-/Gameplay-Entscheidungen bleiben verbindlich.

## 1. Projekt-Wiederaufnahme: verifiziert
Die zwölf Dateien wurden unverändert materialisiert und alle Archive rekursiv gelesen. 75 Archive (73 ZIP, 1 RAR, 1 7z), keine Archivlesefehler. 5.153 Quell-, Container- und eingebettete Dateneinträge, 3.432 einzigartige Quell-Hashgruppen (inkl. Container/Begleitdateien; nicht gleichbedeutend mit einzigartigen Game Assets). 69 von 69 nicht bewusst ausgeschlossenen Einträgen des alten 80-Zeilen-SHA256-Manifests sind byteidentisch vorhanden; die übrigen 11 Videoaufnahmen wurden bewusst ausgeschlossen. Kein Verlust dieser 69 gesicherten Originaldateien nachgewiesen. Das ist keine Garantie für Vollständigkeit des gesamten GitHub-Repositories.
- 19 unterschiedliche HTML-Dateien (24 Vorkommen), alle JavaScript-Module/Skripte syntaktisch überprüft. Ältere Buildtitel ≠ Archivbezeichnung teilweise. Keine Umdeutung der Versionen.
- 35 überlieferte Referenzbilder/Arbeitsbilder einschließlich Duplikaten geprüft; historische Screens zeigen deutlich farbige Dächer, abrupte Wegkanten, Wiederholung, leere Flächen, geringe individuelle Architektur. FPS-Angaben in Bildern sind keine Benchmarks.
- 393 Audiovorkommen, 362 eindeutige Audioinhalte; alle 362 mit ffprobe-Metadaten erfolgreich gelesen. Kein Hörtest, Lizenz nicht pauschal bestätigt.
- Vollständige ursprüngliche Lore Bible v1.1 von Originalseite gelesen und in diesem Paket als Markdown bewahrt. Quelle: https://chatgpt.com/space/page_b5a6d87953ec81918ba331bef6f0bc36. Alt-Zusammenfassung und Original konsistent in den entscheidenden Spielregeln. Chronologie-Redaktionspunkt (Jahr 487 vs. Elaras „über fünf Jahrhunderte“) bleibt offen.
- Frühere Gespräche berücksichtigt: bestätigte Pages-URL https://jeremyotto1999-ops.github.io/ashes-of-eternity/; unter anderem Alte Testberichte (v0.52 Crash Kapelle/Laufanimation, v0.68 iPhone 34–39 FPS laut früherem Bericht) und Nutzerbestätigung: keine Teleportation nach Garrans Sieg. Nicht als neue Messwerte behandeln.
- Budget 0 €; Browser/PC/iPhone, GitHub Pages; Three.js r160 mit GLTFLoader, JS/HTML-Monolith mit eingebetteten Daten und externen Models/Audio; Blender für Assetpipeline. Keine Kosten, keine externen Downloads für dieses Update.

## 2. Lore, bestätigte Entscheidungen und Architektur
Verbindliche Details stehen in 01_Entscheidungen_und_Technik.md, Master_Development_Arbeitsregeln.md und Lore_Bible_v1.1_Originalseite.md. Kurzfassung:
- Vaelorn, Avaron rettet Elara gegen ihren Willen, Große Bindung unterbricht natürlichen Seelenkreislauf; Bruch Jahr 181, Fragmente 182, Spielbeginn 487. Orden der Letzten Ruhe, Ewige Krone, Verhülltes Konzil, Aschewanderer, Namenlose; keine rein gute/böse Fraktion.
- Ungebundener, vier Klassen; Seelen als sammelbare Lebenskraft, Ewigkeitsfragmente und Seelensiegel getrennt; Garran erster Boss **kein** Siegel, zweiter Boss erstes klassenspezifisches Siegel, spätere nur vorgesehene große Bosse, kein Farming/Handel, Siegel behalten.
- Maelis, Oren (Lysa/Gedenktafel/Krypta), Brenn; Garran bewahrt die letzte Pflicht, kein Teleport nach Sieg; Tor physisch und gespeichert. REG-001 Totenwacht; REG-002 Abtei der gebrochenen Gelübde mit sechs Teilbereichen. Namen des zweiten Bosses, NPCs und endgültige Handlung dort nicht bestätigt.
- Halboffene verflochtene Welt, natürliche Grenzen, Hinweise mit existierenden Belohnungen, Abkürzungen physisch/persistent/gegenseitig. Entwicklungsschnellreise frei, im Release nur entdeckte Feuer. Touch/Controller, Welt vor HUD, Hauptmenümusik default aus.
- Code-Bestandsaufnahme: ein HTML mit CSS/DOM, Modulscript, Four-Class-Controls, Save-Schema 1/localStorage, HUD/Pause/RPG/Inventar/Autoequip, Quests/Cache-IDs/Side-Enemies, Garran und älteren Legacy-Systemen, externen GLTF-Ladern/Audio-Pools, Preview-Level Kapitel II, DEV_MODE. Quellcode ist tatsächlich vorhanden; vollständiger Spieltest nicht erneut bestätigt. Mehrere historische Buildbezeichnungen in Quellcode und Legacy-Mechaniken erschweren Wartung.
- v0.72.0 hat keine Save-Schema-Änderung, keine neuen Lore-Fakten, keine neuen Klassen/Bosse/Siegel, keine Änderung der Garran-Tor-/Kampf-/Loot-Kernfunktionen. Entwickelte Weltpass-Änderungen siehe Entwicklungsbericht.

## 3. Ehrliche Schwächenpriorität
| Prio | Schwäche / Befund | Entscheidung |
|---|---|---|
| P0 | Repository/Runtime-Abhängigkeit fehlt im Upload; 173 Kandidaten aus Code, davon 144 nicht gleichnamig nachweisbar, 14 nur Namenskandidaten. Tatsächlicher Live-Deploy unbekannt. | Vollständigen bisherigen Ordner als Grundlage verwenden, erforderliche Requests prüfen; keine Standalone- oder Veröffentlichungsgarantie. |
| P0 | Keine reale WebGL-/iPhone-Abnahme des neuen Builds: lokales Chromium-Binary fehlt, CDN und Live-URL aus Arbeitsumgebung nicht erreichbar. | In isolierter Testkopie testen, Rückfallbasis bewahren; bis tatsächlicher Abnahme RC. |
| P1 | Kapitel II gestalterisch heterogen/leer; harte Wege, bunte Häuser und monotone Ruinen; vier physische Verbindungen nicht ausreichend getestet. | In v0.72.0 Material-/Terrain-/Prop-/Lichtpass und zwei blockierte Anläufe im Raster korrigiert; Art-Direction/Wegezeit/echte Gewölbe weiterhin offen. |
| P1 | Monolith ~16,78 MB v0.71.1, eingebettete Geometrie/Texturen, externe Assets, Legacy-Code. | Erst Regressionssicherung, dann schrittweise Assetpipeline/Module; keine riskante Komplettrefaktorierung. Neue v0.72.0 Assets getrennt im Ordner, Bedarfsloading. |
| P1 | Fehlende Mobilmesswerte, riskante Rohmodelle, kein verlässliches LOD-/Texturbudget, Audio-Lizenzlücken. | 512/1024-Ableitungen, gemeinsame Texturen, Profiling, Lizenzen vor Hosting, keine massiven Figuren roh. |
| P1 | Ungeklärte Kobold-Sterbestimme, Quest-/Belohnungs- und Save-Regressionen. | Enger Soundzweig geändert, Hörtest; Oren/Lysa, Kapellen-Hinweis, Siegelstein, Tor und Saves zielgerichtet prüfen. |
| P2 | Kapitel II ist Weltbau-Preview, keine fertigen Gegner-/NPC-/Boss-Systeme. | Qualität von Welt und Stabilität zuerst, danach Gegner, Lore, Boss und Progression. Keine voreilige Bosswahl. |

## 4. Asset-Bestand als verbindlicher Suchraum
Das CSV ist vollständig auf Dateiebene für die zwölf Quellen inklusive verschachtelter Archive; Status ist nachweisbasiert und bei dynamischen/konvertierten Assets bewusst vorsichtig. Es umfasst 5.389 Inventarzeilen (inkl. neuer Code-Datensätze, Ableitungen, externen Referenzkandidaten und Planung). Die Kategorien:
- 172 integriert bzw. Code-/Quellen-/Ableitungsnachweis
- 1.576 vorhanden ohne eindeutige direkte Integration
- 5 geplant / endgültig noch nicht vorhanden
- 1.694 Byte-Duplikat-Einträge
- 1.577 Quellformate oder nicht direkt geeignete Rohdateien (keine Qualitätsabwertung)
- 365 Status noch ungeklärt (inkl. Begleitdateien, Archive und Referenzkandidaten)

Die Zahlen sind **Datei-/Inventarzeilen**, nicht 1:1 einzelne Modelle. Ein Assetpaket kann mehrere Formate und Duplikate enthalten. Originale bleiben unangetastet. Exakte Quellen, Bytes, SHA-256, Formate, GLTF-/GLB-Triangles/Clips, Bildabmessungen, Lizenzstatus/Beleg, Audio-Metadaten und Zuordnung im Asset-Inventar_v0.72.0.csv. Detaillierte GLTF-Quellen für neue Props/Materialien in v0.72.0_Asset-Herkunft.json. Lizenzregister enthält Originaltexte der Archive.
Große Modelle: Knight 171,5 MiB / 533k Tris und 313 Clips; Void Nemesis 101,6 MiB / ~1,99 Mio Tris, Hell Nemesis 94,5 MiB / ~1,86 Mio Tris; die letzten ohne Animationsclips. Keine direkte mobile Integration. Graveyard / Dungeon Characters Raw-Redistribution-Rechte gesondert klären. Vor allem Village MegaKit, Modular Ruins, Fantasy Props und Poly Haven als effiziente Quelle für Weltbau verwenden. Alle alten und neuen Bestandspakete prüfen, keine erneuten Downloads aus Bequemlichkeit.

## 5. Versionen / QA
Versionsinventar_SHA256.json ist die verlässliche Dateiliste; 02_Versionsverlauf.md bewahrt historische Angaben. v0.72.0 enthält neun Materialsätze (27 Runtime-Bilder), neun GLTF-Modelle mit referenzierten BIN- und Trim-Texturen, geänderte Weltgeometrie-/Visualisierung im HTML. Browser-/iPhone-/Hörtest **offen**, JavaScript-Syntax bestätigt, GLTF Import in Blender verifiziert, isolierter Struktur-/Rastervergleich 6/6 Feuer, 8/8 Caches, 4/4 Tore + fünf konservative neue Prop-Collider. Kein gemessener FPS-Wert. Ausgabe-/Dateihashes in Buildmanifest. QA und Changelog in v0.72.0_Entwicklungsbericht.md.
Nächster Schritt: tatsächliche Laufzeitprüfung der Kopie und Stabilisierung v0.72.1 bei Fehlern. Anschließend Pilgerweg/Siedlung als Referenzbereich fertigstellen, durchgehender Aquädukt, echte Abtei/Gewölbe/Heiligtum; Gegner erst nach Weltabnahme. Roadmap.md mit Prioritäten/Abhängigkeiten/Kriterien; 03_Offene_Aufgaben.md ist die laufende Aufgabenliste.

## 6. Wiederherstellungskette
Die **Quellenmanifest_SHA256.json** identifiziert alle aktuellen Uploads:
1. AOE_Backup_01_Dokumentation_und_Spielversionen_1(1).zip
2. AOE_Backup_01_Dokumentation_und_Spielversionen_2(1).zip
3. AOE_Backup_02_Assets_1(1).zip
4. AOE_Backup_02_Assets_2(1).zip
5. AOE_Backup_02_Assets_3(1).zip
6. AOE_Backup_04_Bilder_und_Arbeitsmaterial_1(1).zip
7. AOE_Ergaenzung_0001_v0.71.1_Sicherungsstandard(1).zip (nur aktualisierte Dokumentation; bekannte Basis 0.71.1)
8. index(20261219-021358).html (v0.71.1, bytegleich mit Archiv)
9. AOE AS 1.zip, AOE AS 2.zip, AOE AS 3.zip, Audio.zip – zusätzlicher Gesamtbestand; nicht fusionieren oder löschen, Herkunft behalten.
10. AOE_Ergaenzung_0002_v0.72.0.zip: Dokumentation, neue Spielversion unter Originaldateien/aoe_v0720, neue/geänderte Runtime-Dateien; Versions-/Assetinventar, Roadmap, Entscheidungen, Lore-Originalseite, QA-/Herkunftsbelege. Keine Originalarchive/Bilder/Videos erneut gepackt. Separate Update-ZIP enthält dasselbe Spielverzeichnis für direkte schnelle Integration. Beide getrennt aufbewahren; nicht doppelt in Repo kopieren.
11. In einem späteren Chat zuerst diesen Index, Roadmap, Entscheidungen, Lore und Inventar lesen, dann aktuelle Version + Quellmanifest identifizieren. Neue Ergänzungen hochzählen (0003 usw.). Vor Änderung letzte bestätigte Basis prüfen und wiederherstellbar halten.

**Wesentliche echte Lücken:** Vollständiger aktueller GitHub-Ordner mit Assetpfaden und Branch/Commit-Historie, Gerätesaves des Nutzers, aktuelle Live-Version, vollständiger alter Chatverlauf, alle ursprünglichen Konzeptbilder/Karten, ältere nicht in den Uploads liegende Builds (vor allem v0.55.5), detaillierte historische Changelogs, echte Shader-/Spiel-/Performance-/Hörtests. Zwei Video-Backup-Archive und 11 Videos ausdrücklich bewusst nicht erwartet.
