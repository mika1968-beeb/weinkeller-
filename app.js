const ART = {weiss:"Weißwein", rot:"Rotwein", rose:"Rosé", schaum:"Schaumwein"};
const PREISART = {bezahlt:"bezahlt", original:"Originalpreis", recherchiert:"recherchiert", geschenk:"Geschenk"};
document.documentElement.dataset.palette="torf";
try{ const p=localStorage.getItem("wk-farbe"); if(p) document.documentElement.dataset.palette=p; }catch(e){}
const S = {orte:{}, weine:{}, flaschen:{}, tab:(()=>{try{return localStorage.getItem("wk-tab")||"lager";}catch(e){return "lager";}})(), q:"", art:"", open:null, placing:null, loaded:{o:false,w:false,f:false}, err:null, readonly:false};
let db = Store.db;
const LEX = {
  "sauvignon blanc":"Frisch und aromatisch: Stachelbeere, Zitrus, frisches Gras, lebendige Säure.",
  "chardonnay":"Sehr vielseitig: schlank und mineralisch (Chablis) bis cremig mit Butter- und Vanillenoten nach Holzausbau.",
  "pinot grigio":"Als Pinot Grigio meist leicht und frisch, als Grauburgunder oft voller: Birne, Apfel, Mandel.",
  "grauburgunder":"Als Grauburgunder oft kräftig und schmelzig, als Pinot Grigio leichter: Birne, Apfel, Mandel.",
  "weissburgunder":"Dezent und elegant: Apfel, Birne, Nuss, milde Säure.",
  "riesling":"Deutschlands Paradesorte: Pfirsich, Zitrus, Apfel, kräftige Säure, von trocken bis edelsüß.",
  "silvaner":"Zurückhaltend und erdig, Kräuter und Apfel, ein guter Essensbegleiter.",
  "gruner veltliner":"Österreichs Leitsorte: Apfel, Zitrus und das typische Pfefferl.",
  "arneis":"Weißwein aus dem Piemont: zart, Birne, Mandel, weiße Blüten, eher sanfte Säure.",
  "picpoul":"Südfranzösisch mit knackiger Säure und Zitrusfrische, klassisch zu Austern.",
  "turbiana":"Die Rebe des Lugana: saftig, Zitrus und Mandel, schöne Säure, mit Reife cremiger.",
  "vermentino":"Mediterran: Zitrus, Kräuter, ein leicht salziger Abgang.",
  "garganega":"Hauptsorte des Soave: Mandel, Kamille, gelber Apfel, feine Mineralik.",
  "alvarinho":"Aus Nordportugal (in Spanien Albariño): Pfirsich, Zitrus, frisch und leicht salzig.",
  "glera":"Die Rebe des Prosecco: leicht und fruchtig, Apfel, Birne, Blüten.",
  "chenin blanc":"Loire-Klassiker mit hoher Säure: Apfel, Quitte, Honig; auch für Schaumwein.",
  "macabeo":"Mit Xarel·lo und Parellada die klassische Cava-Mischung: frisch, Zitrus, leicht nussig.",
  "trebbiano":"Eine der meistangebauten Sorten Italiens: neutral, frisch, gute Säure.",
  "syrah":"Kräftig und würzig: dunkle Beeren, Pfeffer, Oliven. In Australien heißt sie Shiraz und ist oft fruchtiger.",
  "shiraz":"Australischer Name für Syrah: reife dunkle Frucht, Pfeffer, oft üppig.",
  "pinot noir":"Elegant und feingliedrig: Kirsche, Himbeere, Waldboden, wenig Gerbstoff. In Deutschland Spätburgunder.",
  "spatburgunder":"Deutscher Name für Pinot Noir: Kirsche, Himbeere, Waldboden, wenig Gerbstoff.",
  "primitivo":"Süditalienisch und vollmundig: reife Pflaume und Kirsche, wenig Säure, oft viel Alkohol.",
  "montepulciano":"Aus den Abruzzen: dunkle Kirsche, weiche Tannine, unkomplizierter Essensbegleiter.",
  "sangiovese":"Toskanas Hauptsorte (Chianti, Brunello): Sauerkirsche, Kräuter, kräftige Säure und Gerbstoff.",
  "barbera":"Aus dem Piemont: saftige Kirsche, hohe Säure, wenig Tannin, gut zu Tomatengerichten.",
  "nebbiolo":"Rebe von Barolo und Barbaresco: Rose, Teer, Kirsche, viel Gerbstoff, braucht Zeit.",
  "garnacha":"Warm und fruchtig: Erdbeere, Himbeere, Gewürze. In Frankreich Grenache, Basis vieler Rhône-Cuvées.",
  "grenache":"Warm und fruchtig: Erdbeere, Himbeere, Gewürze. Basis vieler Rhône- und Provence-Weine.",
  "cinsault":"Leicht und duftig, beliebt für Rosé im Süden Frankreichs.",
  "tempranillo":"Spaniens wichtigste Rotweinsorte (Rioja): Kirsche, Tabak, Leder, oft mit Holznoten.",
  "saperavi":"Georgische Sorte mit rotem Fruchtfleisch: tiefdunkel, Brombeere, kräftige Säure.",
  "merlot":"Weich und rund: Pflaume, Kirsche, Schokolade. Wichtig in Bordeaux.",
  "cabernet":"Cabernet Sauvignon gibt Struktur: Cassis, Zeder, Paprika, viel Gerbstoff, lagerfähig.",
  "malbec":"Aus Argentinien und Cahors: dunkel, Pflaume, Veilchen, samtig.",
  "nero d avola":"Siziliens Rotwein: dunkle Kirsche, Pflaume, Gewürze, warm.",
  "dornfelder":"Deutsche Sorte: tiefdunkel, fruchtig, Brombeere, weiche Tannine.",
  "lemberger":"In Österreich Blaufränkisch: Brombeere, Kirsche, Pfeffer, lebendige Säure.",
  "zinfandel":"Kalifornischer Name für Primitivo: üppig, Marmelade, Gewürze.",
  "gamay":"Rebe des Beaujolais: leicht, Himbeere, Banane, kühl getrunken."
};
const ARTLEX = {weiss:"Weißwein wird ohne Schalen vergoren und kühl getrunken.", rot:"Rotwein gärt mit den Schalen, daher Farbe und Gerbstoff.", rose:"Rosé entsteht aus roten Trauben mit kurzem Schalenkontakt.", schaum:"Schaumwein bekommt seine Perlage aus einer zweiten Gärung, in der Flasche oder im Tank."};
function lexFor(w){
  const n = " "+norm(w.rebsorte||"")+" ";
  const hits = Object.entries(LEX).filter(([k])=>n.includes(" "+k+" ")||n.includes(" "+k)).slice(0,3);
  return hits;
}
const FLAGGE = {"italien":"🇮🇹","frankreich":"🇫🇷","deutschland":"🇩🇪","spanien":"🇪🇸","portugal":"🇵🇹","österreich":"🇦🇹","oesterreich":"🇦🇹","schweiz":"🇨🇭","usa":"🇺🇸","vereinigte staaten":"🇺🇸","neuseeland":"🇳🇿","australien":"🇦🇺","südafrika":"🇿🇦","suedafrika":"🇿🇦","argentinien":"🇦🇷","chile":"🇨🇱","georgien":"🇬🇪","griechenland":"🇬🇷","ungarn":"🇭🇺","slowenien":"🇸🇮","kroatien":"🇭🇷","libanon":"🇱🇧","israel":"🇮🇱","england":"🇬🇧","großbritannien":"🇬🇧"};
const flagge = land => FLAGGE[String(land||"").trim().toLowerCase()] || "";
const erzeuger = w => w.erzeuger || (String(w.name||"").includes(" – ") ? w.name.split(" – ")[0] : "");
const weinname = w => w.weinname || (String(w.name||"").includes(" – ") ? w.name.split(" – ").slice(1).join(" – ") : (w.name||""));
const GROESSE = {"0.375":"0,375 l","0.5":"0,5 l","0.75":"0,75 l","1.5":"1,5 l (Magnum)","3":"3 l"};
const groesse = w => GROESSE[String(w.groesse ?? 0.75)] || (String(w.groesse).replace(".",",")+" l");
const PERLAGE = {still:"Still", perlend:"Perlend", schaumend:"Schäumend"};
const perlage = w => w.perlage || (w.art==="schaum" ? "schaumend" : "still");
/* Flaschenform: Durchmesser in cm (liegend = benötigte Fachhöhe). Werte sind typische Maße, je Wein änderbar. */
const FORMEN = {bordeaux:{l:"Bordeaux (schlank)",d:7.6}, schlegel:{l:"Schlegel (Riesling)",d:7.6}, burgund:{l:"Burgund / Barolo (bauchig)",d:8.6}, sekt:{l:"Sekt / Champagner",d:9.2}, magnum:{l:"Magnum 1,5 l",d:10.5}, halb:{l:"Halbe Flasche",d:6.6}};
const BURGUND = ["pinot noir","spatburgunder","chardonnay","nebbiolo","barolo","barbaresco","gamay","syrah","grenache","garnacha","viognier","chablis","bourgogne","bourgueil","rhone"];
const SCHLEGEL = ["riesling","gewurztraminer","gewurz","muller thurgau","rivaner","elsass","alsace","mosel"];
function formGeraten(w){
  const g=Number(w.groesse??0.75); if(g>=1.5) return "magnum"; if(g<=0.5) return "halb";
  if(w.art==="schaum"||perlage(w)==="schaumend") return "sekt";
  const t=" "+norm([w.rebsorte,w.region,w.name].join(" "))+" ";
  if(w.art!=="rose" && BURGUND.some(k=>t.includes(" "+k))) return "burgund";
  if(SCHLEGEL.some(k=>t.includes(" "+k))) return "schlegel";
  return "bordeaux";
}
const form = w => FORMEN[w?.form] ? w.form : formGeraten(w||{});
const durchmesser = w => FORMEN[form(w)].d;
const cm = n => String(n).replace(".",",")+" cm";
const passtIns = (w, fach) => !fach?.hoehe || durchmesser(w) <= fach.hoehe;
/* Lichte Höhen im Weinkühlschrank, von Mika gemessen (01.12.2026); werden einmalig übernommen, wenn noch keine eingetragen sind */
const HOEHEN_K = {1:10,2:8,3:8,4:8,5:10,6:11,7:8,8:8,9:8,10:21};
const stars = n => n ? "★".repeat(n)+"☆".repeat(5-n) : "";
const YEAR = new Date().getFullYear();
/* ---------- Reifekurve (regelbasiert) ----------
   Jeder Wein durchläuft Jugend, Entwicklung, Höhepunkt, Reife und Abbau.
   Die Jahre nach dem Jahrgang stammen aus typischen Werten je Rebsorte, Region und Stil
   [trinkreif ab, Höhepunkt von, Höhepunkt bis, trinkbar bis]. Eigene Angaben haben immer Vorrang. */
const REIFEPROFILE = [
  [/ brunello /, ["rot"], [5,8,15,22], "Brunello di Montalcino", 1],
  [/ (barolo|barbaresco) /, ["rot"], [5,8,15,25], "Barolo / Barbaresco", 1],
  [/ amarone /, ["rot"], [4,6,12,18], "Amarone", 1],
  [/ gran reserva /, ["rot"], [5,8,15,22], "Gran Reserva", 1],
  [/ (grand cru|grosses gewachs|gg) /, null, [4,6,12,18], "Grand Cru / Großes Gewächs", 1],
  [/ (premier cru|1er cru) /, null, [3,4,8,12], "Premier Cru", 1],
  [/ chianti classico /, ["rot"], [2,4,8,12], "Chianti Classico", 0],
  [/ (rioja|ribera|tempranillo|tinta roriz) .*reserva /, ["rot"], [3,5,10,14], "Tempranillo Reserva", 1],
  [/ crianza /, ["rot"], [2,3,6,9], "Crianza", 0],
  [/ (roble|joven) /, ["rot"], [1,1,3,5], "junger spanischer Rotwein", 0],
  [/ (alentejo|douro|dao|lisboa) .*(reserva|grande escolha) | (reserva|grande escolha) .*(alentejo|douro|dao|lisboa) /, ["rot"], [3,5,9,13], "portugiesischer Reserva", 1],
  [/ (alentejo|douro|dao|lisboa|tejo) /, ["rot"], [1,3,6,8], "portugiesischer Rotwein", 0],
  [/ (bordeaux|medoc|saint emilion|pomerol|graves) /, ["rot"], [2,3,7,10], "Bordeaux", 0],
  [/ tempranillo /, ["rot"], [1,2,4,6], "Tempranillo", 0],
  [/ (cabernet) /, ["rot"], [3,5,10,14], "Cabernet Sauvignon", 0],
  [/ nebbiolo /, ["rot"], [3,5,9,13], "Nebbiolo", 0],
  [/ saperavi /, ["rot"], [2,4,8,12], "Saperavi", 0],
  [/ (spatburgunder|pinot noir|pinot nero|blauburgunder) /, ["rot"], [2,3,7,10], "Spätburgunder / Pinot Noir", 0],
  [/ (cotes du rhone|rhone) /, ["rot"], [1,2,4,6], "Côtes du Rhône", 0],
  [/ (syrah|shiraz) /, ["rot"], [2,4,8,12], "Syrah", 0],
  [/ (garnacha|grenache|garnatxa) /, ["rot"], [1,3,6,9], "Garnacha", 0],
  [/ (merlot|malbec) /, ["rot"], [2,3,7,10], "Merlot / Malbec", 0],
  [/ (sangiovese|toscana) /, ["rot"], [1,3,6,9], "Sangiovese", 0],
  [/ barbera /, ["rot"], [1,3,6,9], "Barbera", 0],
  [/ montepulciano /, ["rot"], [1,2,5,8], "Montepulciano", 0],
  [/ (passimento|passimiento|appassimento|ripasso) /, ["rot"], [1,2,5,8], "Appassimento", 0],
  [/ (primitivo|zinfandel|negroamaro|nero d avola) /, ["rot"], [1,2,4,7], "süditalienischer Rotwein", 0],
  [/ (riesling) /, ["weiss"], [1,2,6,10], "Riesling", 0],
  [/ chablis /, ["weiss"], [1,2,5,8], "Chablis", 0],
  [/ (macon|montagny|pouilly fuisse|meursault|bourgogne|burgund) /, ["weiss"], [1,2,5,7], "weißer Burgunder", 0],
  [/ (pouilly fume|sancerre|reuilly) /, ["weiss"], [1,2,4,6], "Sauvignon von der Loire", 0],
  [/ (lugana|turbiana) /, ["weiss"], [0,1,4,6], "Lugana", 0],
  [/ (garganega|soave) /, ["weiss"], [0,1,4,6], "Soave", 0],
  [/ chardonnay /, ["weiss"], [0,1,3,5], "Chardonnay", 0],
  [/ (sauvignon|pinot grigio|grauburgunder|pinot gris|vermentino|picpoul|alvarinho|albarino|gruner|weissburgunder|pinot blanc|vinho verde) /, ["weiss"], [0,0,2,3], "frischer Weißwein", 0],
  [/ (champagne|champagner) /, ["schaum"], [0,1,4,7], "Champagner", 0],
  [/ (cremant|cava|franciacorta|sekt|tresor) /, ["schaum"], [0,1,3,5], "Crémant / Cava", 0],
  [/ (prosecco|glera) /, ["schaum"], [0,0,1,2], "Prosecco", 0],
];
const REIFE_GRUND = {rot:[[1,2,5,7],"Rotwein"], weiss:[[0,1,2,4],"Weißwein"], rose:[[0,0,1,2],"Rosé"], schaum:[[0,1,2,4],"Schaumwein"]};
const PH = {lagern:["darf noch reifen","Jugend"], reif:["trinkreif","Entwicklung"], hoehe:["auf dem Höhepunkt","Höhepunkt"], gereift:["gereift","Reife"], bald:["bald genießen","Ende des Fensters"], ueber:["über dem Höhepunkt","Abbau"]};
const PH_ORDER = ["lagern","reif","hoehe","gereift","bald","ueber"];
const LAGER_TEMP = [[12,"kühl, unter 14 °C","Keller oder Klimaschrank"],[16,"14 bis 18 °C","Kellerraum, Flur"],[20,"um 20 °C","Wohnraum"]];
const kurvenCache = new Map();
function lagerRate(w){
  // Faustregel: 10 °C wärmer lässt Wein etwa doppelt so schnell reifen. Der Kühlschrank gilt als ideal (12 °C).
  const fs = bottles().filter(f=>S.weine[f.wein]===w && (f.status==="eingelagert"||f.status==="eingang"));
  if(!fs.length) return 1;
  const regalTemp = ortListe().find(o=>o.typ!=="kuehlschrank" && o.lagerTemp)?.lagerTemp;
  const temps = fs.map(f=>{ const o=f.ort&&S.orte[f.ort]; if(o?.typ==="kuehlschrank") return 12; return (o?.lagerTemp)||regalTemp||12; });
  const t = temps.reduce((a,b)=>a+b,0)/temps.length;
  return t>12 ? Math.pow(2,(t-12)/10) : 1;
}
const fensterEigen = w => !!w.trinkBis && (w.fensterEigen===true || (w.fensterEigen===undefined && w.geschaetzt!==true));
function berechneKurve(w){
  const t = " "+norm([w.name,w.rebsorte,w.region,w.notiz].join(" "))+" ";
  const p = REIFEPROFILE.find(([re,arten])=>(!arten||arten.includes(w.art))&&re.test(t));
  const [o0,lbl] = p ? [p[2],p[3]] : (REIFE_GRUND[w.art]||REIFE_GRUND.rot);
  const gruende = [lbl];
  let f = 1;
  if(!(p&&p[4]) && / (reserva|riserva|grande escolha|selection|selezione|vieilles vignes|alte reben|reserve) /.test(t)){ f*=1.25; gruende.push("Reserva-Qualität"); }
  if(p&&p[4]){} else if((w.preis||0)>=80){ f*=1.5; gruende.push("gehobene Preisklasse"); } else if((w.preis||0)>=35){ f*=1.2; gruende.push("gehobene Preisklasse"); }
  const o = o0.map(x=>x*f);
  const anteil = i => (o[3]-o[0]) ? (o[i]-o[0])/(o[3]-o[0]) : 0;
  let von, p1, p2, bis, quelle;
  if(fensterEigen(w)){
    bis = w.trinkBis; von = w.trinkVon || Math.min(bis, w.jahrgang ? w.jahrgang+o[0] : bis-2);
    p1 = von+(bis-von)*anteil(1); p2 = von+(bis-von)*anteil(2); quelle = "eigen";
  } else if(w.jahrgang){
    von = w.jahrgang+o[0]; p1 = w.jahrgang+o[1]; p2 = w.jahrgang+o[2]; bis = w.jahrgang+o[3]; quelle = "profil";
  } else if(w.trinkBis){
    // ohne Jahrgang: vorhandenes Fenster als grober Rahmen
    bis = w.trinkBis; von = Math.min(w.trinkVon||bis, bis); p1 = von+(bis-von)*anteil(1); p2 = von+(bis-von)*anteil(2); quelle = "grob";
  } else return null;
  const rate = lagerRate(w);
  const adj = y => y>YEAR ? YEAR+(y-YEAR)/rate : y;
  if(rate>1){ von=adj(von); p1=adj(p1); p2=adj(p2); bis=adj(bis); }
  return {von, p1, p2, bis, quelle, gruende, rate, start: w.jahrgang || Math.floor(von)-1};
}
function kurve(w){ if(!w) return null; if(!kurvenCache.has(w)) kurvenCache.set(w, berechneKurve(w)); return kurvenCache.get(w); }
const J = y => Math.round(y);
const spanne = (a,b) => J(a)===J(b) ? String(J(a)) : J(a)+"–"+J(b);
function reife(w){
  const k = kurve(w); if(!k) return null;
  const y = YEAR;
  let key;
  if(y > k.bis+0.5) key="ueber";
  else if(y < k.von-0.5) key="lagern";
  else if(y < k.p1-0.5) key="reif";
  else if(y <= k.p2+0.5) key="hoehe";
  else if(k.bis-y < 1.5) key="bald";
  else key="gereift";
  return [key, PH[key][0]];
}
const fenster = w => { const k=kurve(w); return k ? spanne(k.von,k.bis) : null; };
const ampel = w => { const r=reife(w); return r ? h("span",{class:"ampel "+r[0],title:"Trinkreife: "+PH[r[0]][1]},h("i"),r[1]) : null; };
/* Freigabe: Markierung des Verwalters für die Familie (sperrt nichts, ist nur ein Hinweis) */
const FREIGABE = {frei:"frei", fragen:"lieber fragen"};
/* Aromen-Set „Le Nez du Vin“, Duo 24 (Jean Lenoir): Nummern wie auf den Fläschchen */
const AROMEN_WEISS = [[1,"Zitrone"],[2,"Grapefruit"],[4,"Ananas"],[6,"Litschi"],[8,"Muskat"],[10,"Birne"],[24,"Weißdorn"],[27,"Honig"],[37,"Johannisbeerknospe"],[47,"Butter"],[48,"Röstbrot"],[50,"Geröstete Haselnuss"]];
const AROMEN_ROT = [[12,"Erdbeere"],[13,"Himbeere"],[15,"Schwarze Johannisbeere"],[17,"Brombeere"],[18,"Kirsche"],[29,"Veilchen"],[30,"Grüne Paprika"],[32,"Trüffel"],[36,"Lakritz"],[40,"Vanille"],[43,"Pfeffer"],[54,"Rauchig"]];
const AROMA = Object.fromEntries([...AROMEN_WEISS,...AROMEN_ROT]);
const NASEN = ["Mika","Stephi"];
const aromaName = n => AROMA[n] || String(n);
/* Wer hat was gerochen: „Beide: Kirsche · Mika: Veilchen · Stephi: Pfeffer“ */
function aromenText(f){
  const a=f.aromen||{}, wer=NASEN.filter(n=>(a[n]||[]).length).concat(Object.keys(a).filter(n=>!NASEN.includes(n)&&(a[n]||[]).length));
  if(!wer.length) return "";
  if(wer.length===1) return wer[0]+": "+a[wer[0]].map(aromaName).join(", ");
  const alle=a[wer[0]].filter(x=>wer.every(n=>a[n].includes(x)));
  const teile=[]; if(alle.length) teile.push((wer.length===2?"Beide":"Alle")+": "+alle.map(aromaName).join(", "));
  for(const n of wer){ const nur=a[n].filter(x=>!alle.includes(x)); if(nur.length) teile.push(n+": "+nur.map(aromaName).join(", ")); }
  return teile.join(" · ");
}
function aromenWahl(f, w){
  const sel={}; for(const n of NASEN) sel[n]=[...((f.aromen||{})[n]||[])];
  let nase; try{ nase=localStorage.getItem("wk-nase"); }catch(e){} if(!NASEN.includes(nase)) nase=NASEN[0];
  const rotZuerst=w.art==="rot";
  const box=h("div",{class:"aromen"});
  const draw=()=>{
    const knopf=([nr,name])=>h("button",{type:"button",class:"aroma","aria-pressed":String(sel[nase].includes(nr)),onclick:()=>{const i=sel[nase].indexOf(nr); i<0?sel[nase].push(nr):sel[nase].splice(i,1); draw();}},h("span",{class:"aroma-nr"},nr),name);
    const gruppe=(titel,liste)=>h("div",{},h("div",{class:"dl",style:"margin:6px 0 4px"},titel),h("div",{class:"aroma-chips"},liste.map(knopf)));
    const andere=NASEN.filter(n=>n!==nase&&sel[n].length);
    box.replaceChildren(
      h("div",{style:"display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"},h("b",{},"Aromen aus dem Set"),
        h("div",{class:"seg small",role:"group","aria-label":"Wer riecht?"},NASEN.map(n=>h("button",{type:"button",class:"seg-b","aria-pressed":String(n===nase),onclick:()=>{nase=n;try{localStorage.setItem("wk-nase",n);}catch(e){}draw();}},n+(sel[n].length?" ("+sel[n].length+")":""))))),
      h("div",{class:"muted",style:"font-size:.82rem"},"Was riecht "+nase+"? Die Nummer steht auf dem Fläschchen."),
      rotZuerst?gruppe("Rotwein-Aromen",AROMEN_ROT):gruppe("Weißwein-Aromen",AROMEN_WEISS),
      h("details",{},h("summary",{class:"muted",style:"font-size:.85rem;cursor:pointer"},rotZuerst?"Weißwein-Aromen":"Rotwein-Aromen"),rotZuerst?gruppe("",AROMEN_WEISS):gruppe("",AROMEN_ROT)),
      andere.length?h("div",{class:"muted",style:"font-size:.82rem"},andere.map(n=>n+" hat "+sel[n].map(aromaName).join(", ")).join(" · ")):null);
    const d=box.querySelector("details"); if(d && sel[nase].some(nr=>(rotZuerst?AROMEN_WEISS:AROMEN_ROT).some(([x])=>x===nr))) d.open=true;
  };
  draw();
  return {box, wert:()=>{ const o={}; for(const n of NASEN) if(sel[n].length) o[n]=[...sel[n]].sort((a,b)=>a-b); return Object.keys(o).length?o:null; }};
}
const FREIGABE_LANG = {frei:"Darf jederzeit getrunken werden", fragen:"Bitte vorher kurz fragen"};
const freigabe = w => FREIGABE[w?.freigabe] ? w.freigabe : null;
const freigabeMarke = w => { const f=freigabe(w); return f?h("span",{class:"marke "+f,title:FREIGABE_LANG[f]},h("span",{},FREIGABE[f])):null; };
/* Reservierung hängt an der einzelnen Flasche (reserviert, reserviertFuer).
   Bis App-Version 16 hing sie am Wein (freigabe "reserviert") und galt für alle Flaschen: das wird weiter gelesen,
   bis der Wein das nächste Mal geändert wird (siehe festigen). */
