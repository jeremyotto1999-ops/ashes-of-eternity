# Assets für den Friedhof

Stand: 24.12.2026 · passend zu Spielversion v0.82.0 RC (Build 8200)

Der Asset-Ordner wurde nur gelesen. Nichts wurde dort geändert, und nichts wurde ins Spiel eingebaut.

## So liest du die Tabellen

- **Dateipfad:** Alle Pfade beginnen in `Desktop\Ashes of Eternity - Assets\`. Ein Pfeil `→` bedeutet: Die Datei steckt in diesem ZIP.
- **Größe:** Größe der entpackten Datei. Bei `.gltf` ist die zugehörige `.bin` mitgezählt, die Texturen kommen dazu.
- **Dreiecke:** Direkt aus den Modelldateien gezählt. Je weniger, desto flüssiger läuft es auf dem iPhone.
- **Lizenz:** „Belegt“ heißt: Der Nachweis liegt im Asset-Ordner, im selben Paket oder in der Datei selbst. „Unbekannt“ heißt nicht verboten, sondern: In der Datei steht kein Nachweis.
- Das Aussehen habe ich nur beim Paket „Graveyard & Haunted Nature“ anhand der Vorschaubilder geprüft. Alles andere ist nach Name, Paketbeschreibung und Messwerten ausgewählt. Sounds habe ich nicht angehört.

## Meine Empfehlung

Zuerst diese Dateien nehmen. Sie sind CC0 belegt und haben wenige Dreiecke:

1. **Liegen schon ungenutzt im Spielordner:** `grave-cross.glb` (1.900 Dreiecke, 370 KB), `grave-ledger.glb` (1.500, 352 KB) und `grave-round.glb` (1.500, 155 KB). In allen drei Dateien steht „CC0 1.0, https://tevy.dev“. Alle drei sind komprimiert (Meshopt und KTX2) und brauchen den Lader, den das Spiel schon für `quest664/stele.glb` benutzt.
2. **Seahill Dungeon:** offener Sarkophag, geschlossener Sarg, Skelett, Grube, zerbrochene Platte.
3. **Avramania:** Grabzeichen, Steinmauer, Wegweiser.
4. **Quaternius Ruins:** tote Bäume, kaputte und überwucherte Mauern. Diese liegen nur als FBX, OBJ und BLEND vor und müssen für das Spiel in GLB umgewandelt werden.
5. **Sounds:** AustralWaves (Wind, Feuer) und Kenney (Graben, Glocke, Türen).

**Vorsicht beim schönsten Paket:** „Graveyard & Haunted Nature“ passt optisch am besten. Seine Lizenz verbietet aber, die rohen Modelldateien weiterzugeben. In einem öffentlichen GitHub-Repository kann sie jeder herunterladen. Deshalb dort nicht hochladen, solange der Anbieter (Akuyzer) das nicht erlaubt hat.

## 1. Modelle mit klarer, freier Lizenz (CC0)

### Seahill Dungeon

Nachweis: `LICENSE.txt` und `README.txt` im ZIP.

| Modell | Dateipfad | Größe | Dreiecke | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Sarg, geschlossen | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/coffin.glb` | 102 KB | 268 | CC0 (belegt) | Offene Gräber, Krypta |
| Sarg, offen | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/coffin_open.glb` | 107 KB | 338 | CC0 (belegt) | Steckt als `coffin.glb` schon im Spiel |
| Sarkophag | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/sarcophagus.glb` | 102 KB | 272 | CC0 (belegt) | Schon im Spiel |
| Sarkophag, offen | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/sarcophagus_open.glb` | 110 KB | 388 | CC0 (belegt) | Gute Abwechslung zum vorhandenen |
| Skelett (Deko) | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/skeleton.glb` | 156 KB | 1.052 | CC0 (belegt) | Grabbeigabe, keine Animation |
| Knochenhaufen | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/bone_pile.glb` | 133 KB | 692 | CC0 (belegt) | Schon im Spiel |
| Grabnische | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/wall_niche.glb` | 139 KB | 812 | CC0 (belegt) | Schon im Spiel; ideal für die Krypta |
| Kleine Nische | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/wall_niche_small.glb` | 117 KB | 492 | CC0 (belegt) | Kerzen, Urnen |
| Urne | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/urn.glb` | 450 KB | 5.232 | CC0 (belegt) | Schon im Spiel (dort auf 3.000 verkleinert) |
| Kerzen | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/candles.glb` | 109 KB | 868 | CC0 (belegt) | Schon im Spiel (Heiligtum) |
| Altar | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/altar.glb` | 93 KB | 130 | CC0 (belegt) | Schon im Spiel (Heiligtum) |
| Grube, 1 m tief | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/floor_pit.glb` | 100 KB | 236 | CC0 (belegt) | Ausgehobenes Grab |
| Zerbrochene Platte | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/slab_broken.glb` | 88 KB | 58 | CC0 (belegt) | Kaputte Grabplatten |
| Schutthaufen | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/rubble.glb` | 103 KB | 286 | CC0 (belegt) | An Mauern und Gräbern |
| Abgebrochene Säule | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/pillar_broken.glb` | 114 KB | 436 | CC0 (belegt) | Schon im Spiel |
| Eingestürzter Bogen | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/wall_arch_broken.glb` | 138 KB | 780 | CC0 (belegt) | Ruine am Wegrand |
| Fallgitter | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/portcullis.glb` | 117 KB | 484 | CC0 (belegt) | Krypta oder Osttor |
| Laternenpfahl | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/lantern_post.glb` | 96 KB | 166 | CC0 (belegt) | Weg beleuchten |
| Bodenplatte mit Moos | `seahill-dungeons-complete.zip → Seahill_Dungeon_Complete/Models/GLB/floor_moss.glb` | 96 KB | 182 | CC0 (belegt) | Krypta, Kapellenvorplatz |

### Avramania Props, Tools & Fencing

Nachweis: `License.txt` im ZIP. Der Anbieter bittet nur darum, nicht das ganze Paket neu hochzuladen.

| Modell | Dateipfad | Größe | Dreiecke | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Grabstein | `Props_Tools_Fencing_Free.zip → Props_Tools_Fencing/glTF/mdvl_props_tombstone_01.glb` | 23 KB | 304 | CC0 (belegt) | Schon im Spiel |
| Einfaches Grabzeichen | `Props_Tools_Fencing_Free.zip → Props_Tools_Fencing/glTF/mdvl_props_grave_marker_01.glb` | 38 KB | 340 | CC0 (belegt) | Armengräber, noch nicht im Spiel |
| Niedrige Steinmauer | `Props_Tools_Fencing_Free.zip → Props_Tools_Fencing/glTF/mdvl_props_wall_stone_01.glb` | 59 KB | 792 | CC0 (belegt) | Friedhofsmauer |
| Holzzaun | `Props_Tools_Fencing_Free.zip → Props_Tools_Fencing/glTF/mdvl_props_fence_wood_01.glb` | 21 KB | 264 | CC0 (belegt) | Im Spiel, aber nur in der Pilgersiedlung |
| Schaufel | `Props_Tools_Fencing_Free.zip → Props_Tools_Fencing/glTF/mdvl_props_shovel_01.glb` | 27 KB | 368 | CC0 (belegt) | Schon im Spiel |
| Schubkarre | `Props_Tools_Fencing_Free.zip → Props_Tools_Fencing/glTF/mdvl_props_wheelbarrow_01.glb` | 127 KB | 1.736 | CC0 (belegt) | Schon im Spiel |
| Wegweiser | `Props_Tools_Fencing_Free.zip → Props_Tools_Fencing/glTF/mdvl_props_signpost_01.glb` | 16 KB | 192 | CC0 (belegt) | Eingang, Abzweig zur Kapelle |

### Quaternius Ultimate Modular Ruins

Nachweis: `License.txt` im ZIP. Das Paket liegt zweimal im Ordner, mit denselben Inhalten und unterschiedlichem Datum im Namen.

| Modell | Dateipfad | Größe | Dreiecke | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Toter Baum 1 | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/DeadTree_1.fbx` | 29 KB | 444 | CC0 (belegt) | Sehr sparsam |
| Toter Baum 2 | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/DeadTree_2.fbx` | 31 KB | 516 | CC0 (belegt) | Sehr sparsam |
| Toter Baum 3 | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/DeadTree_3.fbx` | 60 KB | 1.392 | CC0 (belegt) | Etwas feiner |
| Kaputte Mauer | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/Wall_Broken.fbx` | 31 KB | 976 | CC0 (belegt) | Friedhofsmauer |
| Überwucherte Mauer | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/Wall_Overgrown.fbx` | 48 KB | 1.370 | CC0 (belegt) | Friedhofsmauer |
| Gotischer Bogen | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/Arch_Gothic.fbx` | 74 KB | 2.904 | CC0 (belegt) | Tor oder Durchgang |
| Schädel | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/Skull.fbx` | 27 KB | 426 | CC0 (belegt) | Statt des schweren `human-skull.glb` |
| Kerzengruppe | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/Candles_1.fbx` | 35 KB | 844 | CC0 (belegt) | Grablichter |
| Hirschstatue | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/Statue_Stag.fbx` | 118 KB | 4.042 | CC0 (belegt) | Bezug zum Hirsch in Kapitel II |
| Falltür | `Ultimate Modular Ruins Pack - Aug 2021-20261216T233030Z-1-001.zip → Ultimate Modular Ruins Pack - Aug 2021/FBX/Trapdoor.fbx` | 27 KB | 506 | CC0 (belegt) | Zugang zur Krypta |

