// Fliegerhorst Gärten – Oberfläche: Planer, Gesamtbild, Start, Pflanzen-Lexikon, Projekt, Navigation
// Klassisches Skript ohne Build: Variablen sind global und werden von den folgenden Dateien genutzt.
// Reihenfolge in index.html: hilfen → lageplan → daten → algorithmus → zeichnen → speicher → karte → app

// Tabellen auf dem Handy: Zellen bekommen ihre Spaltenüberschrift als Beschriftung (.stack)
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})

// ---------- Planer ----------
const st={p:null,sun:'S',soil:'s',tex:'S',ph:'s',fe:'t',wind:'u',z:'',arten:8,komplex:.4,routen:.5,muster:.4,pfade:1,fav:'',aus:[],seed:1};
const ORT_FELDER=['sun','soil','tex','ph','fe','wind','z'];
const ortSetzen=pc=>ORT_FELDER.forEach(k=>st[k]=pc[k]);
let cur=null,hist=[],brush=null,view='scene',painting=false,hlCell=-1;
try{const s=JSON.parse(localStorage.getItem('fg-planer')||'null');if(s){['arten','komplex','routen'].forEach(k=>{if(typeof s[k]==='number')st[k]=s[k]})}}catch(e){}
st.p=parzNahe(3060,1560,900,istFrei);
ortSetzen(parz(st.p));
const gross=t=>t[0].toUpperCase()+t.slice(1);
function syncInputs(){
  // Standort wie bei Pollinator Pathmaker: alle Möglichkeiten zeigen, die Werte der Parzelle sind markiert und fest
  const zeile=(t,o,an)=>`<div><span class="ortl">${t}</span><span class="opts">${Object.entries(o).map(([k,v])=>`<span${k===an?' class="an"':''}>${gross(v)}</span>`).join('')}</span></div>`;
  $('#ort').innerHTML=zeile('Boden',{K:'Kalk',L:'Lehm',S:'Sand',T:'Ton'},st.tex)+zeile('pH-Wert',PH,st.ph)+zeile('Licht',{S:'Sonne',H:'Halbschatten',T:'Schatten'},st.sun)+zeile('Wind',WIND,st.wind)+zeile('Wasser',FEU,st.fe)+`<p class="small mut">Bodentyp: ${esc(st.z)}${st.ph==='n'?' · pH angenommen: nah an Gebäuden oder Belag, Bauschutt im Boden':''}</p>`;
  $('#arten').value=st.arten;$('#artenOut').textContent=st.arten;$('#anlage').value=Math.round(st.komplex*100);$('#routen').value=Math.round((1-st.routen)*100);
}
function favOptions(){
  const c=candidates(st,99,st.aus).list.filter(p=>p.t!=='gras').sort((a,b)=>a.n.localeCompare(b.n,'de'));
  if(st.fav&&!c.some(p=>p.k===st.fav))st.fav='';
  $('#fav').innerHTML='<option value="">Keine – der Algorithmus entscheidet</option>'+c.map(p=>`<option value="${p.k}"${p.k===st.fav?' selected':''}>${esc(p.n)}</option>`).join('');
}
// Regler → Anordnung: komplex und Flugrouten machen das Muster kleinteiliger, Flugrouten legt bis zu drei Bänder, Terrains große Flächen
function abgeleitet(){st.muster=Math.min(1,.85*st.komplex+.15*st.routen);st.pfade=Math.max(1,Math.round(st.routen*3))} // mindestens eine Flugbahn, auch ganz bei Terrains
function regen(){abgeleitet();
  abgeleitet();cur=generate(st,hash(st.p+'|'+st.seed+'|'+ortKey(st)+st.aus.join('')+st.arten+'|'+Math.round(st.komplex*100)+'|'+Math.round(st.routen*100)+'|'+st.fav));basis={st:{arten:st.arten,komplex:st.komplex,routen:st.routen},m:messe(cur.cells)};
  hist=[];$('#undo').disabled=true;brush=null;
  try{localStorage.setItem('fg-planer',JSON.stringify({arten:st.arten,komplex:st.komplex,routen:st.routen}))}catch(e){}
  renderPlanner();
}
let miniP=null;
const kMini=karte($('#miniMap'),{klein:true,rad:true,bild:()=>true,sel:()=>st.p,wahl:id=>{if(!id){$('#pMsg').textContent='';return}if(istFrei(id))miniP=id;pickParcel(id)}});
function parcelText(id){const pc=parz(id);return`${TEX[pc.tex]}, ${PH[pc.ph]} · ${gross(SUN[pc.sun])} · Wind ${WIND[pc.wind]} · ${FEU[pc.fe]} · Bodentyp ${pc.z}`}
function renderPlanner(){
  const pi=$('#parcelInfo'),state=planted[st.p]?'schon bepflanzt':'frei';
  pi.innerHTML=`<b>Parzelle ${esc(st.p)}</b> · ${esc(state)}`;
  if(miniP!==st.p){miniP=st.p;kMini.zu(st.p,3.4)}else kMini.draw();
  const rel=cur.relaxed;
  $('#relaxNote').hidden=!rel.length;
  $('#relaxNote').textContent=rel.length?`Für diesen Standort hat die Palette wenige ganz passende Arten. Der Algorithmus hat deshalb ergänzt: ${rel.map(k=>`${K[k].n} (${(K[k].s.includes(st.sun)?'':'Licht, ')+passt(K[k],st).join(', ')||'Licht'} nicht ideal)`).join(', ')}.`:'';
  drawStage();renderPalette();renderStats();
}
function drawStage(){
  const o={m:+$('#mon').value,bee:$('#bee').checked,paths:$('#showPaths').checked,pathList:cur.paths,hl:hlCell,soil:st.soil,gras:cur.gras,zwei:cur.zwei};
  if(view==='plan')drawPlan($('#plan'),cur.cells,o);else drawScene($('#scene'),cur.cells,{...o,cam:SZ,t:performance.now()/1000});imkerLauf();
}
// Selbst gestalten: kleine Farbpalette. Tippen wählt den Pinsel, lange drücken zeigt Name und Bild, „+“ fügt Arten hinzu.
const passtHier=p=>p.s.includes(st.sun)&&!passt(p,st).length;
function renderPalette(){
  if(!cur.pal){cur.pal=[...new Set([...cur.sel,...cur.cells])].filter(k=>K[k].t!=='gras'); // Gras ist Untersaat, kein Pinsel
$('#swAdd').hidden=true;$('#swPop').hidden=true}
  $('#palette').innerHTML=cur.pal.map(k=>`<button type="button" class="sw" data-k="${k}" aria-pressed="${brush===k}" aria-label="${esc(K[k].n)}${brush===k?', Pinsel aktiv':''}" style="--c:${K[k].f}"></button>`).join('')+`<button type="button" class="sw plus" id="swPlus" aria-label="${$('#swAdd').hidden?'Pflanze zur Palette hinzufügen':'Auswahl schließen'}" aria-expanded="${!$('#swAdd').hidden}">${$('#swAdd').hidden?'+':'−'}</button>`;
  $('#brushName').textContent=brush?`Pinsel: ${K[brush].nr} · ${K[brush].n}`:'Kein Pinsel gewählt. Tippe eine Farbe an, lange drücken zeigt die Pflanze.';
}
function pflanzenBild(cv,p){const[x,w,h]=fit(cv);const m=Math.round((p.b0+p.b1)/2),s=w*.42,R=rng(hash(p.k));x.fillStyle=C(mix(p.leaf,'#ffffff',.55),false);x.fillRect(0,h*.86,w,h*.14);const H=Math.min(h*.75,(p.h/150)*h*.75+h*.18);for(let i=0;i<5;i++)sprite(x,w*(.28+i*.11)+(R()-.5)*w*.04,h*.88,H*(.8+R()*.25),s,p,m,false,R)}
function pinselSetzen(k){brush=k;renderPalette();$('#cellinfo').textContent=brush?`Pinsel: ${K[brush].n}. Male auf den Plan.`:'Tippe auf ein Feld, um die Pflanze zu sehen.';if(brush&&view!=='plan')setView('plan')}
function popZeigen(b){const k=b.dataset.k,p=K[k],pop=$('#swPop');pop.dataset.k=k;
  pop.innerHTML=`<canvas aria-hidden="true"></canvas><b>${p.nr} · ${esc(p.n)}</b><i class="mut">${esc(p.l)}</i><span class="small mut">Blüte ${MON[p.b0-1]}–${MON[p.b1-1]} · ${p.h} cm${passtHier(p)?'':' · passt nicht ideal hierher'}</span><button type="button" class="popweg" data-a="weg">Entfernen</button>`;
  pop.hidden=false;const r=b.getBoundingClientRect(),pr=$('#malen').getBoundingClientRect();pop.style.left=Math.max(0,Math.min(pr.width-pop.offsetWidth,r.left-pr.left+r.width/2-pop.offsetWidth/2))+'px';pop.style.top=(r.top-pr.top-pop.offsetHeight-8)+'px';
  pflanzenBild(pop.querySelector('canvas'),p)}
function addZeigen(){const a=$('#swAdd');a.hidden=!a.hidden;if(a.hidden){renderPalette();return}
  const l=PA.filter(p=>!cur.pal.includes(p.k)&&p.t!=='gras').sort((x,y)=>(passtHier(y)-passtHier(x))||x.n.localeCompare(y.n,'de'));
  a.innerHTML=`<p class="small mut" style="margin:0 0 8px">Pflanze antippen, um sie zur Palette hinzuzufügen.</p><div class="addgrid">${l.map(p=>`<button type="button" data-k="${p.k}"><canvas aria-hidden="true"></canvas><span><i style="background:${p.f}"></i>${esc(p.n)}</span>${passtHier(p)?'':'<small class="mut">passt nicht ideal</small>'}</button>`).join('')}</div>`;
  a.querySelectorAll('button[data-k]').forEach(b=>pflanzenBild(b.querySelector('canvas'),K[b.dataset.k]));renderPalette()}
// Futtermenge im Kalender in vier deutlich getrennten Stufen, einheitlich in Lila, damit die Stufen gut lesbar sind
const stufe=v=>v<=0?0:v<1?1:v<2?2:v<3?3:4,STUFE_A=[1,.18,.42,.7,1],STUFE_N=['kein Futter','wenig','mittel','gut','reichlich'];
let lastEmp=null;
// Hinweis unter der Ansicht: Gras als Untersaat (Punkte im Plan) und Früchte im Winter
// Pathmaker-Vorbilder des aktuellen Gartens: jede Art höchstens eine Pathmaker-Pflanze (pmVorbilder in pathmaker.js)
const pmGarten=()=>pmVorbilder([...cur.cells,...(cur.zwei||[])].filter(k=>k&&K[k].t!=='gras'),st,st.p+'|'+st.seed);
function winterHinweis(s){const t=[];if(s.unter)t.push(`<b>Grüne Punkte im Pflanzplan:</b> ${esc(K[s.gras].n)} wird als Untersaat unter ${s.unter} ${s.unter===1?'Feld':'Feldern'} gesät. Die Pflanzen dort ziehen im Herbst ein, das Gras hält den Boden bedeckt und bietet Nistplätze.`);
  if(s.geteilt)t.push(`<b>Felder mit zwei Arten:</b> In ${s.geteilt} ${s.geteilt===1?'Feld':'Feldern'} (Dreieck im Plan) teilt sich eine kurz blühende Art den Platz mit einer später blühenden, so gibt es dort länger Nahrung. Je komplexer die Anlage, desto mehr solche Felder.`);
  const fr=s.sp.filter(p=>p.fr);t.push(fr.length?`<b>Früchte im Winter:</b> ${fr.map(p=>esc(p.n)+' ('+p.fr+')').join(', ')}.`:'Noch keine Pflanze mit Früchten im Winter: Bibernell-Rose oder Preiselbeere würden helfen.');
  $('#winterNote').innerHTML=t.join(' ')}
