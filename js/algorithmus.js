// Fliegerhorst Gärten – Algorithmus: Arten wählen und anordnen (nach dem Vorbild von Pollinator Pathmaker), Kennzahlen, Beispielgärten
// Klassisches Skript ohne Build: Variablen sind global und werden von den folgenden Dateien genutzt.
// Reihenfolge in index.html: hilfen → lageplan → daten → algorithmus → zeichnen → speicher → karte → app

// ---------- Algorithmus ----------
const MW=[.3,.4,1.4,1.4,1.1,.9,.9,.9,1.2,1.2,.4,.3];
// Arten für einen Standort o = {sun, tex, ph, fe, wind}. aus = ausgeschlossene Kürzel.
// Zuerst nur Arten, die überall passen; sind es zu wenige, kommen Arten mit einer, dann zwei Abweichungen dazu,
// zuletzt Arten des Nachbar-Lichts. relaxed: Kürzel → was nicht ganz passt.
function candidates(o,want,aus){want=Math.max(6,want||9);aus=aus||[];
  const pool=P.filter(p=>!aus.includes(p.k)),relaxed=new Map(),list=[];
  const nf=()=>list.filter(p=>p.t!=='gras').length;
  const add=(f,grund)=>{for(const p of pool)if(!list.includes(p)&&f(p)){list.push(p);if(grund)relaxed.set(p.k,grund(p))}};
  add(p=>p.s.includes(o.sun)&&!passt(p,o).length);
  if(nf()<want)add(p=>p.s.includes(o.sun)&&p.t!=='gras'&&passt(p,o).length===1,p=>passt(p,o));
  if(nf()<want)add(p=>p.s.includes(o.sun)&&p.t!=='gras'&&passt(p,o).length===2,p=>passt(p,o));
  const nb={S:'H',H:'S',T:'H'}[o.sun];
  if(nf()<want)add(p=>p.s.includes(nb)&&p.t!=='gras'&&passt(p,o).length<=1,p=>['Licht',...passt(p,o)]);
  return{list,relaxed};
}
function choose(cand,o,R){
  const fl=cand.list.filter(p=>p.t!=='gras'),sel=[],forms=new Set();
  const cov=GR.map(()=>new Array(12).fill(0));
  const sat=v=>1-Math.exp(-v/2.2);
  const add=p=>{sel.push(p);forms.add(p.t);for(let g=0;g<GR.length;g++)for(let m=p.b0;m<=p.b1;m++)cov[g][m-1]+=p.p[g]};
  if(o.fav&&fl.includes(K[o.fav]))add(K[o.fav]);
  const want=Math.min(o.arten,fl.length);
  while(sel.length<want){
    let best=null,bv=-1e9;
    for(const p of fl){
      if(sel.includes(p))continue;
      let g0=0;for(let g=0;g<GR.length;g++)for(let m=p.b0;m<=p.b1;m++)g0+=MW[m-1]*(sat(cov[g][m-1]+p.p[g])-sat(cov[g][m-1]));
      // Anlage: klar bevorzugt Generalisten (viele Bestäubergruppen), komplex Spezialistinnen und Blüten für wenige Gruppen
      const k=o.komplex===undefined?.5:o.komplex,breit=p.p.filter(v=>v>=2).length;g0+=(1-k)*.4*breit+(breit<=2?k*.9:0);
      if(p.sp)g0+=.2+2.5*k;if(!forms.has(p.t))g0+=.35;if(p.w&&!sel.some(q=>q.w))g0+=.3;
      g0+=p.nat?.15:-.35;if(p.lok)g0+=.15;if(cand.relaxed.has(p.k))g0-=.6;
      g0*=1+(R()-.5)*.4;
      if(g0>bv){bv=g0;best=p}
    }
    add(best);
  }
  const gr=cand.list.filter(p=>p.t==='gras');
  if(gr.length)sel.push(gr[Math.floor(R()*gr.length)]);
  return sel;
}
function arrange(sel,o,R,tag){
  const n=N,cells=new Array(n*n).fill(null),paths=[];
  const fl=sel.filter(p=>p.t!=='gras'),gr=sel.find(p=>p.t==='gras');
  const low=fl.filter(p=>p.h<=40).sort((a,b)=>(val(b)+b.b1-b.b0)-(val(a)+a.b1-a.b0));
  const ps=low.length?low:[...fl].sort((a,b)=>a.h-b.h).slice(0,1);
  for(let i=0;i<o.pfade&&ps.length;i++){
    const sp=ps[i%ps.length];
    const e=()=>{const s=Math.floor(R()*4),t=.5+R()*(n-1);return[[t,0],[n,t],[t,n],[0,t]][s].concat(s)};
    const a=e();let b=e(),guard=0;while(b[2]===a[2]&&guard++<12)b=e();
    const c1=[R()*n,R()*n],c2=[R()*n,R()*n],pts=[];
    for(let k=0;k<=60;k++){const t=k/60,u=1-t;pts.push([u*u*u*a[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*b[0],u*u*u*a[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*b[1]])}
    paths.push({k:sp.k,pts});
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const cx=x+.5,cy=y+.5;if(pts.some(q=>Math.hypot(q[0]-cx,q[1]-cy)<.6))cells[y*n+x]=sp.k}
  }
  const seeds=[];
  for(const p of fl){
    const share=(.7+val(p)/7)*(o.dom===p.k?3:1),cnt=1+Math.round(o.muster*(1.2+R()*2.3)),t=Math.max(0,Math.min(1,(p.h-25)/90));
    for(let j=0;j<cnt;j++)seeds.push({k:p.k,w:share/Math.sqrt(cnt),x:R()*n,y:n*(R()*.72+.28*(1-t)),id:seeds.length});
  }
  if(gr){const early=fl.filter(p=>p.b1<=6);const m=1+Math.round(o.muster*2);for(let j=0;j<m;j++){const ref=early.length?seeds.find(s=>s.k===early[j%early.length].k):null;seeds.push({k:gr.k,w:o.dom==='gras'?2.4:.4,x:ref?ref.x+R()-.5:R()*n,y:ref?ref.y+R()-.5:R()*n,id:seeds.length})}}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x;if(cells[i])continue;let best=null,bd=1e9;
    for(const s of seeds){const d=Math.hypot(s.x-(x+.5),s.y-(y+.5))/Math.sqrt(s.w)+(nz(i,s.id,tag)-.5)*1.1;if(d<bd){bd=d;best=s}}
    cells[i]=best?best.k:fl[0].k;
  }
  for(const p of sel){if(!cells.includes(p.k)){const s=seeds.find(q=>q.k===p.k);const x=Math.min(n-1,Math.floor(s?s.x:R()*n)),y=Math.min(n-1,Math.floor(s?s.y:R()*n));cells[y*n+x]=p.k}}
  return{cells,paths};
}
function generate(o,seed){
  const R=rng(seed),cand=candidates(o,o.arten,o.aus),sel=choose(cand,o,R),r=arrange(sel,o,R,seed);
  return{cells:r.cells,paths:r.paths,sel:sel.map(p=>p.k),relaxed:[...cand.relaxed].filter(k=>sel.some(p=>p.k===k))};
}
// Empathie-Skala 0–100: wie gut der Garten Bestäuber versorgt. Ändert sich mit jeder Einstellung und jedem gemalten Feld.
// Teile: Nahrung März–Oktober, Artenzahl, besondere Ansprüche, Komplexität der Anlage, Blütenformen, Flugrouten und Terrains, Standort.
// Mehr Arten und eine komplexere Anlage erhöhen den Wert: sie versorgen auch Bestäuber, die nur wenige Pflanzen nutzen. (o = Standort der Parzelle).
function bahnenUndInseln(cells){
  const seen=new Array(N*N).fill(false);let bahnen=0,inseln=0;
  for(let s=0;s<N*N;s++){if(seen[s]||!cells[s]||K[cells[s]].t==='gras')continue;
    const q=[s];seen[s]=true;let x0=9,x1=-1,y0=9,y1=-1;
    for(const c of q){const x=c%N,y=Math.floor(c/N);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      for(const n of[x>0?c-1:-1,x<N-1?c+1:-1,c-N,c+N])if(n>=0&&n<N*N&&!seen[n]&&cells[n]===cells[s]){seen[n]=true;q.push(n)}}
    const l=Math.max(x1-x0,y1-y0)+1;if(q.length>=5&&l>=5&&q.length<=2*l+2)bahnen++;else if(q.length>=4)inseln++;}
  return{bahnen,inseln};
}
// Welche Insektenarten der Garten versorgt: Anteil der Flugmonate, in denen eine ihrer Futterpflanzen im Garten blüht
function insektenCheck(cells){
  const da=new Set(cells),bi=bahnenUndInseln(cells);
  const liste=INSEKTEN.map(z=>{const fm=[];for(let m=z.f[0];m<=z.f[1];m++)fm.push(m);
    const im=z.futter.filter(k=>da.has(k)),gut=fm.filter(m=>im.some(k=>blooms(K[k],m)));
    const anteil=gut.length/fm.length,raupeOk=z.raupe?z.raupe.some(k=>da.has(k)):null;
    const su=SUCHE[z.g],struktur=su==='route'?bi.bahnen>0:bi.inseln>0;
    return{...z,su,struktur,fm,gut,im,anteil,raupeOk,ok:anteil>=.5&&raupeOk!==false}});
  // neue Arten ansiedeln zählt etwas mehr als vorhandene unterstützen
  const w=z=>z.st==='neu'?1.5:1,sum=liste.reduce((a,z)=>a+w(z),0);
  return{liste,wert:liste.reduce((a,z)=>a+w(z)*Math.min(1,z.anteil/.75)*(z.raupeOk===false?.6:1)*(z.struktur?1:.8),0)/sum,bi};
}
function stats(cells,o){
  const cnt={};cells.forEach(k=>cnt[k]=(cnt[k]||0)+1);
  const sp=Object.keys(cnt).map(k=>K[k]).filter(Boolean);
  const cov=GR.map((_,g)=>MON.map((_,m)=>sp.reduce((a,p)=>a+(blooms(p,m+1)?p.p[g]*Math.min(1,cnt[p.k]/3):0),0)));
  let tot=0,c=0;for(let g=0;g<GR.length;g++)for(let m=2;m<10;m++){tot+=Math.min(1,cov[g][m]/3);c++}
  const fl=sp.filter(p=>p.t!=='gras'),spec=sp.filter(p=>p.sp),bi=bahnenUndInseln(cells);
  const ort=o?cells.filter(k=>K[k].s.includes(o.sun)&&!passt(K[k],o).length).length/cells.length:1;
  // Komplexität: wie kleinteilig verschiedene Arten nebeneinander stehen (Anteil Nachbarpaare mit verschiedenen Pflanzen)
  let pa=0,ve=0;for(let s=0;s<N*N;s++){const x=s%N;for(const n of[x<N-1?s+1:-1,s+N])if(n>=0&&n<N*N){pa++;if(cells[n]!==cells[s])ve++}}
  const eng=fl.filter(p=>p.sp||p.p.filter(v=>v>=2).length<=2).length;
  // Anlage: der Regler (o.komplex) zählt zu 60 %, die tatsächliche Mischung im Plan zu 40 %, so wirkt auch das Malen
  const mi=Math.max(0,Math.min(1,(ve/pa-.25)/.45)),an=o&&typeof o.komplex==='number'?.6*o.komplex+.4*mi:mi;
  const ins=insektenCheck(cells);
  const teile=[['Nahrung von März bis Oktober',tot/c,25],['Viele Pflanzenarten',Math.max(0,Math.min(1,(fl.length-2)/9)),20],
    ['Komplexe Anlage',an,25],['Insektenarten versorgt',ins.wert,10],
    ['Verschiedene Blütenformen',Math.min(1,new Set(fl.map(p=>p.t)).size/6),10],['Flugrouten oder Terrains',Math.min(1,bi.bahnen+bi.inseln*.5),5],['Passt zum Standort',ort,5]];
  return{cnt,sp,cov,spec,teile,bi,ins,emp:Math.round(teile.reduce((a,t)=>a+t[1]*t[2],0))};
}
const dens=p=>p.t==='gras'?7:p.h<=30?9:p.h<=80?6:4;