### Weitere Quaternius-Pakete

Nachweis: `License_Standard.txt` in den drei MegaKits. „CC0 (indirekt)“: Im GLB-ZIP fehlt der Lizenztext, er liegt aber im Schwesterpaket `Medieval Village Pack - Dec 2020-…zip`.

| Modell | Dateipfad | Größe | Dreiecke | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Verzierter Eisenzaun | `Medieval Village MegaKit[Standard].zip → Medieval Village MegaKit[Standard]/glTF/Prop_MetalFence_Ornament.gltf` | 153 KB + Texturen | 3.988 | CC0 (belegt) | Schon im Spiel (2 Stück) |
| Einfacher Eisenzaun | `Medieval Village MegaKit[Standard].zip → Medieval Village MegaKit[Standard]/glTF/Prop_MetalFence_Simple.gltf` | 106 KB + Texturen | 2.744 | CC0 (belegt) | Gleicher Stil, weniger Dreiecke |
| Efeu 1 | `Medieval Village MegaKit[Standard].zip → Medieval Village MegaKit[Standard]/glTF/Prop_Vine1.gltf` | 8 KB + Texturen | 82 | CC0 (belegt) | Liegt in `environment52`, wird aber nicht geladen |
| Efeu 4 | `Medieval Village MegaKit[Standard].zip → Medieval Village MegaKit[Standard]/glTF/Prop_Vine4.gltf` | 4 KB + Texturen | 31 | CC0 (belegt) | Liegt in `environment52`, wird aber nicht geladen |
| Kerze | `Fantasy Props MegaKit[Standard].zip → Exports/glTF/Candle_1.gltf` | 8 KB + Texturen | 212 | CC0 (belegt) | Grablicht |
| Kerzenständer | `Fantasy Props MegaKit[Standard].zip → Exports/glTF/CandleStick_Stand.gltf` | 231 KB + Texturen | 5.738 | CC0 (belegt) | Kapelle, sparsam einsetzen |
| Wandlaterne | `Fantasy Props MegaKit[Standard].zip → Exports/glTF/Lantern_Wall.gltf` | 122 KB + Texturen | 2.822 | CC0 (belegt) | Daraus entstand `weglicht.glb` |
| Zerbrochene Vase | `Fantasy Props MegaKit[Standard].zip → Exports/glTF/Vase_Rubble_Medium.gltf` | 88 KB + Texturen | 1.113 | CC0 (belegt) | Schon im Spiel |
| Kettenrolle | `Fantasy Props MegaKit[Standard].zip → Exports/glTF/Chain_Coil.gltf` | 196 KB + Texturen | 3.744 | CC0 (belegt) | Krypta |
| Toter Baum 2 | `Stylized Nature MegaKit[Standard].zip → glTF/DeadTree_2.gltf` | 456 KB + Texturen | 6.557 | CC0 (belegt) | Gleiche Dreieckszahl wie im `dead-trees.glb` |
| Toter Baum 5 | `Stylized Nature MegaKit[Standard].zip → glTF/DeadTree_5.gltf` | 396 KB + Texturen | 5.648 | CC0 (belegt) | Gleiche Dreieckszahl wie im `dead-trees.glb` |
| Verdrehter Baum | `Stylized Nature MegaKit[Standard].zip → glTF/TwistedTree_1.gltf` | 736 KB + Texturen | 9.564 | CC0 (belegt) | Nur einzeln als Blickfang |
| Farn | `Stylized Nature MegaKit[Standard].zip → glTF/Fern_1.gltf` | 14 KB + Texturen | 288 | CC0 (belegt) | 288 Dreiecke, wie der Farn im Spiel |
| Hohes Gras | `Stylized Nature MegaKit[Standard].zip → glTF/Grass_Wispy_Tall.gltf` | 32 KB + Texturen | 622 | CC0 (belegt) | Zwischen den Gräbern |
| Pilze | `Stylized Nature MegaKit[Standard].zip → glTF/Mushroom_Common.gltf` | 25 KB + Texturen | 880 | CC0 (belegt) | Feuchte Ecken |
| Steinweg | `Stylized Nature MegaKit[Standard].zip → glTF/RockPath_Round_Wide.gltf` | 250 KB + Texturen | 3.500 | CC0 (belegt) | Seitenwege |
| Glocke | `Medieval Village Pack-glb.zip → Bell.glb` | 20 KB | 779 | CC0 (indirekt) | Schon im Spiel (Heiligtum) |
| Glockenturm | `Medieval Village Pack-glb.zip → Bell Tower.glb` | 728 KB | 11.799 | CC0 (indirekt) | Groß; Lizenztext fehlt in diesem ZIP |