function renderStats(){
  const s=stats(cur.cells,st,cur.gras,cur.zwei);
  winterHinweis(s);
  const d=lastEmp===null||lastEmp===s.emp?'':(s.emp>lastEmp?'+':'−')+Math.abs(s.emp-lastEmp);lastEmp=s.emp;
  $('#skala').innerHTML=`<b>${s.emp}</b><span class="empr"><span class="small mut">Empathie-Wert von 100</span><span class="skbar"><i style="width:${s.emp}%"></i></span></span><span class="delta${d?' zeig':''}" key="${Date.now()}">${d}</span>`;
  {const r=platzFuer(s.emp,st.p);$('#planRang').innerHTML=`Damit wärst du auf <b>Platz ${r.platz.toLocaleString('de-DE')}</b> von ${r.von.toLocaleString('de-DE')} in der <a href="#rangliste">Rangliste</a>.`}
  $('#teile').innerHTML=s.teile.map(t=>`<div><span>${t[0]}</span><span class="skbar"><i style="width:${Math.round(t[1]*100)}%"></i></span><span class="mut">${Math.round(t[1]*t[2])}/${t[2]}</span></div>`).join('');
  $('#kalLeg').innerHTML=STUFE_N.map((n,i)=>`<span><i style="background:${i?'var(--plum)':''};opacity:${STUFE_A[i]}"></i>${n}</span>`).join('');
  $('#kal').innerHTML='<span></span>'+MON.map(m=>`<span class="m">${m[0]}</span>`).join('')+GR.map((g,i)=>`<span>${g.n}</span>`+s.cov[i].map((v,m)=>`<i style="background:${v>0?'var(--plum)':''};opacity:${STUFE_A[stufe(v)]}" title="${g.n} im ${MONL[m]}: ${STUFE_N[stufe(v)]}"></i>`).join('')).join('');
  $('#specLine').innerHTML=s.spec.length?`<b>Spezialistinnen im Garten:</b> ${s.spec.map(p=>esc(p.sp)).join(' · ')}`:'Noch keine Pflanze für spezialisierte Wildbienen dabei.';
  // Die Pflanzliste steht nur im PDF (pdfErstellen)
}
// PDF zum Herunterladen (Pflanzanleitung, als HTML aufgebaut und in pdfdatei.js zur Datei gemacht): Deckblatt, Kunstwerk, Echtheitszertifikat, Projekt, Anleitung, Bepflanzungsplan, Grasmatrix,
// Pflanzliste, Jahreszeiten, Bestäuber-Kalender und Insektenarten, jeweils auf einer eigenen Seite.
// Der Browser speichert sie über „Als PDF speichern“ im Druckdialog; so braucht die Seite keine Zusatzbibliothek.
function bildVon(zeichne,w,h){const cv=document.createElement('canvas');cv.style.cssText=`position:fixed;left:-99999px;top:0;width:${w}px;height:${h}px`;document.body.appendChild(cv);zeichne(cv);const u=cv.toDataURL('image/png');cv.remove();return u}
// d = {cells, paths, name, von, id, ort}: der eigene Garten im Planer oder ein Garten aus dem Gesamtbild
function pdfHtml(d){
  const pc=parz(d.id),s=stats(d.cells,d.ort||pc,d.gras,d.zwei),name=d.name||'Garten '+d.id,von=d.von||'',o={m:7,bee:false,paths:true,pathList:d.paths||[],hl:-1,soil:pc.soil,gras:d.gras,zwei:d.zwei};
  const werk='FG-'+hash(d.id+'|'+d.cells.join(',')+'|'+(d.gras||'')+(d.zwei&&d.zwei.some(Boolean)?'|'+d.zwei.join(','):'')).toString(16).toUpperCase().padStart(8,'0').replace(/(.{4})(.{4})/,'$1-$2'),heute=new Date().toLocaleDateString('de-DE');
  // Bilder: Kunstwerk (ohne Zahlen), Bepflanzungsplan (mit Nummern), Grasmatrix, Gartenansicht je Jahreszeit (Sommer auch fürs Deckblatt)
  const werkBild=bildVon(cv=>drawPlan(cv,d.cells,{...o,paths:false,ohneZahl:true}),900,900);
  const plan=bildVon(cv=>drawPlan(cv,d.cells,o),900,900),grasPlan=bildVon(cv=>drawPlan(cv,d.cells,{...o,paths:false,nurGras:true}),700,700);
  const ZEITEN=[['Frühling','Mai',5],['Sommer','Juli',7],['Herbst','September',9],['Winter','Januar',1]];
  const szenen=ZEITEN.map(z=>bildVon(cv=>drawScene(cv,d.cells,{...o,m:z[2],cam:CAM0}),1400,788)),szene=szenen[1];
  const mon=MON.map(m=>`<th>${m[0]}</th>`).join(''),zelle=(c,a)=>`<td style="background:${c};opacity:${a}"></td>`;
  const kal=GR.map((g,i)=>`<tr><th class="l">${g.n}</th>${s.cov[i].map(v=>v>0?zelle('#4E3D80',STUFE_A[stufe(v)]):'<td></td>').join('')}</tr>`).join('');
  // Pflanzliste mit Gras: Felder, Pflanzen je Feld (50 × 50 cm, aus der Dichte je m²) und Anzahl insgesamt
  const jeFeld=p=>Math.ceil(dens(p)*.25),halb=p=>Math.ceil(jeFeld(p)/2); // feste Stückzahl je Feld (50 × 50 cm), aufgerundet; im geteilten Feld die Hälfte, aufgerundet
  const felderVon=p=>p.t==='gras'&&!s.cnt[p.k]?s.unter:s.cnt[p.k]||0,flaecheVon=p=>p.t==='gras'&&!s.cnt[p.k]?s.unter:s.flaeche[p.k]||0;
  const lokArten=s.sp.filter(p=>p.lok),pv=d.ort===st?pmGarten():pmVorbilder([...d.cells,...(d.zwei||[])].filter(k=>k&&K[k].t!=='gras'),d.ort||pc,d.id),arten=s.sp.slice().sort((a,b)=>a.nr-b.nr);let summe=0;
  const liste=arten.map(p=>{const us=p.t==='gras'&&!s.cnt[p.k],geteilt=d.zwei?d.zwei.filter(k=>k===p.k).length+d.cells.filter((k,i)=>k===p.k&&d.zwei[i]).length:0,an=Math.max(0,felderVon(p)-geteilt)*jeFeld(p)+geteilt*halb(p);summe+=an;
    return`<tr><td class="nr">${p.nr}</td><td><span class="dot" style="background:${p.f}"></span>${esc(p.n)} <i>${esc(p.l)}</i>${us?'<br><small>Gras zwischen den Pflanzen der Grasmatrix</small>':''}${p.lok?'<br><small class="lok"><svg class=\"rt\" viewBox=\"0 0 10 10\"><path d=\"M5 0 L10 5 L5 10 L0 5 Z\" fill=\"#4E3D80\"/></svg> wächst auf dem Fliegerhorst (Alexanderheide)</small>':''}${geteilt?'<br><small>davon '+geteilt+(geteilt===1?' geteiltes Feld':' geteilte Felder')+': dort je '+halb(p)+' '+(halb(p)===1?'Pflanze':'Pflanzen')+'</small>':''}${p.fr?'<br><small>Früchte im Winter: '+p.fr+'</small>':''}${pv[p.k]?'<br><small>'+esc(pmText(p,pv[p.k]))+'</small>':''}</td><td>${felderVon(p)}</td><td><b>${jeFeld(p)}</b><br><small>${jeFeld(p)*4} je m²</small></td><td><b>${an}</b></td><td>${MON[p.b0-1]}–${MON[p.b1-1]}</td><td>${p.h} cm</td></tr>`}).join('');
  const schluessel=arten.filter(p=>p.t!=='gras').map(p=>`<span><b>${p.nr}</b> <span class="dot" style="background:${p.f}"></span>${esc(p.n)}</span>`).join('');
  const ins=ORDNUNG.map(([de,la],oi)=>{const l=s.ins.liste.filter(z=>ORD_VON_GR[z.g]===oi).sort((x,y)=>(x.st>y.st)-(x.st<y.st));if(!l.length)return'';
    return`<tr class="ord"><th colspan="15">${de} <i>${la}</i></th></tr>`+l.map(z=>{const g=GR[z.g],t=z.ok?'versorgt':z.anteil>0?'teilweise':'kein Futter';
      const info=[z.st==='da'?'schon da':'neu ansiedeln',SUCHE_N[z.su]+(z.struktur?'':' (Struktur fehlt)'),z.sp?'Spezialist':'',z.im.length?'Futter im Garten: '+z.im.map(k=>K[k].n).join(', '):'braucht: '+z.futter.map(k=>K[k].n).join(', '),z.raupeOk===null?'':(z.raupeOk?'Raupenfutter da':'Raupenfutter fehlt: '+z.raupe.map(k=>K[k].n).join(', '))].filter(Boolean).join(' · ');
      return`<tr><td class="l"><b>${esc(z.n)}</b> <i>${esc(z.l)}</i><br><small>${esc(info)}</small></td>${MON.map((_,m)=>{const fl=z.fm.includes(m+1),gu=z.gut.includes(m+1);return fl?zelle(g.c,gu?1:.22):'<td></td>'}).join('')}<td class="st">${t}</td></tr>`}).join('')}).join('');
  const ort=`${TEX[pc.tex]}, pH ${PH[pc.ph]}, ${SUN[pc.sun]}, Wind ${WIND[pc.wind]}, ${FEU[pc.fe]} · Bodentyp ${pc.z}`;
  const gName=s.gras&&K[s.gras]?K[s.gras]:null,kz=t=>`<div class="kz"><span>Fliegerhorstgärten · ${esc(name)}</span><span>${t}</span></div>`;
  const legende=`<div class="legende"><span><svg viewBox="0 0 20 20"><rect x="1" y="1" width="18" height="18" fill="#fff" stroke="#1f1a2e" stroke-width="1.5"/></svg>1 blühende Art</span><span><svg viewBox="0 0 20 20"><rect x="1" y="1" width="18" height="18" fill="#fff" stroke="#1f1a2e" stroke-width="1.5"/><circle cx="14" cy="6" r="2.6" fill="#3f9a3a"/></svg>1 blühende Art + Gras</span><span><svg viewBox="0 0 20 20"><rect x="1" y="1" width="18" height="18" fill="#fff" stroke="#1f1a2e" stroke-width="1.5"/><path d="M1 1 L1 19 L19 19 Z" fill="#1f1a2e"/></svg>2 blühende Arten</span><span><svg viewBox="0 0 20 20"><rect x="1" y="1" width="18" height="18" fill="#fff" stroke="#1f1a2e" stroke-width="1.5"/><path d="M1 1 L1 19 L19 19 Z" fill="#1f1a2e"/><circle cx="14" cy="6" r="2.6" fill="#3f9a3a"/></svg>2 blühende Arten + Gras</span><span><svg viewBox="0 0 20 20"><rect x="1" y="1" width="18" height="18" fill="#fff" stroke="#1f1a2e" stroke-width="1.5"/><path d="M15 11.5 L18.5 15 L15 18.5 L11.5 15 Z" fill="#1f1a2e"/></svg>Art vom Fliegerhorst (Alexanderheide)</span>${(d.paths||[]).length?'<span><svg viewBox="0 0 20 20"><path d="M1 15 Q10 2 19 8" fill="none" stroke="#1f1a2e" stroke-width="1.6" stroke-dasharray="3 2.5"/></svg>Flugroute</span>':''}</div>`;
  const html=`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${esc(name)} · Pflanzanleitung · Fliegerhorstgärten</title><style>
@page{size:A4;margin:14mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}
body{font:10.5pt/1.45 Inter,Arial,sans-serif;color:#2a2340;margin:0}h1{font:400 30pt/1 'Bebas Neue',Impact,sans-serif;color:#4E3D80;margin:0 0 4px}h2{font:400 22pt/1 'Bebas Neue',Impact,sans-serif;color:#4E3D80;margin:0 0 10px}h3{font:400 14pt/1 'Bebas Neue',Impact,sans-serif;color:#4E3D80;margin:14px 0 4px;letter-spacing:.02em}
.mut{color:#6b6480}.seite{break-before:page}.kz{display:flex;justify-content:space-between;font-size:8pt;color:#6b6480;border-bottom:1px solid #B49CFC;padding-bottom:4px;margin-bottom:10mm}
.deck{height:268mm;display:flex;flex-direction:column}.deck .marke{font:400 52pt/0.95 'Bebas Neue',Impact,sans-serif;color:#4E3D80;margin:6mm 0 3mm}.deck .unter{font-size:15pt;line-height:1.35;margin:0 0 8mm}.deck img{width:100%;border-radius:6px;background:#f4f0ff}.deck .fuss{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;border-top:2px solid #B49CFC;padding-top:5mm;font-size:10pt}.deck .claim{font-size:12pt;margin:7mm 0 0}
.werk{height:268mm;display:flex;flex-direction:column;align-items:center;justify-content:center}.rahmen{width:150mm;margin:4px auto 6px;padding:9mm;background:#fbf8f1;border:5mm solid #2b2433;box-shadow:inset 0 0 0 .3mm rgba(0,0,0,.1)}.rahmen img{display:block;width:100%}
.schild{margin-top:10mm;width:150mm;border-left:3px solid #2b2433;padding:2mm 0 2mm 5mm;font-size:10.5pt}.schild b{font:400 20pt/1.05 'Bebas Neue',Impact,sans-serif;color:#2a2340;letter-spacing:.02em;display:block}
.szene{width:100%;border-radius:6px;background:#f4f0ff;display:block}.zeiten{display:grid;grid-template-columns:1fr 1fr;gap:6mm 5mm}.zeiten figure{margin:0}.zeiten figcaption{font-size:9.5pt;margin-top:2mm}.zeiten figcaption b{font:400 13pt/1 'Bebas Neue',Impact,sans-serif;color:#4E3D80;margin-right:6px}
table{width:100%;border-collapse:collapse}td,th{padding:3px 5px;text-align:left;vertical-align:middle}.liste td{border-bottom:1px solid #e4def2;vertical-align:top}.liste th{font-size:8.5pt;color:#6b6480;border-bottom:2px solid #B49CFC}.liste td.nr{font-weight:700;width:7mm}.rt{width:8px;height:8px;vertical-align:-1px;margin-right:3px}.liste small.lok{color:#4E3D80;font-weight:600}.liste td:nth-child(n+3){white-space:nowrap}.liste small{color:#6b6480;font-size:8pt}.liste tr.summe td{border-bottom:0;border-top:2px solid #B49CFC;font-weight:600}
.kal td,.ins td{border:1px solid #fff;height:14px;background:#efeaf8}.kal th,.ins th{font-size:8pt;color:#6b6480;text-align:center;font-weight:600}.kal th.l,.ins td.l{text-align:left;width:auto}
.kal td{width:6.5%}.ins td:not(.l):not(.st){width:3.6%}.ins td.l{width:44%}.ins td.st{font-size:8.5pt;font-weight:600;text-align:center;background:none;width:9%}
.ins tr.ord th{text-align:left;font-size:10pt;color:#2a2340;padding-top:10px}.ins small{color:#6b6480;font-size:8pt}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}.teile{display:grid;grid-template-columns:repeat(3,1fr);gap:2px 14px;font-size:9pt}
.hinweis{background:#f4f0ff;border-left:3px solid #4E3D80;padding:6px 10px;margin:0 0 8px;font-size:9.5pt}.legende{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;font-size:9pt;margin:4px 0 8px}.legende span{display:inline-flex;align-items:center;gap:6px}.legende svg{width:14px;height:14px}
.schl{display:grid;grid-template-columns:repeat(3,1fr);gap:3px 12px;font-size:9pt;margin-top:6px}.schl b{display:inline-block;width:6mm}.schritte{margin:0;padding-left:6mm}.schritte li{margin:0 0 5px}
.zahlen{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin:6mm 0}.zahlen div{background:#f4f0ff;border-radius:6px;padding:4mm}.zahlen b{display:block;font:400 22pt/1 'Bebas Neue',Impact,sans-serif;color:#4E3D80}
.zert{border:5mm solid #2b2433;padding:10mm 12mm;background:#fbf8f1;text-align:center;min-height:240mm;display:flex;flex-direction:column;align-items:center}.zert .zk{font:400 13pt/1 'Bebas Neue',Impact,sans-serif;letter-spacing:.2em;color:#6b6480}.zert h1{font-size:34pt;margin:6px 0 4px}.zert img{width:70mm;margin:8mm 0 6mm}.zert table{width:auto;margin:0 auto 6mm}.zert td{text-align:left;padding:2px 8px;border-bottom:1px solid #e4def2}.zert .unter{display:flex;gap:20mm;margin-top:auto;font-size:9pt;color:#6b6480}.zert .unter span{border-top:1px solid #2a2340;padding-top:4px;min-width:55mm}footer{margin-top:14px;font-size:8pt;color:#6b6480}
</style></head><body>

<section class="deck">
<div class="kz"><span>New Natures · Stegreif Entwurf III</span><span>${heute}</span></div>
<div class="marke">Fliegerhorstgärten</div>
<p class="unter">Pflanzanleitung für den Garten <b>„${esc(name)}“</b> auf Parzelle <b style="white-space:nowrap">${d.id}</b>${von?'<br>für <b>'+esc(von)+'</b>':''}</p>
<img src="${szene}" alt="Der Garten im Sommer">
<p class="claim">Erstelle deinen eigenen Garten und werde Teil eines Kunstwerks.</p>
<div class="fuss"><span>Fliegerhorst Oldenburg · Parzelle ${d.id} · 4 × 4 m<br><span class="mut">${esc(ort)}</span>${d.ex?'<br><span class="mut">Szenario: Garten und Name sind erfunden</span>':''}</span><span style="text-align:right"><b style="font:400 30pt/1 'Bebas Neue',Impact,sans-serif;color:#4E3D80">${s.emp}</b><br><span class="mut">Empathie-Wert von 100</span></span></div>
</section>

<section class="seite werk">
<div class="rahmen"><img src="${werkBild}" alt="Das Kunstwerk"></div>
<div class="schild"><b>${esc(name)}</b>${von?esc(von):'ohne Namen'}, ${new Date().getFullYear()}<br><span class="mut">Lebende Pflanzen für Bestäuber, ${s.sp.length} Arten auf 4 × 4 m · Parzelle ${d.id}<br>Teil des Kunstwerks „Fliegerhorstgärten Oldenburg“</span></div>
</section>

<section class="seite"><div class="zert"><div class="zk">Echtheitszertifikat</div><h1>${esc(name)}</h1>
<p style="max-width:140mm;margin:0">ist eine eigene Version des Kunstwerks <b>Fliegerhorstgärten Oldenburg</b>: ein Garten aus vielen Gärten auf dem ehemaligen Fliegerhorst, gestaltet mit Empathie für Bestäuber.</p>
<img src="${werkBild}" alt="Pflanzplan">
<table><tr><td>Gestaltet von</td><td><b>${von?esc(von):'ohne Namen'}</b></td></tr><tr><td>Parzelle</td><td><b>${d.id}</b> (4 × 4 m)</td></tr><tr><td>Empathie-Wert</td><td><b>${s.emp} von 100</b></td></tr><tr><td>Pflanzenarten</td><td><b>${s.sp.length}</b></td></tr><tr><td>Ausgestellt am</td><td><b>${heute}</b></td></tr><tr><td>Werknummer</td><td><b>${werk}</b></td></tr></table>
<p style="max-width:140mm;font-size:9pt;margin:0" class="mut">Der Pflanzplan wurde vom Algorithmus der Fliegerhorstgärten für Wildbienen, Hummeln, Falter, Schwebfliegen und Käfer berechnet und von dir gestaltet. Die Werknummer gehört zu genau dieser Anordnung der Pflanzen auf dieser Parzelle.${d.ex?' Dieser Garten gehört zum Szenario, Garten und Name sind erfunden.':''}</p>
<div class="unter"><span>Algorithmus Fliegerhorstgärten</span><span>${von?esc(von):'Gärtnerin, Gärtner'}</span></div></div>
<p class="mut" style="font-size:8pt;text-align:center">Studentischer Entwurf im Kurs „New Natures · Stegreif Entwurf III“, angelehnt an Pollinator Pathmaker von Alexandra Daisy Ginsberg. Kein Zertifikat von Pollinator Pathmaker.</p>
</section>

<section class="seite">${kz('Das Projekt')}<h2>Ein Garten aus vielen Gärten</h2>
<p>Fliegerhorstgärten überträgt die Idee von Pollinator Pathmaker der Künstlerin Alexandra Daisy Ginsberg auf einen konkreten Ort: den ehemaligen Fliegerhorst in Oldenburg. Wie bei Pathmaker entscheidet nicht der menschliche Geschmack, sondern das, was Bestäuber brauchen: Pflanzen, die von März bis Oktober blühen, mit vielen verschiedenen Blütenformen, und Flugrouten, an denen sich Wildbienen orientieren.</p>
<p>Ein Raster überzieht alle freien Flächen des Geländes. Bebauung, Wald und Schutzgebiete bleiben ausgespart. Jeder Garten misst 4 × 4 Meter und ist in 64 Felder zu je 50 × 50 cm geteilt, dazwischen liegen 2 Meter breite Wege. Jede Parzelle wird von einer anderen Person geplant. Erst von oben wird sichtbar, dass alle Gärten zusammen ein gemeinsames, lebendes Bild ergeben, das sich mit den Jahreszeiten verändert.</p>
<p>Der Boden ist sandig und nährstoffarm. Die Alexanderheide auf dem Gelände ist auf ehemaligen Flugsanddünen entstanden und hat einen Sandmagerrasen, der im Stadtgebiet einzigartig ist. Deshalb besteht die Palette fast nur aus heimischen Wildstauden, Zwergsträuchern und Gräsern, die auf diesem Boden wachsen, darunter zehn Arten, die in der Alexanderheide auf dem Gelände wachsen.</p>
<p><b>Pflanzen vom Fliegerhorst.</b> Heide-Nelke, Kartäuser-Nelke, Raue Nelke, Hasen-Klee, Silber-Fingerkraut, Scharfer Mauerpfeffer, Rauer Löwenzahn, Acker-Hornkraut, Mäusewicke und Teufelsabbiss wachsen laut Schutzgebietsverordnung und Stadt Oldenburg in der Alexanderheide auf dem Gelände. Der Algorithmus nimmt mindestens zwei davon in jeden Garten auf, in dem sie wachsen können. So trägt jeder Garten ein Stück Fliegerhorst in sich und verbindet die Parzellen mit der Heide nebenan. Im Plan, im Kunstwerk und in der Pflanzliste sind sie mit einer Raute markiert. ${lokArten.length?`In diesem Garten: <b>${lokArten.map(p=>esc(p.n)).join(', ')}</b>.`:'In diesem Garten wächst keine davon, weil der Standort nicht passt.'}</p>
<p>Der Algorithmus wählt für den Standort jeder Parzelle passende Arten, ordnet sie in Flächen und Bändern an und berechnet einen Empathie-Wert: wie gut der Garten Wildbienen, Hummeln, Falter, Schwebfliegen und Käfer über das Jahr versorgt. Jede Person kann den Plan danach selbst weitermalen.</p>
<div class="zahlen"><div><b>308 ha</b>Gesamtfläche des Fliegerhorsts</div><div><b>39 ha</b>Naturschutzgebiet Alexanderheide</div><div><b>${PA.length} Arten</b>in der Pflanzenpalette</div></div>
<h3>Dieser Garten</h3><p style="margin:0 0 6px"><b>Standort:</b> ${esc(ort)}</p>
<div class="teile">${s.teile.map(t=>`<span>${t[0]}: <b>${Math.round(t[1]*t[2])}/${t[2]}</b></span>`).join('')}</div>
</section>

<section class="seite">${kz('Anleitung')}<h2>Wann und wie du den Garten pflanzt</h2>
<h3>Wann</h3><p><b>Am besten im Herbst, von September bis Mitte Oktober.</b> Der Boden ist noch warm, und die Pflanzen wurzeln vor dem Winter ein. Im nächsten Frühjahr wachsen sie kräftig an und brauchen kaum Wasser. <b>Alternativ im Frühjahr, von Mitte März bis April</b>, dann im ersten Sommer bei Trockenheit regelmäßig gießen. Nicht bei Frost oder in Hitzeperioden pflanzen.</p>
<h3>Wie</h3><ol class="schritte">
<li><b>Fläche vorbereiten.</b> Rasen und Wurzelunkräuter auf 4 × 4 m entfernen, den Boden spatentief lockern. Nicht düngen und keinen Kompost einarbeiten: Der sandige, magere Boden ist genau richtig.</li>
<li><b>Raster abstecken.</b> Mit Pflöcken und Schnur alle 50 cm ein Raster aus 8 × 8 Feldern spannen. Norden ist im Plan oben, Feld a1 liegt in der Nordwest-Ecke.</li>
<li><b>Pflanzen auslegen.</b> Nach dem Bepflanzungsplan die Töpfe auf die Felder stellen, so viele je Feld wie in der Pflanzliste steht. In Feldern mit Dreieck stehen zwei Arten: von jeder die Hälfte.</li>
<li><b>Flugrouten zuerst.</b> Die gestrichelten Bänder im Plan sind Flugrouten aus niedrigen Pflanzen. Sie zuerst pflanzen, damit die Linie durchgehend bleibt.</li>
<li><b>Einpflanzen.</b> Pflanzloch doppelt so groß wie der Topf, Pflanze so tief setzen wie im Topf, andrücken.</li>
<li><b>Gras dazu.</b>${gName?` ${esc(gName.n)} kommt nach der Grasmatrix zwischen die Pflanzen der grün markierten Felder.`:' Dieser Garten hat kein Gras als Untersaat.'}</li>
<li><b>Angießen.</b> Gründlich wässern und im ersten Jahr bei längerer Trockenheit gießen. Danach braucht der Garten kein Wasser mehr.</li></ol>
<p class="hinweis"><b>Beim Einkauf: Wildform kaufen, keine Sorte.</b> Kaufe die Wildart, keine Zuchtsorte (erkennbar an einem Sortennamen in Anführungszeichen). Zuchtsorten haben oft weniger Pollen und Nektar oder schwer erreichbare Blüten. Am besten Pflanzen oder Saatgut aus regionaler Herkunft (Regiosaatgut, Ursprungsgebiet 1 „Nordwestdeutsches Tiefland“).</p>
<p class="hinweis"><b>Pflege wie bei Pollinator Pathmaker:</b> Nicht düngen, der Boden soll mager bleiben. Stängel und Samenstände über den Winter stehen lassen, darin überwintern Insekten. Erst im März zurückschneiden und vorher nachsehen, ob Tiere darin Unterschlupf gefunden haben. Das Gras nie auf einmal, sondern nur abschnittsweise mähen, damit Tiere ausweichen können.</p>
</section>

<section class="seite">${kz('Bepflanzungsplan')}<h2>Bepflanzungsplan</h2>
<div class="rahmen" style="width:135mm;padding:6mm"><img src="${plan}" alt="Bepflanzungsplan"></div>
<p class="mut" style="font-size:9pt;text-align:center;margin:0">Parzelle 4 × 4 m in 8 × 8 Feldern zu je 50 × 50 cm. Die Zahlen sind die Nummern der Pflanzliste. Norden ist oben.${s.geteilt?' Dreieck: zweite blühende Art im Feld, kurz blühende Art oben, später blühende unten.':''}</p>
${legende}<div class="schl">${schluessel}</div>
</section>

<section class="seite">${kz('Grasmatrix')}<h2>Grasmatrix</h2>
${gName?`<p>Pro Garten gibt es genau ein Gras: <b>${esc(gName.n)}</b> <i>${esc(gName.l)}</i> (Nr. ${gName.nr}). Es wächst nicht in eigenen Feldern, sondern als Untersaat zwischen den Pflanzen, die im Herbst einziehen oder Gras unter sich vertragen. So bleibt der Boden auch im Winter bedeckt, und Insekten finden Nistplätze. Gefärbt sind die ${s.unter} Felder, in die das Gras kommt.</p>
<div class="rahmen" style="width:115mm;padding:6mm"><img src="${grasPlan}" alt="Grasmatrix"></div>
<p class="mut" style="font-size:9pt;text-align:center">${jeFeld(gName)} Grasbüschel je Feld zwischen die blühenden Pflanzen setzen, zusammen ${s.unter*jeFeld(gName)} Stück. Alternativ im September einsäen.</p>`:'<p>Dieser Garten hat kein Gras als Untersaat.</p>'}
</section>

<section class="seite">${kz('Pflanzliste')}<h2>Pflanzliste</h2>
<table class="liste"><tr><th>Nr.</th><th>Art</th><th>Felder</th><th>Pflanzen je Feld</th><th>Anzahl</th><th>Blüte</th><th>Höhe</th></tr>${liste}<tr class="summe"><td></td><td>Zusammen ${arten.length} Arten${lokArten.length?', davon '+lokArten.length+' vom Fliegerhorst':''}</td><td></td><td></td><td>${summe}</td><td></td><td></td></tr></table>
<p class="mut" style="font-size:8.5pt">Ein Feld ist 50 × 50 cm groß. Pflanzen je Feld: niedrige Arten dichter, hohe weiter. In geteilten Feldern kommt von jeder Art die Hälfte, aufgerundet. Die Anzahl ist Felder × Pflanzen je Feld.</p>
</section>

<section class="seite">${kz('Das Kunstwerk im Jahreslauf')}<h2>Das Kunstwerk im Jahreslauf</h2>
<div class="zeiten">${ZEITEN.map((z,i)=>`<figure><img class="szene" src="${szenen[i]}" alt="${z[0]}"><figcaption><b>${z[0]}</b>${z[1]}: ${(()=>{const b=arten.filter(p=>p.t!=='gras'&&p.b0<=z[2]&&p.b1>=z[2]);return b.length?'es blühen '+b.map(p=>esc(p.n)).join(', '):z[2]===1?'Samenstände, Früchte und Gras bieten Nahrung und Unterschlupf':'noch keine Blüte'})()}</figcaption></figure>`).join('')}</div>
</section>

<section class="seite">${kz('Bestäuber-Kalender')}<h2>Bestäuber-Kalender</h2>
<p style="margin:0 0 6px">Wie viel Nahrung der Garten den fünf Bestäubergruppen in jedem Monat bietet: je dunkler, desto mehr.</p>
<table class="kal"><tr><th></th>${mon}</tr>${kal}</table>
<div class="legende" style="justify-content:flex-start;margin-top:8px">${STUFE_N.map((n,i)=>`<span><svg viewBox="0 0 20 20"><rect width="20" height="20" fill="${i?'#4E3D80':'#efeaf8'}" opacity="${i?STUFE_A[i]:1}"/></svg>${n}</span>`).join('')}</div>
</section>

<section class="seite">${kz('Insektenarten')}<h2>Insektenarten</h2>
<p style="margin:0 0 6px">Hell: Flugzeit der Art. Kräftig: In diesen Monaten blüht im Garten etwas für sie. Alle Arten sind Fluginsekten (Pterygota). <b>Flugrouten</b>: Wildbienen und Hummeln fliegen feste Routen und brauchen Bänder einer Art. <b>Terrain</b>: Falter, Schwebfliegen und Käfer suchen frei und brauchen größere Flächen. Der Garten hat ${s.ins.bi.bahnen} ${s.ins.bi.bahnen===1?'Band':'Bänder'} und ${s.ins.bi.inseln} ${s.ins.bi.inseln===1?'Fläche':'Flächen'}.</p>
<table class="ins"><tr><th></th>${mon}<th></th></tr>${ins}</table>
<footer>Fliegerhorstgärten Oldenburg · Studentischer Entwurf, angelehnt an Pollinator Pathmaker von Alexandra Daisy Ginsberg. Standortdaten: © GeoBasis-DE/LGLN 2026 (CC BY 4.0), BK50 © LBEG Hannover. Pflanzen- und Insektenangaben sind eine vereinfachte Einschätzung nach Literatur, keine Kartierung vor Ort.</footer>
</section>
</body></html>`;
  return{html,name};
}
// Ersatzweg, falls der Browser das Rendern als Bild sperrt: Druckansicht, dort „Als PDF speichern“
function pdfDrucken(html){const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';f.setAttribute('aria-hidden','true');document.body.appendChild(f);
  const doc=f.contentDocument;doc.open();doc.write(html);doc.close();
  const los=()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)};
  Promise.all([...doc.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>setTimeout(los,200))}