const altReserviert = w => w?.freigabe==="reserviert";
const istRes = f => f.reserviert!=null ? !!f.reserviert : altReserviert(S.weine[f.wein]);
const resFuer = f => istRes(f) ? String((f.reserviert!=null?f.reserviertFuer:S.weine[f.wein]?.reserviertFuer)||"").trim() : "";
const imKeller = wid => bottles().filter(f=>f.wein===wid&&!raus(f)).sort((a,b)=>code(a).localeCompare(code(b),"de",{numeric:true}));
const anlassListe = fs => [...new Set(fs.filter(istRes).map(resFuer))].sort((x,y)=>(!x)-(!y)||x.localeCompare(y,"de"));
const resMarke = (text,titel) => h("span",{class:"marke reserviert",title:titel||text},h("span",{},text));
const flaschenMarke = f => istRes(f)&&!raus(f) ? resMarke("reserviert"+(resFuer(f)?" · "+resFuer(f):""),"Ist für einen besonderen Anlass gedacht") : freigabeMarke(wein(f));
/* Markierungen eines Weins: „1 von 3 für Silvester“, dazu die Freigabe für die übrigen Flaschen */
function marken(wid){
  const fs=imKeller(wid), res=fs.filter(istRes), alle=res.length===fs.length, fuer=anlassListe(res).filter(Boolean).join(", ");
  return [res.length?resMarke(alle?"reserviert"+(fuer?" · "+fuer:""):res.length+" von "+fs.length+(fuer?" für "+fuer:" reserviert"),res.length+" von "+fs.length+" reserviert"+(fuer?" für "+fuer:"")):null,
    res.length&&alle?null:freigabeMarke(S.weine[wid])].filter(Boolean);
}
const ANLASS_VORSCHLAG = ["Weihnachten","Silvester","Geburtstag","Ostern"];
/* Anlässe der reservierten Flaschen, die noch im Keller sind, mit Anzahl Flaschen */
function anlaesse(){ const m=new Map(); for(const f of imLager().concat(offen())){ const a=resFuer(f); if(a) m.set(a,(m.get(a)||0)+1); } return [...m].sort((x,y)=>x[0].localeCompare(y[0],"de")); }
const istVerwalter = () => Store.rolle==="verwalter";
/* Alte Reservierung am Wein auf seine Flaschen übertragen, damit nichts verloren geht */
async function festigen(wid){
  const w=S.weine[wid]; if(!altReserviert(w)) return;
  for(const f of imKeller(wid)) if(f.reserviert==null) await write(f.id,{reserviert:true,reserviertFuer:w.reserviertFuer||null});
  await db.doc("weine/"+wid).update({freigabe:null,reserviertFuer:null});
}
async function setzeFreigabe(wid, f){ await festigen(wid); await db.doc("weine/"+wid).update({freigabe:f||null}); }
/* ids: reservieren, weg: Reservierung aufheben */
async function setzeReservierung(wid, ids, anlass, weg=[]){
  await festigen(wid);
  const a=String(anlass||"").trim().slice(0,60)||null;
  for(const id of ids) await write(id,{reserviert:true,reserviertFuer:a});
  for(const id of weg) await write(id,{reserviert:false,reserviertFuer:null});
}

