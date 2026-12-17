// Fliegerhorst Gärten – Speichern der gepflanzten Gärten
// Klassisches Skript ohne Build: Variablen sind global und werden von den folgenden Dateien genutzt.
// Reihenfolge in index.html: hilfen → lageplan → daten → algorithmus → zeichnen → speicher → karte → app

// Auf claude.ai lief die Seite als Artifact mit der Datenbank window.claude.use("db") (gemeinsame Karte für alle).
// Außerhalb von claude.ai gibt es window.claude nicht: Dann wird nur im eigenen Browser (localStorage) gespeichert.
// Für eine echte gemeinsame Karte diesen Teil durch ein Backend ersetzen (z. B. Supabase oder Firebase).
// Datenformat eines Gartens: {v:1, p:"AK21-c5", name, by, t:Zeitstempel, sun:"S|H|T", soil:"s|l|f", cells:"k1,k2,…" (64 Pflanzen-Kürzel)}

// ---------- Daten: gemeinsame Karte ----------
let db=null,planted={};
const LS='fliegerhorst-gaerten-v1';
function loadOwn(){try{return JSON.parse(localStorage.getItem(LS)||'{}')||{}}catch(e){return{}}}
function clean(v){
  if(!v||typeof v!=='object')return null;const p=String(v.p||'');if(!parz(p))return null;
  const cells=String(v.cells||'').split(',').filter(k=>K[k]);if(cells.length!==N*N)return null;
  const zw=String(v.zwei||'').split(','),zwei=zw.length===N*N?zw.map(k=>K[k]&&K[k].t!=='gras'?k:''):zweiVon();
  return{p,cells,zwei,paths:[],gras:K[v.gras]&&K[v.gras].t==='gras'?v.gras:'',name:String(v.name||'Ohne Namen').slice(0,40),by:String(v.by||'').slice(0,40),t:Number(v.t)||0,sun:'SHT'.includes(v.sun)&&v.sun?v.sun:'S',soil:'slf'.includes(v.soil)&&v.soil?v.soil:'s'};
}
function localPlanted(){const o=loadOwn(),r={};for(const k in o){const v=clean(o[k]);if(v)r[v.p]=v}return r}
planted=localPlanted();
// Garten einer Parzelle: gepflanzt, sonst (mit sim) der belegte Garten aus dem Szenario; null = Parzelle ist frei
function gardenAt(id,sim){if(planted[id])return planted[id];const p=sim&&parz(id);return p&&simBelegt(p.i,p.j)?simGarten(p.i,p.j):null}
const istFrei=id=>!!parz(id)&&!gardenAt(id,true);
function setStatus(t){$('#status').textContent=t}
setStatus('Gemeinsame Karte wird geladen …');
const dbTimer=setTimeout(()=>{if(!db)setStatus('Die gemeinsame Karte antwortet gerade nicht. Gepflanzte Gärten werden in diesem Browser gespeichert.')},10000);
Promise.resolve(window.claude&&window.claude.use?window.claude.use('db'):null).then(d=>{
  if(!d){clearTimeout(dbTimer);setStatus('Gepflanzte Gärten werden in diesem Browser gespeichert. Die gemeinsame Karte ist hier nicht verfügbar.');return}
  db=d;
  try{
    db.collection('gaerten').onSnapshot(s=>{clearTimeout(dbTimer);const next={};(s.docs||[]).forEach(doc=>{const v=clean(doc.data());if(v)next[v.p]=v});planted=next;setStatus(`Gemeinsame Karte verbunden: ${Object.keys(next).length} gepflanzte Gärten.`);refresh()},()=>{clearTimeout(dbTimer);db=null;setStatus('Die gemeinsame Karte ist nicht erreichbar. Gepflanzte Gärten werden in diesem Browser gespeichert.')});
  }catch(e){db=null}
}).catch(()=>{clearTimeout(dbTimer);setStatus('Gepflanzte Gärten werden in diesem Browser gespeichert.')});