// PDF direkt als Datei herunterladen (pdfdatei.js); b = der geklickte Knopf, zeigt solange „PDF wird erstellt …“
let pdfLaeuft=false;
async function pdfErstellen(d,b){if(pdfLaeuft)return;pdfLaeuft=true;const alt=b?b.textContent:'';if(b){b.textContent='PDF wird erstellt …';b.disabled=true}
  const{html,name}=pdfHtml(d);
  try{await new Promise(r=>setTimeout(r,30));const seiten=await htmlZuSeiten(html);dateiHerunterladen(pdfAusSeiten(seiten,name+' · Pflanzanleitung · Fliegerhorstgärten'),dateiName(name))}
  catch(e){console.warn('PDF-Datei nicht möglich, Druckansicht stattdessen',e);pdfDrucken(html)}
  finally{pdfLaeuft=false;if(b){b.textContent=alt;b.disabled=false}}}
$('#pdfBtn').addEventListener('click',e=>pdfErstellen({cells:cur.cells,zwei:cur.zwei,paths:cur.paths,gras:cur.gras,name:$('#gName').value.trim(),von:$('#gBy').value.trim(),id:st.p,ort:st},e.currentTarget));
function cellAt(ev){
  const cv=$('#plan'),b=cv.getBoundingClientRect(),w=b.width,pad=Math.max(16,Math.round(w*.055)),s=(w-2*pad)/N;
  const X=Math.floor((ev.clientX-b.left-pad)/s),Y=Math.floor((ev.clientY-b.top-pad)/s);
  return X>=0&&Y>=0&&X<N&&Y<N?Y*N+X:-1;
}
// Regler folgen dem selbst gemalten Plan: gemessen wird, was sich gegenüber dem erzeugten Plan verändert hat
function messe(cells){const fl=new Set(cells.filter(k=>K[k].t!=='gras'));let pa=0,ve=0;
  for(let s=0;s<N*N;s++){const x=s%N;for(const n of[x<N-1?s+1:-1,s+N])if(n>=0&&n<N*N){pa++;if(cells[n]!==cells[s])ve++}}
  const bi=bahnenUndInseln(cells),sp=[...fl].filter(k=>K[k].sp).length;return{arten:fl.size,mix:ve/pa,sp,bahnen:bi.bahnen,inseln:bi.inseln}}