function h(tag, attrs, ...kids){
  const el = document.createElement(tag);
  for (const [k,v] of Object.entries(attrs||{})){
    if (v==null || v===false) continue;
    if (k==="class") el.className=v; else if (k.startsWith("on")) el.addEventListener(k.slice(2),v);
    else el.setAttribute(k, v===true?"":v);
  }
  for (const c of kids.flat()){ if (c==null||c===false) continue; el.append(c instanceof Node?c:document.createTextNode(String(c))); }
  return el;
}
const eur = n => n==null ? "–" : n.toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const code = f => !f.ort ? "Kiste" : f.ort + "-" + f.fach + (f.platz ? "-" + f.platz : "");
const wein = f => S.weine[f.wein] || {name:"Unbekannter Wein", art:"rot"};
const jg = w => w.jahrgang || "o. Jg.";
const norm = t => String(t??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ");
const SYN = [["grauburgunder","pinot grigio","pinot gris"],["spatburgunder","pinot noir","pinot nero"],["syrah","shiraz"],["weissburgunder","pinot bianco","pinot blanc"],["garnacha","grenache","garnatxa"],["turbiana","trebbiano di lugana","lugana"],["alvarinho","albarino"],["tempranillo","tinta roriz","aragonez"],["sekt","schaumwein","prosecco","cava","cremant","champagne"]];
function terms(q){ const n=norm(q).trim(); if(!n) return []; const out=[n]; if(n.length>=4) for(const g of SYN) if(g.some(x=>x.startsWith(n)||n.startsWith(x))) out.push(...g); return out; }
const haystack = (w,wid) => " "+norm([w.name,w.notiz,w.rebsorte,w.land,w.region,w.jahrgang,ART[w.art]].join(" "))+(wid?" "+norm(anlassListe(imKeller(wid)).join(" ")):"");
function toast(msg){ document.querySelectorAll(".toast").forEach(x=>x.remove()); const t=h("div",{class:"toast",role:"status"},msg); document.body.append(t); setTimeout(()=>t.remove(),2200); }
const bottles = () => Object.entries(S.flaschen).map(([id,f])=>({id,...f}));
const imLager = () => bottles().filter(f=>f.status==="eingelagert");
const offen = () => bottles().filter(f=>f.status==="bestellt"||f.status==="eingang");
const getrunken = () => bottles().filter(f=>f.status==="getrunken");
const geoeffnet = () => bottles().filter(f=>f.status==="geoeffnet").sort((a,b)=>(a.geoeffnetAm||"").localeCompare(b.geoeffnetAm||""));
const raus = f => f.status==="getrunken"||f.status==="geoeffnet";
/* Wie lange eine offene Flasche mit Verschluss im Kühlschrank etwa hält (Tage) */
const HALT = {schaum:[1,3], weiss:[3,5], rose:[3,5], rot:[3,5]};
const halt = w => perlage(w)!=="still" ? HALT.schaum : (HALT[w.art]||HALT.rot);
const offenTage = f => { if(!f.geoeffnetAm) return 0; const a=new Date(f.geoeffnetAm), b=new Date(); a.setHours(0,0,0,0); b.setHours(0,0,0,0); return Math.max(0,Math.round((b-a)/864e5)); };
const offenSeit = f => { const d=offenTage(f); return d===0?"heute geöffnet":d===1?"seit gestern offen":"seit "+d+" Tagen offen"; };
function offenHinweis(f){
  const [lo,hi]=halt(wein(f)), d=offenTage(f);
  if(d>hi) return ["alt","Schon eine Weile offen. Probier, ob er noch schmeckt, und trink ihn bald aus."];
  if(d>=lo) return ["bald","Am besten in den nächsten Tagen austrinken."];
  return ["gut","Hält mit Verschluss im Kühlschrank etwa "+(lo===hi?lo:lo+"–"+hi)+" Tage."];
}
async function oeffnen(id){
  const f=S.flaschen[id]||{};
  await write(id,{status:"geoeffnet",geoeffnetAm:new Date().toISOString(),zuletzt:f.ort?code(f):(f.zuletzt||"Kiste"),ort:null,fach:null,platz:null});
  toast("Geöffnet. Bewerten kannst du, wenn die Flasche leer ist.");
  pruefeNachkauf(f.wein);
}
async function leer(id){ await write(id,{status:"getrunken",getrunkenAm:new Date().toISOString()}); openRate(id); }
function offenKarte(f){
  const w=wein(f), [k,t]=offenHinweis(f);
  return h("div",{class:"vk offen-k"},
    h("button",{class:"vk-top",style:"border:0;background:none;padding:0;color:inherit;font:inherit;text-align:left;cursor:pointer",onclick:()=>openSheet(f.id)},h("i",{class:"dot c-"+w.art,style:"margin:0"}),h("div",{style:"min-width:0;flex:1"},h("div",{class:"wrow-erz"},erzeuger(w)||weinname(w)),h("div",{},(erzeuger(w)?weinname(w)+" ":"")+(w.jahrgang||""))),h("span",{class:"pill offen-"+k},offenSeit(f))),
    h("div",{class:"muted",style:"font-size:.85rem"},t, aromenText(f)?" Gerochen: "+aromenText(f)+".":"", f.notiz?" Notiz: „"+f.notiz.slice(0,80)+(f.notiz.length>80?"…":"")+"“":""),
    h("div",{class:"toolbar"},h("button",{class:"btn small primary",onclick:async()=>{try{await leer(f.id);}catch(e){}}},"Leer & bewerten"),h("button",{class:"btn small",onclick:()=>openRate(f.id)},f.notiz||f.bewertung||f.aromen?"Eindruck ändern":"Erster Eindruck")));
}
function offenBlock(){
  const o=geoeffnet(); if(!o.length) return null;
  return h("div",{style:"display:flex;flex-direction:column;gap:10px"},h("h3",{style:"margin:0"},o.length===1?"Gerade offen":"Gerade offen ("+o.length+")"),...o.map(offenKarte));
}
const ortListe = () => Object.entries(S.orte).map(([id,o])=>({id,...o})).sort((a,b)=>(a.reihenfolge??9)-(b.reihenfolge??9));
function occupant(ort,fach,platz){ return imLager().find(f=>f.ort===ort&&f.fach===fach&&f.platz===platz); }

async function write(id, patch){
  try { await db.doc("flaschen/"+id).update(patch); }
  catch(e){ toast("Speichern hat nicht geklappt. Bitte nochmal versuchen."); throw e; }
}

/* ---------- render ---------- */
function syncBadge(){
  const st = Store.status;
  if (Store.mode==="lokal") return h("span",{class:"sync lokal",title:"Nur auf diesem Gerät gespeichert"},"nur lokal");
  if (!st.online) return h("span",{class:"sync off"},"offline"+(st.pending?" · "+st.pending+" wartet":""));
  if (st.error||st.bild) return h("span",{class:"sync err",title:st.error||st.bild},"Abgleich gestört");
  if (st.pending) return h("span",{class:"sync wait"},"speichert …");
  return h("span",{class:"sync ok"},"synchron");
}
function renderStats(){
  const lager = bestand(), off = offen(), dr = getrunken();
  const wert = lager.reduce((s,f)=>s+(wein(f).preis||0),0);
  const st = document.getElementById("stats"); st.replaceChildren();
  if (needsLogin()) return;
  if (S.loaded.f){
    st.append(h("span",{},h("b",{},lager.length)," Flaschen"), h("span",{},"davon ",h("b",{},off.length)," in der Kiste"), ...(geoeffnet().length?[h("span",{},h("b",{},geoeffnet().length)," offen")]:[]), h("span",{},h("b",{},dr.length)," getrunken"), h("span",{},h("b",{},lager.filter(f=>["bald","ueber"].includes(reife(wein(f))?.[0])).length)," bald trinken"), h("span",{},"Wert ",h("b",{},eur(wert))), syncBadge());
  } else st.append(h("span",{}, S.err || "Bestand wird geladen …"));
}
const needsLogin = () => S.loaded.f && Store.cloudConfigured && Store.mode!=="lokal" && !Store.user;
function render(){
  const off = offen();
  renderStats();
  if (needsLogin()){ document.getElementById("tabs").replaceChildren(); const v=document.getElementById("view"); v.replaceChildren(renderLogin()); return; }
  if (Store.user && Store.member===false){ document.getElementById("tabs").replaceChildren(); document.getElementById("view").replaceChildren(renderKeinZugang()); return; }

  const tabs = [["heute","Heute",geoeffnet().length],["lager","Lager"],["liste","Weine"],["reife","Trinkreife"],["eingang","Kiste",off.length],["getrunken","Getrunken"],["mehr","Mehr"]];
  const nav = document.getElementById("tabs"); nav.replaceChildren(...tabs.map(([id,l,n])=>h("button",{role:"tab","aria-selected":String(S.tab===id),onclick:()=>{S.tab=id;S.placing=null;try{localStorage.setItem("wk-tab",id);}catch(e){}render();window.scrollTo({top:0});}},l,n?h("span",{class:"badge"},n):null)));

  const v = document.getElementById("view"); v.replaceChildren();
  document.getElementById("app").classList.toggle("placing", !!S.placing);
  if (!S.loaded.f){ v.append(h("div",{class:"empty"}, S.err || "Bestand wird geladen …")); return; }
  if (!bottles().length && !["eingang","mehr"].includes(S.tab)){ v.append(h("div",{class:"empty"},"Noch keine Flaschen erfasst. Leg im Tab „Kiste“ die erste Flasche an oder spiel unter „Mehr“ eine Sicherung ein.")); }
  (({heute:renderHeute, lager:renderLager, liste:renderListe, reife:renderReife, eingang:renderEingang, getrunken:renderGetrunken, mehr:renderMehr})[S.tab]||renderLager)(v);
  document.querySelector(".banner")?.remove();
  if (S.placing){
    const f = S.flaschen[S.placing], w = f?wein(f):{};
    document.body.append(h("div",{class:"banner",role:"status"}, h("div",{style:"min-width:0"},h("b",{},"Platz wählen: "), w.name+" "+jg(w)), h("div",{style:"display:flex;gap:6px;flex:0 0 auto"},f?.ort?h("button",{class:"btn small",onclick:async()=>{const id=S.placing,alt=code(f);S.placing=null;try{await write(id,{ort:null,fach:null,platz:null,status:"eingang",zuletzt:alt});toast("Liegt jetzt in der Kiste");}catch(e){} render();}},"In die Kiste"):null,h("button",{class:"btn small",onclick:()=>{S.placing=null;render();}},"Abbrechen"))));
  }
}

function slotBtn(o, fach, p, ersatz){
  const f = occupant(o.id, fach.nr, p) || ersatz?.[p];
  const label = (o.id+"-"+fach.nr+"-"+p);
  if (f){ const w = wein(f);
    const eng=!passtIns(w,fach);
    return h("button",{class:"slot "+w.art+(eng?" eng":""),title:label+": "+w.name+" "+jg(w)+(eng?" (Fach eigentlich zu niedrig)":""),"aria-label":label+": "+w.name+" "+jg(w),onclick:()=>S.placing?toast("Dieser Platz ist belegt."):openSheet(f.id)}); }
  const zuKlein = S.placing && !passtIns(wein(S.flaschen[S.placing]||{}),fach);
  return h("button",{class:"slot frei"+(zuKlein?" zuklein":""),title:label+" frei"+(zuKlein?" (zu niedrig für diese Flasche)":""),"aria-label":label+" frei",onclick:()=>S.placing?place(o.id,fach.nr,p):null});
}

function openHoehe(o, fach){
  const inp=h("input",{type:"number",inputmode:"decimal",step:"0.5",min:"4",max:"60",value:fach.hoehe??"",style:"width:6em;padding:8px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--fg);font-size:16px"});
  const close=modal("Höhe von "+o.id+"-"+fach.nr,
    h("p",{class:"muted",style:"margin:0"},"Wie viel Platz ist in diesem Fach nach oben? Die Flaschen liegen, also zählt ihr Durchmesser: schlanke Bordeaux-Flaschen etwa 7,6 cm, bauchige Burgunder- und Barolo-Flaschen etwa 8,6 cm, Sekt und Champagner etwa 9,2 cm."),
    h("div",{class:"toolbar",style:"align-items:center"},inp,h("span",{},"cm")),
    h("div",{class:"actions"},h("button",{class:"btn primary",onclick:async()=>{
      const v=Number(String(inp.value).replace(",","."))||null;
      const faecher=o.faecher.map(x=>x.nr===fach.nr?{...x,hoehe:v}:x);
      await db.doc("orte/"+o.id).update({faecher}); close(); toast("Gespeichert");
    }},"Speichern"),h("button",{class:"btn",onclick:()=>close()},"Abbrechen")));
  inp.focus();
}
function renderFach(o, fach){
  let loose = imLager().filter(f=>f.ort===o.id&&f.fach===fach.nr&&!f.platz);
  // Flaschen ohne genauen Platz füllen (nur in der Anzeige) die freien Kreise des Fachs, damit das Fach so aussieht wie es ist
  const ersatz = {};
  if (!S.placing && loose.length){
    const frei = fach.plaetze.filter(p=>!occupant(o.id,fach.nr,p));
    const vorneZuerst = [...frei.filter(p=>p.startsWith("V")),...frei.filter(p=>!p.startsWith("V"))];
    loose.slice(0,vorneZuerst.length).forEach((f,i)=>{ ersatz[vorneZuerst[i]]=f; });
    loose = loose.slice(vorneZuerst.length);
  }
  const belegt = imLager().filter(f=>f.ort===o.id&&f.fach===fach.nr).length;
  const rows = [];
  const hinten = fach.plaetze.filter(p=>p.startsWith("H")), vorne = fach.plaetze.filter(p=>p.startsWith("V"));
  if (hinten.length || vorne.length){
    if (hinten.length) rows.push(h("div",{class:"slots"},h("span",{class:"lbl"},"H"),hinten.map(p=>slotBtn(o,fach,p,ersatz))));
    if (vorne.length) rows.push(h("div",{class:"slots"},h("span",{class:"lbl"},"V"),vorne.map(p=>slotBtn(o,fach,p,ersatz))));
  } else rows.push(h("div",{class:"slots"},fach.plaetze.map(p=>slotBtn(o,fach,p,ersatz))));
  return h("div",{class:"fach"},
    h("div",{class:"fach-head"},h("span",{},h("span",{class:"code"},o.id+"-"+fach.nr),(fach.hoehe||o.typ==="kuehlschrank")?h("button",{class:"hoehe",title:"Lichte Höhe ändern",onclick:()=>openHoehe(o,fach)},fach.hoehe?cm(fach.hoehe):"Höhe?"):null),
      S.placing ? h("button",{class:"btn small",onclick:()=>place(o.id,fach.nr,null)},"ins Fach") : h("span",{class:"muted"},belegt+"/"+fach.plaetze.length)),
    rows,
    loose.length ? h("div",{class:"loose"},loose.map(f=>{const w=wein(f);return h("button",{class:"chip",onclick:()=>openSheet(f.id)},h("i",{class:"c-"+w.art}),h("span",{},w.name+" "+jg(w)));})) : null);
}

function renderLager(v){
  v.append(h("div",{class:"legend"},Object.entries(ART).map(([k,l])=>h("span",{},h("i",{class:"dot c-"+k}),l)),h("span",{},"Gestrichelt = frei. Neben dem Fach steht seine lichte Höhe, zum Ändern antippen.")));
  const box = h("div",{style:"display:flex;flex-direction:column;gap:16px;margin-top:12px"});
  for (const o of ortListe()){
    const cap = o.faecher.reduce((s,f)=>s+f.plaetze.length,0), used = imLager().filter(f=>f.ort===o.id).length;
    const card = h("section",{class:"ort"}, h("div",{class:"ort-head"}, h("h2",{},o.name," ",h("span",{class:"code muted"},o.id)), h("span",{class:"muted"},used+" von "+cap+" Plätzen belegt")));
    const zones = o.typ==="kuehlschrank" ? [["weiss","Weißweinzone"],["rot","Rotweinzone"]] : [[null,null]];
    for (const [z,zl] of zones){
      const fs = o.faecher.filter(f=>!z||f.zone===z);
      card.append(h("div",{class:"zone"}, zl?h("h3",{},zl):null, h("div",{class:"faecher"},fs.map(f=>renderFach(o,f)))));
    }
    box.append(card);
  }
  box.append(regalForm());
  v.append(box);
}

function regalForm(){
  const n = ortListe().filter(o=>o.typ==="regal").length+1;
  const p = h("section",{class:"panel"}, h("h2",{},"Regal hinzufügen"), h("p",{class:"muted",style:"margin:0"},"Das neue Regal bekommt den Code R"+n+". Fächer zählen von oben, Plätze von links."));
  const form = h("form",{class:"grid",onsubmit:async e=>{
    e.preventDefault(); const fd=new FormData(form);
    const faecher=+fd.get("faecher"), plaetze=+fd.get("plaetze");
    if (!(faecher>0&&faecher<=60&&plaetze>0&&plaetze<=20)){ toast("Bitte 1–60 Fächer und 1–20 Plätze angeben."); return; }
    const id="R"+n;
    try{ await db.doc("orte/"+id).set({name:fd.get("name")||("Lagerregal "+n),kurz:id,typ:"regal",reihenfolge:n,faecher:Array.from({length:faecher},(_,i)=>({nr:i+1,plaetze:Array.from({length:plaetze},(_,j)=>String(j+1))}))}); toast(id+" angelegt"); }
    catch(e){ toast("Regal konnte nicht angelegt werden."); }
  }},
    h("label",{class:"wide"},"Name",h("input",{id:"r-name",name:"name",placeholder:"Lagerregal "+n})),
    h("label",{},"Fächer",h("input",{id:"r-faecher",name:"faecher",type:"number",min:"1",max:"60",value:"14",required:true})),
    h("label",{},"Plätze pro Fach",h("input",{id:"r-plaetze",name:"plaetze",type:"number",min:"1",max:"20",value:"3",required:true})),
    h("div",{style:"display:flex;align-items:flex-end"},h("button",{class:"btn primary",type:"submit"},"Regal anlegen")));
  p.append(form); return p;
}

function groupByWine(list){
  const g = {}; for (const f of list){ (g[f.wein] ||= []).push(f); }
  return Object.entries(g).map(([wid,fs])=>({wid,w:S.weine[wid]||{name:"Unbekannt",art:"rot"},fs})).sort((a,b)=>a.w.name.localeCompare(b.w.name,"de"));
}

function renderListe(v){
  const search = h("input",{type:"search",id:"q",class:"suche",placeholder:"Wein suchen: Weingut, Rebsorte, Region …","aria-label":"Wein suchen",value:S.q,oninput:e=>{S.q=e.target.value;drawList();}});
  const filters = h("div",{class:"toolbar"},[["","Alle"],...Object.entries(ART)].map(([k,l])=>h("button",{class:"filter","aria-pressed":String(S.art===k),onclick:()=>{S.art=k;render();}},l)),h("button",{class:"filter","aria-pressed":String(!!S.bald),onclick:()=>{S.bald=!S.bald;render();}},"Bald trinken"),h("button",{class:"filter","aria-pressed":String(!!S.res),onclick:()=>{S.res=S.res?"":"*";render();}},"Reserviert"));
  const al = anlaesse(), resAlle = imLager().concat(offen()).filter(istRes);
  const resFilter = S.res ? h("div",{class:"toolbar"},
    [["*","Alle reservierten",resAlle.length],...al.map(([a,n])=>[a,a,n]),...(resAlle.some(f=>!resFuer(f))&&al.length?[["-","ohne Anlass",resAlle.filter(f=>!resFuer(f)).length]]:[])]
      .map(([k,l,n])=>h("button",{class:"filter","aria-pressed":String(S.res===k),onclick:()=>{S.res=k;render();}},l+" ("+n+")"))) : null;
  const listBox = h("div");
  v.append(h("div",{class:"suche-box"},search));
  v.append(statistikPanel(true));
  v.append(h("div",{style:"display:flex;flex-direction:column;gap:10px"},filters,resFilter,listBox));
  function drawList(){
    const ts = terms(S.q);
    const groups = groupByWine(imLager().concat(offen()).filter(f=>!S.res||(istRes(f)&&(S.res==="*"||resFuer(f)===(S.res==="-"?"":S.res))))).filter(({wid,w})=>(!S.art||w.art===S.art)&&(!S.bald||["bald","ueber","gereift"].includes(reife(w)?.[0]))&&(!ts.length||ts.some(t=>haystack(w,wid).includes(" "+t))));
    if (S.bald) groups.sort((a,b)=>kurve(a.w).bis-kurve(b.w).bis);
    listBox.replaceChildren();
    if (!groups.length){ listBox.append(h("div",{class:"empty"},S.res?"Kein Wein reserviert. So reservierst du einen: Tipp auf den Wein und dann auf „Flaschen reservieren“. Dort wählst du, wie viele es sein sollen und wofür, zum Beispiel Weihnachten.":"Nichts gefunden.")); return; }
    if (S.res) { const k=x=>anlassListe(x.fs)[0]||""; groups.sort((a,b)=>(!k(a))-(!k(b))||k(a).localeCompare(k(b),"de")||a.w.name.localeCompare(b.w.name,"de")); }
    const l = h("div",{class:"list"});
    for (const {wid,w,fs} of groups){
      const ein = fs.filter(f=>f.status!=="eingelagert").length;
      l.append(h("button",{class:"wrow",onclick:()=>openWine(wid)},
        flascheBild(w),
        h("div",{class:"wrow-t"},
          erzeuger(w)?h("div",{class:"wrow-erz"},erzeuger(w)):null,
          h("div",{class:"wrow-name"},weinname(w)+(w.jahrgang?" "+w.jahrgang:"")),
          w.region?h("div",{class:"wrow-reg"},w.region):null,
          w.rebsorte?h("div",{class:"wrow-reb"},w.rebsorte):null,
          reife(w)?h("div",{style:"margin-top:4px"},ampel(w)):null),
        h("div",{class:"wrow-r"},
          h("div",{class:"wrow-n"},String(fs.length)),
          marken(wid),
          ein?h("div",{class:"wrow-ein"},ein+" in der Kiste"):null,
          w.preis!=null?h("div",{class:"wrow-p"},eur(w.preis)):null,
          h("div",{class:"wrow-icons"},h("i",{class:"dot c-"+w.art,style:"margin:0"}),flagge(w.land)?h("span",{class:"flag",title:w.land},flagge(w.land)):null),
          h("div",{class:"wrow-g"},groesse(w).replace(" (Magnum)","")))));
    }
    listBox.append(l);
  }
  drawList();
  v.append(h("div",{class:"toolbar",style:"margin-top:14px"},h("button",{class:"btn",onclick:e=>exportCsv(e.currentTarget)},"Bestand als CSV exportieren"),h("span",{class:"muted"},"Für Excel oder Numbers")));
}

/* Alter Vinozell-Code wie LR1-F12-P01 → freier Platz R1-12-1, falls es ihn gibt */
function vorschlagPlatz(f){
  let m=String(f.zuletzt||"").match(/^([A-Z]+\d*)-(\d+)-(\w+)$/), ort, fach, platz;
  if(m){ ort=m[1]; fach=+m[2]; platz=m[3]; }
  else { m=String(f.alterCode||"").match(/^LR(\d+)-F(\d+)-P0*(\d+)$/i); if(!m) return null; ort="R"+m[1]; fach=+m[2]; platz=String(+m[3]); }
  const o=S.orte[ort];
  if(!o||!(o.faecher||[]).some(x=>x.nr===fach&&x.plaetze.includes(platz))||occupant(ort,fach,platz)) return null;
  return {ort,fach,platz};
}
function renderEingang(v){
  const off = offen();
  const box = h("div",{style:"display:flex;flex-direction:column;gap:16px"});
  if (Claude.enabled()) box.append(importPanel());
  if (off.length){
    const l = h("div",{class:"list"});
    for (const f of off.sort((a,b)=>wein(a).name.localeCompare(wein(b).name,"de"))){
      const w = wein(f);
      l.append(h("div",{class:"row",style:"cursor:default"},h("i",{class:"dot c-"+w.art}),
        h("div",{class:"t"},h("div",{class:"n"},w.name+" "+jg(w)),h("div",{class:"s"},h("span",{class:"pill "+f.status},f.status==="bestellt"?"bestellt":f.zuletzt?"herausgenommen":"geliefert"),f.zuletzt&&f.status!=="bestellt"?h("span",{class:"muted"}," vorher "+f.zuletzt):f.alterCode?h("span",{class:"muted"}," alter Code "+f.alterCode):"")),
        h("div",{class:"actions"},
          f.status==="bestellt"?h("button",{class:"btn small",onclick:()=>write(f.id,{status:"eingang"}).then(()=>toast("Als geliefert markiert"),()=>{})},"Geliefert"):null,
          vorschlagPlatz(f)?h("button",{class:"btn small",title:"Zurück an den vorherigen Platz",onclick:async()=>{const z=vorschlagPlatz(f);try{await write(f.id,{ort:z.ort,fach:z.fach,platz:z.platz,status:"eingelagert"});toast("Eingelagert in "+z.ort+"-"+z.fach+"-"+z.platz);}catch(e){}}},"Zurück nach "+(()=>{const z=vorschlagPlatz(f);return z.ort+"-"+z.fach+"-"+z.platz;})()):null,
          h("button",{class:"btn small primary",onclick:()=>{S.placing=f.id;S.tab="lager";render();window.scrollTo({top:0});}},"Einlagern"))));
    }
    box.append(l);
  } else box.append(h("div",{class:"empty"},"Die Kiste ist leer. Hier stehen Flaschen, die noch keinen festen Platz haben: neu gekaufte, bestellte oder aus dem Regal genommene."));
  box.prepend(nachkaufPanel());
  box.append(neuForm());
  v.append(box);
}

function neuForm(){
  const p = h("section",{class:"panel"},h("h2",{},"Flaschen hinzufügen"),h("p",{class:"muted",style:"margin:0"},"Der Wein wird einmal angelegt, die Flaschen landen in der Kiste."));
  const form = h("form",{class:"grid",onsubmit:async e=>{
    e.preventDefault(); const fd=new FormData(form);
    const n = Math.max(1,Math.min(48,+fd.get("anzahl")||1));
    const wid = "w-"+Date.now().toString(36);
    const preis = fd.get("preis")===""?null:Number(String(fd.get("preis")).replace(",","."));
    try{
      await db.doc("weine/"+wid).set({name:fd.get("name").trim(),jahrgang:fd.get("jahrgang")?+fd.get("jahrgang"):null,art:fd.get("art"),rebsorte:fd.get("rebsorte").trim(),land:fd.get("land").trim(),region:fd.get("region").trim(),preis,preisart:preis==null?null:fd.get("preisart")});
      for (let i=0;i<n;i++) await db.collection("flaschen").add({wein:wid,ort:null,fach:null,platz:null,status:fd.get("status"),alterCode:null,getrunkenAm:null});
      form.reset(); toast(n+(n===1?" Flasche":" Flaschen")+" in der Kiste");
    }catch(e){ toast("Speichern hat nicht geklappt."); }
  }},
    h("label",{class:"wide"},"Wein",h("input",{id:"n-name",name:"name",required:true,placeholder:"Erzeuger – Wein"})),
    h("label",{},"Jahrgang",h("input",{id:"n-jg",name:"jahrgang",type:"number",min:"1900",max:"2100",placeholder:"leer = ohne"})),
    h("label",{},"Weinart",h("select",{id:"n-art",name:"art"},Object.entries(ART).map(([k,l])=>h("option",{value:k},l)))),
    h("label",{},"Land",h("input",{id:"n-land",name:"land"})),
    h("label",{},"Rebsorte",h("input",{id:"n-rebsorte",name:"rebsorte",placeholder:"z. B. Riesling"})),
    h("label",{},"Region",h("input",{id:"n-region",name:"region"})),
    h("label",{},"Preis / Flasche (€)",h("input",{id:"n-preis",name:"preis",inputmode:"decimal"})),
    h("label",{},"Preisart",h("select",{id:"n-preisart",name:"preisart"},Object.entries(PREISART).map(([k,l])=>h("option",{value:k},l)))),
    h("label",{},"Anzahl",h("input",{id:"n-anzahl",name:"anzahl",type:"number",min:"1",max:"48",value:"1"})),
    h("label",{},"Status",h("select",{id:"n-status",name:"status"},h("option",{value:"eingang"},"geliefert"),h("option",{value:"bestellt"},"bestellt"))),
    h("div",{style:"display:flex;align-items:flex-end"},h("button",{class:"btn primary",type:"submit"},"Hinzufügen")));
  p.append(form); return p;
}

function renderGetrunken(v){
  const dr = getrunken().sort((a,b)=>(b.getrunkenAm||"").localeCompare(a.getrunkenAm||""));
  const ob=offenBlock(); if(ob){ ob.style.marginBottom="16px"; v.append(ob); }
  if (!dr.length){ v.append(h("div",{class:"empty"},"Noch nichts getrunken. So geht es: Tipp im Lager auf die Flasche und dann auf „Öffnen“. Sie steht dann unter „Gerade offen“. Wenn sie leer ist, tippst du auf „Leer & bewerten“, vergibst Sterne und schreibst eine Notiz. Die Flasche erscheint dann hier, und du kannst die Bewertung jederzeit ändern.")); return; }
  const l = h("div",{class:"list"});
  for (const f of dr){ const w = wein(f);
    l.append(h("button",{class:"row",onclick:()=>openSheet(f.id)},flascheBild(w,"klein"),h("div",{class:"t"},h("div",{class:"n"},w.name+" "+jg(w)),h("div",{class:"s"},"aus "+(f.zuletzt||"–"),f.bewertung?h("span",{style:"color:var(--warn);margin-left:8px"},stars(f.bewertung)):null),f.essen?h("div",{class:"s"},"zu "+f.essen):null,aromenText(f)?h("div",{class:"s"},aromenText(f)):null,f.notiz?h("div",{class:"s",style:"font-style:italic"},"„"+f.notiz.slice(0,120)+(f.notiz.length>120?"…":"")+"“"):null),h("span",{class:"muted"},f.getrunkenAm?new Date(f.getrunkenAm).toLocaleDateString("de-DE"):""))); }
  v.append(l);
  if (istVerwalter()) v.append(h("div",{class:"toolbar",style:"margin-top:14px;align-items:center"},h("button",{class:"btn",onclick:()=>openAufraeumen()},"Liste aufräumen"),h("span",{class:"muted"},"Einzelne Flasche: antippen und „Löschen“")));
}
/* Löschen ohne Browser-Dialog: erster Tipp fragt nach, zweiter Tipp löscht */
function zweimal(btn, frage, fn){
  if (btn.dataset.sicher){ fn(); return; }
  const alt=btn.textContent; btn.dataset.sicher="1"; btn.textContent=frage; btn.classList.add("warnen");
  setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.sicher; btn.textContent=alt; btn.classList.remove("warnen"); } },4000);
}
function openAufraeumen(){
  const dr=getrunken(), grenze=d=>{const x=new Date();x.setMonth(x.getMonth()-d);return x.toISOString();};
  const aelter=m=>dr.filter(f=>(f.getrunkenAm||"")<grenze(m));
  const weg=(btn,fs)=>{ if(!fs.length){toast("Da ist nichts zu löschen.");return;}
    zweimal(btn,fs.length+(fs.length===1?" Flasche":" Flaschen")+" löschen? Nochmal tippen",async()=>{ try{ for(const f of fs) await db.doc("flaschen/"+f.id).delete(); close(); toast(fs.length+" gelöscht"); render(); }catch(e){ toast("Löschen hat nicht geklappt."); } }); };
  const close=modal("Getrunkene aufräumen",
    h("p",{class:"muted",style:"margin:0"},"Gelöschte Flaschen verschwinden aus „Getrunken“ und aus der Statistik. Ihre Sterne und Notizen gehen dabei verloren. Der Wein selbst und die Flaschen im Keller bleiben, wie sie sind."),
    h("div",{class:"actions",style:"flex-direction:column;align-items:stretch"},
      h("button",{class:"btn",onclick:e=>weg(e.currentTarget,aelter(12))},"Älter als ein Jahr ("+aelter(12).length+")"),
      h("button",{class:"btn",onclick:e=>weg(e.currentTarget,aelter(3))},"Älter als drei Monate ("+aelter(3).length+")"),
      h("button",{class:"btn",onclick:e=>weg(e.currentTarget,dr)},"Alle getrunkenen ("+dr.length+")"),
      h("button",{class:"btn primary",onclick:()=>close()},"Abbrechen")));
}