### Gothic-Like Structures (loafbrr)

Nachweis: `README.txt` im ZIP. Es gibt 378 Einzelteile als FBX. Das große Gesamtmodell `GothicLikeStructures.glb` hat 3,5 Millionen Dreiecke und darf nicht direkt ins Spiel.

| Modell | Dateipfad | Größe | Dreiecke | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Bauwerk A | `GothicLikeStructures_blend_gltf_fbx.zip → fbx/structures/Structure_A.fbx` | 64 KB | 1.018 | CC0 (belegt) | Aus der Ferne |
| Bauwerk H | `GothicLikeStructures_blend_gltf_fbx.zip → fbx/structures/Structure_H.fbx` | 73 KB | 1.223 | CC0 (belegt) | Aus der Ferne |
| Steingeländer | `GothicLikeStructures_blend_gltf_fbx.zip → fbx/floors/GuardRail_A.fbx` | 37 KB | 944 | CC0 (belegt) | Kapelle, Vorplatz |
| Türrahmen | `GothicLikeStructures_blend_gltf_fbx.zip → fbx/doors/Door_A_Frame.fbx` | 39 KB | 638 | CC0 (belegt) | Kryptaeingang |
| Strebepfeiler | `GothicLikeStructures_blend_gltf_fbx.zip → fbx/posts/Buttress_A.fbx` | 31 KB | 128 | CC0 (belegt) | Kapellenwand |
| Rosettenfenster | `GothicLikeStructures_blend_gltf_fbx.zip → fbx/window/Wall_Window_Rose.fbx` | 78 KB | 2.028 | CC0 (belegt) | Kapelle |
| Ganze Kirche | `GothicLikeStructures_blend_gltf_fbx.zip → fbx/structures/Church_B.fbx` | 4,6 MB | 228.707 | CC0 (belegt) | **Zu schwer** für das iPhone |