let basis=null;
function reglerAusPlan(){if(!basis)return;const m=messe(cur.cells),k=v=>Math.max(0,Math.min(1,v));
  st.arten=Math.max(1,basis.st.arten+m.arten-basis.m.arten);
  st.komplex=k(basis.st.komplex+(m.mix-basis.m.mix)*1.6+(m.sp-basis.m.sp)*.12);
  st.routen=k(basis.st.routen+(m.bahnen-basis.m.bahnen)*.2-(m.inseln-basis.m.inseln)*.12);
  $('#arten').value=Math.max(4,Math.min(12,st.arten));$('#artenOut').textContent=st.arten;$('#anlage').value=Math.round(st.komplex*100);$('#routen').value=Math.round((1-st.routen)*100)}
function paint(i){if(i<0||!brush)return;
  if(K[brush].ko){if(cur.cells[i]===brush||cur.zwei[i]===brush||K[cur.cells[i]].t==='gras')return;cur.zwei[i]=brush} // nur in Kombination: kommt als zweite Art ins Feld
  else{if(cur.cells[i]===brush&&!cur.zwei[i])return;cur.cells[i]=brush;cur.zwei[i]=''} // Malen setzt sonst genau eine Art ins Feld
 reglerAusPlan();drawStage();renderStats()}
