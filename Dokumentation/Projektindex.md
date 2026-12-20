# Ashes of Eternity · Der Nachhall
v0.80.0 RC · Build 8000 · 20. Dezember 2026 · privater Testkandidat

## Versionsfolge und Arbeitsstand

Die Basissicherung v0.71.1 sowie die früheren Ergänzungen bleiben unverändert. 7600 brachte Jorin und Seitenwege, 7700 die Tierwelt, 7800 Saren und eigene Speicherplätze. 7900 führte Ilar und das erste Klassensiegel ein. Die 426 Dateien der Distribution 7900 wurden anhand des Manifests vor dem Umbau und erneut beim Erzeugen von 0011 geprüft.

- A isolierte den Fehler am Rand der Abtei. Die frühe Sicherung A ist durch diesen Stand abgelöst.
- B vereinte Bewegungen, Chor, Gegenangriffe, Inszenierung und Klang. Die alte Wandprüfung am entfernten Sockel wurde überprüft.
- C ergänzte die physische Rückwand mit Seitendurchlass, Kollisionsprüfung und Tests mit 7900-Spielstand.
- D bündelt gleiche Chormodelle und nutzt das vorhandene Spielerlicht beim Wechsel. Nur D als 8000 RC installieren. Zwischenstände sind intern abgelegt und für die Wiederherstellung des Endstands entbehrlich.

## Orientierung

| Inhalt | Dokument |
|---|---|
| Installation, Wiederherstellung, nächste Sitzung | AOE_Uebergabe_8000.md |
| Entscheidungen, Restarbeiten | Roadmap.md und Aenderungen.md |
| Weltgeschichte | Lore_Bible_v1.1_Originalseite.md, Lore_Ergaenzung_0010.md, Lore_Ergaenzung_0011.md |
| Quellen, Lizenzen und Bedarf | Asset_Pruefung.md, AOE_Asset-Inventar_v0.80.0.csv, CREDITS im Spielordner |
| Dateien und Integrität | Manifest_SHA256_0011.json und Werkzeuge/verify.py |
| Funktion, Kampfbalance und Leistung | QA.md, QA und Werkzeuge |

Spielkern ist weiterhin index.html als ES-Modul mit lokalen Three.js-Dateien, Web Audio, GLB-Modellen und getrennten Browser-Slots. Keine Änderung der Schlüssel aoe780.slot.*. Das Spiel speichert die Prägung und aktive Gestalt im jeweiligen Charakter. Ein Wechsel des Geräts oder der Webadresse überträgt keinen Spielstand. Zusätzliche Abhängigkeiten für das Spiel und neue kostenpflichtige Dienste entfallen.
