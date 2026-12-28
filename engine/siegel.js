// Freischalten der Seelensiegel. Vier Stellen, an denen jeder Held je ein Siegel bekommt (MASTERPLAN.md, 6).
// Das 1. Siegel (Ilar) läuft weiter über seinen eigenen, älteren Weg im Hauptprogramm. Ab der 2. Stelle gilt diese Tabelle (in Betrieb ab V. 0.9.60).
//
// Ein neues Siegel kommt so dazu:
//  1. hier beim Helden unter der Nummer der Stelle einen Eintrag {name, frage, text} anlegen
//  2. seinen Spielteil in index.html in GEST82[held][nummer] eintragen (Muster: engine/wild-spiel.js)
// Frage nach dem Boss, Auswahl am Aschenfeuer, Testmodus, Speichern und das Nachreichen für alte Spielstände laufen dann von selbst.
export const STELLEN={1:{boss:'ilar',merker:'ilar.79'},2:{boss:'ysolde',merker:'siegel.stelle.2'},3:{boss:'spiegelbild',merker:'siegel.stelle.3'},4:{boss:'jaegermeister',merker:'siegel.stelle.4'}};
// Helden: 0 Der Gebrochene, 4 Saren, 5 Assassine, 6 Jäger. Texte sind Entwürfe
export const SIEGEL={0:{},4:{},5:{},
 6:{2:{name:'Der Wildhüter',
  frage:'Was unter Ysoldes Baum begraben lag, hat dich gehört. Kein Mensch. Tiere, die niemand mehr ruft.\n\nEine Gestalt mit Beil und Knochenholz. Die Geister von Wolf, Bär und Hirsch leihen dir ihre Kraft.',
  text:'Beil: drei Hiebe, beim dritten schlägt das Knochenholz mit zu. Wurfholz: Es fliegt im Bogen durch die Gegner und kommt zurück, es trifft auf beiden Wegen. Fängst du es, trifft der nächste Wurf härter, bis zu drei Mal. Tippst du noch einmal, kommt es sofort heim. Tiergeist: Treffer füllen die Wildkraft. Der Wolf macht dich schnell, der Bär hart und schwer zu verletzen, der Hirsch heilt dich. Jeder dritte Hieb ruft das Tier für einen Biss, einen Prankenschlag oder einen Stoß.'}}};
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