/* ---------- actions ---------- */
async function place(ort,fach,platz){
  const id = S.placing; if (!id) return;
  if (platz && occupant(ort,fach,platz)){ toast("Dieser Platz ist belegt."); return; }
  const fo=(S.orte[ort]?.faecher||[]).find(x=>x.nr===fach), w0=wein(S.flaschen[id]||{});
  if (fo && !passtIns(w0,fo) && !confirm("Das wird eng: Die Flasche ("+FORMEN[form(w0)].l+") braucht etwa "+cm(durchmesser(w0))+", das Fach "+ort+"-"+fach+" hat "+cm(fo.hoehe)+". Trotzdem hier einlagern?")) return;
  S.placing = null;
  try{ await write(id,{ort,fach,platz,status:"eingelagert"}); toast("Eingelagert in "+ort+"-"+fach+(platz?"-"+platz:"")); }catch(e){}
  render();
}

function modal(title, ...content){
  const close=()=>bg.remove();
  const bg=h("div",{class:"sheet-bg",onclick:e=>{if(e.target===bg)close();}},h("div",{class:"sheet",role:"dialog","aria-modal":"true","aria-label":title},h("h2",{},title),...content));
  document.body.append(bg); return close;
}
function openRate(id){
  const f=S.flaschen[id]||{}; const w=wein(f); let n=f.bewertung||0;
  const sb=h("div",{class:"stars",role:"group","aria-label":"Bewertung"});
  const draw=()=>sb.replaceChildren(...[1,2,3,4,5].map(i=>h("button",{type:"button","aria-pressed":String(i<=n),"aria-label":i+" von 5",onclick:()=>{n=i;draw();}},"★")));
  draw();
  const note=h("textarea",{id:"rate-note",placeholder:"Wie war er? Nase, Geschmack, Abgang …"}); note.value=f.notiz||"";
  const essen=h("input",{id:"rate-essen",placeholder:"z. B. Lammkoteletts",value:f.essen||""});
  const anlass=h("input",{id:"rate-anlass",placeholder:"z. B. Geburtstag, mit Familie",value:f.anlass||""});
  const datum=h("input",{id:"rate-datum",type:"date",value:(f.getrunkenAm||new Date().toISOString()).slice(0,10)});
  const nochmal=h("input",{id:"rate-nochmal",type:"checkbox",checked:!!f.nochmal});
  const ar=aromenWahl(f,w);
  const close=modal("Wie war der "+w.name.split(" – ").pop()+"?", sb, ar.box,
    h("form",{class:"grid",onsubmit:e=>e.preventDefault()},
      h("label",{class:"wide"},"Notiz",note),
      h("label",{},"Dazu gegessen",essen), h("label",{},"Anlass",anlass), f.status==="getrunken"?h("label",{},"Datum",datum):null,
      h("label",{class:"wide chk",style:"flex-direction:row;align-items:center;gap:8px;color:var(--fg)"},nochmal,"Würde ich wieder kaufen")),
    h("div",{class:"actions"},h("button",{class:"btn primary",onclick:async()=>{
      const patch={bewertung:n||null,notiz:note.value.trim().slice(0,1000),essen:essen.value.trim().slice(0,120),anlass:anlass.value.trim().slice(0,120),nochmal:nochmal.checked,aromen:ar.wert()};
      if(f.status==="getrunken"&&datum.value) patch.getrunkenAm=new Date(datum.value+"T12:00:00").toISOString();
      try{await write(id,patch); if(nochmal.checked) await merkeNachkauf(f.wein,false); close();toast(n?"Verkostung gespeichert":"Gespeichert");}catch(e){}}},"Speichern"),h("button",{class:"btn",onclick:()=>close()},"Überspringen")));
}
function openWine(wid){
  const w=S.weine[wid]; if(!w) return;
  const alle=bottles().filter(f=>f.wein===wid);
  const da=alle.filter(f=>!raus(f)).sort((x,y)=>code(x).localeCompare(code(y),"de",{numeric:true}));
  const weg=alle.filter(raus).sort((x,y)=>(y.getrunkenAm||y.geoeffnetAm||"9").localeCompare(x.getrunkenAm||x.geoeffnetAm||"9"));
  const row=(label,val,extra)=>val==null||val===""?null:h("div",{class:"drow"},h("span",{class:"dl"},label),h("span",{class:"dv"},val,extra||null));
  const grp=(...rows)=>{const r=rows.filter(Boolean);return r.length?h("div",{class:"dgroup"},r):null;};
  const lx=lexFor(w);
  const content=h("div",{style:"display:flex;flex-direction:column;gap:12px"},
    bildFeld(wid),
    grp(row("Weingut",erzeuger(w)),row("Wein",weinname(w)),row("Jahrgang",w.jahrgang?String(w.jahrgang):"ohne Jahrgang")),
    linkKnoepfe(w),
    istVerwalter()?freigabeWahl(wid,()=>{close();openWine(wid);}):(freigabe(w)?grp(row("Freigabe",FREIGABE_LANG[freigabe(w)],h("span",{style:"margin-left:8px"},freigabeMarke(w)))):null),
    reservierungBox(wid,()=>{close();openWine(wid);}),
    grp(row("Land",w.land,flagge(w.land)?h("span",{class:"flag",style:"margin-left:8px"},flagge(w.land)):null),row("Region",w.region),row("Rebsorte",w.rebsorte)),
    grp(row("Weinart",ART[w.art],h("i",{class:"dot c-"+w.art,style:"margin:0 0 0 8px"})),row("Art",PERLAGE[perlage(w)])),
    h("h3",{class:"dsec"},"Reifekurve"), reifeKurveBox(w),
    grp(row("Temperatur",w.temperatur),row("Passt zu",w.speisen)),
    grp(row("Alkohol",w.alkohol!=null&&w.alkohol!==""?String(w.alkohol).replace(".",",")+" %":null),row("Flaschengröße",groesse(w)),row("Flaschenform",FORMEN[form(w)].l+" · etwa "+cm(durchmesser(w))),row("Gekauft bei",w.haendler),row("Preis",w.preis!=null?eur(w.preis)+(w.preisart?" ("+PREISART[w.preisart]+")":""):null)),
    w.notiz?h("div",{class:"dgroup"},h("div",{class:"drow",style:"display:block"},h("div",{class:"dl",style:"margin-bottom:4px"},"Notiz"),h("div",{style:"white-space:pre-wrap"},w.notiz))):null,
    lx.length?h("div",{class:"lex"},lx.map(([k,t])=>h("div",{},h("b",{},k.replace(/\b\w/g,c=>c.toUpperCase())+": "),t))):null,
    h("h3",{class:"dsec ok"},"Vorhandene Flaschen ("+da.length+")"),
    da.length?h("div",{class:"dgroup"},da.map(f=>h("button",{class:"drow dbtn",onclick:()=>{close();openSheet(f.id);}},h("span",{class:"dv code"},code(f)),istRes(f)?flaschenMarke(f):h("span",{class:"dl"},f.status==="eingelagert"?"eingelagert":f.status==="bestellt"?"bestellt":"geliefert, noch nicht eingelagert")))):h("p",{class:"muted",style:"margin:0"},"Keine Flasche mehr vorrätig."),
    h("h3",{class:"dsec warn"},"Verkostungen ("+weg.length+")"),
    weg.length?h("div",{class:"dgroup"},weg.map(f=>h("button",{class:"drow dbtn",style:"display:block;text-align:left",onclick:()=>{close();f.status==="geoeffnet"?openSheet(f.id):openRate(f.id);}},
      h("div",{style:"display:flex;justify-content:space-between;gap:8px"},h("span",{},f.status==="geoeffnet"?offenSeit(f):f.getrunkenAm?new Date(f.getrunkenAm).toLocaleDateString("de-DE"):"getrunken"),f.bewertung?h("span",{style:"color:var(--warn)"},stars(f.bewertung)):h("span",{class:"muted"},f.status==="geoeffnet"?"wird gerade getrunken":"noch nicht bewertet")),
      [f.essen?"zu "+f.essen:null,f.anlass].filter(Boolean).length?h("div",{class:"muted",style:"margin-top:2px;font-size:.85rem"},[f.essen?"zu "+f.essen:null,f.anlass].filter(Boolean).join(" · ")):null,
      aromenText(f)?h("div",{class:"muted",style:"margin-top:2px;font-size:.85rem"},"Gerochen: "+aromenText(f)):null,
      f.notiz?h("div",{class:"muted",style:"margin-top:2px"},f.notiz):null))):h("p",{class:"muted",style:"margin:0"},"Noch nicht verkostet."),
    h("div",{class:"actions"},h("button",{class:"btn primary",onclick:()=>{close();openEdit(wid);}},"Ändern"),
      h("button",{class:"btn",onclick:async()=>{await db.collection("flaschen").add({wein:wid,ort:null,fach:null,platz:null,status:"eingang",alterCode:null,getrunkenAm:null,reserviert:false});toast("Eine Flasche mehr in der Kiste");close();openWine(wid);}},"+1 Flasche"),
      w.nachkaufen&&!w.nachkaufen.erledigt?h("button",{class:"btn",onclick:async()=>{await db.doc("weine/"+wid).update({nachkaufen:null});toast("Von der Nachkaufliste genommen");close();openWine(wid);}},"Von Nachkaufliste nehmen"):h("button",{class:"btn",onclick:async()=>{await merkeNachkauf(wid,false);toast("Auf der Nachkaufliste");close();openWine(wid);}},"Nachkaufen"),
      h("button",{class:"btn",onclick:()=>close()},"Schließen")));
  const close=modal(erzeuger(w)?erzeuger(w)+" "+weinname(w):w.name, content);
}
/* Flaschenbild: eigenes Foto, sonst eine gezeichnete Flasche in der passenden Form */
const UMRISS = {
  bordeaux:"M17 2h6v25c0 7 9 8 9 19v68q0 4-4 4H12q-4 0-4-4V46c0-11 9-12 9-19z",
  schlegel:"M17.5 2h5v20c0 14 8.5 22 8.5 38v54q0 4-4 4H13q-4 0-4-4V60c0-16 8.5-24 8.5-38z",
  burgund:"M17 2h6v22c0 13 11 20 11 36v54q0 4-4 4H10q-4 0-4-4V60c0-16 11-23 11-36z",
  sekt:"M16.5 2h7v20c0 14 11.5 20 11.5 38v53q0 5-5 5H10q-5 0-5-5V60c0-18 11.5-24 11.5-38z"};