// Beispielgärten für das simulierte Gesamtbild: je Standort 40 Vorlagen, zufällig über das Gelände verteilt.
// Jede Vorlage hat eine andere Lieblingspflanze, damit die Gärten verschieden aussehen.
const VORL={};
function vorlage(o,v){
  const key='ex'+ortKey(o)+'-'+v;if(VORL[key])return VORL[key];
  const R=rng(hash(key)),g={sun:o.sun,tex:o.tex,ph:o.ph,fe:o.fe,wind:o.wind,arten:4+Math.floor(R()*7),komplex:R(),muster:R(),pfade:Math.max(1,Math.floor(R()*3)),fav:''};
  const l=candidates(g,99).list.filter(p=>p.t!=='gras');g.fav=l[(v*7+3)%l.length].k;g.dom=v%7===0?'gras':g.fav; // eine Art prägt den Garten
  return VORL[key]={...generate(g,hash('g'+key)),key,ex:1,name:'Beispielgarten',sun:o.sun,soil:o.soil};
}
// Leitvorlage je Feld: gut die Hälfte der Gärten eines Feldes folgt ihr, manche Felder übernehmen sie vom Nachbarn.
// So hat jedes Feld eine eigene vorherrschende Farbe, und es entstehen zusammenhängende Farbinseln wie im Pflanzplan.
const LEIT=new Map();
function leit(a,b){const k=a*512+b;let v=LEIT.get(k);if(v===undefined){const r=nz(a,b,5);v=r<.22&&a>0?leit(a-1,b):r<.44&&b>0?leit(a,b-1):Math.floor(nz(a,b,9)*40);LEIT.set(k,v)}return v}
function beispiel(i,j){return vorlage(ortAt(i,j),nz(i,j,4)<.55?leit(i>>3,j>>3):Math.floor(nz(i,j,3)*40))}