## 2. Graveyard & Haunted Nature (eingeschränkte Lizenz)

**E1:** Laut `README.txt` im ZIP ist die Nutzung in privaten und kommerziellen Spielen erlaubt. Verboten ist, die rohen Modelldateien weiterzuverkaufen oder weiterzugeben. Die Modelle wurden mit KI (Tripo3D) erzeugt.

Jedes Modell hat 12.000 bis 15.000 Dreiecke. Für viele Grabsteine ist das zu viel, für einzelne Blickfänge geht es. Nicht aufgeführt sind Birke, Herbstbaum, Gänseblümchen, Maschendraht und der zweite Holzzaun, weil sie nicht zur Stimmung passen.

| Modell | Dateipfad | Größe | Dreiecke | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Keltisches Kreuz | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/celtic_cross_gravestone.glb` | 2,1 MB | 14.457 | Eingeschränkt (E1) | Passt optisch am besten |
| Alter Grabstein | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/stone_tombstone.glb` | 3,2 MB | 13.784 | Eingeschränkt (E1) | Passt sehr gut |
| Holzkreuz | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/weathered_cross.glb` | 2,6 MB | 13.824 | Eingeschränkt (E1) | Passt sehr gut |
| Gesprungene Steinplatte | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/cracked_stone_monolith.glb` | 1,3 MB | 14.507 | Eingeschränkt (E1) | Passt sehr gut |
| Engelsstatue | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/angel_statue.glb` | 2,3 MB | 14.503 | Eingeschränkt (E1) | Blickfang an der Kapelle |
| Mausoleum | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/stone_mausoleum.glb` | 2,4 MB | 12.485 | Eingeschränkt (E1) | Wirkt bläulich und etwas comichaft |
| Offenes Grab mit Schaufel | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/digging_pit.glb` | 2,7 MB | 14.232 | Eingeschränkt (E1) | Passt sehr gut |
| Verziertes Eisentor | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/ornate_iron_gate.glb` | 2,6 MB | 13.631 | Eingeschränkt (E1) | Friedhofseingang |
| Eisenzaun mit Pfosten | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/rusted_iron_gate.glb` | 2,8 MB | 12.586 | Eingeschränkt (E1) | Heißt Tor, zeigt aber einen Zaun |
| Steinmauer | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/stone_wall.glb` | 3,3 MB | 14.048 | Eingeschränkt (E1) | Friedhofsmauer |
| Kahler Baum | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/barren_tree.glb` | 2,5 MB | 14.116 | Eingeschränkt (E1) | Passt sehr gut |
| Dornengestrüpp | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/tangled_branch_shrub.glb` | 2,7 MB | 14.129 | Eingeschränkt (E1) | Passt gut |
| Toter Ast | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/dead_tree_branch.glb` | 2,6 MB | 14.046 | Eingeschränkt (E1) | Passt gut |
| Baumstumpf mit Pilzen | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/tree_stump.glb` | 2,0 MB | 14.227 | Eingeschränkt (E1) | Passt |
| Moosige Felsen | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/rock_pile.glb` | 3,3 MB | 13.972 | Eingeschränkt (E1) | Passt |
| Alter Holzzaun | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/weathered_wooden_fence.glb` | 3,8 MB | 12.900 | Eingeschränkt (E1) | Hell, müsste dunkler werden |
| Trauerweide | `graveyard-haunted-nature-free-glb-fbx.zip → GLB/weeping_willow_tree.glb` | 2,4 MB | 13.505 | Eingeschränkt (E1) | Eher bunt und comichaft |

## 3. Einzelne Modelle