function flascheGezeichnet(w){
  const f=form(w), d=UMRISS[f]||UMRISS.bordeaux, t=document.createElement("template");
  t.innerHTML='<svg class="fl-svg" viewBox="0 0 40 120" aria-hidden="true"><path class="fl-glas" d="'+d+'"/><path class="fl-kapsel" d="M'+(f==="sekt"?"16.5 2h7v22h-7z":"17 2h6v15h-6z")+'"/><rect class="fl-etikett" x="'+(f==="burgund"||f==="sekt"?8:10)+'" y="66" width="'+(f==="burgund"||f==="sekt"?24:20)+'" height="30" rx="1"/><path class="fl-linie" d="M14 75h12M16 81h8"/></svg>';
  return t.content.firstChild;
}
function flascheBild(w, art){
  const box=h("div",{class:"fl fl-"+(ART[w.art]?w.art:"rot")+(art?" fl-"+art:"")});
  const zeigen=u=>{ box.classList.add(Bilder.freigestellt(w.bild)?"frei":"foto"); box.replaceChildren(h("img",{src:u,alt:art==="gross"?"Flasche "+w.name:"",draggable:"false"})); };
  const da=w.bild&&Bilder.sofort(w.bild);
  if (da) zeigen(da); else { box.append(flascheGezeichnet(w)); if (w.bild) Bilder.laden(w.bild).then(u=>{ if(u) zeigen(u); }); }
  return box;
}
/* Links zum Weingut und zur Bezugsquelle: nur echte Webadressen zulassen */
function webadresse(v){
  const t=String(v||"").trim(); if(!t) return null;
  try{ const u=new URL(/^[a-z][a-z0-9+.-]*:/i.test(t)?t:"https://"+t); return /^https?:$/.test(u.protocol)&&/[^.]\.[^.]/.test(u.hostname)&&!u.username?u.href:null; }catch(e){ return null; }
}
/* Fehlt der Link, hilft ein anderer Wein vom selben Weingut oder Händler aus */
function linkVon(w, feld, von){
  const eigen=webadresse(w[feld]); if(eigen) return eigen;
  const n=norm(von(w)||""); if(!n) return null;
  const x=Object.values(S.weine).find(y=>norm(von(y)||"")===n&&webadresse(y[feld])); return x?webadresse(x[feld]):null;
}
function linkKnoepfe(w){
  const gut=linkVon(w,"weingutUrl",erzeuger), laden=linkVon(w,"haendlerUrl",x=>x.haendler);
  const k=(url,titel,name)=>url?h("a",{class:"btn linkbtn",href:url,target:"_blank",rel:"noopener noreferrer"},h("span",{class:"dl"},titel+" ↗"),h("span",{},name||new URL(url).hostname.replace(/^www\./,""))):null;
  return gut||laden?h("div",{class:"links"},k(gut,"Weingut",erzeuger(w)),k(laden,"Bezugsquelle",w.haendler)):null;
}
function bildFeld(wid){
  const feld=h("div",{class:"bildfeld"});
  const setze=async datei=>{
    if (!datei) return;
    feld.classList.add("laedt");
    try{
      const alt=S.weine[wid]?.bild, name=await Bilder.neu(wid,datei);
      await db.doc("weine/"+wid).update({bild:name}); if(alt) Bilder.weg(alt);
      Bilder.abgleich(); S.weine=Store.data.weine; zeichne(); render(); toast("Flaschenbild gespeichert");
    }catch(e){ toast(e?.message==="ablage"?"Auf dem Gerät ist kein Platz für das Bild.":"Dieses Bild lässt sich nicht lesen. Nimm bitte ein anderes."); }
    feld.classList.remove("laedt");
  };
  function zeichne(){
    const w=S.weine[wid]||{};
    const datei=h("input",{type:"file",accept:"image/*",class:"versteckt","aria-label":"Foto der Flasche wählen",onchange:e=>setze(e.target.files[0])});
    feld.replaceChildren(flascheBild(w,"gross"), h("div",{class:"bild-knoepfe"}, datei,
      h("button",{type:"button",class:"btn small",onclick:()=>datei.click()},w.bild?"Anderes Foto":"Foto hinzufügen"),
      w.bild?h("button",{type:"button",class:"btn small",onclick:e=>zweimal(e.currentTarget,"Wirklich entfernen?",async()=>{ const alt=S.weine[wid]?.bild; await db.doc("weine/"+wid).update({bild:null}); if(alt) Bilder.weg(alt); S.weine=Store.data.weine; zeichne(); render(); toast("Flaschenbild entfernt"); })},"Entfernen"):null));
  }
  zeichne(); return feld;
}
function freigabeWahl(wid, after){
  const w=S.weine[wid]||{}, cur=freigabe(w);
  const opts=[[null,"nicht markiert"],["frei","frei"],["fragen","lieber fragen"]];
  return h("div",{class:"dgroup",style:"padding:10px 12px;display:flex;flex-direction:column;gap:8px"},
    h("div",{class:"dl"},"Freigabe für die Familie"),
    h("div",{class:"seg",role:"group","aria-label":"Freigabe"},opts.map(([k,l])=>h("button",{type:"button",class:"seg-b"+(k?" "+k:""),"aria-pressed":String(cur===k),onclick:async()=>{await setzeFreigabe(wid,k);after&&after();}},l))),
    cur?h("div",{class:"muted",style:"font-size:.85rem"},FREIGABE_LANG[cur]+(imKeller(wid).some(istRes)?". Gilt für die Flaschen, die nicht reserviert sind.":"")):null);
}
const flaschenZahl = n => n+(n===1?" Flasche":" Flaschen");
/* Auf der Weinseite: je Anlass eine Zeile mit den reservierten Flaschen */
function reservierungBox(wid, after){
  const fs=imKeller(wid), al=anlassListe(fs), darf=istVerwalter();
  if(!fs.length||(!al.length&&!darf)) return null;
  return h("div",{class:"dgroup",style:"padding:10px 12px;display:flex;flex-direction:column;gap:10px"},
    h("div",{class:"dl"},"Reserviert"),
    al.length?al.map(a=>{ const x=fs.filter(f=>istRes(f)&&resFuer(f)===a);
      return h("div",{class:"res-zeile"},h("div",{style:"min-width:0"},h("b",{},a||"Ohne Anlass"),h("div",{class:"muted",style:"font-size:.85rem"},x.length+" von "+flaschenZahl(fs.length)+" · ",h("span",{class:"code"},x.map(code).join(", ")))),
        darf?h("button",{type:"button",class:"btn small",onclick:()=>openReservieren(wid,{anlass:a,after})},"Ändern"):null); })
      :h("div",{class:"muted",style:"font-size:.85rem"},"Noch keine Flasche. Du wählst, wie viele und welche."),
    darf&&fs.some(f=>!istRes(f))?h("div",{},h("button",{type:"button",class:"btn small",onclick:()=>openReservieren(wid,{after})},al.length?"Weitere reservieren":"Flaschen reservieren")):null);
}
/* Anzahl, Lagerplatz und Anlass wählen. anlass gesetzt = bestehende Reservierung ändern, flasche = diese vorauswählen */
function openReservieren(wid, {anlass=null, flasche=null, after=null}={}){
  const w=S.weine[wid]||{}, fs=imKeller(wid), neu=anlass===null;
  const vorher=neu?[]:fs.filter(f=>istRes(f)&&resFuer(f)===anlass).map(f=>f.id);
  const fremd=f=>istRes(f)&&!vorher.includes(f.id);
  const wahl=new Set(neu?[flasche||fs.find(f=>!istRes(f))?.id].filter(Boolean):vorher);
  const feld=h("input",{type:"text",id:"res-anlass",placeholder:"z. B. Weihnachten, Hochzeit Anna",value:anlass||"",maxlength:"60",class:"res-feld",oninput:()=>draw()});
  const chips=h("div",{class:"toolbar"}), zahl=h("div",{class:"res-zahl"}), liste=h("div",{class:"dgroup"});
  const vorschlag=[...new Set([...anlaesse().map(x=>x[0]),...ANLASS_VORSCHLAG])].slice(0,8);
  const ok=h("button",{type:"button",class:"btn primary",onclick:async()=>{
    const a=feld.value.trim(), ids=[...wahl];
    ok.disabled=true;
    try{ await setzeReservierung(wid,ids,a,vorher.filter(id=>!wahl.has(id))); }catch(e){ ok.disabled=false; return; }
    close(); toast(ids.length?flaschenZahl(ids.length)+" reserviert"+(a?" für "+a:""):"Reservierung aufgehoben"); after&&after();
  }});
  const mehr=()=>{ const f=fs.find(f=>!wahl.has(f.id)&&!fremd(f)); if(f){ wahl.add(f.id); draw(); } };
  const weniger=()=>{ const f=fs.filter(f=>wahl.has(f.id)).pop(); if(f){ wahl.delete(f.id); draw(); } };
  function draw(){
    const n=wahl.size;
    chips.replaceChildren(...vorschlag.map(x=>h("button",{type:"button",class:"filter","aria-pressed":String(feld.value.trim()===x),onclick:()=>{feld.value=feld.value.trim()===x?"":x;draw();}},x)));
    zahl.replaceChildren(h("button",{type:"button",class:"btn","aria-label":"Eine weniger",disabled:!n,onclick:weniger},"−"),h("span",{"aria-live":"polite"},h("b",{},n)," von "+flaschenZahl(fs.length)),
      h("button",{type:"button",class:"btn","aria-label":"Eine mehr",disabled:!fs.some(f=>!wahl.has(f.id)&&!fremd(f)),onclick:mehr},"+"));
    liste.replaceChildren(...fs.map(f=>h("label",{class:"drow res-wahl"},
      h("input",{type:"checkbox",checked:wahl.has(f.id),onchange:e=>{e.target.checked?wahl.add(f.id):wahl.delete(f.id);draw();}}),
      h("span",{class:"code",style:"flex:1"},code(f)),
      fremd(f)?h("span",{class:"dl"},(wahl.has(f.id)?"bisher":"schon")+(resFuer(f)?" für "+resFuer(f):" reserviert")):null)));
    ok.textContent=n?flaschenZahl(n)+" reservieren":neu?"Reservieren":"Reservierung aufheben"; ok.disabled=neu&&!n;
  }
  draw();
  const close=modal(neu?"Flaschen reservieren":"Reservierung ändern",
    h("p",{class:"muted",style:"margin:0"},(erzeuger(w)?erzeuger(w)+" ":"")+weinname(w)+(w.jahrgang?" "+w.jahrgang:"")),
    h("label",{class:"dl",style:"display:flex;flex-direction:column;gap:6px"},"Wofür?",feld), chips,
    fs.length>1?h("div",{class:"dl"},"Wie viele?"):null, fs.length>1?zahl:null,
    h("div",{class:"dl"},fs.length>1?"Welche? Tipp auf die Plätze.":"Welche?"), liste,
    h("div",{class:"actions"},ok,h("button",{type:"button",class:"btn",onclick:()=>close()},"Abbrechen")));
}
function openFreigaben(){
  let q="", nur="";
  const leer=x=>!freigabe(x.w)&&!x.fs.some(istRes);
  const list=h("div",{class:"fl"});
  const zahl=h("p",{class:"muted",style:"margin:0"});
  const draw=()=>{
    const all=groupByWine(imLager()).sort((a,b)=>(b.w.preis||0)-(a.w.preis||0)||a.w.name.localeCompare(b.w.name,"de"));
    const n=k=>all.filter(x=>freigabe(x.w)===k).length;
    zahl.textContent=n("frei")+" frei · "+n("fragen")+" lieber fragen · "+all.filter(x=>x.fs.some(istRes)).length+" mit Reservierung · "+all.filter(leer).length+" nicht markiert";
    const qq=norm(q).trim();
    list.replaceChildren(...all.filter(x=>(!qq||haystack(x.w,x.wid).includes(qq))&&(!nur||(nur==="-"?leer(x):nur==="reserviert"?x.fs.some(istRes):freigabe(x.w)===nur))).map(x=>{
      const w=x.w, cur=freigabe(w), res=x.fs.filter(istRes), fuer=anlassListe(res).filter(Boolean).join(", ");
      return h("div",{class:"fl-row"},
        h("div",{style:"min-width:0"},h("div",{class:"fl-n"},(erzeuger(w)?erzeuger(w)+" ":"")+weinname(w)+(w.jahrgang?" "+w.jahrgang:"")),h("div",{class:"muted",style:"font-size:.8rem"},x.fs.length+(x.fs.length===1?" Flasche":" Flaschen")+(w.preis!=null?" · "+eur(w.preis):"")+(res.length?" · "+res.length+" reserviert"+(fuer?" für "+fuer:""):""))),
        h("div",{class:"seg small",role:"group","aria-label":"Freigabe"},["frei","fragen"].map(k=>h("button",{type:"button",class:"seg-b "+k,"aria-pressed":String(cur===k),title:FREIGABE_LANG[k],onclick:async()=>{await setzeFreigabe(x.wid,cur===k?null:k);draw();}},FREIGABE[k])),
          h("button",{type:"button",class:"seg-b reserviert","aria-pressed":String(!!res.length),onclick:()=>{const al=anlassListe(res);openReservieren(x.wid,{anlass:al.length===1?al[0]:al.length?undefined:null,after:draw});}},"reservieren")));
    }));
    if(!list.children.length) list.append(h("p",{class:"muted",style:"margin:8px 0"},"Keine Weine gefunden."));
  };
  const suche=h("input",{type:"search",placeholder:"Wein suchen",oninput:e=>{q=e.target.value;draw();},style:"flex:1 1 160px;min-width:0;padding:8px 12px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--fg);font-size:16px"});
  const filt=h("select",{onchange:e=>{nur=e.target.value;draw();},style:"padding:8px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--fg)"},h("option",{value:""},"alle"),h("option",{value:"-"},"nicht markiert"),h("option",{value:"frei"},"frei"),h("option",{value:"fragen"},"lieber fragen"),h("option",{value:"reserviert"},"mit Reservierung"));
  const ab=h("input",{type:"number",inputmode:"decimal",min:"0",placeholder:"50",style:"width:5.5em;padding:8px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--fg);font-size:16px"});
  const close=modal("Freigaben für die Familie",
    h("p",{class:"muted",style:"margin:0"},"Markiere, was deine Familie jederzeit öffnen darf. Das ist nur ein Hinweis: alle sehen weiterhin alles und können Flaschen austragen. Ändern kannst nur du."),
    zahl, h("div",{class:"toolbar"},suche,filt),
    h("div",{class:"toolbar",style:"align-items:center"},h("span",{},"Alle Flaschen ab"),ab,h("span",{},"€"),h("button",{class:"btn small",onclick:async()=>{
      const grenze=Number(String(ab.value).replace(",",".")); if(!grenze){toast("Bitte einen Betrag eingeben.");return;}
      const ziel=groupByWine(imLager()).filter(x=>(x.w.preis||0)>=grenze&&leer(x)); if(!ziel.length){toast("Keine unmarkierten Weine ab "+eur(grenze)+".");return;}
      for(const x of ziel) await setzeReservierung(x.wid,x.fs.map(f=>f.id),""); toast(flaschenZahl(ziel.reduce((n,x)=>n+x.fs.length,0))+" reserviert"); draw(); }},"reservieren")),
    list, h("div",{class:"actions"},h("button",{class:"btn primary",onclick:()=>{close();render();}},"Fertig")));
  draw();
}
function openEdit(wid){
  const w=S.weine[wid]; if(!w) return;
  const F=[["name","Wein","text","wide"],["jahrgang","Jahrgang","number"],["rebsorte","Rebsorte","text"],["land","Land","text"],["region","Region","text"],["preis","Preis / Flasche (€)","text"],["trinkVon","Trinkbar ab (eigene Angabe)","number"],["trinkBis","Trinkbar bis (eigene Angabe)","number"],["temperatur","Temperatur","text"],["speisen","Passt zu","text","wide"]];
  const form=h("form",{class:"grid"},
    F.map(([k,l,t,c])=>{ const tf=(k==="trinkVon"||k==="trinkBis"), auto=tf&&!fensterEigen(w), kv=kurve(w);
      return h("label",{class:c||null},l,h("input",{name:k,id:"e-"+k,type:t,inputmode:k==="preis"?"decimal":null,value:auto||w[k]==null?"":String(w[k]),placeholder:auto&&kv?"geschätzt "+J(k==="trinkVon"?kv.von:kv.bis):null})); }),
    h("label",{},"Weinart",h("select",{name:"art",id:"e-art"},Object.entries(ART).map(([k,l])=>h("option",{value:k,selected:k===w.art},l)))),
    h("label",{},"Preisart",h("select",{name:"preisart",id:"e-preisart"},h("option",{value:""},"–"),Object.entries(PREISART).map(([k,l])=>h("option",{value:k,selected:k===w.preisart},l)))),
    h("label",{},"Art",h("select",{name:"perlage",id:"e-perlage"},Object.entries(PERLAGE).map(([k,l])=>h("option",{value:k,selected:k===perlage(w)},l)))),
    h("label",{},"Weingut",h("input",{name:"erzeuger",id:"e-erzeuger",value:erzeuger(w)})),
    h("label",{},"Website des Weinguts",h("input",{name:"weingutUrl",id:"e-weingutUrl",inputmode:"url",autocapitalize:"none",autocomplete:"off",placeholder:"z. B. weingut.de",value:w.weingutUrl||""})),
    h("label",{},"Bezugsquelle (gekauft bei)",h("input",{name:"haendler",id:"e-haendler",placeholder:"z. B. Jacques’",value:w.haendler||""})),
    h("label",{},"Website der Bezugsquelle",h("input",{name:"haendlerUrl",id:"e-haendlerUrl",inputmode:"url",autocapitalize:"none",autocomplete:"off",placeholder:"z. B. jacques.de",value:w.haendlerUrl||""})),
    h("label",{},"Alkohol (%)",h("input",{name:"alkohol",id:"e-alkohol",inputmode:"decimal",value:w.alkohol==null?"":String(w.alkohol).replace(".",",")})),
    h("label",{},"Flaschenform",h("select",{name:"form",id:"e-form"},h("option",{value:""},"automatisch: "+FORMEN[formGeraten(w)].l),Object.entries(FORMEN).map(([k,f])=>h("option",{value:k,selected:k===w.form},f.l+" · "+cm(f.d))))),
    h("label",{},"Flaschengröße",h("select",{name:"groesse",id:"e-groesse"},Object.entries(GROESSE).map(([k,l])=>h("option",{value:k,selected:k===String(w.groesse??0.75)},l)))),
    h("label",{class:"wide"},"Notiz",(()=>{const t=h("textarea",{name:"notiz",id:"e-notiz",placeholder:"z. B. Geschenk von …, wo gekauft, Eindrücke"});t.value=w.notiz||"";return t;})()));
  const close=modal("Wein ändern",h("p",{class:"muted",style:"margin:0"},"Änderungen gelten für alle Flaschen dieses Weins."),form,
    h("div",{class:"actions"},h("button",{class:"btn primary",onclick:async()=>{
      const g=k=>form.elements[k].value.trim(); const num=k=>g(k)===""?null:Number(g(k).replace(",","."));
      if(!g("name")){toast("Bitte einen Namen angeben.");return;}
      for(const k of ["weingutUrl","haendlerUrl"]) if(g(k)&&!webadresse(g(k))){ toast("Diese Webadresse stimmt nicht: "+g(k)); form.elements[k].focus(); return; }
      const patch={name:g("name"),jahrgang:num("jahrgang"),art:g("art"),rebsorte:g("rebsorte"),land:g("land"),region:g("region"),preis:num("preis"),preisart:g("preisart")||null,trinkVon:num("trinkVon"),trinkBis:num("trinkBis"),temperatur:g("temperatur"),speisen:g("speisen"),perlage:g("perlage"),alkohol:num("alkohol"),groesse:Number(g("groesse"))||0.75,form:g("form")||null,notiz:g("notiz").slice(0,2000),haendler:g("haendler").slice(0,80),weingutUrl:webadresse(g("weingutUrl")),haendlerUrl:webadresse(g("haendlerUrl"))};
      if(patch.name!==(w.name||"")&&w.weinname) patch.weinname=null;
      if(g("erzeuger")!==erzeuger(w)){ patch.erzeuger=g("erzeuger").slice(0,80)||null; }
      if(!fensterEigen(w)){ if(patch.trinkVon==null&&patch.trinkBis==null){ patch.trinkVon=w.trinkVon??null; patch.trinkBis=w.trinkBis??null; } else patch.fensterEigen=true; }
      if(patch.trinkVon!==(w.trinkVon??null)||patch.trinkBis!==(w.trinkBis??null)||patch.temperatur!==(w.temperatur||"")) patch.geschaetzt=false;
      try{await db.doc("weine/"+wid).update(patch);close();toast("Gespeichert");}catch(e){toast("Speichern hat nicht geklappt.");}
    }},"Speichern"),h("button",{class:"btn",onclick:()=>close()},"Abbrechen")));
}
async function exportCsv(btn){
  const esc=v=>{const t=v==null?"":String(v);return /[";\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t;};
  const head=["Lagerort","Status","Wein","Jahrgang","Weinart","Rebsorte","Land","Region","Preis","Preisart","Trinkreife von","Trinkreife bis","Temperatur","Passt zu","Getrunken am","Bewertung","Notiz","Aromen","Alter Code","Reserviert"];
  const rows=bottles().sort((a,b)=>code(a).localeCompare(code(b),"de",{numeric:true})).map(f=>{const w=wein(f);return [raus(f)?"":code(f),f.status,w.name,w.jahrgang,ART[w.art],w.rebsorte,w.land,w.region,w.preis==null?"":String(w.preis).replace(".",","),w.preisart?PREISART[w.preisart]:"",w.trinkVon,w.trinkBis,w.temperatur,w.speisen,f.getrunkenAm?f.getrunkenAm.slice(0,10):"",f.bewertung,f.notiz,aromenText(f),f.alterCode,istRes(f)&&!raus(f)?resFuer(f)||"ja":""];});
  const csv="\ufeff"+[head,...rows].map(r=>r.map(esc).join(";")).join("\n");
  try{ await saveFile("weinkeller-"+new Date().toISOString().slice(0,10)+".csv",csv,"text/csv"); }
  catch(e){ toast("Export hat nicht geklappt."); }
}
let IMP=null;
function importPanel(){
  const ready = String(Claude.available());
  if (IMP && IMP.dataset.ready===ready) return IMP;
  const p = IMP = h("section",{class:"panel","data-ready":ready},h("h2",{},"Foto importieren"));
  if (!Claude.available()){
    p.append(h("p",{class:"muted",style:"margin:0"}, Store.mode==="lokal" ? "Der Foto-Import braucht die Online-Datenbank. Richte sie unter „Mehr“ ein und melde dich an." : "Der Foto-Import braucht eine Internetverbindung."));
    return p;
  }
  p.append(h("p",{class:"muted",style:"margin:0"},"Fotografiere ein Etikett, eine Rechnung oder einen Lieferschein. Claude liest die Weine aus, du prüfst alles und übernimmst es in die Kiste. Trinkreife, Temperatur und Speisen sind Schätzungen."));
  const file = h("input",{type:"file",id:"imp-file",accept:"image/*",multiple:true});
  const status = h("p",{class:"muted",style:"margin:0",role:"status"});
  const out = h("div",{style:"display:flex;flex-direction:column;gap:10px"});
  const go = h("button",{class:"btn primary",onclick:async()=>{
    if (!file.files.length){ toast("Bitte zuerst ein Foto auswählen."); return; }
    go.disabled=true; status.textContent="Claude liest das Foto … das dauert meist 20–60 Sekunden."; out.replaceChildren();
    try{
      const items = await Claude.fotos([...file.files].slice(0,4));
      if (!Array.isArray(items) || !items.length){ status.textContent="Auf dem Foto wurde kein Wein erkannt. Versuch es mit einem schärferen Bild."; return; }
      status.textContent = items.length+(items.length===1?" Wein erkannt.":" Weine erkannt.")+" Bitte prüfen und übernehmen.";
      out.append(...items.slice(0,40).map(importItem), h("button",{class:"btn primary",onclick:e=>saveImport(out,e.currentTarget,status)},"In die Kiste übernehmen"));
    }catch(e){
      status.textContent = CLAUDE_FEHLER[e?.code] || "Das Auslesen hat nicht geklappt. Versuch es noch einmal.";
    }finally{ go.disabled=false; }
  }},"Foto auslesen");
  p.append(h("div",{class:"toolbar"},file,go),status,out);
  return p;
}
const CLAUDE_FEHLER = {image_rejected:"Dieses Bild kann nicht gelesen werden. Nimm ein JPG oder PNG.", invalid_json:"Die Antwort war unvollständig. Versuch es noch einmal, gern mit weniger Fotos.", kein_schluessel:"In Supabase ist noch kein Claude-API-Schlüssel hinterlegt.", nicht_angemeldet:"Bitte melde dich erneut an.", abgelehnt:"Claude hat die Anfrage abgelehnt.", guthaben:"Das Guthaben bei Anthropic ist aufgebraucht.", ueberlastet:"Claude ist gerade überlastet. Versuch es gleich noch einmal."};
function importItem(it, i){
  const val = (k,d="") => it&&it[k]!=null ? String(it[k]) : d;
  const art = ["weiss","rot","rose","schaum"].includes(it?.art) ? it.art : "rot";
  return h("form",{class:"grid imp-item","data-i":i,onsubmit:e=>e.preventDefault()},
    h("label",{class:"wide chk"},h("input",{type:"checkbox",name:"ok",checked:true,id:"imp-ok-"+i}),"Übernehmen"),
    h("label",{class:"wide"},"Wein",h("input",{name:"name",value:val("name"),id:"imp-name-"+i})),
    h("label",{},"Jahrgang",h("input",{name:"jahrgang",type:"number",value:val("jahrgang"),id:"imp-jg-"+i})),
    h("label",{},"Weinart",h("select",{name:"art",id:"imp-art-"+i},Object.entries(ART).map(([k,l])=>h("option",{value:k,selected:k===art},l)))),
    h("label",{},"Rebsorte",h("input",{name:"rebsorte",value:val("rebsorte"),id:"imp-reb-"+i})),
    h("label",{},"Land",h("input",{name:"land",value:val("land"),id:"imp-land-"+i})),
    h("label",{},"Region",h("input",{name:"region",value:val("region"),id:"imp-reg-"+i})),
    h("label",{},"Preis / Flasche (€)",h("input",{name:"preis",inputmode:"decimal",value:val("preis"),id:"imp-preis-"+i})),
    h("label",{},"Anzahl",h("input",{name:"anzahl",type:"number",min:"1",max:"48",value:val("anzahl","1"),id:"imp-anz-"+i})),
    h("label",{},"Trinkreife von",h("input",{name:"trinkVon",type:"number",value:val("trinkVon"),id:"imp-von-"+i})),
    h("label",{},"Trinkreife bis",h("input",{name:"trinkBis",type:"number",value:val("trinkBis"),id:"imp-bis-"+i})),
    h("label",{},"Temperatur",h("input",{name:"temperatur",value:val("temperatur"),id:"imp-temp-"+i})),
    h("label",{class:"wide"},"Passt zu",h("input",{name:"speisen",value:val("speisen"),id:"imp-sp-"+i})));
}
async function saveImport(out, btn, status){
  const forms=[...out.querySelectorAll("form.imp-item")].filter(f=>f.elements.ok.checked);
  if (!forms.length){ toast("Kein Wein ausgewählt."); return; }
  btn.disabled=true; let n=0;
  try{
    for (const f of forms){
      const g=k=>f.elements[k].value.trim(); const num=k=>g(k)===""?null:Number(g(k).replace(",","."));
      if (!g("name")) continue;
      const wid="w-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      const preis=num("preis");
      await db.doc("weine/"+wid).set({name:g("name"),jahrgang:num("jahrgang"),art:g("art"),rebsorte:g("rebsorte"),land:g("land"),region:g("region"),preis,preisart:preis==null?null:"bezahlt",trinkVon:num("trinkVon"),trinkBis:num("trinkBis"),temperatur:g("temperatur"),speisen:g("speisen"),geschaetzt:true,quelle:"foto"});
      const k=Math.max(1,Math.min(48,num("anzahl")||1));
      for (let i=0;i<k;i++){ await db.collection("flaschen").add({wein:wid,ort:null,fach:null,platz:null,status:"eingang",alterCode:null,getrunkenAm:null}); n++; }
    }
    out.replaceChildren(); status.textContent=""; toast(n+(n===1?" Flasche":" Flaschen")+" in der Kiste");
  }catch(e){ btn.disabled=false; toast("Speichern hat nicht geklappt."); }
}

function openSheet(id){
  const f = {id,...S.flaschen[id]}; const w = wein(f), res = istRes(f)&&!raus(f);
  const close = ()=>bg.remove();
  const kv = h("dl",{class:"kv"},
    h("dt",{},"Lagerort"),h("dd",{class:"code"},f.status==="getrunken"?"getrunken":f.status==="geoeffnet"?offenSeit(f):code(f)),
    res?h("dt",{},"Reserviert"):null, res?h("dd",{},resFuer(f)?"für "+resFuer(f):"ja"):null,
    !res&&freigabe(w)?h("dt",{},"Freigabe"):null, !res&&freigabe(w)?h("dd",{},freigabeMarke(w),h("span",{class:"muted",style:"margin-left:8px"},FREIGABE_LANG[freigabe(w)])):null,
    h("dt",{},"Weinart"),h("dd",{},ART[w.art]||"–"),
    h("dt",{},"Rebsorte"),h("dd",{},w.rebsorte||"–"),
    h("dt",{},"Herkunft"),h("dd",{},[w.land,w.region].filter(Boolean).join(", ")||"–"),
    h("dt",{},"Trinkfenster"),h("dd",{},fenster(w)?"etwa "+fenster(w):"–",reife(w)?h("span",{style:"margin-left:8px"},ampel(w)):null),
    h("dt",{},"Temperatur"),h("dd",{},w.temperatur||"–",w.geschaetzt&&w.temperatur?h("span",{class:"est"},"Schätzung"):null),
    h("dt",{},"Passt zu"),h("dd",{},w.speisen||"–"),
    h("dt",{},"Preis"),h("dd",{},eur(w.preis)+(w.preisart?" ("+PREISART[w.preisart]+")":"")),
    f.alterCode?h("dt",{},"Alter Code"):null, f.alterCode?h("dd",{class:"code"},f.alterCode):null);
  const lx = lexFor(w);
  const lexBox = h("div",{class:"lex"}, h("div",{class:"muted",style:"font-size:.72rem;text-transform:uppercase;letter-spacing:.08em"},lx.length?"Über die Rebsorte":"Über die Weinart"), lx.length ? lx.map(([k,t])=>h("div",{},h("b",{},(w.rebsorte&&lx.length===1?w.rebsorte:k.replace(/\b\w/g,c=>c.toUpperCase()))+": "),t)) : h("div",{},h("b",{},(ART[w.art]||"Wein")+": "),ARTLEX[w.art]||""));
  const bew = bottles().filter(x=>x.wein===f.wein&&x.bewertung);
  const bewBox = bew.length ? h("div",{class:"lex"},h("b",{},"Deine Bewertungen"),bew.map(x=>h("div",{},h("span",{style:"color:var(--warn)"},stars(x.bewertung)),x.getrunkenAm?" · "+new Date(x.getrunkenAm).toLocaleDateString("de-DE"):"",x.notiz?" · "+x.notiz:""))) : null;
  const acts = h("div",{class:"actions"});
  const direkt=()=>h("button",{class:"btn",title:"Für Flaschen, die schon leer sind",onclick:async()=>{close();try{await write(id,{status:"getrunken",getrunkenAm:new Date().toISOString(),zuletzt:f.ort?code(f):(f.zuletzt||"Kiste"),ort:null,fach:null,platz:null});pruefeNachkauf(f.wein);openRate(id);}catch(e){}}},"Schon leer & bewerten");
  if (f.status==="eingelagert"||f.status==="eingang"){
    acts.append(h("button",{class:"btn primary",onclick:async()=>{close();try{await oeffnen(id);}catch(e){}}},"Öffnen"), direkt());
  }
  if (f.status==="geoeffnet"){
    const [k,t]=offenHinweis(f);
    acts.append(h("p",{class:"muted",style:"margin:0;flex-basis:100%"},t),
      h("button",{class:"btn primary",onclick:async()=>{close();try{await leer(id);}catch(e){}}},"Leer & bewerten"),
      h("button",{class:"btn",onclick:()=>{close();openRate(id);}},f.notiz||f.bewertung||f.aromen?"Eindruck ändern":"Erster Eindruck"),
      h("button",{class:"btn",onclick:async()=>{close();try{await write(id,{status:"eingang",geoeffnetAm:null});toast("Zurück in der Kiste");}catch(e){}}},"Doch nicht geöffnet"));
  } else if (f.status==="eingelagert"){
    acts.append(
      h("button",{class:"btn",onclick:()=>{close();S.placing=id;S.tab="lager";render();}},"Umlagern"),
      h("button",{class:"btn",onclick:async()=>{close();try{await write(id,{ort:null,fach:null,platz:null,status:"eingang",zuletzt:code(f)});toast("Aus "+code(f)+" genommen, liegt jetzt in der Kiste");}catch(e){}}},"In die Kiste"));
  } else if (f.status==="getrunken"){
    acts.append(h("button",{class:"btn",onclick:()=>{close();openRate(id);}},f.bewertung?"Bewertung ändern":"Bewerten"),
      h("button",{class:"btn",onclick:async()=>{close();try{await write(id,{status:"eingang",getrunkenAm:null,geoeffnetAm:null});toast("Zurück in der Kiste");}catch(e){}}},"Doch nicht getrunken"));
    if (istVerwalter()) acts.append(h("button",{class:"btn",onclick:e=>zweimal(e.currentTarget,"Wirklich löschen? Nochmal tippen",async()=>{ close(); try{await db.doc("flaschen/"+id).delete();toast("Gelöscht");render();}catch(e){toast("Löschen hat nicht geklappt.");} })},"Löschen"));
  }
  if (!raus(f) && istVerwalter()) acts.append(h("button",{class:"btn",onclick:()=>{close();openReservieren(f.wein,res?{anlass:resFuer(f)}:{flasche:id});}},res?"Reservierung ändern":"Reservieren"));
  acts.append(h("button",{class:"btn",onclick:()=>{close();openWine(f.wein);}},"Alle Infos zum Wein"),
    h("button",{class:"btn",onclick:async()=>{try{await db.collection("flaschen").add({wein:f.wein,ort:null,fach:null,platz:null,status:"eingang",alterCode:null,getrunkenAm:null,reserviert:false});toast("Eine Flasche mehr in der Kiste");}catch(e){toast("Speichern hat nicht geklappt.");}}},"+1 Flasche"));
  if (Claude.available() && !w.trinkBis) acts.append(h("button",{class:"btn",onclick:async e=>{
    const b=e.currentTarget; b.disabled=true; b.textContent="Claude schätzt …";
    try{
      const d = await Claude.schaetzen({name:w.name,jahrgang:w.jahrgang,art:ART[w.art],rebsorte:w.rebsorte,land:w.land,region:w.region});
      const patch={geschaetzt:true}; if(+d.trinkVon) patch.trinkVon=+d.trinkVon; if(+d.trinkBis) patch.trinkBis=+d.trinkBis;
      if(d.temperatur) patch.temperatur=String(d.temperatur).slice(0,40); if(d.speisen) patch.speisen=String(d.speisen).slice(0,80); if(!w.rebsorte&&d.rebsorte) patch.rebsorte=String(d.rebsorte).slice(0,80);
      await db.doc("weine/"+f.wein).update(patch); close(); toast("Details ergänzt (Schätzung)");
    }catch(err){ b.disabled=false; b.textContent="Details schätzen"; toast(CLAUDE_FEHLER[err?.code]||"Das hat nicht geklappt. Versuch es später noch mal."); }
  }},"Details schätzen"));
  acts.append(h("button",{class:"btn",onclick:close},"Schließen"));
  const bg = h("div",{class:"sheet-bg",onclick:e=>{if(e.target===bg)close();}},
    h("div",{class:"sheet",role:"dialog","aria-modal":"true","aria-label":w.name},h("div",{},h("div",{class:"muted"},jg(w)),h("h2",{},w.name),flaschenMarke(f)?h("div",{style:"margin-top:6px"},flaschenMarke(f)):null),lexBox,bewBox,acts,kv));
  document.body.append(bg); bg.querySelector(".btn")?.focus();
}
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ [...document.querySelectorAll(".sheet-bg")].pop()?.remove(); if(S.placing){S.placing=null;render();} } });

