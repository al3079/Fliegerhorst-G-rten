// Fliegerhorst Gärten – Zoombare Karte des ganzen Fliegerhorsts mit Parzellenraster (Canvas)
// Klassisches Skript ohne Build: Variablen sind global und werden von den folgenden Dateien genutzt.
// Benutzt von Startseite, Planer und Gesamtbild: karte(canvas, optionen) gibt {draw, ganz, zu, zoom} zurück.
// Drei Stufen: 1. weit weg hat jedes 48-m-Feld eine Farbe, 2. dann jede Parzelle eine, 3. nah dran sieht man ihr 8 × 8-Pflanzraster.
// Die Farbe ist immer die der Pflanze, die dort die meisten Pflanzfelder belegt (dominant()).

const LP_EBENEN=[['wiese','--k-wiese'],['wald','--k-wald'],['busch','--k-wald'],['nsg','--k-nsg'],['solar','--k-solar'],['wasser','--k-wasser'],['hausum','--k-um']];
let lpPfade=null;
function lpPfad(k){lpPfade=lpPfade||{};return lpPfade[k]=lpPfade[k]||new Path2D(LAGEPLAN[k])}

// Häufigste Pflanze aus einer Zählung {kürzel: anzahl}; im Monatsblick zählen nur blühende Arten, solange es welche gibt
function dominant(z,m){let t=null,b=null;for(const c in z){if(!t||z[c]>z[t])t=c;if(m&&blooms(K[c],m)&&(!b||z[c]>z[b]))b=c}return K[b||t]}
// Garten als 8 × 8 Pixel großes Bild, dazu seine Zählung und seine vorherrschende Farbe
const bildCache=new Map();
function gartenBild(key,cells,m,bee){
  const k=key+'|'+m+'|'+(bee?1:0);let b=bildCache.get(k);if(b)return b;
  const cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),z={};
  cells.forEach((c,i)=>{z[c]=(z[c]||0)+1;x.fillStyle=cellCol(K[c],m,bee);x.fillRect(i%N,Math.floor(i/N),1,1)});
  b={cv,z,c:cellCol(dominant(z,m),m,bee)};
  if(bildCache.size>3000)bildCache.clear();
  bildCache.set(k,b);return b;
}
// Garten einer Zelle: gepflanzt, sonst aus dem Szenario, null = frei
function zellGarten(F,i,j,c){const id=parzId(F.ci*8+i,F.ri*8+j),g=planted[id];return g?{key:id+g.t,cells:g.cells}:simBelegt(F.ci*8+i,F.ri*8+j)?beispiel(F.ci*8+i,F.ri*8+j):null}
// Eine Farbe für das ganze Feld: alle Pflanzfelder seiner belegten Parzellen zusammengezählt (mindestens eine ist immer belegt)
const feldCache=new Map();let feldStand='';
function feldFarbe(F,m,bee){
  const st=Object.values(planted).map(g=>g.p+g.t).join();if(st!==feldStand){feldStand=st;feldCache.clear()}
  const k=F.ci+','+F.ri;let z=feldCache.get(k);
  if(!z){z={};for(const[i,j,c]of F.z){const t=zellGarten(F,i,j,c);if(t)for(const p of t.cells)z[p]=(z[p]||0)+1}feldCache.set(k,z)}
  return cellCol(dominant(z,m),m,bee);
}