| Modell | Dateipfad | Größe | Dreiecke | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Runder Grabstein (tevy.dev) | `lod0.glb` | 155 KB | 1.500 | CC0 (belegt) | Identisch mit `grave-round.glb` und `quest664/stele.glb` im Spiel |
| Steinkapelle, komprimiert | `stone-chapel-v2-lod0.glb` | 2,4 MB | 16.802 | CC0 (belegt) | Das Spiel nutzt bereits `chapel_gameplay01.glb` |
| Steinkapelle, bearbeitbar | `stone-chapel-blender.glb` | 3,3 MB | 16.802 | CC0 (belegt) | Zum Umbauen in Blender |
| Knochenhaufen (vinish.dev) | `bone-pile.glb` | 4,2 MB | 127.163 | CC BY 4.0 (belegt) | **Zu schwer**, erst stark verkleinern |
| Schädel (vinish.dev) | `human-skull.glb` | 2,0 MB | 46.512 | CC BY 4.0 (belegt) | **Zu schwer**, erst stark verkleinern |
| Stelenritter (Muru) | `stelae_knight.glb` | 12,1 MB | 20.060 | CC BY 4.0 (belegt) | 1 Animation; möglicher Wächter |
| Skelettkrieger (Arsyuta777) | `skeleton_warrior_-_animated_low-poly_enemy.glb` | 1,2 MB | 7.172 | CC BY 4.0 (belegt) | 3 Animationen; sparsamer Gegner |
| 5 tote Bäume | `dead-trees.glb` | 12,1 MB | 29.878 | Unbekannt (U2) | Kleinere Fassung schon im Spiel |
| Stehender toter Baum | `standing-dead-512.glb` | 2,5 MB | 29.855 | Unbekannt | Viele Dreiecke für einen Baum |
| Baumstumpf | `tree-stump.glb` | 1,1 MB | 19.399 | Unbekannt (U3) | Schon im Spiel |
| Burgruine | `medieval-castle-ruin.glb` | 15,5 MB | 29.699 | Unbekannt (U3) | Kleinere Fassung schon im Spiel |
| Tempelruine | `medieval-temple-ruins.glb` | 15,2 MB | 29.784 | Unbekannt (U3) | Kleinere Fassung schon im Spiel |
| Ruinenbogen | `ruin-archway.glb` | 1,3 MB | 16.366 | Unbekannt | Liegt ungenutzt im Spielordner |
| Eiserne Laterne | `forged-iron-lantern.glb` | 5,7 MB | 29.990 | Unbekannt | Sehr viele Dreiecke für eine Laterne |
| Schlüssel | `cc0_keys.glb` | 1,5 MB | 2.716 | Unbekannt | Kryptaschlüssel stammt daraus; „CC0“ steht nur im Dateinamen |
| Inquisitor | `inquisitor_v2.glb` | 3,2 MB | 30.778 | Unbekannt | 10 Animationen; möglicher Gegner |

- **U2:** Kein Nachweis in der Datei. Die fünf Bäume haben genau dieselben Dreieckszahlen wie `DeadTree_1` bis `DeadTree_5` aus dem CC0-Paket „Stylized Nature MegaKit“. Nimm sie am besten direkt von dort.
- **U3:** Kein Nachweis in der Datei. Die Notiz `world583/credits.txt` im Spielordner nennt CC0 (Stuffin3D, beim Baumstumpf mint.gg).
- **CC BY 4.0** heißt: Nutzung erlaubt, aber Urheber, Quelle und Lizenz müssen in den Credits stehen.

## 4. Mögliche Gegner und Figuren

| Modell | Dateipfad | Größe | Dreiecke | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Kleines Skelett | `dark-fantasy-characters-free-models.zip → dark-fantasy-characters/skeleton_small/skeleton_small.glb` | 107 KB | 890 | CC BY 4.0 (belegt) | Keine Animation |
| Skelett | `dark-fantasy-characters-free-models.zip → dark-fantasy-characters/skeleton_psx/skeleton_psx.glb` | 190 KB | 1.596 | CC BY 4.0 (belegt) | Keine Animation |
| Skelett mit Fleischresten | `dark-fantasy-characters-free-models.zip → dark-fantasy-characters/skeleton_gore/skeleton_gore.glb` | 810 KB | 10.018 | CC BY 4.0 (belegt) | Keine Animation |
| Zombie | `dark-fantasy-characters-free-models.zip → dark-fantasy-characters/zombie/zombie.glb` | 784 KB | 7.568 | CC BY 4.0 (belegt) | 1 Animationsspur |
| Ghul | `dark-fantasy-characters-free-models.zip → dark-fantasy-characters/ghoul/ghoul.glb` | 2,0 MB | 7.012 | CC BY 4.0 (belegt) | Schon im Spiel (Kapitel II) |
| Wächterstatue | `dark-fantasy-characters-free-models.zip → dark-fantasy-characters/guardian_statue/guardian_statue.glb` | 516 KB | 6.670 | CC BY 4.0 (belegt) | Auch als Deko sehr passend |
| Dunkler Mönch | `dark-fantasy-characters-free-models.zip → dark-fantasy-characters/dark_monk/dark_monk.glb` | 102 KB | 692 | CC BY 4.0 (belegt) | Keine Animation, sehr sparsam |
| Skelett | `dungeon-characters-sample.zip → DungeonCharactersSAMPLE_v2.0/GLB/skeleton.glb` | 3,1 MB | 12.000 | Eingeschränkt (E2) | Schon im Spiel als `enemy-grave-skeleton.glb` |
| Goblin | `dungeon-characters-sample.zip → DungeonCharactersSAMPLE_v2.0/GLB/goblin.glb` | 3,4 MB | 14.488 | Eingeschränkt (E2) | Schon im Spiel als `enemy-ash-hunter.glb` |
| Ritter | `dungeon-characters-sample.zip → DungeonCharactersSAMPLE_v2.0/GLB/knight.glb` | 3,2 MB | 14.617 | Eingeschränkt (E2) | Schon im Spiel als `enemy-crypt-knight.glb` |