/* ---------- Heute trinken (regelbasiert, ohne KI) ---------- */
const ANLAESSE = [
  {id:"fisch",l:"Fisch",kw:["fisch","lachs","forelle","dorade","zander","kabeljau","thunfisch"],art:["weiss","schaum","rose"],reb:["sauvignon","riesling","chardonnay","vermentino","alvarinho","albarino","picpoul","garganega","turbiana","gruner","weissburgunder","arneis"]},
  {id:"meer",l:"Meeresfrüchte",kw:["meeresfr","austern","muschel","garnele","scampi","krabben","hummer","sushi"],art:["schaum","weiss"],reb:["picpoul","alvarinho","albarino","muscadet","chablis","sauvignon","vermentino","glera","chardonnay"]},
  {id:"gefluegel",l:"Geflügel",kw:["geflügel","huhn","hähnchen","pute","ente","gans"],art:["weiss","rot","rose"],reb:["chardonnay","pinot noir","spatburgunder","grauburgunder","weissburgunder","gamay","merlot"]},
  {id:"schwein",l:"Schwein",kw:["schwein","braten","kassler","schnitzel","bratwurst"],art:["rot","weiss"],reb:["spatburgunder","pinot noir","grauburgunder","riesling","tempranillo","merlot","lemberger","dornfelder"]},
  {id:"rind",l:"Rind & Steak",kw:["rind","steak","entrecote","filet","burger","gegrillt","grill","fleisch"],art:["rot"],reb:["cabernet","syrah","shiraz","malbec","tempranillo","primitivo","nebbiolo","sangiovese","montepulciano","merlot","saperavi"]},
  {id:"lamm",l:"Lamm",kw:["lamm"],art:["rot"],reb:["syrah","grenache","garnacha","tempranillo","cabernet","merlot","sangiovese"]},
  {id:"wild",l:"Wild",kw:["wild","reh","hirsch","wildschwein"],art:["rot"],reb:["nebbiolo","pinot noir","spatburgunder","syrah","sangiovese","saperavi","lemberger"]},
  {id:"pasta_tomate",l:"Pasta & Pizza",kw:["pasta","pizza","tomate","bolognese","lasagne","nudeln"],art:["rot"],reb:["sangiovese","montepulciano","barbera","primitivo","nero d avola","negroamaro"]},
  {id:"risotto",l:"Risotto & Pilze",kw:["risotto","pilz","trüffel","sahne"],art:["weiss","rot"],reb:["chardonnay","pinot noir","nebbiolo","grauburgunder","garganega","turbiana","arneis"]},
  {id:"kaese",l:"Käse",kw:["käse","kaese"],art:["rot","weiss"],reb:["nebbiolo","sangiovese","tempranillo","riesling","chenin","syrah","cabernet"]},
  {id:"asiatisch",l:"Asiatisch & scharf",kw:["asiat","curry","scharf","thai","sushi"],art:["weiss","rose"],reb:["riesling","grauburgunder","pinot grigio","sauvignon","gewurz"]},
  {id:"gemuese",l:"Gemüse & Salat",kw:["gemüse","salat","spargel","vegetar","antipasti"],art:["weiss","rose"],reb:["sauvignon","gruner","silvaner","weissburgunder","vermentino","riesling"]},
  {id:"aperitif",l:"Aperitif",kw:["aperitif","apero","solo","terrasse","sommer"],art:["schaum","rose","weiss"],reb:["glera","chardonnay","picpoul","vermentino","sauvignon"]},
  {id:"dessert",l:"Dessert",kw:["dessert","süß","kuchen","schokolade","obst"],art:["schaum","rose","rot"],reb:["moscato","muskat","primitivo"]},
];
const PASST = {fisch:"passt schön zu Fisch", meer:"passt wunderbar zu Meeresfrüchten", gefluegel:"passt gut zu Geflügel", schwein:"passt gut zu Schweinefleisch", rind:"begleitet Steak und Gegrilltes", lamm:"harmoniert schön mit Lamm", wild:"passt gut zu Wild", pasta_tomate:"passt zu Pasta und Pizza", risotto:"passt zu Risotto und Pilzen", kaese:"passt schön zum Käse", asiatisch:"verträgt Würze und Schärfe", gemuese:"passt frisch zu Gemüse und Salat", aperitif:"ist ein schöner Aperitif", dessert:"passt zum Dessert"};
function vorschlaege(anlass, text){
  const ts = norm(text||"").split(" ").filter(t=>t.length>=4);
  const res=[];
  for (const g of groupByWine(imLager())){
    const w=g.w, sp=norm(w.speisen||""), reb=" "+norm(w.rebsorte||"")+" ";
    let s=0; const why=[];
    if (anlass){
      const passtS=anlass.kw.some(k=>sp.includes(norm(k).trim())), passtR=anlass.reb.some(r=>reb.includes(" "+r));
      if (passtS) s+=4; if (passtR) s+=3;
      if (passtS||passtR) why.push("Dieser "+(ART[w.art]||"Wein")+" "+(PASST[anlass.id]||"passt gut zu "+anlass.l)+".");
      if (anlass.art.includes(w.art)) s+= anlass.art[0]===w.art?2:1;
    }
    for (const t of ts){ if (sp.includes(t)){ s+=4; why.push("Passt zu "+w.speisen.replace(/,\s*([^,]+)$/," und $1")+"."); break; } }
    for (const t of ts){ if (haystack(w).includes(" "+t)){ s+=2; break; } }
    const r=reife(w)?.[0];
    if (r==="bald"){ s+=2; why.push("Am besten jetzt genießen."); } else if (r==="ueber"){ s+=1.5; why.push("Am besten bald öffnen."); } else if (r==="gereift"){ s+=1.5; why.push("Der Höhepunkt liegt hinter ihm, also lieber bald."); } else if (r==="hoehe"){ s+=1.5; why.push("Gerade auf dem Höhepunkt."); } else if (r==="reif") s+=1; else if (r==="lagern") s-=4;
    if (s>=3){ const fg=freigabe(w); if(g.fs.every(istRes)) s-=2; else if(fg==="frei"){ s+=1; why.push("Für die Familie freigegeben."); }
      res.push({...g, s, why:[...new Set(why)]}); }
  }
  return res.sort((a,b)=>b.s-a.s||a.w.name.localeCompare(b.w.name,"de")).slice(0,6);
}
function renderHeute(v){
  const box=h("div",{style:"display:flex;flex-direction:column;gap:14px"});
  box.append(h("h2",{},"Was trinke ich heute?"),h("p",{class:"muted",style:"margin:0"},"Beschreib kurz, was es gibt, oder tipp auf eine Auswahl. Vorschläge kommen nur aus Flaschen, die gerade im Keller liegen."));
  const chips=h("div",{class:"toolbar"});
  const draw=()=>{ chips.replaceChildren(...ANLAESSE.map(g=>h("button",{class:"filter","aria-pressed":String(S.anlass===g.id),onclick:()=>{S.anlass=S.anlass===g.id?null:g.id;draw();}},g.l))); out(); };
  const inp=h("input",{type:"search",id:"heute-q",class:"suche",placeholder:"Was gibt es? z. B. Lamm mit Rosmarin","aria-label":"Was gibt es zu essen?",value:S.heuteQ||"",oninput:e=>{S.heuteQ=e.target.value;out();}});
  const res=h("div",{style:"display:flex;flex-direction:column;gap:10px"});
  function out(){
    res.replaceChildren();
    const g=ANLAESSE.find(x=>x.id===S.anlass);
    if(!g && !(S.heuteQ||"").trim()){
      const frei=groupByWine(imLager().filter(f=>!istRes(f))).filter(x=>freigabe(x.w)==="frei").sort((a,b)=>(kurve(a.w)?.bis||9999)-(kurve(b.w)?.bis||9999)||a.w.name.localeCompare(b.w.name,"de"));
      if(frei.length){ res.append(h("h3",{},"Freigegeben, darf jederzeit getrunken werden")); res.append(...frei.map(x=>vorschlagKarte({...x,why:[]}))); }
      if(istVerwalter()) res.append(h("div",{class:"actions"},h("button",{class:"btn",onclick:openFreigaben},frei.length?"Freigaben verwalten":"Weine für die Familie freigeben")));
      const bald=groupByWine(imLager()).filter(x=>["bald","ueber","gereift"].includes(reife(x.w)?.[0])).sort((a,b)=>kurve(a.w).bis-kurve(b.w).bis).slice(0,5);
      if(bald.length){ res.append(h("h3",{},"Diese Flaschen warten aufs Trinken")); res.append(...bald.map(x=>vorschlagKarte({...x,why:[]}))); }
      return;
    }
    const list=vorschlaege(g,S.heuteQ);
    if(!list.length){ res.append(h("div",{class:"empty"},"Dazu finde ich im Keller nichts Passendes. Versuch eine andere Auswahl.")); return; }
    res.append(...list.map(vorschlagKarte));
  }
  function vorschlagKarte(x){
    const w=x.w, lager=x.fs.filter(f=>f.status==="eingelagert").sort((a,b)=>istRes(a)-istRes(b)||code(a).localeCompare(code(b),"de",{numeric:true})), gemischt=lager.some(istRes)&&!lager.every(istRes);
    return h("button",{class:"vk",onclick:()=>openWine(x.wid)},
      h("div",{class:"vk-top"},h("i",{class:"dot c-"+w.art,style:"margin:0"}),h("div",{style:"min-width:0;flex:1"},h("div",{class:"wrow-erz"},erzeuger(w)||weinname(w)),h("div",{},(erzeuger(w)?weinname(w)+" ":"")+(w.jahrgang||""))),h("div",{class:"vk-tags"},marken(x.wid),ampel(w))),
      x.why.length?h("div",{class:"muted",style:"font-size:.85rem"},x.why.slice(0,2).join(" ")):null,
      h("div",{class:"vk-codes"},h("span",{class:"muted",style:"font-size:.8rem"},"Liegt in "),lager.slice(0,4).map(f=>h("span",{class:"code vk-code"},code(f)+(gemischt&&istRes(f)?" reserviert":""))),lager.length>4?h("span",{class:"muted"},"+"+(lager.length-4)):null));
  }
  box.append(h("div",{class:"suche-box",style:"margin:0"},inp),chips,res);
  const ob=offenBlock(); if(ob) box.prepend(ob);
  /* Weinsuche ganz oben: Treffer ersetzen die Vorschläge, solange etwas eingetippt ist */
  const wq=h("input",{type:"search",id:"heute-wein",class:"suche",placeholder:"Wein im Keller suchen …","aria-label":"Wein im Keller suchen",value:S.heuteWein||"",oninput:e=>{S.heuteWein=e.target.value;zeig();}});
  const treffer=h("div",{style:"display:flex;flex-direction:column;gap:10px"});
  function zeig(){
    const ts=terms(S.heuteWein); treffer.replaceChildren(); box.hidden=!!ts.length; if(!ts.length) return;
    const g=groupByWine(imLager().concat(offen())).filter(({wid,w})=>ts.some(t=>haystack(w,wid).includes(" "+t)));
    if(!g.length){ treffer.append(h("div",{class:"empty"},"Dazu liegt nichts im Keller.")); return; }
    treffer.append(h("h3",{style:"margin:0"},g.length+(g.length===1?" Wein gefunden":" Weine gefunden")),...g.slice(0,30).map(x=>vorschlagKarte({...x,why:[]})));
  }
  v.append(h("div",{class:"suche-box"},wq),treffer,box); draw(); zeig();
}

