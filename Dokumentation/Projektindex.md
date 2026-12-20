# Projektindex 0010 · 20.12.2026
Ashes of Eternity · The First Soul Seals · v0.79.0 RC · Build 7900 · privater Testkandidat

## Versionsfolge
- Basissicherung v0.71.1 und ältere Ergänzungen getrennt aufbewahren. 7600 brachte unter anderem Jorin und die Seitenrouten, 7700 führte die Tierwelt weiter.
- 7800 RC „Blut und Gelübde“ ist die geprüfte Eingabedatei. Saren, getrennte Spielstände, Änderung an Jorin und erste Konfrontation mit Seelenhunger. Der Nutzerauftrag zur Umsetzung von G1 und S1 samt Hauptboss löst das frühere Zurückstellen für diesen Abschnitt ab.
- 7900 Zwischenstand A war eine Rückfallkopie. Der aktuelle RC ersetzt ihn vollständig. Neue Figuren, vier Bewegungsdatensätze, Ilar, beide Siegel, Rückkehrfrist, freie Kamerasicht. Keine Änderung der Gebietsfolge. Keine Spielerabnahme vorausgesetzt.
- Bezugspunkte sind das Seelensiegel-Sichtbuch G1/S1 und die Originalseite https://chatgpt.com/space/page_b5a6d87953ec81918ba331bef6f0bc36 in der archivierten Fassung v1.1. Die Kopie Lore_Bible_v1.1_Originalseite.md bleibt unverändert. Neue Inhalte stehen in Lore_Ergaenzung_0010.md.

## Wo steht was?
- Einstieg, GitHub und Übergabe in AOE_Uebergabe_7900.md. Sicherung in Wiederherstellung.md und Manifest_SHA256_0010.json.
- Mechaniken, offene Punkte und Prüfstatus in Aenderungen_und_Playtest.md, Roadmap.md und QA.md. Jorins Lösung aus 7800 bleibt gültig.
- Inventar in AOE_Asset-Inventar_v0.79.0.csv, Kennzahlen in Inventar_Statistik.json. Quellen in CREDITS_v0790.md und den früheren Nachweisen im Spielstamm.
- Originaler Arenaentwurf sowie inszenierte WebGL-Ansichten in Bilder. Testprotokolle in QA. Werkzeuge enthält Prüfskripte. Keine Werkzeuge für das Spielen erforderlich.

## Technische Übergabe
index.html ist das ausführbare ES-Modul. Lokales Three.js unter engine, Erweiterungen unter assets/790. actor79 lädt Körper, gemeinsame Waffen und kompakte Bewegungen, dress79 montiert das gewählte Rig. abbey79 und hitIlar79 verwalten den Kampf. Das Gegnerobjekt hängt nur zeitweise in sideEnemies. Reguläre Kapitel-KI und Standardbeute überspringen Ilar. tick79, cast780 und impact780 teilen sich den vorhandenen Ablauf. Menü über showRpg und das Dialogsystem say760. Das HUD bezieht seine Beschriftungen aus bloodHud780 und update.

Schema 1 und aoe780.slot.* bleiben kompatibel angelegt. found700 enthält ilar.79 für den Sieg und wear79.0 oder wear79.4 für die Form. Die Freischaltung gilt je Reise. Alte Klassen 1–3 bleiben ladbar, erhalten keine erfundene Verwandlung. Spätere Siegel benötigen eigene Bosskennung, Klassenprofil und aktive Auswahl pro Reise. Keine zukünftigen Freischaltungen eingebaut. Vor Erweiterung das einzelne Aktiv-Flag in eine gegenseitig ausschließende Auswahl migrieren.