$('#plan').addEventListener('pointerdown',ev=>{
  const i=cellAt(ev);if(i<0)return;
  if(brush){hist.push({c:cur.cells.slice(),z:cur.zwei.slice()});if(hist.length>60)hist.shift();$('#undo').disabled=false;painting=true;$('#plan').setPointerCapture(ev.pointerId);paint(i);pinselZeiger(ev)}
  else{hlCell=i;const p=K[cur.cells[i]],q=K[cur.zwei[i]],pv=pmGarten(),bes=p=>`${p.nr} · ${p.n} (${p.l}) · blüht ${MON[p.b0-1]}–${MON[p.b1-1]} · ${p.h} cm${pv[p.k]?' · '+pmText(p,pv[p.k]):''}`;$('#cellinfo').textContent=`Feld ${String.fromCharCode(97+i%N)}${Math.floor(i/N)+1}: ${bes(p)}${q?' + später blühend: '+bes(q):''}`;drawStage()}
});
$('#plan').addEventListener('pointermove',ev=>{if(painting)paint(cellAt(ev));pinselZeiger(ev)});
// Pinsel als Mauszeiger: folgt dem Zeiger, solange ein Pinsel gewählt ist, und streicht beim Malen hin und her
function pinselZeiger(ev){const z=$('#pinselZ'),cv=$('#plan');if(!brush||(ev.pointerType!=='mouse'&&!painting)){z.classList.remove('an');cv.classList.remove('malmodus');return}
  const r=$('#planRahmen').getBoundingClientRect();z.style.setProperty('--c',K[brush].f);z.style.left=(ev.clientX-r.left-2.5)+'px';z.style.top=(ev.clientY-r.top-37.5)+'px';z.classList.add('an');z.classList.toggle('malt',painting);cv.classList.add('malmodus')}
$('#plan').addEventListener('pointerleave',()=>{if(!painting){$('#pinselZ').classList.remove('an');$('#plan').classList.remove('malmodus')}});
$('#plan').addEventListener('pointerenter',pinselZeiger);
const endPaint=ev=>{if(painting){painting=false;renderStats();renderPalette();$('#pinselZ').classList.remove('malt');if(ev&&ev.pointerType!=='mouse')$('#pinselZ').classList.remove('an')}};
$('#plan').addEventListener('pointerup',endPaint);$('#plan').addEventListener('pointercancel',endPaint);
{let tm=0,lang=false;const pal=$('#palette');
  pal.addEventListener('pointerdown',ev=>{const b=ev.target.closest('.sw:not(.plus)');if(!b)return;lang=false;clearTimeout(tm);tm=setTimeout(()=>{lang=true;popZeigen(b)},450)});
  const stop=()=>clearTimeout(tm);pal.addEventListener('pointerup',stop);pal.addEventListener('pointerleave',stop);pal.addEventListener('pointercancel',stop);
  // Mit der Maus: kurz auf einer Farbe ruhen lassen zeigt Bild und Name, Wegfahren blendet es wieder aus
  let hv=0,weg=0;const pop=$('#swPop');
  pal.addEventListener('pointerover',ev=>{if(ev.pointerType!=='mouse')return;const b=ev.target.closest('.sw:not(.plus)');if(!b)return;clearTimeout(weg);clearTimeout(hv);if(!pop.hidden&&pop.dataset.k===b.dataset.k)return;hv=setTimeout(()=>popZeigen(b),!pop.hidden?150:700)});
  pal.addEventListener('pointerout',ev=>{if(ev.pointerType!=='mouse'||!ev.target.closest('.sw'))return;clearTimeout(hv);weg=setTimeout(()=>{if(!pop.matches(':hover'))pop.hidden=true},350)});
  pop.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse')weg=setTimeout(()=>{if(!pal.matches(':hover'))pop.hidden=true},350)});
  pop.addEventListener('pointerenter',()=>clearTimeout(weg));
  pal.addEventListener('contextmenu',ev=>{if(ev.target.closest('.sw'))ev.preventDefault()});
  pal.addEventListener('click',ev=>{const b=ev.target.closest('.sw');if(!b)return;if(b.id==='swPlus'){$('#swPop').hidden=true;addZeigen();return}if(lang){lang=false;return}clearTimeout(hv);$('#swPop').hidden=true;pinselSetzen(brush===b.dataset.k?null:b.dataset.k)});
  pal.addEventListener('keydown',ev=>{const b=ev.target.closest('.sw:not(.plus)');if(b&&(ev.key==='i'||ev.key==='ContextMenu')){ev.preventDefault();popZeigen(b)}});
  $('#swPop').addEventListener('click',ev=>{const a=ev.target.closest('button');if(!a)return;const k=$('#swPop').dataset.k;$('#swPop').hidden=true;
    if(a.dataset.a==='pinsel')pinselSetzen(k);else{cur.pal=cur.pal.filter(x=>x!==k);if(brush===k)pinselSetzen(null);else renderPalette()}});
  $('#swAdd').addEventListener('click',ev=>{const b=ev.target.closest('button[data-k]');if(!b)return;cur.pal.push(b.dataset.k);$('#swAdd').hidden=true;pinselSetzen(b.dataset.k)});
  document.addEventListener('pointerdown',ev=>{if(!$('#swPop').hidden&&!ev.target.closest('#swPop,.sw'))$('#swPop').hidden=true});
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){$('#swPop').hidden=true;if(!$('#swAdd').hidden){$('#swAdd').hidden=true;renderPalette()}}});}
$('#undo').addEventListener('click',()=>{const h=hist.pop();if(h){cur.cells=h.c;cur.zwei=h.z;reglerAusPlan();drawStage();renderStats();renderPalette()}$('#undo').disabled=!hist.length});
$('#reroll').addEventListener('click',()=>{st.seed++;regen()});
let reF=0;const regenBald=()=>{if(!reF)reF=requestAnimationFrame(()=>{reF=0;regen()})}; // Regler wirken schon beim Schieben
$('#arten').addEventListener('input',e=>{st.arten=+e.target.value;$('#artenOut').textContent=st.arten;regenBald()});
$('#anlage').addEventListener('input',e=>{st.komplex=e.target.value/100;regenBald()});
$('#routen').addEventListener('input',e=>{st.routen=1-e.target.value/100;regenBald()});
document.querySelectorAll('.hilfe').forEach(b=>b.addEventListener('click',()=>{const t=$('#'+b.getAttribute('aria-controls')),auf=t.hidden;t.hidden=!auf;b.setAttribute('aria-expanded',auf)}));
$('#fav').addEventListener('change',e=>{st.fav=e.target.value;regen()});
function setView(v){view=v;$('#planRahmen').style.display=$('#planLeg').style.display=v==='plan'?'':'none';$('#tabPlan').setAttribute('aria-pressed',v==='plan');$('#tabScene').setAttribute('aria-pressed',v==='scene');$('#plan').style.display=v==='plan'?'block':'none';$('#scene').style.display=v==='scene'?'block':'none';$('#cellinfo').hidden=v!=='plan';$('#szBtns').hidden=v!=='scene';$('#szTipp').hidden=v!=='scene';$('#malen').hidden=v!=='plan';$('#malHinweis').hidden=v==='plan';$('#monBar').style.display=v==='scene'?'':'none';drawStage()}
$('#tabPlan').addEventListener('click',()=>setView('plan'));$('#zumPlan').addEventListener('click',()=>{setView('plan');$('.stage').scrollIntoView({behavior:'smooth'})});
// Gartenansicht wie bei Pollinator Pathmaker: Ziehen dreht und kippt, Mausrad, zwei Finger oder + und − fahren hinein
const SZ={...CAM0};
// Imkerblick: solange er an ist, fliegen die Bienen (ohne Animation bei reduzierter Bewegung)
let imkerT=0;const ruhig=matchMedia('(prefers-reduced-motion: reduce)');
function imkerLauf(){if(imkerT||ruhig.matches||view!=='scene'||$('#bee').checked||!imkerAn(SZ)||current!=='planen')return;imkerT=setTimeout(()=>{imkerT=0;drawStage()},50)}
{const cv=$('#scene'),zg=new Map();let ab=0,raf=0;
  const neu=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;drawStage()})};
  const klemm=()=>{SZ.d=Math.max(1.6,Math.min(16,SZ.d));SZ.el=Math.max(.06,Math.min(1.45,SZ.el));$('#szReset').disabled=SZ.th===CAM0.th&&SZ.el===CAM0.el&&SZ.d===CAM0.d;neu()};
  const zoom=f=>{SZ.d/=f;klemm()};
  const st2=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0025))},{passive:false});
  cv.addEventListener('dblclick',()=>zoom(1.8));
  cv.addEventListener('pointerdown',e=>{zg.set(e.pointerId,st2(e));cv.setPointerCapture(e.pointerId);ab=0;cv.style.cursor='grabbing'});
  cv.addEventListener('pointermove',e=>{if(!zg.has(e.pointerId))return;const alt=zg.get(e.pointerId),nu=st2(e);zg.set(e.pointerId,nu);
    if(zg.size===1){const r=cv.getBoundingClientRect();SZ.th-=(nu[0]-alt[0])/r.width*3.2;SZ.el+=(nu[1]-alt[1])/r.height*1.6;klemm()}
    else{const[a,b]=[...zg.values()],D=Math.hypot(a[0]-b[0],a[1]-b[1]);if(ab)zoom(D/ab);ab=D}});
  const los=e=>{zg.delete(e.pointerId);ab=0;cv.style.cursor=''};cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',los);
  cv.tabIndex=0;cv.addEventListener('keydown',e=>{const m={'+':()=>zoom(1.4),'-':()=>zoom(1/1.4),ArrowLeft:()=>{SZ.th+=.15;klemm()},ArrowRight:()=>{SZ.th-=.15;klemm()},ArrowUp:()=>{SZ.el+=.08;klemm()},ArrowDown:()=>{SZ.el-=.08;klemm()}}[e.key];if(!m)return;m();e.preventDefault()});
  $('#szIn').onclick=()=>zoom(1.6);$('#szOut').onclick=()=>zoom(1/1.6);$('#szReset').onclick=()=>{Object.assign(SZ,CAM0);klemm()};
  klemm();}$('#tabScene').addEventListener('click',()=>setView('scene'));