/* ---------- Nachkaufliste ---------- */
const nachkaufListe = () => Object.entries(S.weine).filter(([,w])=>w.nachkaufen&&!w.nachkaufen.erledigt).map(([wid,w])=>({wid,w})).sort((a,b)=>(a.w.haendler||"~").localeCompare(b.w.haendler||"~","de")||a.w.name.localeCompare(b.w.name,"de"));
async function merkeNachkauf(wid, auto){ const w=S.weine[wid]; if(!w||(w.nachkaufen&&!w.nachkaufen.erledigt)) return; await db.doc("weine/"+wid).update({nachkaufen:{seit:new Date().toISOString(),auto:!!auto,erledigt:false}}); }
async function pruefeNachkauf(wid){
  const rest=bottles().filter(f=>f.wein===wid&&!raus(f)).length;
  if(rest===0){ await merkeNachkauf(wid,true); toast("Letzte Flasche – steht jetzt auf der Nachkaufliste"); }
}
function nachkaufPanel(){
  const list=nachkaufListe();
  const p=h("section",{class:"panel"},h("h2",{},"Nachkaufen",list.length?h("span",{class:"badge"},list.length):null));
  if(!list.length){ p.append(h("p",{class:"muted",style:"margin:0"},"Leer. Wenn du die letzte Flasche eines Weins trinkst, landet er automatisch hier. Was du nicht nachkaufen willst, nimmst du mit „Entfernen“ wieder raus. Über „Nachkaufen“ auf der Weinseite kannst du auch selbst etwas vormerken.")); return p; }
  const l=h("div",{class:"list"});
  for(const {wid,w} of list){
    const cb=h("input",{type:"checkbox",id:"nk-"+wid,"aria-label":"Gekauft",onchange:async()=>{await db.doc("weine/"+wid).update({nachkaufen:{...w.nachkaufen,erledigt:true,am:new Date().toISOString()}});toast("Abgehakt");}});
    l.append(h("div",{class:"row",style:"cursor:default"},cb,
      h("button",{class:"t",style:"border:0;background:none;text-align:left;padding:0;color:inherit;font:inherit;cursor:pointer",onclick:()=>openWine(wid)},h("div",{class:"n"},w.name+(w.jahrgang?" "+w.jahrgang:"")),h("div",{class:"s"},[w.haendler?"bei "+w.haendler:null,w.preis!=null?"zuletzt "+eur(w.preis):null].filter(Boolean).join(" · "))),
      h("button",{class:"btn small",title:"Nicht nachkaufen","aria-label":"Von der Liste nehmen",onclick:async()=>{await db.doc("weine/"+wid).update({nachkaufen:null});toast("Von der Liste genommen");}},"Entfernen")));
  }
  p.append(l, h("div",{class:"actions"},h("button",{class:"btn",onclick:async()=>{
    const txt="Nachkaufen:\n"+list.map(({w})=>"• "+w.name+(w.jahrgang?" "+w.jahrgang:"")+(w.haendler?" ("+w.haendler+")":"")).join("\n");
    try{ if(navigator.share&&/iPhone|iPad|Android/i.test(navigator.userAgent)) await navigator.share({text:txt}); else { await navigator.clipboard.writeText(txt); toast("Liste kopiert"); } }catch(e){ if(e?.name!=="AbortError") toast("Kopieren hat nicht geklappt."); }
  }},"Liste teilen")));
  return p;
}

/* ---------- Trinkreife ---------- */
const PHASEN=[...PH_ORDER.map(k=>[k,PH[k][0]]),["ohne","ohne Angabe"]];
const phase = w => reife(w)?.[0] || "ohne";
const jahre = n => { n=Math.max(1,Math.round(n)); return n+(n===1?" Jahr":" Jahre"); };
function reifeText(w){
  const k=kurve(w), r=phase(w); if(!k) return null;
  const hp=spanne(k.p1,k.p2);
  const zusatz = k.rate>1 ? " Er liegt etwas wärmer und reift deshalb schneller, das ist eingerechnet." : "";
  const t = {
    lagern: "Noch in seiner Jugend. Ab etwa "+J(k.von)+" trinkreif, am schönsten etwa "+hp+".",
    reif: "Schon schön zu trinken und wird noch runder. Am schönsten etwa "+hp+".",
    hoehe: "Jetzt in seiner schönsten Zeit"+(J(k.p2)>YEAR?", voraussichtlich bis etwa "+J(k.p2):"")+". Danach bleibt er noch bis etwa "+J(k.bis)+" gut.",
    gereift: "Der Höhepunkt liegt hinter ihm, er ist aber noch gut bis etwa "+J(k.bis)+". Lieber nicht mehr lange warten.",
    bald: J(k.bis)<=YEAR ? "Am besten noch dieses Jahr genießen." : "Am besten bis Ende "+J(k.bis)+" genießen.",
    ueber: "Seit etwa "+(J(k.bis)+1)+" über dem Höhepunkt. Bald öffnen, besser wird er nicht mehr.",
  }[r];
  return t+zusatz;
}
function reifeHerkunft(w){
  const k=kurve(w); if(!k) return null;
  if(k.quelle==="eigen") return "Trinkfenster von dir eingetragen, die Phasen darin sind typische Werte.";
  if(k.quelle==="grob") return "Grob geschätzt, weil der Jahrgang fehlt ("+k.gruende.join(", ")+"). Mit Jahrgang wird es genauer.";
  return "Geschätzt aus Jahrgang "+w.jahrgang+" und typischen Werten für "+k.gruende.join(", ")+".";
}
const bestand = () => bottles().filter(f=>!raus(f));

/* Reifekurve als kleine Grafik: Qualität über die Jahre, Phasen als Hintergrund, heute als Linie */
function reifeKurveSvg(w){
  const k=kurve(w); if(!k) return null;
  const NS="http://www.w3.org/2000/svg", el=(n,a)=>{const e=document.createElementNS(NS,n); for(const [x,v] of Object.entries(a)) e.setAttribute(x,v); return e;};
  const x0=Math.min(k.start, YEAR-1, Math.floor(k.von)-1), x1=Math.max(Math.ceil(k.bis)+3, YEAR+2);
  const W=320,H=118,L=6,R=6,T=10,B=24, X=y=>L+(y-x0)/(x1-x0)*(W-L-R), Y=q=>T+(1-q)*(H-T-B);
  const q=y=> y<=k.von ? 0.15+0.45*Math.max(0,(y-x0)/Math.max(.5,k.von-x0)) : y<=k.p1 ? 0.6+0.4*(y-k.von)/Math.max(.5,k.p1-k.von) : y<=k.p2 ? 1 : y<=k.bis+0.5 ? 1-0.4*(y-k.p2)/Math.max(.5,k.bis+0.5-k.p2) : Math.max(0.12,0.6-0.16*(y-k.bis-0.5));
  const svg=el("svg",{viewBox:"0 0 "+W+" "+H,class:"rk",role:"img","aria-label":"Reifekurve: "+(reifeText(w)||"")});
  const bands=[["lagern",x0,k.von-0.5],["reif",k.von-0.5,k.p1-0.5],["hoehe",k.p1-0.5,k.p2+0.5],["gereift",k.p2+0.5,k.bis+0.5],["ueber",k.bis+0.5,x1]];
  for(const [c,a,b] of bands){ if(b<=a) continue; svg.append(el("rect",{x:X(Math.max(a,x0)),y:T,width:Math.max(0,X(Math.min(b,x1))-X(Math.max(a,x0))),height:H-T-B,class:"rk-band ph-"+c})); }
  let d=""; for(let y=x0;y<=x1+0.001;y+=0.25) d+=(d?"L":"M")+X(y).toFixed(1)+" "+Y(q(y)).toFixed(1);
  svg.append(el("path",{d:d+"L"+X(x1)+" "+(H-B)+"L"+X(x0)+" "+(H-B)+"Z",class:"rk-flaeche"}), el("path",{d,class:"rk-linie"}));
  const hx=X(YEAR+0.5); svg.append(el("line",{x1:hx,x2:hx,y1:T-4,y2:H-B,class:"rk-heute"}), el("circle",{cx:hx,cy:Y(q(YEAR+0.5)),r:4.5,class:"rk-punkt"}));
  const lab=[]; const add=(y,txt,cls)=>{ const x=X(y); if(lab.some(l=>Math.abs(l-x)<30)) return; lab.push(x); const t=el("text",{x,y:H-8,class:cls||"rk-jahr","text-anchor":"middle"}); t.textContent=txt; svg.append(t); };
  add(YEAR+0.5,"heute","rk-jahr rk-jetzt"); [k.von-0.5,k.p1-0.5,k.p2+0.5,k.bis+0.5].forEach(y=>add(y,"’"+String(J(y+0.01)).slice(2))); add(x0+0.3,String(x0));
  return svg;
}
function reifeKurveBox(w){
  const k=kurve(w); if(!k) return h("p",{class:"muted",style:"margin:0"},"Für eine Reifekurve fehlen Jahrgang oder Trinkfenster. Trag sie über „Ändern“ ein.");
  return h("div",{class:"rk-box"},reifeKurveSvg(w),
    h("div",{class:"rk-legende"},["lagern","reif","hoehe","gereift","ueber"].map(c=>h("span",{},h("i",{class:"ph-"+c}),PH[c][1]))),
    h("p",{style:"margin:0"},h("b",{},PH[phase(w)]?.[0]?PH[phase(w)][0].replace(/^./,c=>c.toUpperCase())+". ":""),reifeText(w)),
    h("p",{class:"muted",style:"margin:0;font-size:.82rem"},"Trinkfenster etwa "+spanne(k.von,k.bis)+", Höhepunkt etwa "+spanne(k.p1,k.p2)+". "+reifeHerkunft(w)));
}

function renderReife(v){
  const gruppen=groupByWine(bestand());
  const anz=list=>list.reduce((s,g)=>s+g.fs.length,0);
  const box=h("div",{style:"display:flex;flex-direction:column;gap:16px"});
  box.append(h("div",{},h("h2",{},"Trinkreife"),h("p",{class:"muted",style:"margin:4px 0 0"},"Jeder Wein hat seine Reifekurve: Er beginnt jung und verschlossen, öffnet sich, erreicht seinen Höhepunkt, bleibt eine Weile schön und baut dann langsam ab. Hier siehst du, wo deine Weine gerade stehen, damit keiner den richtigen Moment verpasst.")));

  // Übersicht
  const n=k=>anz(gruppen.filter(g=>phase(g.w)===k)), total=anz(gruppen)||1;
  const leiste=h("div",{class:"rf-leiste",role:"img","aria-label":PHASEN.map(([k,l])=>n(k)+" "+l).join(", ")},PHASEN.filter(([k])=>n(k)).map(([k])=>h("i",{class:"ph-"+k,style:"flex:"+n(k)})));
  const chips=h("div",{class:"toolbar"},PHASEN.filter(([k])=>n(k)).map(([k,l])=>h("button",{class:"filter rf-chip","aria-pressed":String(S.reifeF===k),onclick:()=>{S.reifeF=S.reifeF===k?null:k;render();}},h("i",{class:"ph-"+k}),l+" ",h("b",{},String(n(k))))));
  const imFenster=n("reif")+n("hoehe")+n("gereift")+n("bald");
  box.append(h("section",{class:"panel"},
    h("div",{class:"stat-tiles"},
      h("div",{},h("b",{},String(n("hoehe"))),h("span",{},"auf dem Höhepunkt")),
      h("div",{},h("b",{},String(imFenster)),h("span",{},"im Trinkfenster")),
      h("div",{},h("b",{},String(n("bald")+n("ueber"))),h("span",{},"sollten bald weg")),
      h("div",{},h("b",{},String(n("lagern"))),h("span",{},"dürfen noch reifen"))),
    leiste,chips));

  const zeile=g=>h("button",{class:"row",onclick:()=>openWine(g.wid)},h("i",{class:"dot c-"+g.w.art}),
    h("div",{class:"t"},h("div",{class:"n"},(erzeuger(g.w)?erzeuger(g.w)+" ":"")+weinname(g.w)+(g.w.jahrgang?" "+g.w.jahrgang:"")),h("div",{class:"s"},reifeText(g.w)),
      h("div",{class:"vk-codes",style:"margin-top:4px"},[...new Set(g.fs.map(code))].slice(0,4).map(c=>h("span",{class:"code vk-code"},c)))),
    h("span"));
  const nachBis=(a,b)=>kurve(a.w).bis-kurve(b.w).bis||a.w.name.localeCompare(b.w.name,"de");

  if(!S.reifeF){
    // Zuerst trinken
    const zuerst=gruppen.filter(g=>["ueber","bald","gereift"].includes(phase(g.w))).sort(nachBis);
    if(zuerst.length) box.append(h("section",{class:"panel"},h("h2",{},"Zuerst trinken",h("span",{class:"badge"},anz(zuerst))),
      h("p",{class:"muted",style:"margin:0"},"Diese Weine haben ihren Höhepunkt hinter sich. Je weiter oben, desto eher sollten sie geöffnet werden."),
      h("div",{class:"list"},zuerst.slice(0,S.zuerstAlle?99:6).map(zeile)),
      zuerst.length>6&&!S.zuerstAlle?h("button",{class:"btn",onclick:()=>{S.zuerstAlle=true;render();}},"Alle "+zuerst.length+" zeigen"):null));
    // Auf dem Höhepunkt
    const hoch=gruppen.filter(g=>phase(g.w)==="hoehe").sort((a,b)=>kurve(a.w).p2-kurve(b.w).p2||nachBis(a,b));
    if(hoch.length) box.append(h("section",{class:"panel"},h("h2",{},"Gerade am schönsten",h("span",{class:"badge"},anz(hoch))),
      h("p",{class:"muted",style:"margin:0"},"Ganz oben steht, wessen schönste Zeit zuerst endet."),
      h("div",{class:"list"},hoch.slice(0,S.hochAlle?999:6).map(zeile)),
      hoch.length>6&&!S.hochAlle?h("button",{class:"btn",onclick:()=>{S.hochAlle=true;render();}},"Alle "+hoch.length+" zeigen"):null));
  } else {
    const nur=gruppen.filter(g=>phase(g.w)===S.reifeF).sort((a,b)=>S.reifeF==="ohne"?a.w.name.localeCompare(b.w.name,"de"):nachBis(a,b));
    box.append(h("section",{class:"panel"},h("h2",{},PHASEN.find(([k])=>k===S.reifeF)[1].replace(/^./,c=>c.toUpperCase())),
      S.reifeF==="ohne"?h("p",{class:"muted",style:"margin:0"},"Hier fehlt der Jahrgang und ein Trinkfenster. Tipp auf einen Wein und dann auf „Ändern“."):null,
      h("div",{class:"list"},nur.map(zeile))));
  }

  // Zeitleiste mit Phasen
  const mitK=gruppen.filter(g=>kurve(g.w)&&(!S.reifeF||phase(g.w)===S.reifeF)).sort(nachBis);
  if(mitK.length){
    const start=YEAR-1, ende=Math.min(YEAR+14,Math.max(YEAR+4,...mitK.map(g=>Math.ceil(kurve(g.w).bis)+1))), span=ende-start+1;
    const pos=y=>(Math.min(Math.max(y,start),ende+1)-start)/span*100;
    const achse=h("div",{class:"rf-achse"},Array.from({length:span},(_,i)=>start+i).filter(y=>(y-start)%(span>10?2:1)===0).map(y=>h("span",{style:"left:"+pos(y)+"%"},"’"+String(y).slice(2))));
    const heute=pos(YEAR+0.5);
    const alleZ=mitK.length<=12||S.zeitAlle;
    const zeilen=mitK.slice(0,alleZ?999:12).map(g=>{ const w=g.w, k=kurve(w);
      const seg=(c,a,b)=> b>a ? h("i",{class:"rf-seg ph-"+c,style:"left:"+pos(a)+"%;width:"+Math.max(0,pos(b)-pos(a))+"%"}) : null;
      return h("button",{class:"rf-zeile",onclick:()=>openWine(g.wid)},
        h("div",{class:"rf-name"},h("span",{},(erzeuger(w)?erzeuger(w)+" ":"")+weinname(w)+(w.jahrgang?" "+w.jahrgang:"")),h("span",{class:"muted"},g.fs.length>1?g.fs.length+"×":"")),
        h("div",{class:"rf-spur"},seg("lagern",start-1,k.von-0.5),seg("reif",k.von-0.5,k.p1-0.5),seg("hoehe",k.p1-0.5,k.p2+0.5),seg("gereift",k.p2+0.5,k.bis+0.5),h("i",{class:"rf-heute",style:"left:"+heute+"%"}))); });
    box.append(h("section",{class:"panel"},h("h2",{},"Zeitleiste"),
      h("p",{class:"muted",style:"margin:0;font-size:.85rem"},"So verläuft die Reife deiner Weine in den nächsten Jahren. Die Linie ist heute. Tipp auf einen Wein für seine Reifekurve."),
      h("div",{class:"rk-legende"},["lagern","reif","hoehe","gereift"].map(c=>h("span",{},h("i",{class:"ph-"+c}),PH[c][1]))),
      achse,h("div",{class:"rf-zeilen"},zeilen),
      alleZ?null:h("button",{class:"btn",onclick:()=>{S.zeitAlle=true;render();}},"Alle "+mitK.length+" Weine zeigen")));
  }

  // Lagerung
  const regale=ortListe().filter(o=>o.typ!=="kuehlschrank");
  if(regale.length){
    const p=h("section",{class:"panel"},h("h2",{},"Lagerung"),
      h("p",{class:"muted",style:"margin:0"},"Wärme lässt Wein schneller reifen. Als Faustregel reift er bei 10 °C mehr etwa doppelt so schnell. Der Weinkühlschrank ist mit gleichmäßig 12 °C ideal. Wie warm ist es bei deinem Regal? Das gilt auch für die Flaschen in der Kiste."));
    for(const o of regale){
      const sel=h("select",{"aria-label":"Temperatur bei "+o.name,onchange:async e=>{ const v=Number(e.target.value)||null; await db.doc("orte/"+o.id).update({lagerTemp:v}); toast("Gespeichert"); }},
        h("option",{value:""},"nicht angegeben"),LAGER_TEMP.map(([t,l,s])=>h("option",{value:String(t),selected:o.lagerTemp===t},l+" ("+s+")")));
      p.append(h("label",{class:"field"},o.name+" "+o.id,sel));
    }
    box.append(p);
  }

  // Gut zu wissen
  box.append(h("details",{class:"panel rf-wissen"},h("summary",{},h("h2",{style:"display:inline"},"Gut zu wissen")),
    h("p",{},h("b",{},"Jugend: "),"Der Wein ist noch verschlossen. Gerbstoff und Säure wirken kantig, die Frucht hält sich zurück. Geduld lohnt sich."),
    h("p",{},h("b",{},"Entwicklung: "),"Er öffnet sich, die Kanten werden weicher. Schon schön zu trinken, und er gewinnt noch."),
    h("p",{},h("b",{},"Höhepunkt: "),"Frucht, Säure und Gerbstoff sind im Gleichgewicht, dazu kommen feine Reifenoten. Der schönste Moment, und bei guten Weinen ein Plateau über mehrere Jahre."),
    h("p",{},h("b",{},"Reife: "),"Die Frucht wird leiser, Noten von Trockenobst, Leder, Pilzen oder Nüssen treten hervor. Noch gut, aber er wird nicht mehr besser."),
    h("p",{},h("b",{},"Abbau: "),"Die Frucht verblasst, der Wein wird dünn oder oxidiert. Manche mögen das, die meisten trinken lieber früher."),
    h("p",{},h("b",{},"Was die Kurve bestimmt: "),"Rebsorte und Herkunft, Qualitätsstufe, Jahrgang und Lagerung. Viel Gerbstoff (Nebbiolo, Cabernet, Sangiovese), kräftige Säure (Riesling, Chablis) und Holzausbau verlängern das Leben. Frische, fruchtige Weine wie Prosecco, Rosé, Pinot Grigio oder Sauvignon Blanc sind für die ersten ein bis drei Jahre gemacht."),
    h("p",{},h("b",{},"Daran erkennst du es im Glas: "),"Rotwein wird mit dem Alter heller und bekommt einen ziegelroten Rand. Weißwein wird dunkler und goldener. Wenn eine Flasche schon müde wirkt, lohnt sich der Blick auf die anderen Flaschen desselben Weins."),
    h("p",{},h("b",{},"Lagerung: "),"Kühl (10 bis 14 °C), gleichmäßig, dunkel, ruhig und liegend. Schwankungen schaden mehr als eine etwas höhere, aber konstante Temperatur."),
    h("p",{class:"muted",style:"font-size:.85rem"},"Alle Angaben sind Schätzungen aus typischen Werten. Eigene Trinkfenster gehen immer vor, und am Ende entscheidet dein Gaumen.")));
  v.append(box);
}