- **CC BY 4.0:** Die nötigen Namenszeilen stehen in `CREDITS.txt` im ZIP.
- **E2:** Laut `LICENSE.txt` (Tiny Ember Studio) im Spiel erlaubt, aber nicht als einzelne Dateien weitergeben. Diese drei Dateien liegen bereits byte-gleich im Spielordner. Siehe `PROJEKT.md`, bekannte Probleme.

## 5. Natur und 3D-Scans

| Modell | Dateipfad | Größe | Dreiecke | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Gotische Statue | `gothic_statue_1k.zip → gothic_statue_1k.gltf` | 915 KB + Texturen | 27.739 | Unbekannt (U1) | Verkleinert (8.500) schon im Spiel |
| Toter Baumstamm | `dead_tree_trunk_1k.zip → dead_tree_trunk_1k.gltf` | 2,3 MB + Texturen | 101.802 | Unbekannt (U1) | **Zu schwer**, erst verkleinern |
| Kiefernwurzeln | `pine_roots_1k.zip → pine_roots_1k.gltf` | 3,8 MB + Texturen | 162.693 | Unbekannt (U1) | **Zu schwer**, erst verkleinern |
| Moosfelsen | `rock_moss_set_01_1k.zip → rock_moss_set_01_1k.gltf` | 1,5 MB + Texturen | 63.127 | Unbekannt (U1) | **Zu schwer** im Original |
| Moosflecken | `moss_01_1k.zip → moss_01_1k.gltf` | 26 KB + Texturen | 204 | Unbekannt (U1) | Schon im Spiel (24 Dreiecke je Stück) |
| Gras | `grass_medium_01_1k.zip → grass_medium_01_1k.gltf` | 1,0 MB + Texturen | 24.730 | Unbekannt (U1) | Schon verkleinert im Spiel |
| Großes Burgtor | `large_castle_door_1k.zip → large_castle_door_1k.gltf` | 429 KB + Texturen | 12.640 | Unbekannt (U1) | Krypta oder Osttor |
| Strauch | `shrub_04_1k.zip → shrub_04_1k.gltf` | 752 KB + Texturen | 27.327 | Unbekannt (U1) | Erst verkleinern |

## 6. Texturen

Jedes ZIP enthält ein Set in 1K-Auflösung (1024 Pixel): Farbe, Rauheit, Relief und Schatten. Texturen haben keine Dreiecke. Die mitgelieferte `.gltf`-Datei ist nur eine Vorschaukugel oder Fläche mit rund 107.000 Dreiecken und gehört nicht ins Spiel.

| Textur | Dateipfad (ZIP) | Größe ZIP | Farbbild 1K | Lizenz | Im Spiel? | Wofür |
|---|---|--:|--:|---|---|---|
| Waldboden | `forest_floor_1k.zip` | 11,6 MB | 1,3 MB | Unbekannt (U1) | Ja | Grundboden des Friedhofs |
| Laubboden | `leaves_forest_ground_1k.zip` | 10,6 MB | 1,1 MB | Unbekannt (U1) | Ja | Unter Bäumen, Mauerränder |
| Erdiger Waldboden | `forrest_ground_01_1k.zip` | 10,2 MB | 834 KB | Unbekannt (U1) | Nur als Ersatz | Frische Graberde |
| Aufgelockerte Erde | `farm_furrows_1k.zip` | 9,6 MB | 718 KB | Unbekannt (U1) | Nur Kapitel II | Frisch zugeschüttete Gräber |
| Trampelpfad | `grass_path_2_1k.zip` | 10,2 MB | 716 KB | Unbekannt (U1) | Nur Kapitel II | Wege zwischen den Gräbern |
| Wurzelboden | `roots_1k.zip` | 9,9 MB | 958 KB | Unbekannt (U1) | Ja (`world583/roots.jpg`) | Unter toten Bäumen |
| Kopfsteinpflaster | `cobblestone_floor_03_1k.zip` | 7,7 MB | 531 KB | Unbekannt (U1) | Ja | Hauptweg |
| Steinplatten | `stone_tiles_03_1k.zip` | 10,5 MB | 1,3 MB | Unbekannt (U1) | Ja | Kapellenvorplatz, Krypta |
| Moosige Steinmauer | `mossy_stone_wall_1k.zip` | 10,2 MB | 940 KB | Unbekannt (U1) | Ja | Friedhofsmauer |
| Mittelalterliche Mauer | `medieval_wall_01_1k.zip` | 9,8 MB | 598 KB | Unbekannt (U1) | Ja | Kapelle, Krypta |
| Steinmauer | `stone_wall_05_1k.zip` | 9,1 MB | 838 KB | Unbekannt (U1) | Nein, wird durch `medieval_wall_01` ersetzt | Abwechslung bei Mauern |
| Moosiges Holz | `moss_wood_1k.zip` | 10,9 MB | 916 KB | Unbekannt (U1) | Ja | Särge, Kryptatür, Zäune |
| Alte Dielen | `old_wood_floor_1k.zip` | 8,7 MB | 756 KB | Unbekannt (U1) | Nur Kapitel II | Orens Hütte |
| Rostiges Metall | `rusty_metal_05_1k.zip` | 7,6 MB | 815 KB | Unbekannt (U1) | Nein | Eisenzäune, Tore, Gitter |
| Felswand | `rock_face_02_1k.zip` | 7,2 MB | 920 KB | Unbekannt (U1) | Nein | Felsränder |
| Einzelne Blätter | `LeafSet029_1K-JPG.zip` | 4,0 MB | 645 KB | Unbekannt (U1) | Nein | Herbstlaub auf Gräbern |

