# Roadmap: Gebiete, Bosse, Seelensiegel

Stand: V. 0.9.44 (26.12.2026). Rahmen von Jeremy: **12 Bosse** (nicht alle sind Hauptbosse, manche sind versteckt), **etwa 8 Gebiete**, **nur 3 Seelensiegel**.
Alles ohne „fertig“ ist ein Entwurf und darf sich ändern. Neue Namen sind Arbeitstitel.

## Übersicht

| Gebiet | Name | Stand | Hauptboss | Weitere Bosse | Siegel | Kontrastfarbe |
|---|---|---|---|---|---|---|
| 1 | Die vergessene Totenwacht | fertig | Garran | keine | keins | Glutrot in der Arena |
| 2 | Pilgerweg und Abtei der gebrochenen Gelübde | fertig | Ilar | Der bleiche Hüter (versteckt) | **1. Siegel** | Neongelb (Aquädukt, Dorf), Lavarot (Schmiede), Grabgrün (Ring) |
| 3 | Roter Wald der verlorenen Seelen (Entwurf) | gebaut, Test offen | Die Webmutter | Der Rote Jägermeister (Zwischenboss) | keins | Dunkelrot der Spinnenlilien |
| 4 | Aschefelder | geplant | Ysolde, Mutter der Gelübde (Vorschlag) | Der Hohle Anführer (Vorschlag) | keins | offen |
| 5 | Papierarchiv | offen | Hauptboss 8 | 1 versteckter Boss | **2. Siegel** (Vorschlag) | offen |
| 6 | Grenzlande | offen | Hauptboss 10 | keine | keins | offen |
| 7 | Eryndor, mit den Gängen unter der Stadt | offen | Hauptboss 11 | keine | **3. Siegel** (Vorschlag) | offen |
| 8 | Arbeitstitel: Das letzte Feuer | Idee | Endboss | keine | keins | offen |

## Die 12 Bosse

| Nr. | Boss | Art | Gebiet | Stand |
|---|---|---|---|---|
| 1 | Garran, der Wächter der letzten Gräber | Hauptboss | 1 | fertig |
| 2 | Ilar, der Vorleser | Hauptboss | 2 | fertig |
| 3 | Der bleiche Hüter (Entwurf) | versteckt | 2 | fertig ab V. 0.9.33 |
| 4 | Der Rote Jägermeister (Entwurf) | Zwischenboss | 3 | gebaut ab V. 0.9.39 |
| 5 | Die Webmutter (Entwurf) | Hauptboss, der dritte | 3 | neu gebaut in V. 0.9.44 |
| 6 | Ysolde, Mutter der Gelübde (Entwurf) | Hauptboss, der vierte | 4 | nur Idee |
| 7 | offen | Zwischenboss | 4 | offen |
| 8 | offen | Hauptboss | 5 | offen |
| 9 | offen | versteckt | 5 | offen |
| 10 | offen | Hauptboss | 6 | offen |
| 11 | offen | Hauptboss | 7 | offen |
| 12 | offen | Endboss | 8 | offen |

Gebaut sind 5 von 12: drei Hauptbosse, ein Zwischenboss, ein versteckter. Garrans Torknecht, die Dornkrone, Rauk und die Glockenträger zählen nicht als Bosse, sie sind starke Einzelgegner.

## Die 3 Seelensiegel

1. Ilar. Fertig, mit eigener Gestalt für alle drei Helden.
2. Offen. Vorschlag: Hauptboss im Papierarchiv.
3. Offen. Vorschlag: Hauptboss in Eryndor.

Garran gibt kein Siegel. Versteckte Bosse und Zwischenbosse geben auch keins, sie belohnen mit Waffen, Amuletten, Asche und Splittern.

## Reihenfolge der Hauptbosse (Jeremy, 26.12.2026)

1. Garran, 2. Ilar (bleibt genau so), 3. Webmutter im Roten Wald, 4. Ysolde. Ysolde stand in der Lore an zweiter Stelle. Zurücktauschen von Webmutter und Jägermeister: nur `asche` in `wald-gegner.js` und die Texte in `nextGoal`.

## Regeln für neue Bosse

- Jeder Boss bestraft Abstand auf eine Art und Kleben auf eine andere.
- Versteckte Bosse kündigen sich an: ein Hinweis von einer Person und ein sichtbares Zeichen in der Welt.
- Ein kleiner Raum reicht. Der Ring des bleichen Hüters braucht rund 25 Zeichenaufrufe.
- Lebenspunkte und Schaden richten sich nach `BALANCE.md`.