/* ---------- Statistik ---------- */
function balken(rows, max){ return h("div",{class:"stat-rows"},rows.map(([l,n,extra])=>h("div",{class:"stat-row"},h("span",{class:"stat-l"},l),h("span",{class:"stat-bar"},h("i",{style:"width:"+Math.max(4,Math.round(n/max*100))+"%"})),h("span",{class:"stat-n"},extra??n)))); }
function rebsorten(w){ let t=String(w.rebsorte||""); const m=t.match(/\(([^)]*)\)/); if(m) t=m[1]; return t.split(/,|\/| und | & /).map(s=>s.replace(/u\. ?a\.|usw\.?/g,"").trim()).filter(s=>s&&!/^cuv[eé]e$/i.test(s)); }
function zaehle(items, key){ const m=new Map(); for(const it of items){ for(const k of [].concat(key(it)).filter(Boolean)){ m.set(k,(m.get(k)||0)+1); } } return [...m.entries()].sort((a,b)=>b[1]-a[1]); }
/* Übersicht wie in der Bestandsliste: je Ort und Bereich Flaschen, Plätze, frei und Wert */
function bestandsTabelle(lager){
  const wertVon=fs=>fs.reduce((s,f)=>s+(wein(f).preis||0),0);
  const rows=[];
  for(const o of ortListe()){
    const teile = o.typ==="kuehlschrank" ? [["weiss","Weißzone"],["rot","Rotzone"]] : [[null,o.id]];
    for(const [z,zl] of teile){
      const faecher=o.faecher.filter(f=>!z||f.zone===z); if(!faecher.length) continue;
      const nrs=faecher.map(f=>f.nr), fs=lager.filter(f=>f.status==="eingelagert"&&f.ort===o.id&&nrs.includes(f.fach));
      const plaetze=faecher.reduce((s,f)=>s+f.plaetze.length,0);
      rows.push(z?[zl, "Kühlschrank, Fach "+Math.min(...nrs)+"–"+Math.max(...nrs)]:[o.name, "Fach "+Math.min(...nrs)+"–"+Math.max(...nrs)]); rows[rows.length-1].push(fs.length, plaetze, Math.max(0,plaetze-fs.length), wertVon(fs));
    }
  }
  const kiste=lager.filter(f=>f.status!=="eingelagert");
  if(kiste.length) rows.push(["Kiste","noch ohne Lagerplatz",kiste.length,null,null,wertVon(kiste)]);
  const tot=[lager.length, rows.reduce((s,r)=>s+(r[3]||0),0), rows.reduce((s,r)=>s+(r[4]||0),0), wertVon(lager)];
  return h("div",{class:"bt-wrap"},h("table",{class:"bt"},
    h("thead",{},h("tr",{},h("th",{},"Ort"),h("th",{class:"n",title:"Flaschen"},"Fl."),h("th",{class:"n"},"Plätze"),h("th",{class:"n"},"Frei"),h("th",{class:"n"},"Wert"))),
    h("tbody",{},rows.map(r=>h("tr",{},h("td",{},h("div",{},r[0]),h("div",{class:"muted bt-sub"},r[1])),h("td",{class:"n"},String(r[2])),h("td",{class:"n"},r[3]==null?"":String(r[3])),h("td",{class:"n"},r[4]==null?"":String(r[4])),h("td",{class:"n"},eur(r[5]))))),
    h("tfoot",{},h("tr",{},h("td",{},"Gesamt"),h("td",{class:"n"},String(tot[0])),h("td",{class:"n"},String(tot[1])),h("td",{class:"n"},String(tot[2])),h("td",{class:"n"},eur(tot[3]))))));
}
function statistikPanel(kompakt){
  const lager=bestand(), dr=getrunken();
  const p=h("section",{class:"panel"},h("h2",{},"Statistik"));
  if(!lager.length&&!dr.length){ p.append(h("p",{class:"muted",style:"margin:0"},"Noch keine Daten.")); return p; }
  const wert=lager.reduce((s,f)=>s+(wein(f).preis||0),0), mitPreis=lager.filter(f=>wein(f).preis!=null).length;
  const bew=dr.filter(f=>f.bewertung);
  p.append(h("div",{class:"stat-tiles"},
    h("div",{},h("b",{},lager.length),h("span",{},"Flaschen insgesamt")),
    h("div",{},h("b",{},eur(wert)),h("span",{},"Wert ("+mitPreis+" mit Preis)")),
    h("div",{},h("b",{},lager.length?eur(wert/Math.max(1,mitPreis)):"–"),h("span",{},"Ø pro Flasche")),
    h("div",{},h("b",{},dr.length),h("span",{},"getrunken"+(bew.length?" · Ø "+(bew.reduce((s,f)=>s+f.bewertung,0)/bew.length).toFixed(1).replace(".",",")+" ★":"")))));
  p.append(bestandsTabelle(lager));
  p.append(h("p",{class:"muted",style:"margin:0;font-size:.85rem"},"Nach Art: "+Object.entries(ART).map(([k,l])=>[l,lager.filter(f=>wein(f).art===k).length]).filter(x=>x[1]).map(([l,n])=>l+" "+n).join(" · ")));
  let ziel=p;
  if(kompakt){ ziel=h("div",{class:"stat-mehr"}); const d=h("details",{class:"stat-det",ontoggle:e=>{S.statOffen=e.target.open;}},h("summary",{},"Länder, Rebsorten und mehr"),ziel); if(S.statOffen) d.open=true; p.append(d); }
  const sec=(t,rows)=>{ if(!rows.length) return; ziel.append(h("h3",{},t),balken(rows.slice(0,8),rows[0][1])); };
  sec("Nach Weinart",zaehle(lager,f=>ART[wein(f).art]));
  sec("Nach Land",zaehle(lager,f=>wein(f).land).map(([l,n])=>[(flagge(l)?flagge(l)+" ":"")+l,n]));
  sec("Rebsorten",zaehle(lager,f=>rebsorten(wein(f))));
  sec("Regionen",zaehle(lager,f=>wein(f).region));
  const reifeRows=zaehle(lager,f=>reife(wein(f))?.[1]||"ohne Angabe");
  sec("Trinkreife",reifeRows);
  if(dr.length) sec("Am meisten getrunken",zaehle(dr,f=>wein(f).name));
  return p;
}

/* ---------- Anmeldung & Mehr ---------- */
function renderLogin(){
  let neu=false;
  const msg=h("p",{class:"muted",role:"status",style:"margin:0"});
  const email=h("input",{type:"email",id:"l-email",autocomplete:"username",required:true,placeholder:"name@beispiel.de"});
  const pw=h("input",{type:"password",id:"l-pw",autocomplete:"current-password",required:true,minlength:"8"});
  const btn=h("button",{class:"btn primary",type:"submit"},"Anmelden");
  const sw=h("button",{class:"btn",type:"button",onclick:()=>{neu=!neu;btn.textContent=neu?"Konto anlegen":"Anmelden";sw.textContent=neu?"Ich habe schon ein Konto":"Neues Konto anlegen";pw.autocomplete=neu?"new-password":"current-password";msg.textContent=neu?"Einmalig: lege dein Konto an. Danach bekommst du eine Bestätigungs-E-Mail.":"";}},"Neues Konto anlegen");
  const form=h("form",{class:"panel",style:"max-width:420px",onsubmit:async e=>{
    e.preventDefault(); btn.disabled=true; msg.textContent=neu?"Konto wird angelegt …":"Anmeldung …";
    try{
      if(neu){ const confirm=await Store.signUp(email.value.trim(),pw.value); msg.textContent=confirm?"Fast geschafft: Bestätige die E-Mail in deinem Postfach und melde dich dann hier an.":"Konto angelegt."; if(confirm){neu=false;btn.textContent="Anmelden";} }
      else { await Store.signIn(email.value.trim(),pw.value); }
    }catch(err){ msg.textContent = /Invalid login/i.test(err.message)?"E-Mail oder Passwort stimmt nicht.":/not confirmed/i.test(err.message)?"Bitte bestätige zuerst die E-Mail in deinem Postfach.":/rate limit/i.test(err.message)?"Zu viele Versuche. Warte kurz und versuch es noch einmal.":"Das hat nicht geklappt: "+err.message; }
    finally{ btn.disabled=false; }
  }},
    h("h2",{},"Anmelden"),
    h("p",{class:"muted",style:"margin:0"},"Mit deinem Konto ist der Weinkeller auf allen Geräten gleich."),
    h("label",{class:"field"},"E-Mail",email), h("label",{class:"field"},"Passwort",pw),
    h("div",{class:"actions"},btn,sw), msg,
    h("button",{class:"linkbtn",type:"button",onclick:()=>{Store.useLocal();}},"Ohne Konto nur auf diesem Gerät nutzen"));
  return form;
}
function renderKeinZugang(){
  return h("section",{class:"panel",style:"max-width:460px"},h("h2",{},"Noch nicht freigeschaltet"),
    h("p",{style:"margin:0"},"Du bist als ",h("b",{},Store.user.email)," angemeldet. Dieses Konto hat noch keinen Zugriff auf den Weinkeller."),
    h("p",{class:"muted",style:"margin:0"},"Bitte jemanden mit Zugriff, deine E-Mail-Adresse in der App unter „Mehr“ → „Mitglieder“ hinzuzufügen. Tipp danach auf „Erneut prüfen“."),
    h("div",{class:"actions"},h("button",{class:"btn primary",onclick:async()=>{await Store.recheck();render();}},"Erneut prüfen"),h("button",{class:"btn",onclick:async()=>{await Store.signOut();render();}},"Abmelden")));
}
function mitgliederPanel(){
  const verw=istVerwalter();
  const p=h("section",{class:"panel"},h("h2",{},"Mitglieder"),h("p",{class:"muted",style:"margin:0"},verw?"Diese Konten teilen sich den Weinkeller und können alles sehen und Flaschen austragen. Freigaben setzen und Mitglieder verwalten kann nur, wer Verwalter ist. Neue Personen legen in der App mit genau dieser E-Mail-Adresse ein eigenes Konto an.":"Diese Konten teilen sich den Weinkeller."));
  const l=h("div",{class:"list"});
  for(const m of Store.members){ const ich=m===(Store.user.email||"").toLowerCase();
    const rolle=Store.roles[m]||"verwalter";
    l.append(h("div",{class:"row",style:"cursor:default;grid-template-columns:1fr auto"},h("div",{class:"t"},h("div",{class:"n"},m),h("div",{class:"s"},(rolle==="verwalter"?"Verwalter":"Mitglied")+(ich?" · das bist du":""))),
      ich||!verw?h("span"):h("div",{class:"actions",style:"margin:0"},h("button",{class:"btn small",onclick:async()=>{ try{await Store.setRole(m,rolle==="verwalter"?"mitglied":"verwalter");toast("Geändert");render();}catch(e){toast("Das hat nicht geklappt. Ist die Freigaben-Einrichtung in Supabase schon gelaufen?");} }},rolle==="verwalter"?"Zum Mitglied machen":"Zum Verwalter machen"),h("button",{class:"btn small",onclick:async()=>{ if(!confirm(m+" entfernen? Das Konto sieht den Weinkeller dann nicht mehr.")) return; try{await Store.removeMember(m);toast("Entfernt");render();}catch(e){toast("Das hat nicht geklappt.");} }},"Entfernen")))); }
  p.append(l);
  if(!verw) return p;
  const inp=h("input",{type:"email",id:"m-email",placeholder:"E-Mail-Adresse",required:true,style:"flex:1 1 200px;min-width:0;padding:9px 12px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--fg);font-size:16px"});
  p.append(h("form",{class:"toolbar",onsubmit:async e=>{e.preventDefault(); const v=inp.value.trim(); if(!v) return; try{await Store.addMember(v); toast(v+" hinzugefügt"); render();}catch(err){toast(/duplicate/i.test(err.message)?"Ist schon Mitglied.":"Das hat nicht geklappt.");}}},inp,h("button",{class:"btn primary",type:"submit"},"Hinzufügen")));
  return p;
}
const FARBEN=[["bordeaux","Bordeaux","klassisch und kräftig"],["leinen","Leinen","warm und weich"],["salbei","Salbei","ruhig und grün"],["schiefer","Schiefer","kühl und klar"],["torf","Torf","gedeckt und erdig"],["abend","Kaminabend","dunkel und warm"]];
function farbeSetzen(id){
  document.documentElement.dataset.palette=id;
  try{localStorage.setItem("wk-farbe",id);}catch(e){}
  const bg=getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
  document.querySelectorAll('meta[name="theme-color"]').forEach(m=>{ if(!m.media||matchMedia(m.media).matches) m.content=bg; });
}
function farbenPanel(){
  const cur=document.documentElement.dataset.palette||"torf";
  return h("section",{class:"panel"},h("h2",{},"Farben"),h("p",{class:"muted",style:"margin:0"},"Gilt für dieses Gerät. Hell und dunkel richten sich nach deinem iPhone."),
    h("div",{class:"farben"},FARBEN.map(([id,l,s])=>h("button",{type:"button",class:"farbe","data-p":id,"aria-pressed":String(cur===id),onclick:()=>{farbeSetzen(id);render();}},
      h("span",{class:"farbe-sw"},h("i"),h("i"),h("i")),h("b",{},l),h("span",{class:"muted"},s)))));
}
function renderMehr(v){
  const box=h("div",{style:"display:flex;flex-direction:column;gap:16px"});
  const st=Store.status;
  const konto=h("section",{class:"panel"},h("h2",{},"Konto & Abgleich"));
  if (Store.user){
    konto.append(h("p",{style:"margin:0"},"Angemeldet als ",h("b",{},Store.user.email)),
      h("p",{class:"muted",style:"margin:0"}, (st.error||st.bild)?(st.error||st.bild):st.pending?st.pending+" Änderungen warten auf den Abgleich.":"Alles ist gespeichert."+(st.lastSync?" Zuletzt abgeglichen: "+new Date(st.lastSync).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})+" Uhr.":"")),
      h("div",{class:"actions"},h("button",{class:"btn",onclick:()=>{Store.syncNow();toast("Abgleich läuft");}},"Jetzt abgleichen"),h("button",{class:"btn",onclick:async()=>{ if(Store.status.pending&&!confirm("Es gibt noch nicht abgeglichene Änderungen. Trotzdem abmelden?")) return; await Store.signOut(); render(); }},"Abmelden")));
  } else if (Store.cloudConfigured){
    konto.append(h("p",{class:"muted",style:"margin:0"},"Du nutzt den Weinkeller gerade nur auf diesem Gerät."),h("div",{class:"actions"},h("button",{class:"btn primary",onclick:async()=>{await Store.signOut();render();}},"Anmelden")));
  } else konto.append(h("p",{class:"muted",style:"margin:0"},"Die Online-Datenbank ist noch nicht eingerichtet. Bis dahin bleibt alles auf diesem Gerät."));
  box.append(konto);
  if (istVerwalter()) box.append(h("section",{class:"panel"},h("h2",{},"Freigaben für die Familie"),
    h("p",{class:"muted",style:"margin:0"},"Markiere Weine als frei oder lieber fragen und reservier einzelne Flaschen für besondere Anlässe. Die Markierung sehen alle, setzen kannst nur du."),
    h("div",{class:"actions"},h("button",{class:"btn primary",onclick:openFreigaben},"Freigaben verwalten"))));
  box.append(farbenPanel());
  if (Store.user && Store.member && Store.members.length) box.append(mitgliederPanel());

  const file=h("input",{type:"file",id:"backup-file",accept:".json,application/json"});
  const backup=h("section",{class:"panel"},h("h2",{},"Sicherung"),
    h("p",{class:"muted",style:"margin:0"},"Lade eine Sicherung als Datei herunter oder spiel eine ein. Beim Einspielen werden gleichnamige Einträge überschrieben, nichts wird gelöscht."),
    h("div",{class:"actions"},h("button",{class:"btn",onclick:()=>saveFile("weinkeller-sicherung-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify(Store.exportAll(),null,1),"application/json")},"Sicherung herunterladen"),
      h("button",{class:"btn",onclick:e=>exportCsv(e.currentTarget)},"Als CSV (Excel)")),
    h("div",{class:"toolbar"},file,h("button",{class:"btn primary",onclick:async()=>{
      const f=file.files[0]; if(!f){toast("Bitte zuerst eine Sicherungsdatei wählen.");return;}
      try{ const d=JSON.parse(await f.text()); if(!d.weine||!d.flaschen) throw new Error("format");
        const n=Object.keys(d.flaschen).length;
        if(!confirm(n+" Flaschen und "+Object.keys(d.weine).length+" Weine einspielen?")) return;
        Store.importAll(d); toast(n+" Flaschen eingespielt"); S.tab="lager"; render();
      }catch(err){ toast("Das ist keine gültige Weinkeller-Sicherung."); }
    }},"Sicherung einspielen")));
  box.append(backup);
  box.append(h("section",{class:"panel"},h("h2",{},"Als App installieren"),h("p",{class:"muted",style:"margin:0"},"iPhone: In Safari auf das Teilen-Symbol tippen und „Zum Home-Bildschirm“ wählen. Danach startet der Weinkeller wie eine App, im Vollbild und auch ohne Netz.")));
  box.append(h("footer",{class:"signatur"},h("span",{class:"sig-made"},"Made by Mika"),h("span",{class:"muted"},"App-Version 17")));
  v.append(box);
}

/* ---------- data ---------- */
let hoehenGeprueft=false;
function hoehenUebernehmen(){
  if (hoehenGeprueft) return; const k=S.orte.K; if(!k?.faecher) return; hoehenGeprueft=true;
  if (k.faecher.some(f=>f.hoehe!=null) || k.faecher.length!==10) return;
  db.doc("orte/K").update({faecher:k.faecher.map(f=>({...f,hoehe:HOEHEN_K[f.nr]??null}))});
}
function syncFromStore(){
  const d = Store.data; S.orte=d.orte; S.weine=d.weine; S.flaschen=d.flaschen; kurvenCache.clear();
  S.loaded={o:true,w:true,f:true}; S.err=null;
}
let rafPending=false;
Store.subscribe(()=>{ if(rafPending) return; rafPending=true; requestAnimationFrame(()=>{ rafPending=false; syncFromStore(); if (Store.mode==="lokal"||Store.member) hoehenUebernehmen(); if(!document.querySelector(".sheet-bg") && !document.activeElement?.matches?.("input,textarea,select")) render(); else renderStats(); }); });
(async()=>{
  try{ await Store.init(); }catch(e){ console.error(e); }
  syncFromStore(); if (Store.mode==="lokal"||Store.member) hoehenUebernehmen(); render();
})();