$('#mon').addEventListener('input',e=>{$('#monOut').textContent=MONL[e.target.value-1];drawStage()});
$('#bee').addEventListener('change',e=>{$('#beeNote').hidden=!e.target.checked;$('#blickBiene').setAttribute('aria-pressed',e.target.checked);$('#blickImker').setAttribute('aria-pressed',!e.target.checked);drawStage()});
// Umschalter Imkerblick (wie Menschen sehen) / Bienenblick (Falschfarben)
[['#blickImker',false],['#blickBiene',true]].forEach(([s,an])=>$(s).addEventListener('click',()=>{if($('#bee').checked===an)return;$('#bee').checked=an;$('#bee').dispatchEvent(new Event('change'))}));
$('#showPaths').addEventListener('change',drawStage);
function pickParcel(id){const pc=parz(id);if(!pc)return;if(!istFrei(id)){const g=gardenAt(id,true);$('#pMsg').textContent=`Parzelle ${id} ist schon belegt („${g.name}“${g.by?' von '+g.by:''}${g.ex?', erfunden':''}). Wähle eine freie.`;return}st.p=id;ortSetzen(pc);st.aus=[];syncInputs();favOptions();$('#msg').textContent=$('#pMsg').textContent='';regen()}
function saveLocal(doc){try{const o=loadOwn();o[doc.p]=doc;localStorage.setItem(LS,JSON.stringify(o))}catch(e){}planted[doc.p]=clean(doc)}
$('#plantForm').addEventListener('submit',async ev=>{
  ev.preventDefault();const msg=$('#msg');
  if(planted[st.p]){msg.textContent=`Parzelle ${st.p} ist schon bepflanzt. Wähle eine andere.`;return}
  const doc={v:1,p:st.p,gras:cur.gras||'',name:($('#gName').value.trim()||'Garten '+st.p).slice(0,40),by:$('#gBy').value.trim().slice(0,40),t:Date.now(),sun:st.sun,soil:st.soil,cells:cur.cells.join(','),zwei:cur.zwei.join(',')};
  $('#plantBtn').disabled=true;msg.textContent='Wird gepflanzt …';
  let shared=false;
  if(db){try{const ref=db.doc('gaerten/'+st.p);const snap=await ref.get();if(snap&&snap.exists){msg.textContent=`Parzelle ${st.p} wurde gerade schon von jemand anderem bepflanzt.`;$('#plantBtn').disabled=false;return}await ref.set(doc);shared=true}catch(e){msg.textContent='Auf der gemeinsamen Karte konnte nicht gespeichert werden – der Garten ist nur in diesem Browser gespeichert.'}}
  if(!shared)saveLocal(doc);else planted[doc.p]=clean(doc);
  $('#plantBtn').disabled=false;gSel=st.p;
  if(shared||!db)msg.textContent=`„${doc.name}“ ist gepflanzt.`;
  location.hash='gesamtbild';
});

// ---------- Gesamtbild ----------
let gSel=null,playT=null;
const gVoll=()=>true; // das Szenario ist im Gesamtbild immer zu sehen
const kBig=karte($('#bigMap'),{rad:true,m:()=>+$('#gMon').value,bee:()=>$('#gBee').checked,bild:gVoll,sel:()=>gSel,wahl:id=>{gSel=id;renderGes()}});
let bluehRaster=null; // wie oft jede Vorlage im Gesamtbild vorkommt
function bluehAnteil(m){
  if(!bluehRaster){bluehRaster=new Map();for(const f of RA.felder)for(const[i,j,c]of f.z){if(!simBelegt(f.ci*8+i,f.ri*8+j))continue;const t=beispiel(f.ci*8+i,f.ri*8+j);bluehRaster.set(t,(bluehRaster.get(t)||0)+1)}}
  let b=0,a=0;const z=(cells,n)=>{a+=n*64;b+=n*cells.filter(k=>blooms(K[k],m)).length};
  if(gVoll())bluehRaster.forEach((n,t)=>z(t.cells,n));else Object.values(planted).forEach(g=>z(g.cells,1));
  return a?Math.round(100*b/a)+' %':'–';
}
function renderGes(){
  kBig.draw();
  const m=+$('#gMon').value,real=Object.keys(planted).length,bel=gVoll()?BEL.anz+Object.keys(planted).filter(id=>{const p=parz(id);return!simBelegt(p.i,p.j)}).length:real,z=v=>v.toLocaleString('de-DE');
  $('#gFigs').innerHTML=[[z(RA.frei),'Parzellen auf dem Gelände'],[z(bel),gVoll()?'belegt im Szenario':'gepflanzte Gärten'],[z(RA.frei-bel),'noch frei'],[bluehAnteil(m),`der belegten Fläche blüht im ${MONL[m-1]}`]].map(a=>`<div><b>${a[0]}</b><span>${a[1]}</span></div>`).join('');
  renderInfo();
}
// 3D-Ansicht im Gesamtbild: eigene Kamera, Ziehen dreht und kippt, Mausrad oder zwei Finger zoomen
const gCam={...CAM0};
// Geteilter Garten (aus einem Link): wird im Gesamtbild auf seiner Parzelle gezeigt, auch wenn er dort nicht gepflanzt ist
let geteilt=null;
const infoGarten=()=>gSel&&(geteilt&&geteilt.p===gSel?geteilt:gardenAt(gSel,gVoll()));
function infoSzene(){const cv=$('#infoScene'),g=infoGarten();if(!cv||!g)return;drawScene(cv,g.cells,{m:+$('#gMon').value,bee:$('#gBee').checked,paths:true,pathList:g.paths||[],cam:gCam,soil:parz(gSel).soil,t:0,gras:g.gras,zwei:g.zwei})}
function infoSteuerung(cv){const zg=new Map();let ab=0,raf=0;const neu=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;infoSzene()})};
  const kl=()=>{gCam.d=Math.max(1.6,Math.min(16,gCam.d));gCam.el=Math.max(.06,Math.min(1.45,gCam.el));neu()},st2=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener('wheel',e=>{e.preventDefault();gCam.d/=Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0025);kl()},{passive:false});
  cv.addEventListener('pointerdown',e=>{zg.set(e.pointerId,st2(e));cv.setPointerCapture(e.pointerId);ab=0});
  cv.addEventListener('pointermove',e=>{if(!zg.has(e.pointerId))return;const a=zg.get(e.pointerId),n=st2(e);zg.set(e.pointerId,n);
    if(zg.size===1){const r=cv.getBoundingClientRect();gCam.th-=(n[0]-a[0])/r.width*3.2;gCam.el+=(n[1]-a[1])/r.height*1.6;kl()}else{const[x,y]=[...zg.values()],D=Math.hypot(x[0]-y[0],x[1]-y[1]);if(ab){gCam.d/=D/ab;kl()}ab=D}});
  const los=e=>{zg.delete(e.pointerId);ab=0};cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',los)}
function renderInfo(){
  const el=$('#info');
  if(!gSel){el.innerHTML='<h3>Parzelle wählen</h3><p class="mut">Zoome mit + und − oder dem Mausrad hinein. Danach kannst du einzelne Gärten antippen und ansehen, was andere gestaltet haben.</p><p class="small mut">Kräftig umrandet: auf dieser Website wirklich gepflanzt. Alle anderen Gärten gehören zum Szenario.</p>';return}
  const g=infoGarten();
  let h=`<h3>Parzelle ${esc(gSel)}</h3><p class="mut small" style="margin-bottom:6px">${esc(parcelText(gSel))}</p>`;
  if(!g){h+='<p>Diese Parzelle ist noch frei.</p><button class="btn" type="button" id="planHere">Garten hier erstellen</button>';el.innerHTML=h;$('#planHere').addEventListener('click',()=>{pickParcel(gSel);location.hash='planen'});return}
  const s=stats(g.cells,parz(gSel),g.gras,g.zwei);
  h+=g.geteilt?`<p><b>„${esc(g.name)}“</b>${g.by?' von '+esc(g.by):''}<br><span class="small mut">Geteilter Garten aus einem Link. Er ist hier nicht gepflanzt.</span></p>`:g.ex?`<p><b>„${esc(g.name)}“</b> von ${esc(g.by)}<br><span class="small mut">Belegt im Szenario, Garten und Name sind erfunden.</span></p>`:`<p><b>„${esc(g.name)}“</b>${g.by?' von '+esc(g.by):''}${g.t?'<br><span class="small mut">gepflanzt am '+esc(new Date(g.t).toLocaleDateString('de-DE'))+'</span>':''}</p>`;
  h+=`<div class="infobild"><canvas id="infoScene" role="img" aria-label="Gartenansicht in 3D von Parzelle ${esc(gSel)}. Ziehen dreht, Mausrad zoomt"></canvas><button type="button" class="inforeset" id="infoReset" aria-label="Ganze Ansicht">⤢</button></div><p class="small mut" style="margin:2px 0 10px">Ziehen dreht · Mausrad oder zwei Finger zoomen</p>`;
  {const r=platzFuer(s.emp,gSel);h+=`<div class="infoemp"><b>${s.emp}</b><span class="small mut">Empathie-Wert von 100</span><span class="inforang"><b>Platz ${r.platz.toLocaleString('de-DE')}</b><span class="small mut">von ${r.von.toLocaleString('de-DE')}</span></span></div>`}
  h+=`<div class="teile">${s.teile.map(t=>`<div><span>${t[0]}</span><span class="skbar"><i style="width:${Math.round(t[1]*100)}%"></i></span><span class="mut">${Math.round(t[1]*t[2])}/${t[2]}</span></div>`).join('')}</div>`;
  const ok=s.ins.liste.filter(z=>z.ok).length;
  h+=`<p class="small" style="margin:10px 0 0">${s.sp.filter(p=>p.t!=='gras').length} blühende Arten · ${ok} von ${s.ins.liste.length} Insektenarten versorgt · ${s.ins.bi.bahnen} ${s.ins.bi.bahnen===1?'Flugroute':'Flugrouten'}, ${s.ins.bi.inseln} ${s.ins.bi.inseln===1?'Terrain':'Terrains'}</p>`;
  h+=`<button class="btn alt" type="button" id="infoPdf" style="margin-top:12px;width:100%">Als PDF herunterladen</button><button class="btn alt" type="button" id="infoTeilen" style="margin-top:8px;width:100%">Garten teilen</button><p class="small mut" id="infoTeilMsg" style="margin:6px 0 0" role="status">PDF mit Pflanzplan, Pflanzenarten, Insektenarten und Echtheitszertifikat.</p>${g.geteilt&&istFrei(gSel)?'<button class="btn" type="button" id="infoUebern" style="margin-top:8px;width:100%">In meinen Planer übernehmen</button>':''}`;
  el.innerHTML=h;
  infoSteuerung($('#infoScene'));infoSzene();
  $('#infoReset').addEventListener('click',()=>{Object.assign(gCam,CAM0);infoSzene()});
  $('#infoPdf').addEventListener('click',e=>pdfErstellen({cells:g.cells,zwei:g.zwei,paths:g.paths,gras:g.gras,name:g.name,von:g.by,id:gSel,ex:g.ex},e.currentTarget));
  $('#infoTeilen').addEventListener('click',()=>teilen({p:gSel,cells:g.cells,zwei:g.zwei,gras:g.gras,name:g.name,by:g.by},$('#infoTeilMsg')));
  const ub=$('#infoUebern');if(ub)ub.addEventListener('click',()=>{const t=g;pickParcel(t.p);cur.cells=t.cells.slice();cur.zwei=zweiVon(t.zwei).slice();cur.gras=t.gras;cur.paths=[];hist=[];$('#undo').disabled=true;location.hash='planen';setTimeout(()=>{reglerAusPlan();drawStage();renderStats();renderPalette()},60)});
}
$('#gMon').addEventListener('input',e=>{$('#gMonOut').textContent=MONL[e.target.value-1];renderGes()});
$('#gBee').addEventListener('change',renderGes);
$('#play').addEventListener('click',()=>{
  const b=$('#play');if(playT){clearInterval(playT);playT=null;b.setAttribute('aria-pressed','false');b.textContent='Jahr abspielen';return}
  b.setAttribute('aria-pressed','true');b.textContent='Anhalten';
  playT=setInterval(()=>{const r=$('#gMon');r.value=r.value%12+1;$('#gMonOut').textContent=MONL[r.value-1];renderGes()},900);
});

