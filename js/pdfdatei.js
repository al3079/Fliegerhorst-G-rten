// Fliegerhorst Gärten – PDF-Datei ohne Druckfenster
// Die Seiten der Pflanzanleitung (HTML aus pdfHtml in app.js) werden im Browser als Bilder gerendert (SVG mit foreignObject → Canvas)
// und direkt zu einer A4-PDF-Datei zusammengesetzt, die heruntergeladen wird. Ohne fremde Bibliothek.
// Jeder <section> beginnt auf einer neuen Seite; zu lange Abschnitte werden zwischen Tabellenzeilen und Absätzen umbrochen.
// Reihenfolge in index.html: … → speicher → pdfdatei → karte → app
const A4={w:794,h:1123,rand:53,skala:2}; // CSS-Pixel bei 96 dpi, 14 mm Rand, doppelte Auflösung für scharfe Schrift
const PDF_ZUSATZ='body{margin:0;width:794px;background:#fff}section{width:794px;padding:53px;background:#fff;break-before:auto}.deck,.werk{height:1123px}';

// Webschriften (Inter, Bebas Neue) als data-URL einbetten, sonst fehlen sie im gerenderten Bild. Nur der Zeichensatz „latin“ (mit Umlauten).
let schriftCss=null;
function schriftenEinbetten(){
  return schriftCss||(schriftCss=(async()=>{try{
    const l=document.querySelector('link[rel=stylesheet][href*="fonts.googleapis"]');if(!l)return'';
    const css=await fetch(l.href).then(r=>r.text()),bl=css.match(/\/\* latin \*\/\s*@font-face\s*\{[^}]*\}/g)||[],cache={};
    const dataUrl=async u=>cache[u]||(cache[u]=fetch(u).then(r=>r.blob()).then(b=>new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})));
    let out='';for(const b of bl){const m=b.match(/url\((https:[^)]+)\)/);if(m)out+=b.replace(/^\/\* latin \*\/\s*/,'').replace(m[1],await dataUrl(m[1]))}
    return out}catch(e){return''}})());
}
const bildLaden=src=>new Promise((ok,nein)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>nein(new Error('Bild nicht ladbar'));i.src=src});
const base64Bytes=d=>{const s=atob(d.slice(d.indexOf(',')+1)),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b};

// HTML → Liste von JPEG-Seiten {jpg, w, h}
async function htmlZuSeiten(html){
  const fonts=await schriftenEinbetten();
  const f=document.createElement('iframe');f.style.cssText=`position:fixed;left:-10000px;top:0;width:${A4.w}px;height:${A4.h}px;border:0`;f.setAttribute('aria-hidden','true');document.body.appendChild(f);
  try{
    const doc=f.contentDocument;doc.open();doc.write(html.replace('</style>',fonts+PDF_ZUSATZ+'</style>'));doc.close();
    await Promise.all([...doc.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})));
    try{await Promise.all(['400 10px Inter','500 10px Inter','600 10px Inter','700 10px Inter','400 10px "Bebas Neue"'].map(s=>doc.fonts.load(s)));await doc.fonts.ready}catch(e){}
    const css=[...doc.querySelectorAll('style')].map(s=>s.textContent).join('\n').replace(/@page\s*\{[^}]*\}/g,'').replace(/(^|[}\s,])body(?=[\s{,])/g,'$1.pdfwurzel');
    const seiten=[];
    for(const sec of doc.querySelectorAll('section')){
      const r0=sec.getBoundingClientRect(),H=Math.ceil(r0.height);
      // mögliche Umbruchstellen: Unterkante von Zeilen, Absätzen, Bildern
      const stellen=[...sec.querySelectorAll('tr,p,li,figure,h2,h3,.rahmen,.schl>span,.legende,.teile,.zahlen,footer')].map(e=>Math.round(e.getBoundingClientRect().bottom-r0.top));
      const schnitte=[];let y0=0,oben=0;
      for(let n=0;n<30;n++){const platz=A4.h-oben;
        if(H-y0<=platz){schnitte.push([y0,H,oben]);break}
        const lim=y0+platz-A4.rand,ok=stellen.filter(b=>b>y0+80&&b<=lim),y1=ok.length?Math.max(...ok):lim;
        schnitte.push([y0,y1,oben]);y0=y1;oben=A4.rand}
      const xhtml=new XMLSerializer().serializeToString(sec);
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${A4.w}" height="${H}"><foreignObject x="0" y="0" width="${A4.w}" height="${H}"><div xmlns="http://www.w3.org/1999/xhtml" class="pdfwurzel" style="width:${A4.w}px"><style><![CDATA[${css}]]></style>${xhtml}</div></foreignObject></svg>`;
      const img=await bildLaden('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));try{await img.decode()}catch(e){}
      const k=A4.skala,gross=document.createElement('canvas');gross.width=A4.w*k;gross.height=H*k;
      const gx=gross.getContext('2d');gx.fillStyle='#fff';gx.fillRect(0,0,gross.width,gross.height);gx.drawImage(img,0,0,gross.width,gross.height);
      for(const[a,b,o]of schnitte){const cv=document.createElement('canvas');cv.width=A4.w*k;cv.height=A4.h*k;const x=cv.getContext('2d');
        x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(gross,0,a*k,gross.width,(b-a)*k,0,o*k,gross.width,(b-a)*k);
        seiten.push({jpg:base64Bytes(cv.toDataURL('image/jpeg',.9)),w:cv.width,h:cv.height})} // wirft SecurityError, falls der Browser das Bild sperrt
    }
    return seiten;
  }finally{f.remove()}
}

// Minimaler PDF-Schreiber: je Seite ein JPEG-Bild über die ganze A4-Seite
function pdfAusSeiten(seiten,titel){
  const enc=new TextEncoder(),teile=[],off=[];let pos=0;
  const add=x=>{const b=typeof x==='string'?enc.encode(x):x;teile.push(b);pos+=b.length};
  const obj=(n,kopf,strom)=>{off[n]=pos;add(`${n} 0 obj\n${kopf}\n`);if(strom){add('stream\n');add(strom);add('\nendstream\n')}add('endobj\n')};
  const utf16=t=>'<FEFF'+[...t].map(c=>{const u=c.charCodeAt(0);return u.toString(16).padStart(4,'0')}).join('').toUpperCase()+'>';
  add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));
  const n=seiten.length,info=3+3*n;
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,`<< /Type /Pages /Kids [${seiten.map((_,i)=>(3+3*i)+' 0 R').join(' ')}] /Count ${n} >>`);
  seiten.forEach((s,i)=>{const p=3+3*i,inh=`q 595.28 0 0 841.89 0 0 cm /Im0 Do Q`;
    obj(p,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${p+2} 0 R >> >> /Contents ${p+1} 0 R >>`);
    obj(p+1,`<< /Length ${inh.length} >>`,enc.encode(inh));
    obj(p+2,`<< /Type /XObject /Subtype /Image /Width ${s.w} /Height ${s.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${s.jpg.length} >>`,s.jpg)});
  obj(info,`<< /Title ${utf16(titel)} /Creator (Fliegerhorstgaerten Oldenburg) >>`);
  const xref=pos;add(`xref\n0 ${info+1}\n0000000000 65535 f \n`+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join(''));
  add(`trailer\n<< /Size ${info+1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(teile,{type:'application/pdf'});
}
function dateiHerunterladen(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
const dateiName=t=>'Fliegerhorstgaerten-Pflanzanleitung-'+(t.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/Ä/g,'Ae').replace(/Ö/g,'Oe').replace(/Ü/g,'Ue').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'Garten')+'.pdf';