- **U1:** Im ZIP liegt kein Lizenztext. Die Projekt-Credits nennen Poly Haven mit CC0. Bei `LeafSet029` deutet die Kennung `acg` in der Datei auf ambientCG hin. Vor einer Veröffentlichung einmal auf der Anbieterseite bestätigen.
- `overcast_soil_puresky_1k.hdr` (1,2 MB, Lizenz U1) ist ein Himmelsbild für bewölktes Licht.

## 7. Sounds und Musik

| Klang | Dateipfad | Größe | Länge | Lizenz | Wofür / Hinweis |
|---|---|--:|--:|---|---|
| Schritte Gras (000–004) | `Audio/kenney_impact-sounds.zip → Audio/footstep_grass_000.ogg` | 8 KB | 0,8 s | CC0 (belegt) | Im Spiel sind 000–002 |
| Schritte Stein (000–004) | `Audio/kenney_impact-sounds.zip → Audio/footstep_concrete_000.ogg` | 6 KB | 0,1 s | CC0 (belegt) | Im Spiel sind 000–002 |
| Hacken/Graben (000–004) | `Audio/kenney_impact-sounds.zip → Audio/impactMining_000.ogg` | 12 KB | 0,9 s | CC0 (belegt) | Totengräber Oren, offenes Grab |
| Glockenschlag (000–004) | `Audio/kenney_impact-sounds.zip → Audio/impactBell_heavy_000.ogg` | 14 KB | 1,5 s | CC0 (belegt) | Kurze, dumpfe Glocke mit klarer Lizenz |
| Knarren (1–3) | `Audio/kenney_rpg-audio.zip → Audio/creak1.ogg` | 16 KB | 0,7 s | CC0 (belegt) | Schon im Spiel; Sargdeckel, Tür |
| Tür öffnen (1–2) | `Audio/kenney_rpg-audio.zip → Audio/doorOpen_2.ogg` | 30 KB | 1,4 s | CC0 (belegt) | Kapelle, Krypta |
| Metallriegel | `Audio/kenney_rpg-audio.zip → Audio/metalLatch.ogg` | 10 KB | 0,3 s | CC0 (belegt) | Schon im Spiel (Kryptatür) |
| Starker Wind | `AustralWaves_CC0_Starter_Pack_v1.zip → AustralWaves_CC0_Starter_Pack/02_WEATHER_18-wind-strong-5e60db.flac` | 3,7 MB | 78,8 s | CC0 (belegt) | **Guter Ersatz** für den ungeklärten Wind |
| Regen | `AustralWaves_CC0_Starter_Pack_v1.zip → AustralWaves_CC0_Starter_Pack/01_WEATHER_28-rain-city-perspective-02c50e.flac` | 7,7 MB | 83,2 s | CC0 (belegt) | Regennacht; Aufnahme aus der Stadt, erst anhören |
| Feuerknistern | `AustralWaves_CC0_Starter_Pack_v1.zip → AustralWaves_CC0_Starter_Pack/08_FIRE_fire-crackling-01-f06ff5.mp3` | 920 KB | 34,3 s | CC0 (belegt) | **Guter Ersatz** für das ungeklärte Feuer |
| Lederstiefel (01–04) | `AOE_M8_Audio_CC0.zip → M8/Bewegung/boots-leather-step-01.wav` | 120 KB | 0,7 s | CC0 (L1) | Schon als Ausschnitt im Spiel |
| Geflüsterte Lesung (01–03) | `AOE_M8_Audio_CC0.zip → M8/Lesung/fout-01.flac` | 317 KB | nicht lesbar | CC0 (L1) | Krypta, Stimmen der Toten |
| Wolf | `AOE_M8_Audio_CC0.zip → M8/Wolf/wolf.mp3` | 13 KB | nicht lesbar | CC0 (L1) | Aus der Ferne |
| Monsterlaute (38 Dateien) | `SS_Monster_Growls_Grunts_CC0.zip → SS_Monster_Growls_Grunts_CC0/Monster_Growls_Grunts_13.wav` | 5,4 MB | 14,1 s | Unbekannt (U4) | Untote; 3 Ausschnitte im Spiel |
| Krähe | `Audio/536732__egomassive__caw.ogg` | 13 KB | 1,9 s | CC0 (L2) | Schon im Spiel (`crow2`) |
| Krähe, kurz | `Audio/813115__qubodup__crow-caw.flac` | 38 KB | 0,6 s | Unbekannt (U5) | Schon im Spiel (`crow`) |
| Wind mit knarrendem Baum | `Audio/563571__cinetony__wind-in-forest-with-creaking-tree.wav` | 35,7 MB | 124 s | Unbekannt (U5) | Schon im Spiel (`wind`) |
| Knarrendes Holz im Wind | `Audio/667575__yoyodaman234__bamboo-creaking-in-the-wind.flac` | 23,1 MB | 123,2 s | Unbekannt (U5) | Schon im Spiel (`branch`) |
| Unheimliche Kirchenglocke | `Audio/180329__aeonemi__creepy-church-bell.mp3` | 1,0 MB | 63,9 s | Unbekannt (U5) | Schon im Spiel (`bell`) |
| Geisterflüstern | `Audio/194628__qubodup__ghostly-whispering.flac` | 19,3 MB | 90 s | Unbekannt (U5) | Schon im Spiel (`whisper`) |
| Klappernde Knochen | `Audio/202102__spookymodem__rattling-bones.wav` | 964 KB | 5,5 s | Unbekannt (U5) | Schon im Spiel (`bones`) |
| Quietschende Holztür | `Audio/104101__rutgermuller__wooden-door-squeaking-opened-slowly.aiff` | 1,3 MB | 7,4 s | Unbekannt (U5) | Schon im Spiel (`door`) |
| Dunkler Chor | `Audio/746780__numerocuatro__dark-choir-atmosphere.wav` | 36,7 MB | 207,9 s | Unbekannt (U5) | Schon im Spiel (`choir`) |
| Schritte Gras und Erde | `Audio/571933__joao_janz__footsteps_grassdirt_1.wav` | 4,4 MB | 15,2 s | Unbekannt (U5) | Nicht im Spiel |
| Dunkle Höhle 1 | `dark_cavern_ambient_001.ogg` | 1,7 MB | 120 s | Unbekannt | Krypta; auch als `_002` vorhanden |
| Kerker | `dungeon_ambient_1.ogg` | 1,6 MB | 94,3 s | Unbekannt | Krypta |
| Musik „Incantation“ | `Incantation.mp3` | 17,3 MB | 433,1 s | Unbekannt (U6) | Läuft gekürzt in der Krypta |
| Musik „March of Midnight“ | `MarchOfMidnight.mp3` | 6,6 MB | 164,8 s | Unbekannt (U6) | Läuft gekürzt im Garran-Kampf |
| Musik „Unraveling“ | `Unraveling.mp3` | 17,8 MB | 444,1 s | Unbekannt (U6) | Läuft gekürzt im Menü |

