// Alle Stellschrauben für die Schwierigkeit an einem Ort (V. 0.9.33). Erklärung und Rechnung: BALANCE.md
// Werte für Schmieden stehen in schmiede.js, Angriffe der Gegner aus Kapitel II in totenweg-gegner.js.

// Kapitel II wird von West nach Ost schwerer. bis = x, an dem der Abschnitt endet. leben, schaden, asche = Faktoren.
export const ZONEN=[
 {name:'Pilgerweg',bis:74,leben:1.20,schaden:1.25,asche:1.15},
 {name:'Aquädukt',bis:122,leben:1.35,schaden:1.45,asche:1.25},
 {name:'Pilgerdorf',bis:173,leben:1.50,schaden:1.60,asche:1.35},
 {name:'Vorhof der Abtei',bis:219,leben:1.70,schaden:1.80,asche:1.50},
 {name:'Gewölbe',bis:264,leben:1.90,schaden:2.00,asche:1.65},
 {name:'Heiligtum',bis:313,leben:2.10,schaden:2.20,asche:1.80},
];
export const EINS={name:'',leben:1,schaden:1,asche:1};
export const zone=x=>x<14?EINS:ZONEN.find(z=>x<z.bis)||EINS;   // der Ring (x > 312) hat eigene feste Werte

// Friedhof bis Garran
export const WEST={
 ruheloser:{leben:80,asche:90,hieb:16,wucht:24},
 hetzer:{leben:105,asche:130,hieb:18,wucht:25},
 klein:9,elite:16,           // Schaden der Grablosen und des Kryptawächters
};
export const GARRAN={
 leben:960,asche:700,
 hieb:33,boden:45,sturm:42,zorn:55,welle:28,
 ausholen:{hieb:[.98,.70],boden:[1.32,1.0],sturm:[1.15,.86],zorn:[1.35,1.25]},   // Sekunden, [Phase I, Phase II]
 pause:[1.35,.90],
 tempo:[2.0,2.7],fern:1.7,  // läuft schneller, wenn der Held weiter als 5 m weg ist
 sicht:12,                    // so weit greift er an (früher 8)
};
export const ILAR={leben:900,asche:1100,hieb:40,ruf:34,hall:31,ausholen:.92};   // bis V. 0.9.42: leben 1400, hieb 44, ruf 38, hall 34, ausholen .86

