// Fliegerhorst Gärten – Zeichnen auf Canvas: Farben und Bienenblick, Pflanzplan, Gartenansicht
// Klassisches Skript ohne Build: Variablen sind global und werden von den folgenden Dateien genutzt.
// Reihenfolge in index.html: hilfen → lageplan → daten → algorithmus → zeichnen → speicher → karte → app

// ---------- Farben ----------
const probe=document.createElement('i');probe.style.display='none';document.body.append(probe);
function css(v){probe.style.color=`var(${v})`;return getComputedStyle(probe).color}
function rgb(h){h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)}
function hex3(r,g,b){return'#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('')}
function beeCol(h){const[r,g,b]=rgb(h);const G=.62*g+.3*r,yel=r>.75&&g>.6&&b<.45,wht=r>.85&&g>.85&&b>.8;const U=yel?.75:wht?.08:.1+.4*b;return hex3(G*1.08,b*.95,U)}
function mix(h,t,a){const x=rgb(h),y=rgb(t);return hex3(x[0]+(y[0]-x[0])*a,x[1]+(y[1]-x[1])*a,x[2]+(y[2]-x[2])*a)}
const C=(h,bee)=>bee?beeCol(h):h;
// Farbe eines Feldes von oben: m=0 zeigt die feste Planfarbe, m=1–12 nur, was in diesem Monat blüht
function cellCol(p,m,bee){
  if(!p)return C('#e7e0cf',bee);
  if(!m||blooms(p,m))return C(p.f,bee);
  return C(m<=2||m>=11?(p.w?'#b39c78':'#ddd5c0'):m===3?'#b5cc9c':'#7fae6a',bee);
}

// ---------- Zeichnen ----------
function fit(cv,hpx){
  const r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);
  const w=Math.max(10,Math.round(r.width)),h=Math.max(10,Math.round(hpx||r.height));
  if(cv.width!==w*d||cv.height!==h*d){cv.width=w*d;cv.height=h*d}
  const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);return[x,w,h];
}
function dot(x,X,Y,r,c){x.fillStyle=c;x.beginPath();x.arc(X,Y,Math.max(.3,r),0,7);x.fill()}
function petals(x,X,Y,r,c,n,wd,rot,sy){x.fillStyle=c;for(let i=0;i<n;i++){const a=rot+i*Math.PI*2/n;x.beginPath();x.ellipse(X+Math.cos(a)*r*.55,Y+Math.sin(a)*r*.55*(sy||1),Math.max(.3,r*.5),Math.max(.3,r*wd*.5),a,0,7);x.fill()}}
// Pflanzplan als Farbraster wie bei Pollinator Pathmaker: jede Pflanze eine Farbe und eine Nummer
function drawPlan(cv,cells,o){
  const r0=cv.getBoundingClientRect();if(r0.width<50)return; // Ansicht ist gerade nicht sichtbar
  const[x,w]=fit(cv,r0.width);
  const pad=Math.max(16,Math.round(w*.055)),s=(w-2*pad)/N,bee=o.bee;
  x.font='13px Inter, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=css('--mut');
  // o.ohneZahl: Kunstwerk ohne Nummern, Beschriftung und Graspunkte · o.nurGras: Grasmatrix, nur die Felder mit Gras als Untersaat
  if(!o.ohneZahl)for(let i=0;i<N;i++){x.fillText(String.fromCharCode(97+i),pad+s*(i+.5),pad*.5);x.fillText(String(i+1),pad*.45,pad+s*(i+.5))}
  if(!o.mini&&!o.ohneZahl)x.fillText('N ↑',pad*.45,pad*.5);
  x.font=`500 ${Math.max(11,Math.min(17,s*.28))}px Inter, Arial, sans-serif`;
  const zw=zweiVon(o.zwei),usG=o.nurGras?untersaat(cells,o.gras,o.zwei):null,tf=c=>{const v=rgb(c);return .3*v[0]+.59*v[1]+.11*v[2]>.52?'#1f1a2e':'#ffffff'},gross=x.font;
  // Raute: Art wächst auf dem Fliegerhorst selbst (lok, belegt in der Alexanderheide), auch im Kunstwerk ohne Zahlen
  const raute=(cx,cy,col)=>{const r=Math.max(3,s*.09);x.beginPath();x.moveTo(cx,cy-r);x.lineTo(cx+r,cy);x.lineTo(cx,cy+r);x.lineTo(cx-r,cy);x.closePath();x.fillStyle=col;x.fill()};
  for(let i=0;i<N*N;i++){
    if(usG){const X=pad+(i%N)*s,Y=pad+Math.floor(i/N)*s,g=K[o.gras],gc=g&&usG[i]?cellCol(g,0,bee):'#f4f1ea';x.fillStyle=gc;x.fillRect(X,Y,s+.5,s+.5);if(g&&usG[i]){x.fillStyle=tf(gc);x.fillText(String(g.nr),X+s/2,Y+s/2+1)}continue}
    const p=K[cells[i]],X=pad+(i%N)*s,Y=pad+Math.floor(i/N)*s,c=cellCol(p,0,bee);
    x.fillStyle=c;x.fillRect(X,Y,s+.5,s+.5);if(!p)continue;
    const p2=K[zw[i]];
    if(!p2){if(!o.ohneZahl){x.fillStyle=tf(c);x.fillText(String(p.nr),X+s/2,Y+s/2+1)}if(p.lok)raute(X+s*.84,Y+s*.84,tf(c));continue}
    // zwei blühende Arten: unteres linkes Dreieck in der Farbe der zweiten Art (wie die Legende bei Pollinator Pathmaker)
    const c2=cellCol(p2,0,bee);x.fillStyle=c2;x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y+s+.5);x.lineTo(X+s+.5,Y+s+.5);x.closePath();x.fill();
    x.font=`500 ${Math.max(9,Math.min(14,s*.22))}px Inter, Arial, sans-serif`;
    if(!o.ohneZahl){x.fillStyle=tf(c);x.fillText(String(p.nr),X+s*.66,Y+s*.36);x.fillStyle=tf(c2);x.fillText(String(p2.nr),X+s*.32,Y+s*.7)}x.font=gross;
    if(p.lok)raute(X+s*.86,Y+s*.6,tf(c));if(p2.lok)raute(X+s*.14,Y+s*.88,tf(c2));
  }
  // Gras als Untersaat: ein grüner Punkt in jedem Feld, unter dem es gesät wird (wie bei Pollinator Pathmaker), oben rechts neben der Nummer
  if(o.gras&&K[o.gras]&&!o.ohneZahl&&!usG){const us=untersaat(cells,o.gras,o.zwei),gc=C('#3f9a3a',bee),r=Math.max(2,s*.065);
    for(let i=0;i<N*N;i++)if(us[i]){const X=pad+(i%N)*s,Y=pad+Math.floor(i/N)*s;
      x.beginPath();x.arc(X+s*.84,Y+s*.16,r*1.1,0,7);x.fillStyle=gc;x.fill()}}
  x.strokeStyle='rgba(31,26,46,.16)';x.lineWidth=1;x.beginPath();
  for(let i=0;i<=N;i++){x.moveTo(pad+i*s,pad);x.lineTo(pad+i*s,pad+N*s);x.moveTo(pad,pad+i*s);x.lineTo(pad+N*s,pad+i*s)}x.stroke();
  if(o.paths&&o.pathList)for(const pp of o.pathList)for(const[c,b]of[['#fff',5],['#1f1a2e',2]]){x.save();x.setLineDash(b===2?[7,6]:[]);x.lineWidth=b;x.strokeStyle=c;x.globalAlpha=.8;x.beginPath();pp.pts.forEach((q,k)=>{const X=pad+q[0]*s,Y=pad+q[1]*s;k?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();x.restore()}
  if(o.hl>=0){x.strokeStyle='#1f1a2e';x.lineWidth=3;x.strokeRect(pad+(o.hl%N)*s+1.5,pad+Math.floor(o.hl/N)*s+1.5,s-3,s-3)}
  return{pad,s};
}
function sprite(x,X,Y,H,s,p,m,bee,R){
  const winter=m<=2||m>=11,bl=blooms(p,m),green=C(p.leaf,bee),dark=C(mix(p.leaf,'#000000',.25),bee);
  if(p.t==='gras'){x.strokeStyle=C(winter?'#c8b98f':p.leaf,bee);x.lineWidth=Math.max(1,s*.02);for(let i=0;i<9;i++){const a=(R()-.5)*1.3;x.beginPath();x.moveTo(X+(R()-.5)*s*.1,Y);x.quadraticCurveTo(X+a*H*.2,Y-H*.6,X+a*H*.55,Y-H*(.7+R()*.3));x.stroke()}if(bl)for(let i=0;i<4;i++)dot(x,X+(R()-.5)*H*.5,Y-H*(.85+R()*.25),s*.035,C(p.c,bee));return}
  if(winter&&!p.w){x.fillStyle=dark;x.beginPath();x.ellipse(X,Y-s*.02,s*.12,s*.04,0,0,7);x.fill();return}
  const hh=(m<p.b0&&!winter)?H*Math.max(.25,Math.min(1,(m-2)/(p.b0-2))):H;
  const sw=(R()-.5)*hh*.2,tx=X+sw,ty=Y-hh;
  x.strokeStyle=winter?C('#8e7a5c',bee):green;x.lineWidth=Math.max(1,s*.035);x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+sw*.2,Y-hh*.5,tx,ty);x.stroke();
  if(!winter){x.fillStyle=green;for(let i=0;i<3;i++){const f=.15+i*.22,lx=X+sw*f*f,ly=Y-hh*f,sd=i%2?1:-1;x.beginPath();x.ellipse(lx+sd*s*.07,ly,s*.1,s*.034,sd*.5,0,7);x.fill()}}
  const r=s*.14,c=C(p.c,bee),c2=C(p.c2||mix(p.c,'#000000',.3),bee);
  if(bl){
    switch(p.t){
      case'korb':petals(x,tx,ty,r*1.3,c,11,.45,0,.45);dot(x,tx,ty-r*.1,r*.42,p.c2?c2:C('#e5b21a',bee));break;
      case'schale':case'nelke':petals(x,tx,ty,r*.9,c,5,.8,R(),.6);dot(x,tx,ty,r*.18,C(mix(p.c,'#000000',.35),bee));break;
      case'dolde':for(let i=0;i<10;i++){const a=Math.PI+i*Math.PI/9;dot(x,tx+Math.cos(a)*r*1.1,ty+Math.sin(a)*r*.6,r*.32,c)}dot(x,tx,ty-r*.2,r*.4,c);break;
      case'koepfchen':dot(x,tx,ty,r*.75,c);dot(x,tx-r*.2,ty-r*.25,r*.25,C(mix(p.c,'#ffffff',.45),bee));break;
      case'glocke':for(let i=0;i<4;i++){const f=i/4,bx=tx-sw*f*.3+(i%2?r*.5:-r*.5),by=ty+hh*.3*f;x.fillStyle=c;x.beginPath();x.moveTo(bx-r*.35,by);x.lineTo(bx+r*.35,by);x.lineTo(bx+r*.5,by+r*.8);x.lineTo(bx-r*.5,by+r*.8);x.closePath();x.fill()}break;
      case'lippe':case'aehre':for(let i=0;i<9;i++){const f=i/8;dot(x,tx-sw*f*.15+(i%2?r*.3:-r*.3),ty+hh*.38*f,r*(.42-.12*(1-f)),i%3?c:c2)}break;
      case'schmetterling':for(let i=0;i<4;i++)dot(x,tx+(i-1.5)*r*.45,ty+(i%2)*r*.3,r*.3,c);break;
      case'heide':for(let i=0;i<12;i++){const f=i/11;dot(x,tx-sw*f*.4+(R()-.5)*r*.8,ty+hh*.5*f,r*.2,c)}break;
    }
  }else if((m>p.b1||winter)&&p.w)dot(x,tx,ty,r*.45,C('#8a6a44',bee));
  else if(!winter)dot(x,tx,ty,r*.3,C(mix(p.leaf,'#ffffff',.25),bee));
}
// Gartenansicht in 3D wie bei Pollinator Pathmaker: Kamera kreist um die Mitte der Parzelle.
// o.cam = {th: Drehung, el: Blickwinkel über dem Boden, d: Abstand in Feldern}. Kleiner Abstand = mitten zwischen den Pflanzen.
const CAM0={th:0,el:.62,d:11.5};
function drawScene(cv,cells,o){
  if(cv.getBoundingClientRect().width<50)return;
  const[x,w,h]=fit(cv),cam=o.cam||CAM0,n=N,c=n/2,f=w*.95,cs=Math.cos(cam.th),sn=Math.sin(cam.th),ce=Math.cos(cam.el),se=Math.sin(cam.el),y0=h*.5+h*.1*ce,NEAR=.35;
  // Welt (X quer, Y hoch, Z in die Tiefe; Z=0 ist die vordere Kante) → Kamera
  const V=(X,Y,Z)=>{const dx=X-c,dz=Z-c,rx=dx*cs-dz*sn,rz=dx*sn+dz*cs;return[rx,Y*ce+rz*se,-Y*se+rz*ce+cam.d]};
  const S=([rx,up,dp])=>{const k=f/dp;return[w/2+rx*k,y0-up*k,k]};
  // Polygon an der vorderen Schnittebene kappen, damit nichts hinter der Kamera gezeichnet wird
  const poly=(pts,col)=>{const v=pts.map(p=>V(...p)),out=[];for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)out.push(a);if(ia!==ib){const t=(NEAR-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR])}}
    if(out.length<3)return;x.fillStyle=col;x.beginPath();out.forEach((p,i)=>{const q=S(p);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();x.fill()};
  const soil={s:'#e6dbc1',l:'#b49a7a',f:'#8f8170'}[o.soil||'s'],L=-.18;
  // Weg rund um die Parzelle und Seitenkanten
  const wg=1;poly([[-wg,L,-wg],[n+wg,L,-wg],[n+wg,L,n+wg],[-wg,L,n+wg]],C('#d9d2e6',o.bee));
  const ec=[[0,0],[n,0],[n,n],[0,n]],sides=[];for(let i=0;i<4;i++){const[a,b]=[ec[i],ec[(i+1)%4]];sides.push({d:V((a[0]+b[0])/2,0,(a[1]+b[1])/2)[2],p:[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],L,b[1]],[a[0],L,a[1]]]})}
  sides.sort((a,b)=>b.d-a.d).forEach(sd=>poly(sd.p,o.bee?'#7d8aa3':'#bdb6cc'));
  poly([[0,0,0],[n,0,0],[n,0,n],[0,0,n]],C(soil,o.bee));
  const winter=o.m<=2||o.m>=11,items=[],zw=zweiVon(o.zwei),us=untersaat(cells,o.gras,zw);
  for(let y=0;y<n;y++)for(let X=0;X<n;X++){
    const p1=K[cells[y*n+X]];if(!p1)continue;const R=rng((y*n+X)*733+5),Z0=n-y-1,p2=K[zw[y*n+X]],pk=j=>p2&&j%2?p2:p1; // zweite Art: jede zweite Pflanze im Feld
    if(!winter&&p1.t!=='gras')for(let j=0;j<4;j++)items.push({f:1,p:pk(j),X:X+.1+R()*.8,Z:Z0+.1+R()*.8,r:.16+R()*.1});
    const cnt=p1.t==='gras'?3:p1.h>80?3:p1.h>35?5:7;
    for(let j=0;j<cnt+(p2?1:0);j++)items.push({p:pk(j),X:X+.08+R()*.84,Z:Z0+.08+R()*.84,R:rng((y*n+X)*97+j*13+1),hj:.8+R()*.35});
    if(us[y*n+X])for(let j=0;j<3;j++)items.push({p:K[o.gras],X:X+.08+R()*.84,Z:Z0+.08+R()*.84,R:rng((y*n+X)*71+j*17+3),hj:.5+R()*.25}); // Untersaat
  }
  for(const it of items)it.v=V(it.X,0,it.Z);
  // Flugbahnen in 3D: gestrichelt auf Höhe der Blüten, Höhe folgt den Pflanzen darunter (1 Einheit = 50 cm).
  // Jeder Strich ist ein eigenes Teil, das mit den Pflanzen nach Tiefe sortiert wird; so verschwindet die Bahn hinter Blüten.
  if(o.paths&&o.pathList)for(const pp of o.pathList){
    const pts=[];pp.pts.forEach((q,i)=>{const a=i>0?pp.pts[i-1]:q,st=Math.max(1,Math.ceil(Math.hypot(q[0]-a[0],q[1]-a[1])/.18));for(let j=i?1:0;j<=st;j++){const t=i?j/st:0;pts.push([a[0]+(q[0]-a[0])*t,a[1]+(q[1]-a[1])*t])}});
    const roh=pts.map(q=>{const p=K[cells[Math.min(n-1,Math.max(0,Math.floor(q[1])))*n+Math.min(n-1,Math.max(0,Math.floor(q[0])))]];return p?Math.max(.5,Math.min(2.6,p.h/50+.15)):.5});
    const hY=roh.map((_,i)=>{let a=0,c=0;for(let j=-4;j<=4;j++){const r=roh[i+j];if(r!==undefined){a+=r;c++}}return a/c});
    for(let i=0;i+1<pts.length;i+=2){const v1=V(pts[i][0],hY[i],n-pts[i][1]),v2=V(pts[i+1][0],hY[i+1],n-pts[i+1][1]);items.push({seg:[v1,v2],v:[0,0,(v1[2]+v2[2])/2-.6]})}
  }
  items.sort((a,b)=>b.v[2]-a.v[2]);
  const dk=Math.max(1.8,w/420);
  for(const it of items){if(it.v[2]<NEAR+.15)continue;
    if(it.seg){const[a1,a2]=it.seg;if(a1[2]<NEAR+.1||a2[2]<NEAR+.1)continue;const p1=S(a1),p2=S(a2),k=(p1[2]+p2[2])/2,lw=Math.min(dk*2.5,Math.max(dk,k*.02));x.lineCap='round';
      x.strokeStyle=o.bee?'#9fe0ff':'#ffffff';x.lineWidth=lw*2.2;x.globalAlpha=.85;x.beginPath();x.moveTo(p1[0],p1[1]);x.lineTo(p2[0],p2[1]);x.stroke();
      x.strokeStyle=o.bee?'#ffffff':'#4E3D80';x.lineWidth=lw;x.globalAlpha=1;x.beginPath();x.moveTo(p1[0],p1[1]);x.lineTo(p2[0],p2[1]);x.stroke();continue}const[sx,sy,k]=S(it.v);if(sx<-k*2||sx>w+k*2||sy<-k*.5)continue;
    if(it.f){x.fillStyle=C(mix(it.p.leaf,'#000000',.1),o.bee);x.beginPath();x.ellipse(sx,sy-k*it.r*.35*se,k*it.r,Math.max(.3,k*it.r*Math.max(.12,se)*.6),0,0,7);x.fill();continue}
    sprite(x,sx,sy,it.p.h/50*k*it.hj*(.55+.45*ce),k,it.p,o.m,o.bee,it.R)}
  if(!o.bee&&imkerAn(cam))imkerBlick(x,w,h,o.t||0); // im Bienenblick kein Imkerschleier
}
// Easter Egg: ganz nah auf Augenhöhe schaut man durch einen Imkerschleier, Bienen fliegen vorbei
const imkerAn=cam=>(cam.el<.45&&cam.d<6.5)||cam.d<4.6; // flach und nah, oder von oben ganz nah
function imkerBlick(x,w,h,t){
  // Bienen zwischen Schleier und Garten
  for(let i=0;i<5;i++){const nah=i<2,s=(nah?.05:.022)*w,bx=w*(.5+.38*Math.sin(t*(.35+i*.11)+i*2.1)),by=h*(.5+.22*Math.sin(t*(.6+i*.17)+i*1.3)+(nah?.05:0)),a=Math.sin(t*(.6+i*.17)+i)*.4,fl=Math.sin(t*40+i)*.5+.5;
    x.save();x.translate(bx,by);x.rotate(a);
    x.fillStyle=`rgba(255,255,255,${.45+.25*fl})`;x.beginPath();x.ellipse(-s*.15,-s*.55,s*.42,s*(.18+.12*fl),-.5,0,7);x.ellipse(s*.2,-s*.55,s*.38,s*(.16+.1*fl),.5,0,7);x.fill();
    x.fillStyle='#e8b23a';x.beginPath();x.ellipse(0,0,s*.62,s*.38,0,0,7);x.fill();
    x.fillStyle='#2a1f12';for(const d of[-.18,.12])x.fillRect(s*d,-s*.36,s*.13,s*.72);x.beginPath();x.arc(s*.6,0,s*.24,0,7);x.fill();x.restore()}
  // feines Netz des Schleiers
  x.save();x.strokeStyle='rgba(25,22,30,.22)';x.lineWidth=1;const g=Math.max(4,w/150);x.beginPath();
  for(let i=-h;i<w+h;i+=g){x.moveTo(i,0);x.lineTo(i+h*.08,h)}for(let j=0;j<h;j+=g){x.moveTo(0,j);x.lineTo(w,j+w*.02)}x.stroke();
  // Rand: dunkler Schleierstoff, oben die Hutkrempe
  const r=x.createRadialGradient(w/2,h*.55,Math.min(w,h)*.25,w/2,h*.55,Math.max(w,h)*.72);r.addColorStop(0,'rgba(20,18,24,0)');r.addColorStop(.65,'rgba(20,18,24,.35)');r.addColorStop(1,'rgba(20,18,24,.85)');x.fillStyle=r;x.fillRect(0,0,w,h);
  x.fillStyle='#e9dcb8';x.beginPath();x.moveTo(0,0);x.lineTo(w,0);x.lineTo(w,h*.04);x.quadraticCurveTo(w/2,h*.2,0,h*.04);x.closePath();x.fill();
  x.strokeStyle='#b9a77a';x.lineWidth=Math.max(2,h*.012);x.beginPath();x.moveTo(0,h*.04);x.quadraticCurveTo(w/2,h*.2,w,h*.04);x.stroke();
  x.fillStyle='rgba(255,255,255,.85)';x.font=`600 ${Math.max(11,w*.016)}px Inter,Arial,sans-serif`;x.textAlign='left';x.fillText('🐝 Imkerblick',w*.025,h-w*.025);x.restore();
}