// ---------- Start ----------
let sSel=null;
const kStart=karte($('#startMap'),{rad:true,bild:()=>true,sel:()=>sSel,
  rand:(w,h)=>w>900?{l:$('.herotext').getBoundingClientRect().right+24,r:70,o:24,u:40}:{l:8,r:8,o:8,u:30},
  massstab:k=>{const m=[500,200,100,50,20,10,5].find(v=>v*k<=110)||5;$('#mst').style.width=Math.round(m*k)+'px';$('#mstT').textContent=m+' m'},
  naeher:()=>{sSel=null;wahlText('Jeder Garten misst 4 × 4 m, dazwischen liegen 2 m Weg. Tippe jetzt auf eine freie Parzelle.'+LEGENDE+'')},
  wahl:id=>{sSel=id;if(!id){wahlText('Diese Fläche ist gesperrt. Wähle eine freie Parzelle im Raster.');return}
    const g=gardenAt(id,true);wahlText(`<b>Parzelle ${esc(id)}</b> · ${g?`belegt: „${esc(g.name)}“${g.by?' von '+esc(g.by):''}${g.ex?' (erfunden)':''}`:'frei'}<br><span class="mut">${esc(parcelText(id))}</span>`)}});
const LEGENDE='<span class="lg"><span><i class="b"></i>belegt</span><span><i>+</i>frei</span></span>';
function wahlText(h){$('#startWahl').innerHTML=h}
function renderStart(){if(!sSel)wahlText(`Szenario: ${BEL.anz.toLocaleString('de-DE')} von ${RA.frei.toLocaleString('de-DE')} Parzellen sind schon belegt. Tippe auf die Karte und such dir eine freie aus.`);kStart.draw()}
$('#startBtn').addEventListener('click',()=>{if(sSel&&istFrei(sSel))pickParcel(sSel)});

// ---------- Pflanzen ----------
$('#groups').innerHTML=GR.map(g=>`<div style="--g:${g.c}"><h3>${g.n}</h3><p>${g.d}</p></div>`).join('');
$('#fG').innerHTML='<option value="">Alle</option>'+GR.map((g,i)=>`<option value="${i}">${g.n}</option>`).join('');
$('#fM').innerHTML='<option value="">Jeder Monat</option>'+MONL.map((m,i)=>`<option value="${i+1}">${m}</option>`).join('');
function renderCards(){
  const q=$('#q').value.trim().toLowerCase(),g=$('#fG').value,s=$('#fS').value,b=$('#fB').value,m=+$('#fM').value;
  const list=PA.filter(p=>(!q||(p.n+' '+p.l).toLowerCase().includes(q))&&(g===''||p.p[+g]>=2)&&(!s||p.s.includes(s))&&(!b||p.bo.includes(b))&&(!m||blooms(p,m)));
  $('#count').textContent=`${list.length} von ${PA.length} Arten`;
  $('#cards').innerHTML=list.map(p=>`<article class="card"><canvas data-k="${p.k}" role="img" aria-label="Zeichnung: ${esc(p.n)}"></canvas><h3>${esc(p.n)}</h3><div class="lat">${esc(p.l)} · ${FORM[p.t]}</div>
<div><div class="bl">${MON.map((_,i)=>`<i style="${blooms(p,i+1)?'background:'+p.c+';box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)':''}"></i>`).join('')}</div><div class="ms">${MON.map(x=>`<span>${x[0]}</span>`).join('')}</div></div>
<div class="small">ca. ${p.h} cm · ${p.s.split('').map(c=>SUN[c]).join(', ')} · ${p.bo.split('').map(c=>SOIL[c]).join(', ')}</div>
${p.t==='gras'?'':`<div class="pv">${GR.map((gg,i)=>`<span>${gg.n}</span><span><i style="width:${p.p[i]/3*100}%;background:${gg.c}"></i></span>`).join('')}</div>`}
${p.sp?`<div class="sp">Spezialistin: ${esc(p.sp)}</div>`:''}
<p class="small" style="margin:0">${esc(p.x)}</p>
<div class="tags">${p.nat?'<span class="tag">heimisch</span>':'<span class="tag">nicht heimisch, nicht invasiv</span>'}${p.lok?'<span class="tag">prägende Art der Alexanderheide</span>':p.sand?'<span class="tag">typisch für Sandmagerrasen</span>':''}${p.w?'<span class="tag">'+(p.fr?'Früchte im Winter: '+p.fr:'Samenstände im Winter')+'</span>':''}${p.t==='gras'?'<span class="tag">als Untersaat gesät</span>':''}${p.ko?'<span class="tag">nur zusammen mit einer früher blühenden Art</span>':''}${p.pm.length?'<span class="tag" title="'+esc(p.pm.map(z=>z[0]).join(', '))+'">Pathmaker-Vorbild: '+esc(p.pm.map(z=>z[1]).join(', '))+'</span>':''}<span class="tag">Boden: ${[...p.tx].map(c=>TEX[c]).join(', ')}</span><span class="tag">pH ${[...p.ph].map(c=>PH[c]).join(', ')}</span><span class="tag">${p.wi?'verträgt Wind':'braucht Schutz vor Wind'}</span></div></article>`).join('');
  drawIcons();
}
function drawIcons(){document.querySelectorAll('#cards canvas').forEach(cv=>pflanzenBild(cv,K[cv.dataset.k]))}
['q','fG','fS','fB','fM'].forEach(id=>$('#'+id).addEventListener(id==='q'?'input':'change',renderCards));

// ---------- Projekt ----------
const STEPS=[['Standort filtern','Nur Arten, die Licht und Boden der Parzelle vertragen. Gibt es zu wenige, bezieht der Algorithmus ähnliche Standorte ein und sagt das.'],['Lücken im Kalender schließen','Jede Art wird danach bewertet, wie viel Nahrung sie zusätzlich bringt – für Wildbienen, Hummeln, Falter und Schwebfliegen, Monat für Monat. Frühjahr und Herbst zählen mehr, weil dann wenig blüht.'],['Blütenformen mischen','Offene Schalen und Dolden für kurze Rüssel, Lippen, Glocken und Röhren für lange. So findet jede Gruppe etwas.'],['Spezialistinnen bevorzugen','Arten wie Natternkopf oder Glockenblumen, von denen einzelne Wildbienen ganz abhängen, bekommen einen Bonus.'],['An den Winter denken','Stängel und Samenstände bleiben stehen, Wildrose und Preiselbeere tragen Früchte bis in den Winter. Ein Gras wird als Untersaat unter Pflanzen gesät, die im Herbst einziehen.'],['Anordnen','Hohe Pflanzen nach Norden, damit sie nichts beschatten. Flugbahnen aus niedrigen Dauerblühern ziehen sich durch die Fläche. Der Regler entscheidet zwischen mutigen Flächen und kleinteiligem Muster.']];
$('#steps').innerHTML=STEPS.map((s,i)=>`<li><svg viewBox="0 0 44 44" aria-hidden="true"><rect x="2" y="2" width="40" height="40" rx="8" fill="none" stroke="#B49CFC" stroke-width="2"/>${Array.from({length:i+1},(_,j)=>`<rect x="${8+(j%3)*10}" y="${8+Math.floor(j/3)*10}" width="8" height="8" rx="2" fill="#4E3D80"/>`).join('')}</svg><div><b>${s[0]}</b>${s[1]}</div></li>`).join('');

// ---------- Ansichten ----------
const VIEWS=['start','planen','gesamtbild','rangliste','pflanzen','projekt'];
// Rangliste: Empathie-Wert aller belegten Gärten (Szenario und gepflanzt). Gleiche Vorlagen werden nur einmal berechnet.
let rangCache=null;
// Platz, den ein Garten mit Wert emp hätte: 1 + Zahl der Gärten mit höherem Wert (ohne die eigene Parzelle)
function platzFuer(emp,ohne){const l=rangliste();let hoeher=0,von=1;for(const r of l){if(r.id===ohne)continue;von++;if(r.emp>emp)hoeher++}return{platz:hoeher+1,von}}
function rangliste(){
  const n=Object.keys(planted).length;if(rangCache&&rangCache.n===n)return rangCache.l;
  const memo=new Map(),l=[];
  for(let j=0;j<RA.ny;j++)for(let i=0;i<RA.nx;i++){if(BEL[j*RA.nx+i]!==1)continue;const id=parzId(i,j);if(planted[id])continue;const g=simGarten(i,j);
    if(!memo.has(g.key))memo.set(g.key,stats(g.cells,ortAt(i,j),g.gras,g.zwei).emp);l.push({id,name:g.name,by:g.by,ex:1,key:g.key,emp:memo.get(g.key)})}
  for(const id in planted){const g=planted[id],pc=parz(id);if(pc&&g.cells)l.push({id,name:g.name,by:g.by,key:id,emp:stats(g.cells,pc,g.gras,g.zwei).emp})}
  l.sort((a,b)=>b.emp-a.emp||(a.ex||0)-(b.ex||0)||a.id.localeCompare(b.id));
  rangCache={n,l};return l}
