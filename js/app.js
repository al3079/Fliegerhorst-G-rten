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
function abgeleitet(){st.muster=Math.min(1,.85*st.komplex+.15*st.routen);st.pfade=Math.round(st.routen*3)}
function regen(){abgeleitet();
  abgeleitet();cur=generate(st,hash(st.p+'|'+st.seed+'|'+ortKey(st)+st.aus.join('')+st.arten+'|'+Math.round(st.komplex*100)+'|'+Math.round(st.routen*100)+'|'+st.fav));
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
  const o={m:+$('#mon').value,bee:$('#bee').checked,paths:$('#showPaths').checked,pathList:cur.paths,hl:hlCell,soil:st.soil};
  if(view==='plan')drawPlan($('#plan'),cur.cells,o);else drawScene($('#scene'),cur.cells,{...o,cam:SZ,t:performance.now()/1000});imkerLauf();
}
function renderPalette(){
  const ks=[...new Set([...cur.sel,...cur.cells])];
  $('#palette').innerHTML=ks.map(k=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${brush===k}"><i style="background:${K[k].f}"></i>${K[k].nr} · ${esc(K[k].n)}</button>`).join('');
  const others=P.filter(p=>!ks.includes(p.k)).sort((a,b)=>a.n.localeCompare(b.n,'de'));
  $('#addSp').innerHTML='<option value="">Art wählen …</option>'+others.map(p=>`<option value="${p.k}">${esc(p.n)}${p.s.includes(st.sun)&&!passt(p,st).length?'':' (passt nicht ideal)'}</option>`).join('');
}
let lastEmp=null;
function renderStats(){
  const s=stats(cur.cells,st);
  const d=lastEmp===null||lastEmp===s.emp?'':(s.emp>lastEmp?'+':'−')+Math.abs(s.emp-lastEmp);lastEmp=s.emp;
  $('#skala').innerHTML=`<b>${s.emp}</b><span class="empr"><span class="small mut">Empathie-Wert von 100</span><span class="skbar"><i style="width:${s.emp}%"></i></span></span><span class="delta${d?' zeig':''}" key="${Date.now()}">${d}</span>`;
  $('#teile').innerHTML=s.teile.map(t=>`<div><span>${t[0]}</span><span class="skbar"><i style="width:${Math.round(t[1]*100)}%"></i></span><span class="mut">${Math.round(t[1]*t[2])}/${t[2]}</span></div>`).join('');
  $('#kal').innerHTML='<span></span>'+MON.map(m=>`<span class="m">${m[0]}</span>`).join('')+GR.map((g,i)=>`<span>${g.n}</span>`+s.cov[i].map((v,m)=>`<i title="${g.n} im ${MONL[m]}" style="background:${v>0?g.c:''};opacity:${v>0?.25+.75*Math.min(1,v/3):1}"></i>`).join('')).join('');
  $('#specLine').innerHTML=s.spec.length?`<b>Spezialistinnen im Garten:</b> ${s.spec.map(p=>esc(p.sp)).join(' · ')}`:'Noch keine Pflanze für spezialisierte Wildbienen dabei.';
  const rows=s.sp.sort((a,b)=>s.cnt[b.k]-s.cnt[a.k]).map(p=>`<tr><td><span class="dot" style="background:${p.f}"></span>${esc(p.n)}</td><td>${p.nr}</td><td>${s.cnt[p.k]}</td><td>${Math.ceil(s.cnt[p.k]*.25*dens(p))}</td><td>${MON[p.b0-1]}–${MON[p.b1-1]}</td><td>${p.h} cm</td></tr>`);
  $('#liste').innerHTML=rows.join('');
}
function cellAt(ev){
  const cv=$('#plan'),b=cv.getBoundingClientRect(),w=b.width,pad=Math.max(16,Math.round(w*.055)),s=(w-2*pad)/N;
  const X=Math.floor((ev.clientX-b.left-pad)/s),Y=Math.floor((ev.clientY-b.top-pad)/s);
  return X>=0&&Y>=0&&X<N&&Y<N?Y*N+X:-1;
}
function paint(i){if(i<0||!brush||cur.cells[i]===brush)return;cur.cells[i]=brush;drawStage();renderStats()}
$('#plan').addEventListener('pointerdown',ev=>{
  const i=cellAt(ev);if(i<0)return;
  if(brush){hist.push(cur.cells.slice());if(hist.length>60)hist.shift();$('#undo').disabled=false;painting=true;$('#plan').setPointerCapture(ev.pointerId);paint(i)}
  else{hlCell=i;const p=K[cur.cells[i]];$('#cellinfo').textContent=`Feld ${String.fromCharCode(97+i%N)}${Math.floor(i/N)+1}: ${p.nr} · ${p.n} (${p.l}) · blüht ${MON[p.b0-1]}–${MON[p.b1-1]} · ${p.h} cm`;drawStage()}
});
$('#plan').addEventListener('pointermove',ev=>{if(painting)paint(cellAt(ev))});
const endPaint=()=>{if(painting){painting=false;renderStats();renderPalette()}};
$('#plan').addEventListener('pointerup',endPaint);$('#plan').addEventListener('pointercancel',endPaint);
$('#palette').addEventListener('click',ev=>{const b=ev.target.closest('.chip');if(!b)return;brush=brush===b.dataset.k?null:b.dataset.k;renderPalette();$('#cellinfo').textContent=brush?`Pinsel: ${K[brush].n}. Male auf den Plan.`:'Tippe auf ein Feld, um die Pflanze zu sehen.';if(brush&&view!=='plan')setView('plan')});
$('#addSp').addEventListener('change',e=>{const k=e.target.value;if(!k)return;brush=k;cur.sel.push(k);renderPalette();$('#cellinfo').textContent=`Pinsel: ${K[k].n}. Male auf den Plan.`;if(view!=='plan')setView('plan')});
$('#undo').addEventListener('click',()=>{const h=hist.pop();if(h){cur.cells=h;drawStage();renderStats();renderPalette()}$('#undo').disabled=!hist.length});
$('#reroll').addEventListener('click',()=>{st.seed++;regen()});
let reF=0;const regenBald=()=>{if(!reF)reF=requestAnimationFrame(()=>{reF=0;regen()})}; // Regler wirken schon beim Schieben
$('#arten').addEventListener('input',e=>{st.arten=+e.target.value;$('#artenOut').textContent=st.arten;regenBald()});
$('#anlage').addEventListener('input',e=>{st.komplex=e.target.value/100;regenBald()});
$('#routen').addEventListener('input',e=>{st.routen=1-e.target.value/100;regenBald()});
document.querySelectorAll('.hilfe').forEach(b=>b.addEventListener('click',()=>{const t=$('#'+b.getAttribute('aria-controls')),auf=t.hidden;t.hidden=!auf;b.setAttribute('aria-expanded',auf)}));
$('#fav').addEventListener('change',e=>{st.fav=e.target.value;regen()});
function setView(v){view=v;$('#tabPlan').setAttribute('aria-pressed',v==='plan');$('#tabScene').setAttribute('aria-pressed',v==='scene');$('#plan').style.display=v==='plan'?'block':'none';$('#scene').style.display=v==='scene'?'block':'none';$('#cellinfo').hidden=v!=='plan';$('#szBtns').hidden=v!=='scene';$('#szTipp').hidden=v!=='scene';$('#monBar').style.display=v==='scene'?'':'none';drawStage()}
$('#tabPlan').addEventListener('click',()=>setView('plan'));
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
$('#bee').addEventListener('change',e=>{$('#beeNote').hidden=!e.target.checked;drawStage()});
$('#showPaths').addEventListener('change',drawStage);
function pickParcel(id){const pc=parz(id);if(!pc)return;if(!istFrei(id)){const g=gardenAt(id,true);$('#pMsg').textContent=`Parzelle ${id} ist schon belegt („${g.name}“${g.by?' von '+g.by:''}${g.ex?', erfunden':''}). Wähle eine freie.`;return}st.p=id;ortSetzen(pc);st.aus=[];syncInputs();favOptions();$('#msg').textContent=$('#pMsg').textContent='';regen()}
function saveLocal(doc){try{const o=loadOwn();o[doc.p]=doc;localStorage.setItem(LS,JSON.stringify(o))}catch(e){}planted[doc.p]=clean(doc)}
$('#plantForm').addEventListener('submit',async ev=>{
  ev.preventDefault();const msg=$('#msg');
  if(planted[st.p]){msg.textContent=`Parzelle ${st.p} ist schon bepflanzt. Wähle eine andere.`;return}
  const doc={v:1,p:st.p,name:($('#gName').value.trim()||'Garten '+st.p).slice(0,40),by:$('#gBy').value.trim().slice(0,40),t:Date.now(),sun:st.sun,soil:st.soil,cells:cur.cells.join(',')};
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
const gVoll=()=>!$('#gNur').checked;
const kBig=karte($('#bigMap'),{rad:false,m:()=>+$('#gMon').value,bee:()=>$('#gBee').checked,bild:gVoll,sel:()=>gSel,wahl:id=>{gSel=id;renderGes()}});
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
function renderInfo(){
  const el=$('#info');
  if(!gSel){el.innerHTML='<h3>Parzelle wählen</h3><p class="mut">Tippe auf die Karte, um näher heranzugehen. Danach kannst du einzelne Gärten antippen.</p><p class="small mut">Kräftig umrandet: auf dieser Website wirklich gepflanzt. Alle anderen Gärten gehören zum Szenario.</p>';return}
  const g=gardenAt(gSel,gVoll());
  let h=`<h3>Parzelle ${esc(gSel)}</h3><p class="mut small" style="margin-bottom:6px">${esc(parcelText(gSel))}</p>`;
  if(!g){h+='<p>Diese Parzelle ist noch frei.</p>'}
  else{
    const s=stats(g.cells,parz(gSel)),top=s.sp.sort((a,b)=>s.cnt[b.k]-s.cnt[a.k]).slice(0,6);
    h+=g.ex?`<p><b>„${esc(g.name)}“</b> von ${esc(g.by)}<br><span class="small mut">Belegt im Szenario, Garten und Name sind erfunden.</span></p>`:`<p><b>„${esc(g.name)}“</b>${g.by?' von '+esc(g.by):''}${g.t?'<br><span class="small mut">gepflanzt am '+esc(new Date(g.t).toLocaleDateString('de-DE'))+'</span>':''}</p>`;
    h+=`<canvas id="infoPlan" role="img" aria-label="Pflanzplan der Parzelle ${esc(gSel)}"></canvas><p class="small"><b>Empathie-Wert ${s.emp}</b> · ${s.sp.length} Arten</p><div class="tags">${top.map(p=>`<span class="tag"><i style="background:${p.f}"></i>${p.nr} · ${esc(p.n)}</span>`).join('')}</div>`;
  }
  if(!g)h+=`<button class="btn" type="button" id="planHere">Garten hier erstellen</button>`;
  el.innerHTML=h;
  if(g)drawPlan($('#infoPlan'),g.cells,{m:+$('#gMon').value,bee:$('#gBee').checked,mini:true,hl:-1});
  const b=$('#planHere');if(b)b.addEventListener('click',()=>{pickParcel(gSel);location.hash='planen'});
}
$('#gMon').addEventListener('input',e=>{$('#gMonOut').textContent=MONL[e.target.value-1];renderGes()});
$('#gBee').addEventListener('change',renderGes);$('#gNur').addEventListener('change',renderGes);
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
  const list=P.filter(p=>(!q||(p.n+' '+p.l).toLowerCase().includes(q))&&(g===''||p.p[+g]>=2)&&(!s||p.s.includes(s))&&(!b||p.bo.includes(b))&&(!m||blooms(p,m)));
  $('#count').textContent=`${list.length} von ${P.length} Arten`;
  $('#cards').innerHTML=list.map(p=>`<article class="card"><canvas data-k="${p.k}" role="img" aria-label="Zeichnung: ${esc(p.n)}"></canvas><h3>${esc(p.n)}</h3><div class="lat">${esc(p.l)} · ${FORM[p.t]}</div>
<div><div class="bl">${MON.map((_,i)=>`<i style="${blooms(p,i+1)?'background:'+p.c+';box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)':''}"></i>`).join('')}</div><div class="ms">${MON.map(x=>`<span>${x[0]}</span>`).join('')}</div></div>
<div class="small">ca. ${p.h} cm · ${p.s.split('').map(c=>SUN[c]).join(', ')} · ${p.bo.split('').map(c=>SOIL[c]).join(', ')}</div>
${p.t==='gras'?'':`<div class="pv">${GR.map((gg,i)=>`<span>${gg.n}</span><span><i style="width:${p.p[i]/3*100}%;background:${gg.c}"></i></span>`).join('')}</div>`}
${p.sp?`<div class="sp">Spezialistin: ${esc(p.sp)}</div>`:''}
<p class="small" style="margin:0">${esc(p.x)}</p>
<div class="tags">${p.nat?'<span class="tag">heimisch</span>':'<span class="tag">nicht heimisch</span>'}${p.lok?'<span class="tag">wächst in der Alexanderheide</span>':''}${p.w?'<span class="tag">Samenstände im Winter</span>':''}<span class="tag">Boden: ${[...p.tx].map(c=>TEX[c]).join(', ')}</span><span class="tag">pH ${[...p.ph].map(c=>PH[c]).join(', ')}</span><span class="tag">${p.wi?'verträgt Wind':'braucht Schutz vor Wind'}</span></div></article>`).join('');
  drawIcons();
}
function drawIcons(){document.querySelectorAll('#cards canvas').forEach(cv=>{const p=K[cv.dataset.k];const[x,w,h]=fit(cv);const m=Math.round((p.b0+p.b1)/2),s=w*.42,R=rng(hash(p.k));x.fillStyle=C(mix(p.leaf,'#ffffff',.55),false);x.fillRect(0,h*.86,w,h*.14);const H=Math.min(h*.75,(p.h/150)*h*.75+h*.18);for(let i=0;i<5;i++)sprite(x,w*(.28+i*.11)+(R()-.5)*w*.04,h*.88,H*(.8+R()*.25),s,p,m,false,R)})}
['q','fG','fS','fB','fM'].forEach(id=>$('#'+id).addEventListener(id==='q'?'input':'change',renderCards));

// ---------- Projekt ----------
const STEPS=[['Standort filtern','Nur Arten, die Licht und Boden der Parzelle vertragen. Gibt es zu wenige, bezieht der Algorithmus ähnliche Standorte ein und sagt das.'],['Lücken im Kalender schließen','Jede Art wird danach bewertet, wie viel Nahrung sie zusätzlich bringt – für Wildbienen, Hummeln, Falter und Schwebfliegen, Monat für Monat. Frühjahr und Herbst zählen mehr, weil dann wenig blüht.'],['Blütenformen mischen','Offene Schalen und Dolden für kurze Rüssel, Lippen, Glocken und Röhren für lange. So findet jede Gruppe etwas.'],['Spezialistinnen bevorzugen','Arten wie Natternkopf oder Glockenblumen, von denen einzelne Wildbienen ganz abhängen, bekommen einen Bonus.'],['An den Winter denken','Stängel und Samenstände bleiben stehen; ein Gras gibt Struktur und Nistplätze.'],['Anordnen','Hohe Pflanzen nach Norden, damit sie nichts beschatten. Flugbahnen aus niedrigen Dauerblühern ziehen sich durch die Fläche. Der Regler entscheidet zwischen mutigen Flächen und kleinteiligem Muster.']];
$('#steps').innerHTML=STEPS.map((s,i)=>`<li><svg viewBox="0 0 44 44" aria-hidden="true"><rect x="2" y="2" width="40" height="40" rx="8" fill="none" stroke="#B49CFC" stroke-width="2"/>${Array.from({length:i+1},(_,j)=>`<rect x="${8+(j%3)*10}" y="${8+Math.floor(j/3)*10}" width="8" height="8" rx="2" fill="#4E3D80"/>`).join('')}</svg><div><b>${s[0]}</b>${s[1]}</div></li>`).join('');

// ---------- Ansichten ----------
const VIEWS=['start','planen','gesamtbild','pflanzen','projekt'];
function show(){
  const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'start';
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
  else if(current==='gesamtbild')renderGes();
  else if(current==='pflanzen')drawIcons();
}
syncInputs();favOptions();$('#monBar').style.display='none'; // der Pflanzplan gilt das ganze Jahr
abgeleitet();cur=generate(st,hash(st.p+'|'+st.seed+'|'+ortKey(st)+st.aus.join('')+st.arten+'|'+Math.round(st.komplex*100)+'|'+Math.round(st.routen*100)+'|'));
renderCards();
window.addEventListener('hashchange',show);
let rzT=null,lastW=0;const ro=new ResizeObserver(e=>{const w=Math.round(e[0].contentRect.width);if(w===lastW)return;lastW=w;clearTimeout(rzT);rzT=setTimeout(redraw,80)});ro.observe(document.body);
new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',redraw);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(redraw);
setView(view);
show();
