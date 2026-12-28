// Freischalten der Seelensiegel. Vier Stellen, an denen jeder Held je ein Siegel bekommt (MASTERPLAN.md, 6).
// Das 1. Siegel (Ilar) läuft weiter über seinen eigenen, älteren Weg im Hauptprogramm. Ab der 2. Stelle gilt diese Tabelle (in Betrieb ab V. 0.9.60).
//
// Ein neues Siegel kommt so dazu:
//  1. hier beim Helden unter der Nummer der Stelle einen Eintrag {name, frage, text} anlegen
//  2. seinen Spielteil in index.html in GEST82[held][nummer] eintragen (Muster: engine/wild-spiel.js)
// Frage nach dem Boss, Auswahl am Aschenfeuer, Testmodus, Speichern und das Nachreichen für alte Spielstände laufen dann von selbst.
export const STELLEN={1:{boss:'ilar',merker:'ilar.79'},2:{boss:'ysolde',merker:'siegel.stelle.2'},3:{boss:'spiegelbild',merker:'siegel.stelle.3'},4:{boss:'jaegermeister',merker:'siegel.stelle.4'}};
// Helden: 0 Der Gebrochene, 4 Saren, 5 Assassine, 6 Jäger. Texte sind Entwürfe
export const SIEGEL={0:{2:{name:'Der Aschenlanzer',
  frage:'Unter der Asche liegt ein Heer, das nie gefallen ist. Es ist verbrannt, im Flug.\n\nEine Gestalt mit Lanze und Aschenflügeln. Sie kämpft auf Abstand und fällt vom Himmel.',
  text:'Lanze: Stich, Feger, Sprungstich. Die Klinge trifft hart, der Schaft kaum, also halte Abstand. Sturzflug: Du stürzt dich auf ein Ziel. Tippst du beim Einschlag noch einmal, stößt du dich ab und stürzt auf das nächste, bis zu drei Mal. Ausweichen ist ein Flügelschlag. Greifst du gleich danach an, folgt ein weiter Gleitstich. Himmelsturz: Treffer geben Auftrieb. Du steigst auf, lenkst deinen Schatten mit dem Stick und fällst, sobald du eine Taste drückst.'}},4:{2:{name:'Die Blutflut',
  frage:'Alles Blut, das auf der Asche vergossen wurde, ist noch da. Es wartet nur auf jemanden, der es ruft.\n\nEine Gestalt mit Dreizack und zwei Armen aus Blut. Ihre Wellen nehmen den Gegnern den Boden.',
  text:'Welle: Der Dreizack wirft Wellen, die alles vor dir treffen und zurückdrängen. Wo sie brechen, bleibt eine Lache. Im Blut kommen Gegner kaum voran und verlieren Leben, du gleitest darin schneller. Die dritte Welle ist schmal und reicht weit. Blutarme: Sie brechen beim Ziel aus dem Boden und raffen alles auf einen Haufen. Untertauchen: Du versinkst im Blut und steigst weiter vorn wieder auf, zurück bleibt eine Lache. Springflut: Treffer und Lachen sammeln Flut. Sie lässt jede Lache aufschießen und schickt einen Ring aus Blut über das Feld.'}},5:{2:{name:'Die Seelenernte',
  frage:'Zwischen den Wurzeln hängen Seelen wie Früchte. Niemand hat sie je gepflückt. Bis heute.\n\nEine Gestalt mit großer Wurzelsense. Sie ist langsam, und jeder Treffer macht ihre Klinge länger.',
  text:'Mahd: weite Schwünge, die alles vor dir treffen, der dritte Hieb fährt von oben in den Boden. Jeder Treffer löst eine Seele. Je mehr Seelen du trägst, desto weiter reicht die Schattenklinge. Greifst du gleich nach dem Ausweichen an, schwingst du die Sense im vollen Kreis. Seelenriss: Die Klinge schlägt weit vorn ein und reißt den Getroffenen die Seele heraus. Sie nehmen für einige Sekunden mehr Schaden und geben mehr Seelen. Vernichtung: Mit hundert Seelen wächst die Klinge über dich hinaus und mäht alles vor dir nieder. Danach ist sie wieder kurz.'}},
 6:{2:{name:'Der Wildhüter',
  frage:'Was unter Ysoldes Baum begraben lag, hat dich gehört. Kein Mensch. Tiere, die niemand mehr ruft.\n\nEine Gestalt mit Beil und Knochenholz. Die Geister von Wolf, Bär und Hirsch leihen dir ihre Kraft.',
  text:'Beil: drei Hiebe, beim dritten schlägt das Knochenholz mit zu. Wurfholz: Es fliegt im Bogen durch die Gegner und kommt zurück, es trifft auf beiden Wegen. Fängst du es, trifft der nächste Wurf härter, bis zu drei Mal. Tippst du noch einmal, kommt es sofort heim. Geisterruf: Treffer füllen die Wildkraft. Ist sie voll, holst du Wolf, Bär und Hirsch auf einmal. Drei Minuten lang wirken sie zusammen: Der Wolf macht dich schneller, der Bär härter und schwerer zu verletzen, der Hirsch heilt dich. Im Kampf springt immer wieder ein Geist mit ein. Neu rufen kannst du erst, wenn ihre Zeit fast vorbei ist. Stirbst du oder wechselst du das Siegel, gehen sie.'}}};
export function siegelwerk({hat,merken,held,fragen,anlegen}){
 const eintrag=nr=>SIEGEL[held()]?.[nr]||null,id=nr=>'siegel.'+nr+'.'+held();
 return {
  oeffnen(nr){if(!hat(STELLEN[nr].merker))merken(STELLEN[nr].merker);},              // nach dem Sieg über den Boss
  offen:nr=>hat(STELLEN[nr].merker),
  // zu: Boss lebt · leer: Stelle offen, für diesen Helden gibt es noch kein Siegel · bereit: kann genommen werden · erhalten
  stand(nr){return !hat(STELLEN[nr].merker)?'zu':!eintrag(nr)?'leer':hat(id(nr))?'erhalten':'bereit';},
  nehmen(nr){const e=eintrag(nr);if(!e||!hat(STELLEN[nr].merker))return false;if(!hat(id(nr)))merken(id(nr));fragen(e,()=>anlegen(nr));return true;},
 };
}