// Podest auf der Startseite: die drei empathischsten verschiedenen Gärten, Klick führt ins Gesamtbild
function renderPodest(){const l=rangliste(),top=[],keys=new Set();for(const r of l){if(keys.has(r.key))continue;keys.add(r.key);top.push(r);if(top.length===3)break}
  if(!top.length)return;const platz=[1,0,2].filter(i=>top[i]);
  const html=`<p class="podt">Die empathischsten Gärten</p><div class="podr">${platz.map(i=>{const r=top[i];return`<button type="button" class="pod p${i+1}" data-id="${r.id}" aria-label="Platz ${i+1}: ${esc(r.name)} von ${esc(r.by||'unbekannt')}, Empathie-Wert ${r.emp}"><span class="podn">${esc(r.name)}</span><span class="podv">${r.by?'von '+esc(r.by):''}</span><span class="podb"><b>${i+1}</b><small>${r.emp}</small></span></button>`}).join('')}</div>${top.some(r=>r.ex)?'<p class="podf">Szenario: Gärten und Namen erfunden. <a href="#rangliste">Ganze Rangliste</a></p>':'<p class="podf"><a href="#rangliste">Ganze Rangliste</a></p>'}`;
  $('#podest').innerHTML=html;$('#gPodest').innerHTML=html}
// Seite Rangliste: Plätze nach Empathie-Wert (gleicher Wert, gleicher Platz), Suche, nur gepflanzte, 50 auf einmal
let rZahl=50;
function zumGarten(id){gSel=id;location.hash='gesamtbild';setTimeout(()=>{kBig.zu(gSel,3,true);renderGes();$('#info').scrollIntoView({behavior:'smooth',block:'nearest'})},80)}
function renderRang(){
  const l=rangliste(),q=$('#rSuche').value.trim().toLowerCase(),echt=$('#rEcht').checked;
  let platz=0;l.forEach((r,k)=>{if(!k||r.emp!==l[k-1].emp)platz=k+1;r.platz=platz});
  const f=l.filter(r=>(!echt||!r.ex)&&(!q||(r.name+' '+(r.by||'')+' '+r.id).toLowerCase().includes(q)));
  $('#rAnz').textContent=`${f.length.toLocaleString('de-DE')} ${f.length===1?'Garten':'Gärten'}`;
  $('#rListe').innerHTML=f.length?f.slice(0,rZahl).map(r=>`<li><button type="button" class="rz${r.ex?'':' echt'}${r.platz<=3?' top'+r.platz:''}" data-id="${r.id}"><span class="rp">${r.platz.toLocaleString('de-DE')}.</span><span class="rn"><b>${esc(r.name)}</b><span class="small mut">${r.by?'von '+esc(r.by)+' · ':''}Parzelle ${esc(r.id)}${r.ex?'':' · <span class="rgp">gepflanzt</span>'}</span></span><span class="rbal" aria-hidden="true"><i style="width:${r.emp}%"></i></span><span class="rw">${r.emp}</span></button></li>`).join(''):'<li class="mut">Kein Garten gefunden.</li>';
  $('#rMehr').hidden=f.length<=rZahl}
$('#rSuche').addEventListener('input',()=>{rZahl=50;renderRang()});
$('#rEcht').addEventListener('change',()=>{rZahl=50;renderRang()});
$('#rMehr').addEventListener('click',()=>{rZahl+=50;renderRang()});
$('#rListe').addEventListener('click',ev=>{const b=ev.target.closest('.rz');if(b)zumGarten(b.dataset.id)});
['#podest','#gPodest'].forEach(s=>$(s).addEventListener('click',ev=>{const b=ev.target.closest('.pod');if(b)zumGarten(b.dataset.id)}));
setTimeout(renderPodest,50);
// Biene auf der Startseite: fliegt von Blüte zu Blüte über die Karte, bleibt ab und zu kurz stehen und zieht eine gestrichelte Spur
(function biene(){
  const b=$('#biene'),hero=b.parentElement,spur=$('#bSpurP');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){b.remove();$('#bSpur').remove();return}
  let x=0,y=0,vx=0,vy=0,zx=0,zy=0,warte=0,init=false,t0=0;const weg=[];
  const feld=()=>{const h=hero.getBoundingClientRect(),m=$('#startMap').getBoundingClientRect(),tx=$('.herotext').getBoundingClientRect(),breit=innerWidth>900;
    const l=(breit?tx.right-h.left+30:m.left-h.left)+20,o=m.top-h.top+30;return{l,o,r:Math.max(l+60,m.right-h.left-60),u:Math.max(o+60,Math.min(m.bottom,h.bottom)-h.top-30)}};
  const neuesZiel=f=>{zx=f.l+Math.random()*(f.r-f.l);zy=f.o+Math.random()*(f.u-f.o)};
  function schritt(t){requestAnimationFrame(schritt);
    if(!$('#v-start').classList.contains('on')){t0=t;return}
    const dt=Math.min(.05,(t-(t0||t))/1000);t0=t;const f=feld();
    if(!init){x=f.l+(f.r-f.l)*.5;y=f.o+(f.u-f.o)*.5;neuesZiel(f);init=true}
    const dx=zx-x,dy=zy-y,d=Math.hypot(dx,dy);
    if(warte>0){warte-=dt;vx*=.9;vy*=.9;if(warte<=0)neuesZiel(f)}
    else if(d<12){warte=Math.random()<.45?.8+Math.random()*1.6:0;if(!warte)neuesZiel(f)}
    else{const s=140,ax=dx/d*s-vx,ay=dy/d*s-vy;vx+=ax*dt*2.2+(Math.random()-.5)*260*dt;vy+=ay*dt*2.2+(Math.random()-.5)*260*dt}
    x+=vx*dt;y+=vy*dt;
    const schwebe=warte>0?Math.sin(t/120)*1.5:0,w=Math.atan2(vy,vx)*180/Math.PI;
    b.style.transform=`translate(${x-24}px,${y-24+schwebe}px) rotate(${Math.hypot(vx,vy)>8?w:b._w||0}deg)`;if(Math.hypot(vx,vy)>8)b._w=w;
    b.classList.toggle('ruht',warte>0);
    const weg2=kStart.nah()>1.35;b.classList.toggle('weg',weg2);$('#bSpur').classList.toggle('weg',weg2);
    const l=weg[weg.length-1];if(!l||Math.hypot(l[0]-x,l[1]-y)>6){weg.push([x,y]);if(weg.length>70)weg.shift();spur.setAttribute('d','M'+weg.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L'))}}
  requestAnimationFrame(schritt)})();
// Garten teilen: Link mit Parzelle, Pflanzen (ein Zeichen je Feld) und Untersaat. Öffnet den Garten im Gesamtbild.
const ZEI='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz._*ÄÖÜäöüßÉéÀàÈèÌìÒòÙùÂâÊêÎîÔôÛû'; // ein Zeichen je Art, Platz für 94 Arten (nur hinten verlängern)
function teilLink(d){const q=new URLSearchParams({p:d.p,z:d.cells.map(k=>ZEI[K[k].nr-1]).join(''),g:d.gras?ZEI[K[d.gras].nr-1]:''});if(d.zwei&&d.zwei.some(Boolean))q.set('w',d.zwei.map(k=>K[k]?ZEI[K[k].nr-1]:'-').join(''));if(d.name)q.set('n',d.name);if(d.by)q.set('v',d.by);
  return location.href.split('#')[0]+'#gesamtbild?'+q.toString()}
function ausLink(q){const p=q.get('p'),z=q.get('z')||'';if(!parz(p))return null;const cells=[...z].map(c=>P[ZEI.indexOf(c)]&&P[ZEI.indexOf(c)].k);if(cells.length!==N*N||cells.some(k=>!k))return null;
  const g=P[ZEI.indexOf(q.get('g')||'')];const w=q.get('w')||'',zwei=w.length===N*N?[...w].map(c=>{const p=P[ZEI.indexOf(c)];return p&&p.t!=='gras'?p.k:''}):zweiVon();
  return{p,cells,zwei,gras:g&&g.t==='gras'?g.k:'',paths:[],name:(q.get('n')||'Geteilter Garten').slice(0,40),by:(q.get('v')||'').slice(0,40),geteilt:1}}
async function teilen(d,el){const url=teilLink(d);
  if(navigator.share){try{await navigator.share({title:'„'+(d.name||'Garten')+'“ · Fliegerhorstgärten',text:'Schau dir meinen Garten für Bestäuber an:',url});el.textContent='Geteilt.';return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);el.textContent='Link kopiert. Du kannst ihn jetzt einfügen und verschicken.'}
  catch(e){el.innerHTML='Link zum Kopieren: <input class="teilfeld" readonly value="'+esc(url)+'" onfocus="this.select()">';el.querySelector('input').focus()}}
$('#teilBtn').addEventListener('click',()=>teilen({p:st.p,cells:cur.cells,zwei:cur.zwei,gras:cur.gras,name:$('#gName').value.trim(),by:$('#gBy').value.trim()},$('#teilMsg')));
function show(){
  const[hv,hq]=location.hash.slice(1).split('?'),v=VIEWS.includes(hv)?hv:'start';
  if(v==='gesamtbild'&&hq){const t=ausLink(new URLSearchParams(hq));if(t){geteilt=t;gSel=t.p;setTimeout(()=>kBig.zu(t.p,3,true),120)}}
  VIEWS.forEach(n=>$('#v-'+n).classList.toggle('on',n===v));
  document.querySelectorAll('header nav a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v)&&a.setAttribute('aria-current','page'));
  if(v!=='gesamtbild'&&playT){clearInterval(playT);playT=null;$('#play').textContent='Jahr abspielen';$('#play').setAttribute('aria-pressed','false')}
  window.scrollTo(0,0);current=v;redraw();
}
let current='start';
function refresh(){if(current==='planen')renderPlanner();else redraw()}
function redraw(){
  if(current==='start')renderStart();
  else if(current==='planen')renderPlanner();
  else if(current==='gesamtbild'){renderGes();renderPodest()}
  else if(current==='rangliste')renderRang();
  else if(current==='pflanzen')drawIcons();
}
syncInputs();favOptions();$('#monBar').style.display='none'; // der Pflanzplan gilt das ganze Jahr
abgeleitet();cur=generate(st,hash(st.p+'|'+st.seed+'|'+ortKey(st)+st.aus.join('')+st.arten+'|'+Math.round(st.komplex*100)+'|'+Math.round(st.routen*100)+'|'));basis={st:{arten:st.arten,komplex:st.komplex,routen:st.routen},m:messe(cur.cells)};
renderCards();
window.addEventListener('hashchange',show);
let rzT=null,lastW=0;const ro=new ResizeObserver(e=>{const w=Math.round(e[0].contentRect.width);if(w===lastW)return;lastW=w;clearTimeout(rzT);rzT=setTimeout(redraw,80)});ro.observe(document.body);
new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redraw);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(redraw);
setView(view);
show();

// Projektseite: Tabelle Pathmaker-Pflanze → Art unserer Palette
(function(){const tb=document.querySelector('#pmTabelle tbody');if(!tb)return;const g=['ähnlich','gleiche Gattung','gleiche Art'];
  const by={};PM_ZU.forEach(z=>(by[z[2]]=by[z[2]]||[]).push(z));
  tb.innerHTML=Object.keys(by).sort((a,b)=>K[a].n.localeCompare(K[b].n,'de')).map(k=>`<tr><td><span class="dot" style="background:${K[k].f}"></span>${esc(K[k].n)}</td><td>${by[k].map(z=>`${esc(z[1])} <i>${esc(z[0])}</i> <span class="mut">(${g[z[3]]})</span>`).join('<br>')}</td></tr>`).join('');
  $('#pmZahl').textContent=`So haben ${PM_ZU.length} von 151 Pathmaker-Pflanzen einen Ersatz durch ${Object.keys(by).length} Arten unserer Palette; die übrigen ${151-PM_ZU.length}, vor allem Zuchtsorten und Gartenstauden ohne heimisches Gegenstück, werden nicht übernommen.`})();
