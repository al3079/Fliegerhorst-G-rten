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
  for(let i=0;i<N;i++){x.fillText(String.fromCharCode(97+i),pad+s*(i+.5),pad*.5);x.fillText(String(i+1),pad*.45,pad+s*(i+.5))}
  if(!o.mini)x.fillText('N ↑',pad*.45,pad*.5);
  x.font=`500 ${Math.max(11,Math.min(17,s*.28))}px Inter, Arial, sans-serif`;
  for(let i=0;i<N*N;i++){
    const p=K[cells[i]],X=pad+(i%N)*s,Y=pad+Math.floor(i/N)*s,c=cellCol(p,0,bee);
    x.fillStyle=c;x.fillRect(X,Y,s+.5,s+.5);if(!p)continue;
    const v=rgb(c);x.fillStyle=.3*v[0]+.59*v[1]+.11*v[2]>.52?'#1f1a2e':'#ffffff';x.fillText(String(p.nr),X+s/2,Y+s/2+1);
  }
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
function drawScene(cv,cells,o){
  if(cv.getBoundingClientRect().width<50)return;
  const[x,w,h]=fit(cv);const n=N,D0=n*1.05,F=.92*w*D0/n,hor=h*.06,kf=F/D0,camH=(.93*h-hor)/kf;
  const P3=(X,Y,Z)=>{const k=F/(Z+D0);return[w/2+(X-n/2)*k,hor+(camH-Y)*k,k]};
  const soil={s:'#e6dbc1',l:'#b49a7a',f:'#8f8170'}[o.soil||'s'];
  const q=[P3(0,0,n),P3(n,0,n),P3(n,0,0),P3(0,0,0)],lip=kf*.18;
  x.fillStyle=o.bee?'#7d8aa3':'#bdb6cc';x.beginPath();x.moveTo(q[3][0],q[3][1]);x.lineTo(q[2][0],q[2][1]);x.lineTo(q[2][0],q[2][1]+lip);x.lineTo(q[3][0],q[3][1]+lip);x.closePath();x.fill();
  x.fillStyle=C(soil,o.bee);x.beginPath();q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();
  const winter=o.m<=2||o.m>=11,items=[];
  for(let y=0;y<n;y++)for(let X=0;X<n;X++){
    const p=K[cells[y*n+X]];if(!p)continue;const R=rng((y*n+X)*733+5),Z0=n-y-1;
    if(!winter&&p.t!=='gras')for(let j=0;j<4;j++)items.push({f:1,p,X:X+.1+R()*.8,Z:Z0+.1+R()*.8,r:.16+R()*.1});
    const cnt=p.t==='gras'?3:p.h>80?3:p.h>35?5:7;
    for(let j=0;j<cnt;j++)items.push({p,X:X+.08+R()*.84,Z:Z0+.08+R()*.84,R:rng((y*n+X)*97+j*13+1),hj:.8+R()*.35});
  }
  items.sort((a,b)=>b.Z-a.Z);
  for(const it of items){const[sx,sy,k]=P3(it.X,0,it.Z);
    if(it.f){x.fillStyle=C(mix(it.p.leaf,'#000000',.1),o.bee);x.beginPath();x.ellipse(sx,sy-k*it.r*.35,k*it.r,k*it.r*.45,0,0,7);x.fill();continue}
    sprite(x,sx,sy,it.p.h/50*k*it.hj,k,it.p,o.m,o.bee,it.R)}
  x.strokeStyle=o.bee?'#9fe0ff':'#c9b6ff';x.lineWidth=3;x.shadowColor='#B49CFC';x.shadowBlur=12;x.beginPath();x.moveTo(q[3][0],q[3][1]);x.lineTo(q[2][0],q[2][1]);x.stroke();x.shadowBlur=0;
}