// Szenario: Ein Teil der Parzellen ist schon von (erfundenen) Menschen belegt, der Rest ist frei.
// Je Feld unterschiedlich viele, aber immer mindestens eine, damit jedes Feld auf der Karte eine Farbe bekommt.
const BEL=(()=>{
  const b=new Uint8Array(RA.nx*RA.ny);b.anz=0;
  for(const F of RA.felder){
    const teil=.08+.65*(.6*nz(F.ci>>2,F.ri>>2,21)+.4*nz(F.ci,F.ri,22));let min=2,erste=0;
    for(const[i,j]of F.z){const q=(F.ri*8+j)*RA.nx+F.ci*8+i,v=nz(F.ci*8+i,F.ri*8+j,23);if(v<teil){b[q]=1;b.anz++}if(v<min){min=v;erste=q}}
    if(!b[erste]){b[erste]=1;b.anz++}
  }
  return b;
})();
const simBelegt=(i,j)=>BEL[j*RA.nx+i]===1;
const SIM_VON=['Mila','Jonte','Familie Aydın','Henrike','Tarek','Wiebke','Lotta und Emil','Olena','Fenja','Karim','Grundschulklasse 3b','Ingrid','Noah','Hausgemeinschaft Nord','Paula','Deniz','Swantje','Minh','Greta','Theo','Amira','Onno','Kita-Gruppe Hummel','Rosa'];
const SIM_NAME=['Summwiese','Heidetraum','Sandbienen-Insel','Falterzimmer','Wilde Ecke','Hummelhof','Nektarbar','Blütenraster','Kleine Landebahn','Abendduft','Bienenblick','Flugpause','Sommerteppich','Distelglück','Silberheide','Landeplatz','Violette Stunde','Pollenpost','Stille Wiese','Blauer Faden'];
// Belegter Garten des Szenarios mit erfundenem Namen; ex kennzeichnet ihn als Simulation
function simGarten(i,j){return{...beispiel(i,j),name:SIM_NAME[Math.floor(nz(i,j,31)*SIM_NAME.length)],by:SIM_VON[Math.floor(nz(i,j,32)*SIM_VON.length)]}}