// Saren: aus der Nähe stark, aus der Ferne schwach
export const SAREN={
 nah:3.2,fern:5.2,            // Meter
 schaden:{nah:1.18,mittel:1,fern:.74},
 reserve:{nah:9,mittel:6,fern:3},   // Blutreserve je Treffer mit Puls (früher immer 8)
 nachfluss:.5,                // Blutreserve je Sekunde (früher 2)
 rast:60,                     // Blutreserve nach Rasten und Tod (früher 100)
 blutpreis:9,                 // Lebenspunkte für eine Lanze ohne Reserve (früher 6)
 stoss:{reichweite:2.7,schaden:22,wucht:3.4,pause:5,reserve:6},   // Blutstoß: Puls, wenn jemand direkt vor ihr steht
 hetze:{ab:4.4,dauer:2.6,tempo:1.7},   // wer aus der Ferne getroffen wird, rennt los
};
// Die Schleierpirsch: schnell, wenig Leben, starke kritische Treffer (V. 0.9.44, Entwurf)
export const SCHLEIER={
 schnitt:[6.6,7,18.5],          // Schaden je Treffer; die ersten beiden Schnitte treffen je zweimal
 dauer:[.44,.48,.72],dauerSiegel:[.50,.56,.74],ausdauer:[8,8,12],
 siegel:1.19,ruecken:1.25,    // Faktoren: Siegelgestalt, Treffer in den Rücken
 krit:{chance:.20,geschick:.006,hinten:.15,hoechstens:.50,faktor:1.9},
 kraft:{start:60,treffer:5,nachfluss:3},   // Schattenkraft: Anfang, je Treffer, je Sekunde
 schritt:{kraft:20,ausdauer:14,leer:4.2,schaden:23,pause:1.1,verloren:.8},   // verloren: so lange suchen ihn die Gegner noch am alten Ort
 tarnung:{kraft:45,dauer:6,boss:2.4,pause:9,tempo:1.15},
 stoss:{weite:6.5,schaden:[46,40],ausdauer:20,pause:6},
 wunde:{schaden:20,ausdauer:22,nach:36,dauer:4.5,takt:.5},
};
// Der Jäger: leicht zu lernen, nah und fern mittelstark (V. 0.9.52, Entwurf). mp ist bei ihm der Köcher
export const JAEGER={
 schuss:{schaden:[10,10.5,7.4],dauer:[.50,.48,.80],ausdauer:[8,8,13],weit:8.5,tempo:26},   // der dritte Schuss schickt drei Pfeile
 beil:{schaden:[14.5,15,31],dauer:[.52,.50,.80],ausdauer:[10,10,17],weit:2.15,ziele:[1,2,3],weitere:.7},
 regen:{koecher:45,schaden:6.6,takt:.29,lang:2.05,radius:2.35,faellt:.62,weit:10,dauer:1.05,pause:4},
 koecher:{start:60,pfeil:3,beil:7,nachfluss:3},   // Pfeile im Köcher: Anfang, je Treffer, je Sekunde
};
// Der Glutschütze, erstes Siegel des Jägers (V. 0.9.53, Entwurf). Langsam und schwer, dafür trifft fast alles auf Fläche. mp ist die Glut im Kessel
export const GLUT={
 schuss:{schaden:[22,23],dauer:[.98,1.02],ausdauer:[12,12],weit:9,tempo:21,umkreis:1.65,rand:.45,rueck:[.20,.24]},
 schrot:{schaden:33,dauer:1.42,ausdauer:20,weit:7,winkel:.50,fern:.5,rueck:.75},   // fern: Anteil am Ende der Reichweite
 kolben:{schaden:16,dauer:.62,ausdauer:9,weit:2.2,weitere:.6},
 flamme:{schaden:8.5,stoesse:4,dauer:1.06,ausdauer:16,weit:3.5,winkel:.62},
 kaefer:{glut:45,zahl:5,hoechstens:12,schaden:14.5,umkreis:1.75,rand:.5,tempo:5.4,sicht:9,lebt:14,dauer:1.10,pause:2.5},
 kessel:{start:60,schuss:5,rand:1,kolben:7,flamme:2},
};
// Der Wildhüter, zweites Siegel des Jägers (V. 0.9.60, Entwurf). Beweglich im Nahkampf, das Wurfholz trifft auf Hin- und Rückweg. mp ist die Wildkraft
export const LANZER={
 haut:.90,eile:1.05,                                              // haut: so viel Schaden kommt durch (robuste Rüstung)
 spitze:{ab:1.15,schaden:1.28,schaft:.70},                        // ab diesem Abstand (m) trifft die Klinge, darunter nur der Schaft
 lanze:{schaden:[14.5,13.5,21],dauer:[.54,.66,1.02],ausdauer:[9,10,16],weit:[3.1,2.9,3.2],bogen:1.75,ziele:[2,5,3]},
 gleit:{schaden:16,dauer:.60,ausdauer:9,weit:3.4,lang:3.2,fenster:.62},   // Stich aus dem Ausweichen
 sturz:{schaden:26,neben:13,mehr:.18,kette:3,ausdauer:19,folge:12,weit:8.5,leer:4.2,vor:1.75,tempo:19,absprung:.30,abstoss:.40,halt:.62,warte:.10,fenster:.75,umkreis:1.6},
 himmel:{kraft:60,schaden:46,rand:26,innen:1.7,aussen:3.3,steigen:.52,schweben:1.7,fall:.21,landen:1.0,hoch:1.95,lenken:1.25,pause:1.2},
 kraft:{spitze:7,schaft:3,sturz:6,nachfluss:1},
};
// Die Blutflut, zweites Siegel von Saren (V. 0.9.66, Entwurf): wenig Schaden je Treffer, dafür trifft jede Welle alle und die Lachen halten das Feld
export const FLUT={
 haut:1.06,eile:1.06,ziele:6,weitere:.8,                          // ziele: so viele Gegner nimmt eine Welle voll mit
 welle:{schaden:[15,15.5,23],dauer:[.64,.66,.96],ausdauer:[9,10,15],weit:[4.8,5.2,8.8],halb:.92,hoch:[.95,1.10,1.55],tempo:9.5,stoss:[7,8.5,11],lache:[1.15,1.25,1.35],bleibt:5.5},
 griff:{schaden:32,dauer:1.02,ausdauer:21,weit:9,leer:4.2,radius:2.7,zug:.85,lache:1.8,bleibt:7},
 lache:{zahl:6,schaden:4.6,takt:.5,kraft:1.2,zaeh:.55,schwer:.35,boss:.15,eile:1.16},   // zaeh: Anteil des Wegs, der im Blut verloren geht
 flut:{kraft:60,schaden:26,eruption:42,heilt:4,weit:5.4,hoch:1.15,tempo:10.5,stoss:10,saeule:2.7,dauer:1.36,pause:1.2},
 tauch:{lache:.95,bleibt:3},
 kraft:{welle:4,griff:5,nachfluss:1},
};
// Die Seelenernte, zweites Siegel des Assassinen (V. 0.9.67, Entwurf): langsam und weit. Treffer lösen Seelen, je 25 Seelen wird die Schattenklinge länger, 100 Seelen sind eine Vernichtung. mp sind die Seelen
export const ERNTE={
 haut:1.04,eile:.97,
 mahd:{schaden:[20,21,36],dauer:[.78,.80,1.12],ausdauer:[10,10,17],weit:[2.9,2.9,3.1],bogen:[1.65,1.65,.62],ziele:[6,6,3],weitere:.8},
 kreis:{schaden:21,dauer:.92,ausdauer:12,weit:2.9,fenster:.66},                    // Schwach direkt nach dem Ausweichen
 riss:{schaden:20,riss:19,dauer:1.22,ausdauer:21,weit:4.8,breit:.75,ziele:4,mehr:.22,haelt:6,zug:4.5},   // mehr: so viel mehr Schaden nehmen Entseelte
 vernichtung:{schaden:112,boss:112,dauer:1.95,weit:5.4,bogen:1.95,zurueck:12,pause:1.2},                   // zurueck: Seelen je Gegner, der dabei fällt
 kraft:{erster:9,weitere:4,riss:3,mehr:.03,weit:.12},                              // Seelen je Hieb: erster und weitere Gegner, Entseelte; je Stufe mehr Schaden (Anteil) und Reichweite (m)
};
export const WILD={
 beil:{schaden:[13,13.5,19],zweit:15,dauer:[.60,.58,.98],ausdauer:[9,9,16],weit:2.3,ziele:[2,3,2],weitere:.65},   // zweit: das Knochenholz im dritten Hieb
 holz:{hin:15,her:11,weitere:.8,dauer:.80,ausdauer:15,weit:9,tempo:15.5,heim:19,umkreis:.62,fang:.15,stufen:3,haelt:6},   // fang: je gefangenem Wurf mehr Schaden
 // Ein Ruf holt alle drei Geister. Ihre Kräfte wirken zusammen, bis die Zeit abläuft, er stirbt oder das Siegel wechselt
 ruf:{kraft:100,dauer:180,neu:20,lang:2.45,pause:1.0,umkreis:4.2,schaden:34,schutz:2.5},   // neu: so viele Sekunden vor dem Ende darf er wieder rufen
 wolf:{flott:1.10,eile:1.10,sprung:1,weit:5},                     // sprung: so oft springt das Holz weiter
 baer:{schaden:1.12,haut:.85},                                    // haut: so viel Schaden kommt durch
 hirsch:{heilt:.6,atem:4},                                        // je Sekunde Leben und Ausdauer
 hilfe:{pause:4.6,wolf:12,baer:15,umkreis:2.3,hirsch:11,lang:4.2},// im Kampf springt reihum ein Geist kurz mit ein
 kraft:{beil:6,holz:4,fang:3,nachfluss:1},
};
export const naehe=d=>d<SAREN.nah?'nah':d>SAREN.fern?'fern':'mittel';
// Der Splitterring, erstes Siegel des Gebrochenen (V. 0.9.56, Entwurf). Wurf, Schild und Zorn stehen als SCHERBEN82 und ZORN82 in index.html
export const SPLITTER={
 schritt:[.55,.55,.90],                                    // Ausfallschritt je Hieb (m), nur wenn das Ziel weiter weg steht
 dornen:{schaden:.45,weit:2.9,winkel:.66,ziele:3},          // dritter Hieb: Anteil für Gegner neben dem Hauptziel
};
// Die Rotvesper, erstes Siegel von Saren (V. 0.9.58, Entwurf). Puls, Lanze und Rückruf wie bisher; dicht vor Saren schlagen die Klauen zu (statt des Blutstoßes)
export const VESPER={
 weit:3.05,winkel:1.15,                                    // Reichweite (m); erster und zweiter Hieb treffen nur vorn, der dritte rundum
 schaden:[22,22,37],neben:.55,weitere:[2,2,4],              // Hauptziel; Anteil und Zahl der Gegner daneben
 dauer:[.70,.70,.98],ausdauer:[12,12,19],schritt:[.45,.45,.60],
 reserve:6,                                                 // Blutreserve je Hieb, der trifft; jeder Treffer setzt ein Blutzeichen
};