- **L1:** `LIZENZEN.md` im ZIP nennt für alle 80 Dateien CC0. Das ist eine Projektnotiz mit Quellenliste, kein Originaltext der Urheber.
- **L2:** In der Datei selbst steht „cc-0 @ freesound.org, edited by egomassive“.
- **U4:** „CC0“ steht nur im Namen des ZIPs, ein Lizenztext fehlt.
- **U5:** Von Freesound, erkennbar am Dateinamen. Die Lizenz ist dort je Datei verschieden. Im Spiel steht dazu in `audio61/credits.txt`: „license not verified; private test only“. Die Nummer am Anfang des Dateinamens führt zur Seite, zum Beispiel `https://freesound.org/s/180329/`.
- **U6:** In der Datei steht nur der Komponist Scott Buckley. `CREDITS_v0820.md` nennt CC BY 4.0, also mit Namensnennung.
- **Zur Glocke:** Laut `Lore_Abgleich.md` wird empfohlen, den ersten vollständigen Glockenschlag für den Epilog aufzuheben. Auf dem Friedhof passt daher eher ein gebrochener, dumpfer Klang.

## 8. Doppelte Dateien

Die Sammelarchive `AOE AS 1.zip` bis `AOE AS7.zip` enthalten 114 Dateien. Alle liegen mit gleichem Namen und gleicher Größe auch einzeln im Ordner. In den Tabellen steht deshalb nur der Pfad zur einzelnen Datei. Ebenso enthält `Audio/Audio.zip` dieselben Freesound-Dateien wie der Ordner `Audio`.
