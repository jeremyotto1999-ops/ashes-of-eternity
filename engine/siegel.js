// Freischalten der Seelensiegel (V. 0.9.50, Vorbereitung). Vier Stellen, an denen jeder Held je ein Siegel bekommt (MASTERPLAN.md, 6).
// Das 1. Siegel (Ilar) läuft weiter über seinen eigenen, älteren Weg im Hauptprogramm. Ab der 2. Stelle gilt diese Tabelle.
//
// Ein neues Siegel kommt so dazu: in SIEGEL beim Helden unter der Nummer der Stelle einen Eintrag anlegen,
//   {name:'…', text:'…', anlegen(held){…}}
// Mehr ist nicht nötig. Wer den Boss schon besiegt hat, bekommt das Siegel dann an der Stelle in der Welt nachgereicht.
export const STELLEN={1:{boss:'ilar',merker:'ilar.79'},2:{boss:'ysolde',merker:'siegel.stelle.2'},3:{boss:'spiegelbild',merker:'siegel.stelle.3'},4:{boss:'jaegermeister',merker:'siegel.stelle.4'}};
// Helden: 0 Der Gebrochene, 4 Saren, 5 Assassine. Noch kein zweites Siegel gebaut
export const SIEGEL={0:{},4:{},5:{}};
export function siegelwerk({hat,merken,held,fragen}){
 const eintrag=nr=>SIEGEL[held()]?.[nr]||null,id=nr=>'siegel.'+nr+'.'+held();
 return {
  oeffnen(nr){if(!hat(STELLEN[nr].merker))merken(STELLEN[nr].merker);},              // nach dem Sieg über den Boss
  offen:nr=>hat(STELLEN[nr].merker),
  // zu: Boss lebt · leer: Stelle offen, für diesen Helden gibt es noch kein Siegel · bereit: kann genommen werden · erhalten
  stand(nr){return !hat(STELLEN[nr].merker)?'zu':!eintrag(nr)?'leer':hat(id(nr))?'erhalten':'bereit';},
  nehmen(nr,danach){const e=eintrag(nr);if(!e||!hat(STELLEN[nr].merker))return false;if(!hat(id(nr)))merken(id(nr));fragen(e.name,e.text,()=>{merken('siegel.an.'+held()+'.'+nr);e.anlegen(held());danach?.();},danach);return true;},
 };
}
