// Alle Worte der Story-Figuren vom ersten Aschenfeuer bis nach Garran (Lore: Entwurf).
// Regel: höchstens drei kurze Sätze je Fenster. alle = für jeden Helden; saren / gebrochener / pirsch = eigene Zeile, folgt danach.
// NPC_DIALOGE.md wird aus dieser Datei erzeugt.
export const DIALOGE={
 kerzenfrau:{titel:'Die Kerzenfrau',ort:'Erstes Aschenfeuer',
  erst:{alle:['Leise. Ich zähle.','Eine Kerze für jeden Toten. Zwölf Tote. Dreizehn Kerzen.','Die letzte habe ich nicht angezündet. Sie brannte, als du die Augen aufgeschlagen hast.','Folge dem Weg nach Osten. Erst die Hütte, dann die Kapelle. Dahinter wartet das Tor.'],
   saren:['Deine Hände riechen nach Blut, Wundarzt. Das Wachs mag das nicht.'],gebrochener:['Du stehst wie einer, der schon einmal gefallen ist. Fall nicht in meine Kerzen.'],pirsch:['Ich habe dich nicht kommen hören. Nur gesehen. Dein Rücken brennt grün, und keine Kerze war es.'],jaeger:['An dir hängt Tannengeruch. So hat es hier zuletzt gerochen, als die Wege noch offen waren.']},
  wieder:{alle:['Zwölf Tote. Dreizehn Kerzen. Ich habe noch einmal gezählt.','Du kommst zurück. Das tun sie sonst nicht.','Nach Osten. Der Weg vergisst dich nicht, solange du ihn gehst.'],
   saren:['Wie viele hast du gerettet? Ich habe nur Kerzen für die anderen.'],gebrochener:['Dein Schild hat Risse. Mein Wachs auch. Beides hält noch.'],pirsch:['Du gehst, und keine Flamme bewegt sich. Das kenne ich sonst nur von den Toten.'],jaeger:['Du trägst den Wald auf den Schultern. Stell dich nicht zu nah, er brennt gut.']},
  nach:{alle:['Der Mann am Tor schläft jetzt. Eine Kerze darf aus.','Zwölf brennen noch. Und die eine zu viel ist noch immer dabei.','Sie brennt heller, seit du die Liste trägst.'],
   saren:['Lies sie nicht im Dunkeln, Wundarzt. Die Tinte ist noch feucht.'],gebrochener:['Dein Name auf dem Papier. Meine Kerze ohne Namen. Ich zähle lieber nicht weiter.'],pirsch:['Ein Name in frischer Tinte. Früher hast du solche Zettel bekommen, nicht wahr?'],jaeger:['Dein Name, frisch geschrieben. Du kennst Fährten, Jäger. Wohin führt diese?']}},
 oren:{titel:'Oren, der Totengräber',ort:'Hütte am Friedhof',
  erst:{alle:['Noch einer, der aus der Erde kommt. Ich komme mit dem Graben nicht nach.','Ich begrabe sie bei Tag. Nachts stehen sie wieder auf.'],
   saren:['Ein Wundarzt. Früher hast du mir die Arbeit abgenommen. Oder gebracht.'],gebrochener:['Diese Rüstung habe ich schon einmal begraben. Den Mann darin auch.'],pirsch:['Dich hört man nicht. Leute wie du haben mir viel Arbeit gebracht.'],jaeger:['Ein Jäger. Früher brachtest du Wild ins Dorf. Heute gibt es kein Dorf, und das Wild rührt keiner an.']},
  aufgabe:{hinweis:'Vorhandene Zeilen der Aufgabe „Der letzte Name“. Unverändert.',alle:['Ich erinnere mich an ihr Gesicht. Aber ihr Name ... er ist fort.','Hinter der Kapelle steht eine alte Gedenkplatte des Ordens. Lies sie.','Vielleicht weiß der Stein noch, was ich vergessen habe.','Lysa. Natürlich. Wie konnte ich nur vergessen, wie schön dieser Name klingt?','Danke, dass du mir ihren Namen zurückgegeben hast.']},
  wieder:{alle:['Die Schaufel ist stumpf. Die Toten sind es nicht.','Wenn du fällst, fall in der Nähe. Mein Rücken ist alt.'],
   saren:['Du siehst müde aus, Wundarzt. Müde ist gut. Müde lebt noch.'],gebrochener:['Du gehst schwer. Setz dich, wenn du musst. Hier drängt keiner.'],pirsch:['Setz dich nicht hinter mich. Ich bin alt, aber nicht dumm.'],jaeger:['Die Raben hören auf zu schreien, wenn du kommst. Sie erinnern sich an Bögen.']},
  nach:{hinweis:'Ohne gelöste Aufgabe kennt Oren den Namen nicht. Dann bleibt das Grab namenlos.',
   gelernt:['Der Wächter ist gefallen. Heute steht keiner mehr auf.','Ich habe ihr Grab geschlossen. Lysa steht jetzt im Stein.','So lange stand es offen. Jetzt hat sie Ruhe.'],
   offen:['Der Wächter ist gefallen. Heute steht keiner mehr auf.','Ich habe ihr Grab geschlossen. Der Stein ist leer geblieben.','Bring mir ihren Namen, wenn du ihn findest. Ich warte.'],
   saren:['Ein Name in frischer Tinte? Ich grabe erst, wenn einer liegt. Nicht vorher.'],gebrochener:['Dein Name auf einer Totenliste. Ich hebe dafür kein Grab aus. Noch nicht.'],pirsch:['Sie haben dir also deinen eigenen Zettel geschrieben. Ich grabe trotzdem erst, wenn einer liegt.'],jaeger:['Wer dich da aufgeschrieben hat, kennt sich im Wald nicht aus. Dort findet dich keiner.']}},
 kuester:{titel:'Der Küster',ort:'Kapelle',
  erst:{hinweis:'Nur eine Stimme hinter der geschlossenen Tür.',alle:['Wer klopft? Die Toten klopfen nicht.','Ich habe die Tür verriegelt. Dann habe ich gemerkt, dass sie schon hier drin waren.','Der Schlüssel ist bei mir. Komm. Hol ihn dir.'],
   saren:['Ein Wundarzt? Du kommst zu spät. Für alle hier.'],gebrochener:['Schwere Schritte. Eisen. Bist du die Wache, die uns holen wollte?'],pirsch:['Keine Schritte. Kein Atem. Bist du schon einer von uns?'],jaeger:['Ich höre Leder. Und Federn. Hast du einen Vogel mitgebracht?']},
  tuer:{hinweis:'Die Tür geht auf. Seine Gestalt aus Asche hält den Schlüssel hin und zerfällt.',alle:['Endlich. Es war so lange still.']},
  wieder:{hinweis:'Die Gestalt ist fort. Nur noch ein Flüstern aus der Asche am Boden.',alle:['Mach die Tür zu. Es zieht.','Ich habe alle Namen aufgeschrieben. Nur meinen nicht.'],
   saren:['Du kannst mich nicht heilen. Geh weiter.'],gebrochener:['Nimm das Eisen von der Schwelle. Es klingt wie sie.'],pirsch:['Da ist wieder keiner. Der Keine war schon einmal hier.'],jaeger:['Geh leise. So wie draußen. Hier schläft auch etwas.']},
  nach:{alle:['Hast du die Glocke gehört? Ich habe sie nicht geläutet.','Sie ist gesprungen. Sie dürfte gar nicht klingen.'],
   saren:['Eine Liste? Meine war es nicht. Ich schreibe nicht mehr.'],gebrochener:['Dein Name stand nie in meinem Buch. Wer hat ihn geschrieben?'],pirsch:['Dein Name stand nie in meinem Buch. Du hast mir nur die der anderen gebracht.'],jaeger:['Dein Name stand nie in meinem Buch. Du warst ja nie in der Messe, immer nur im Wald.']}},
 wachmann:{titel:'Der letzte Wachmann',ort:'Vor dem Heiligtum',
  erst:{alle:['Halt. Weiter vorn steht nur noch Garran.','Er bekam den Befehl, die Tore zu schließen. Keiner hinaus, solange die Toten gehen. Er hat gehorcht.','Seine Frau und seine zwei Kinder waren noch drinnen. Er wusste es.','Wenn er halb gefallen ist, hebt er die Waffe und wird still. Dann glüht der Boden um ihn. Lauf aus dem Kreis.'],
   saren:['Mein Auge ist nicht mehr zu retten, Wundarzt. Spar dir das Garn für dich.'],gebrochener:['Du trägst einen Schild. Gegen seinen Zorn hilft er dir nicht. Nur deine Beine.'],pirsch:['Von hinten erwischt man ihn. Einmal. Dann dreht er sich um.'],jaeger:['Pfeile halten ihn nicht auf. Aber sie halten ihn fern. Das ist mehr, als wir hatten.']},
  wieder:{alle:['Du stehst noch. Das ist mehr, als ich von den anderen sagen kann.','Denk an den Kreis. Wenn er still wird, bleib nicht stehen.','Ich habe einmal gezögert. Es hat mich ein Auge gekostet.'],
   saren:['Er blutet nicht wie wir. Verlass dich nicht darauf.'],gebrochener:['Er war wie du. Er hat nur zu lange standgehalten.'],pirsch:['Er hört dich nicht. Aber er spürt, wo es kälter wird.'],jaeger:['Bleib in Bewegung. Er ist langsam, bis er es nicht mehr ist.']},
  nach:{alle:['Es ist still. Zum ersten Mal, seit die Tore zu sind.','Ich übernehme seine Wache. Diesmal bleibt das Tor offen.','Hinter dem Osttor beginnt der Pilgerweg. Geh über das Aquädukt bis zum Dorf. Am Dorfrand, neben der Laterne, wartet ein Fährmann.'],
   saren:['Die Liste ist nicht von ihm. Seine Hände konnten keine Feder mehr halten.'],gebrochener:['Ich habe die Liste nie gesehen. Und ich stand jede Nacht hier.'],pirsch:['Ich habe die Liste nie gesehen. Du stehst also auch bei jemandem auf dem Zettel.'],jaeger:['Ich habe die Liste nie gesehen. Vielleicht jagt jetzt jemand dich.']}}
};
// Garrans Totenliste: fällt nach seinem Tod. Wer die letzte Zeile schrieb, bleibt offen.
export const TOTENLISTE={titel:'Garrans Totenliste',
 alle:['Eine Liste der Toten. Jede Zeile ist durchgestrichen.','Nur die letzte nicht. Die Tinte ist noch feucht.'],
 saren:{name:'Saren',text:['Du kennst dieses Papier. Es ist deine alte Liste, in deiner Schrift.','Dein Name stand schon einmal hier. Jetzt ist er frisch geschrieben. Nicht von dir.']},
 pirsch:{name:'Die Schleierpirsch',text:['Dieselbe Schrift wie auf den Zetteln, die man dir gab.','Du hast nie gefragt, wer sie schreibt. Jetzt schreibt er dich.']},
 jaeger:{name:'Der Jäger',text:['Kein Name. Nur das, was du warst.','Unter der Zeile ist eine Kerbe ins Papier gedrückt. So zählst du sonst deine Pfeile.']},
 gebrochener:{name:'Der Gebrochene',text:['Kein Name. Nur das, was sie dich nennen.','Der Schreiber wusste, dass du kommst.']}};
// Reihenfolge nach Garrans Tod
export const NACH_GARRAN=['Garran fällt. Die Totenliste gleitet aus seiner Hand.','Die gesprungene Glocke schlägt ein einziges Mal, dumpf und gebrochen.','Am ersten Feuer verlischt eine Kerze.','Oren schließt das offene Grab.','Der Wachmann richtet sich auf und übernimmt die Wache.','Er weist den Weg zum Fährmann.'];