function karte(cv,o){
  const S=RA.s,T={k:.3,cx:1800,cy:1600,w:0,h:0,hov:null,an:0,init:false,ganz:true};
  const maxK=24,px=(X,Y)=>[(X-T.cx)*T.k+T.w/2,(Y-T.cy)*T.k+T.h/2],welt=(x,y)=>[(x-T.w/2)/T.k+T.cx,(y-T.h/2)/T.k+T.cy];
  // ganzes Gelände in den freien Bereich der Fläche einpassen (o.rand: verdeckte Ränder in Pixeln)
  const ziel=()=>{const r=(o.rand&&o.rand(T.w,T.h))||{l:10,r:10,o:10,u:10},[x0,y0,x1,y1]=RA.box;const k=Math.min((T.w-r.l-r.r)/(x1-x0),(T.h-r.o-r.u)/(y1-y0));return{k,cx:(x0+x1)/2-(r.l-r.r)/2/k,cy:(y0+y1)/2-(r.o-r.u)/2/k}};
  const klemm=()=>{const z=ziel();T.k=Math.max(z.k*.55,Math.min(maxK,T.k));T.cx=Math.max(RA.box[0]-900,Math.min(RA.box[2]+300,T.cx));T.cy=Math.max(RA.box[1]-100,Math.min(RA.box[3]+100,T.cy))};
  function ganz(sanft){const z=ziel();sanft?fahr(z):(Object.assign(T,z),soon());T.ganz=true}
  function zu(id,k,sanft){const p=parz(id);if(!p)return;const z={cx:p.x,cy:p.y,k:k||T.k};if(sanft)fahr(z);else{Object.assign(T,z);T.init=true;T.ganz=false;soon()}}
  function fahr(z){T.ganz=false;
    cancelAnimationFrame(T.an);if(matchMedia('(prefers-reduced-motion: reduce)').matches){Object.assign(T,z);klemm();draw();return}
    const a={k:T.k,cx:T.cx,cy:T.cy},t0=performance.now();
    const f=t=>{const e=Math.min(1,Math.max(0,(t-t0)/450)),q=1-(1-e)**3;T.k=a.k*(z.k/a.k)**q;const s=z.k===a.k?q:(1/a.k-1/T.k)/(1/a.k-1/z.k);T.cx=a.cx+(z.cx-a.cx)*s;T.cy=a.cy+(z.cy-a.cy)*s;klemm();draw();if(e<1)T.an=requestAnimationFrame(f)};
    T.an=requestAnimationFrame(f);
  }
  function zoomAn(x,y,f){T.ganz=false;const[a,b]=welt(x,y);T.k*=f;klemm();T.cx=a-(x-T.w/2)/T.k;T.cy=b-(y-T.h/2)/T.k;klemm();soon()}
  function zoom(f){fahr({k:Math.min(maxK,T.k*f),cx:T.cx,cy:T.cy})}
  let raf=0;const soon=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};

  function draw(){
    const r=cv.getBoundingClientRect();if(r.width<20||r.height<20)return;
    const[x,w,h]=fit(cv),neu=T.w!==w||T.h!==h,d=cv.width/w;T.w=w;T.h=h;
    if(!T.init||(neu&&T.ganz)){Object.assign(T,ziel());T.init=true}else if(neu)klemm();
    const k=T.k,m=o.m?o.m():0,bee=o.bee?o.bee():false,sel=o.sel?o.sel():null,voll=o.bild?o.bild():false;
    const f={};['--k-grund','--k-haus','--k-weg','--k-bahn','--lila','--plum','--bg','--ink','--k-frei','--k-feld',...LP_EBENEN.map(e=>e[1])].forEach(v=>f[v]=css(v));
    x.fillStyle=f['--k-grund'];x.fillRect(0,0,w,h);
    // Lageplan (Koordinaten in Metern)
    x.setTransform(d*k,0,0,d*k,d*(w/2-T.cx*k),d*(h/2-T.cy*k));x.lineJoin='round';
    for(const[e,c]of LP_EBENEN){x.fillStyle=f[c];x.fill(lpPfad(e),'evenodd')}
    x.strokeStyle=f['--k-weg'];x.lineWidth=7;x.stroke(lpPfad('wege'));x.lineWidth=16;x.stroke(lpPfad('strassen'));
    x.strokeStyle=f['--k-bahn'];x.lineWidth=14;x.stroke(lpPfad('rollbahn'));x.lineWidth=44;x.stroke(lpPfad('landebahn'));
    x.strokeStyle=f['--k-weg'];x.lineWidth=4;x.setLineDash([50,40]);x.stroke(lpPfad('landebahn'));x.setLineDash([]);
    x.fillStyle=f['--k-haus'];x.fill(lpPfad('haus'));
    // Schleier über allem außerhalb der Grenze, damit das Gelände hervortritt
    const au=new Path2D();au.rect(-9000,-9000,24000,24000);au.addPath(lpPfad('grenze'));x.globalAlpha=.65;x.fillStyle=f['--bg'];x.fill(au,'evenodd');x.globalAlpha=1;
    x.setTransform(d,0,0,d,0,0);
    // Parzellen
    const z=S*k,g=4*k,[L,O]=welt(0,0),[Re,U]=welt(w,h),einzeln=z>=7;
    x.imageSmoothingEnabled=false;
    for(const F of RA.felder){
      if(F.x>Re||F.x+48<L||F.y>U||F.y+48<O)continue;
      const[fx,fy]=px(F.x,F.y);
      if(!einzeln){ // Stufe 1: das ganze Feld in einer Farbe, mit schmaler Fuge
        const fu=Math.max(1,48*k*.07);x.fillStyle=voll?feldFarbe(F,m,bee):f['--k-feld'];
        if(F.n===64){x.fillRect(fx+fu/2,fy+fu/2,48*k-fu,48*k-fu);if(voll){x.strokeStyle='rgba(31,26,46,.22)';x.lineWidth=.75;x.strokeRect(fx+fu/2,fy+fu/2,48*k-fu,48*k-fu)}}
        else{x.save();x.beginPath();x.rect(fx+fu/2,fy+fu/2,48*k-fu,48*k-fu);x.clip();x.beginPath();for(const[i,j]of F.z){const X=Math.round((fx+i*z)*d)/d,Y=Math.round((fy+j*z)*d)/d;x.rect(X,Y,Math.round((fx+(i+1)*z)*d)/d-X,Math.round((fy+(j+1)*z)*d)/d-Y)}x.fill();x.restore()}
        continue;
      }
      x.fillStyle=f['--bg'];for(const[i,j]of F.z)x.fillRect(fx+i*z,fy+j*z,z+.5,z+.5);
      for(const[i,j,c]of F.z){
        const X=fx+i*z,Y=fy+j*z;
        if(X>w||Y>h||X+z<0||Y+z<0)continue;
        const a=X+k,b=Y+k;
        const t=voll?zellGarten(F,i,j,c):null;
        if(t){const q=gartenBild(t.key,t.cells,m,bee);
          if(g>=15){x.drawImage(q.cv,a,b,g,g);if(g>=48){x.strokeStyle='rgba(31,26,46,.18)';x.lineWidth=1;x.beginPath();for(let e=0;e<=8;e++){const s=g*e/8;x.moveTo(a+s,b);x.lineTo(a+s,b+g);x.moveTo(a,b+s);x.lineTo(a+g,b+s)}x.stroke()}} // Stufe 3
          else{x.fillStyle=q.c;x.fillRect(a,b,g,g)} // Stufe 2
          x.strokeStyle='rgba(31,26,46,.22)';x.lineWidth=.75;x.strokeRect(a,b,g,g)}
        else{ // frei: helle Fläche mit lila Rand, nah dran mit einem Plus
          const l=Math.max(1,Math.min(2.5,g*.07));x.fillStyle=f['--k-frei'];x.fillRect(a,b,g,g);x.strokeStyle=f['--lila'];x.lineWidth=l;x.strokeRect(a+l/2,b+l/2,g-l,g-l);
          if(g>=12){const e=g*.2,X0=a+g/2,Y0=b+g/2;x.strokeStyle=f['--plum'];x.lineWidth=Math.max(1.2,g*.06);x.beginPath();x.moveTo(X0-e,Y0);x.lineTo(X0+e,Y0);x.moveTo(X0,Y0-e);x.lineTo(X0,Y0+e);x.stroke()}}
      }
    }
    // Grenze des Fliegerhorsts (OpenStreetMap), gestrichelt mit heller Kontur
    x.save();x.translate(w/2-T.cx*k,h/2-T.cy*k);const gr=new Path2D();gr.addPath(lpPfad('grenze'),new DOMMatrix([k,0,0,k,0,0]));
    x.lineCap='butt';x.strokeStyle=f['--bg'];x.lineWidth=w<700?4:6;x.stroke(gr);x.strokeStyle=f['--ink'];x.lineWidth=w<700?1.8:2.5;x.setLineDash(w<700?[7,4]:[12,7]);x.stroke(gr);x.restore();
    // Von Menschen gepflanzte Gärten: aus der Ferne mindestens 9 Pixel groß, damit man sie findet
    for(const id in planted){const p=parz(id);if(!p)continue;const[X,Y]=px(p.x,p.y),q=Math.max(9,g),t=planted[id];if(X<-q||Y<-q||X>w+q||Y>h+q)continue;
      x.fillStyle=f['--bg'];x.fillRect(X-q/2-3,Y-q/2-3,q+6,q+6);x.drawImage(gartenBild(id+t.t,t.cells,m,bee).cv,X-q/2,Y-q/2,q,q);x.strokeStyle=f['--plum'];x.lineWidth=2;x.strokeRect(X-q/2-1,Y-q/2-1,q+2,q+2)}
    const rahmen=(id,c,b)=>{const p=id&&parz(id);if(!p)return;const[X,Y]=px(p.x,p.y),q=Math.max(10,g)+b*2;x.strokeStyle=f['--bg'];x.lineWidth=b+3;x.strokeRect(X-q/2,Y-q/2,q,q);x.strokeStyle=c;x.lineWidth=b;x.strokeRect(X-q/2,Y-q/2,q,q)};
    if(einzeln)rahmen(T.hov,f['--lila'],3);rahmen(sel,f['--plum'],4);
    // Beschriftung
    if(!o.klein&&k<2.5){x.font=`600 ${w<700?12:14}px Inter, Arial, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
      for(const[t,X,Y]of[['Alexanderheide',2780,1120],['Solarpark',2080,1120]]){const[a,b]=px(X,Y);x.strokeStyle=f['--bg'];x.lineWidth=4;x.strokeText(t,a,b);x.fillStyle=f['--ink'];x.fillText(t,a,b)}}
    if(o.massstab)o.massstab(k);
  }

  // Freie Parzelle an einer Bildschirmstelle; im Weg zwischen zwei Gärten zählt die Zelle, zu der er gehört
  function treffer(x,y){const[X,Y]=welt(x,y);return parzAn(X,Y)}
  const stelle=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  const zeiger=new Map();let weg=0,ab=0;
  cv.addEventListener('pointerdown',e=>{cancelAnimationFrame(T.an);if(!zeiger.size)weg=0;zeiger.set(e.pointerId,stelle(e));cv.setPointerCapture(e.pointerId);ab=0});
  cv.addEventListener('pointermove',e=>{
    const p=stelle(e),v=zeiger.get(e.pointerId);
    if(!v){const id=S*T.k>=7?treffer(...p):null;if(id!==T.hov){T.hov=id;cv.style.cursor=id?'pointer':'grab';soon()}return}
    zeiger.set(e.pointerId,p);
    if(zeiger.size===1){weg+=Math.hypot(p[0]-v[0],p[1]-v[1]);if(weg<5)return;T.ganz=false;T.cx-=(p[0]-v[0])/T.k;T.cy-=(p[1]-v[1])/T.k;klemm();soon();cv.style.cursor='grabbing'}
    else{weg=99;const[a,b]=[...zeiger.values()],D=Math.hypot(a[0]-b[0],a[1]-b[1]);if(ab)zoomAn((a[0]+b[0])/2,(a[1]+b[1])/2,D/ab);ab=D}
  });
  const los=e=>{
    if(!zeiger.delete(e.pointerId))return;ab=0;cv.style.cursor='grab';
    if(e.type==='pointercancel'||zeiger.size||weg>=5)return;
    const p=stelle(e);
    if(S*T.k<14){const[X,Y]=welt(...p),id=parzNahe(X,Y,16/T.k+6),q=id&&parz(id);if(!q){if(o.wahl)o.wahl(null);soon();return}const r=o.rand?o.rand(T.w,T.h):{l:0,r:0};fahr({k:4.5,cx:q.x-(r.l-r.r)/2/4.5,cy:q.y});if(o.naeher)o.naeher();return}
    const id=treffer(...p);if(o.wahl)o.wahl(id);soon();
  };
  cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',los);
  cv.addEventListener('pointerleave',()=>{if(T.hov){T.hov=null;soon()}});
  cv.addEventListener('wheel',e=>{if(!o.rad&&!e.ctrlKey)return;e.preventDefault();cancelAnimationFrame(T.an);zoomAn(...stelle(e),Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0022))},{passive:false});
  cv.addEventListener('keydown',e=>{const s=60/T.k,a={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];
    if(a){T.cx+=a[0];T.cy+=a[1];klemm();soon()}else if(e.key==='+')zoom(1.6);else if(e.key==='-')zoom(1/1.6);else if(e.key==='Enter'){const id=parzNahe(T.cx,T.cy,200);if(S*T.k<14)fahr({k:5,cx:T.cx,cy:T.cy});else if(id&&o.wahl){o.wahl(id);soon()}}else return;e.preventDefault()});
  // Zoom-Knöpfe
  const b=document.createElement('div');b.className='kzoom';
  b.innerHTML='<button type="button" aria-label="Vergrößern">+</button><button type="button" aria-label="Verkleinern">−</button><button type="button" class="ganz" aria-label="Ganzen Fliegerhorst zeigen">⤢</button>';
  cv.after(b);const[p1,p2,p3]=b.children;p1.onclick=()=>zoom(2);p2.onclick=()=>zoom(.5);p3.onclick=()=>ganz(true);
  cv.tabIndex=0;cv.style.touchAction='none';cv.style.cursor='grab';
  // nah: wie weit über die Gesamtansicht hinaus gezoomt ist (1 = ganzes Gelände)
  const nah=()=>T.k/ziel().k;
  return{draw,ganz,zu,zoom,nah};
}
