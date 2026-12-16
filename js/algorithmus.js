// Fliegerhorst Gärten – Algorithmus: Arten wählen und anordnen (nach dem Vorbild von Pollinator Pathmaker), Kennzahlen, Beispielgärten
// Klassisches Skript ohne Build: Variablen sind global und werden von den folgenden Dateien genutzt.
// Reihenfolge in index.html: hilfen → daten → algorithmus → zeichnen → speicher → app

// ---------- Algorithmus ----------
const MW=[.3,.4,1.4,1.4,1.1,.9,.9,.9,1.2,1.2,.4,.3];
function candidates(sun,soil,want){want=Math.max(6,want||9);
  const relaxed=new Set();const list=P.filter(p=>p.s.includes(sun)&&p.bo.includes(soil));
  const nf=()=>list.filter(p=>p.t!=='gras').length;
  const add=f=>{for(const p of P)if(!list.includes(p)&&f(p)){list.push(p);relaxed.add(p.k)}};
  if(nf()<want)add(p=>p.s.includes(sun)&&p.t!=='gras');
  const nb={S:'H',H:'S',T:'H'}[sun];
  if(nf()<want)add(p=>p.s.includes(nb)&&p.bo.includes(soil)&&p.t!=='gras');
  return{list,relaxed};
}
function choose(cand,o,R){
  const fl=cand.list.filter(p=>p.t!=='gras'),sel=[],forms=new Set();
  const cov=[0,1,2,3].map(()=>new Array(12).fill(0));
  const sat=v=>1-Math.exp(-v/2.2);
  const add=p=>{sel.push(p);forms.add(p.t);for(let g=0;g<4;g++)for(let m=p.b0;m<=p.b1;m++)cov[g][m-1]+=p.p[g]};
  if(o.fav&&fl.includes(K[o.fav]))add(K[o.fav]);
  const want=Math.min(o.arten,fl.length);
  while(sel.length<want){
    let best=null,bv=-1e9;
    for(const p of fl){
      if(sel.includes(p))continue;
      let g0=0;for(let g=0;g<4;g++)for(let m=p.b0;m<=p.b1;m++)g0+=MW[m-1]*(sat(cov[g][m-1]+p.p[g])-sat(cov[g][m-1]));
      if(p.sp)g0+=.9;if(!forms.has(p.t))g0+=.35;if(p.w&&!sel.some(q=>q.w))g0+=.3;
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
    const share=.7+val(p)/7,cnt=1+Math.round(o.muster*(1.2+R()*2.3)),t=Math.max(0,Math.min(1,(p.h-25)/90));
    for(let j=0;j<cnt;j++)seeds.push({k:p.k,w:share/Math.sqrt(cnt),x:R()*n,y:n*(R()*.72+.28*(1-t)),id:seeds.length});
  }
  if(gr){const early=fl.filter(p=>p.b1<=6);const m=1+Math.round(o.muster*2);for(let j=0;j<m;j++){const ref=early.length?seeds.find(s=>s.k===early[j%early.length].k):null;seeds.push({k:gr.k,w:.4,x:ref?ref.x+R()-.5:R()*n,y:ref?ref.y+R()-.5:R()*n,id:seeds.length})}}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x;if(cells[i])continue;let best=null,bd=1e9;
    for(const s of seeds){const d=Math.hypot(s.x-(x+.5),s.y-(y+.5))/Math.sqrt(s.w)+(nz(i,s.id,tag)-.5)*1.1;if(d<bd){bd=d;best=s}}
    cells[i]=best?best.k:fl[0].k;
  }
  for(const p of sel){if(!cells.includes(p.k)){const s=seeds.find(q=>q.k===p.k);const x=Math.min(n-1,Math.floor(s?s.x:R()*n)),y=Math.min(n-1,Math.floor(s?s.y:R()*n));cells[y*n+x]=p.k}}
  return{cells,paths};
}
function generate(o,seed){
  const R=rng(seed),cand=candidates(o.sun,o.soil,o.arten),sel=choose(cand,o,R),r=arrange(sel,o,R,seed);
  return{cells:r.cells,paths:r.paths,sel:sel.map(p=>p.k),relaxed:[...cand.relaxed].filter(k=>sel.some(p=>p.k===k))};
}
function stats(cells){
  const cnt={};cells.forEach(k=>cnt[k]=(cnt[k]||0)+1);
  const sp=Object.keys(cnt).map(k=>K[k]).filter(Boolean);
  const cov=[0,1,2,3].map(g=>MON.map((_,m)=>sp.reduce((a,p)=>a+(blooms(p,m+1)?p.p[g]*Math.min(1,cnt[p.k]/3):0),0)));
  let tot=0,c=0;for(let g=0;g<4;g++)for(let m=2;m<10;m++){tot+=Math.min(1,cov[g][m]/3);c++}
  return{cnt,sp,cov,emp:Math.round(100*tot/c),spec:sp.filter(p=>p.sp)};
}
const dens=p=>p.t==='gras'?7:p.h<=30?9:p.h<=80?6:4;

// Beispielgärten
const EX={};
PARC.forEach(pc=>{const R=rng(hash('ex'+pc.id));if(R()<.68){const o={sun:pc.sun,soil:pc.soil,arten:4+Math.floor(R()*7),muster:R(),pfade:Math.floor(R()*3),fav:''};EX[pc.id]={...generate(o,hash('g'+pc.id)),ex:1,p:pc.id,name:'Beispielgarten',sun:pc.sun,soil:pc.soil}}});
