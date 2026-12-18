// Zugangscode vor der Website. Lädt im <head>, vor allem anderen.
// Gespeichert ist nur ein Prüfwert (SHA-256 von "fliegerhorst|" + Code), nie der Code selbst.
// Festlegen oder ändern: im Projektordner in PowerShell  .\zugangscode-setzen.ps1  ausführen.
// Leer = keine Abfrage. Auf dem eigenen Rechner (localhost) wird nie gefragt, damit du ungestört weiterbauen kannst.
// Achtung: Das ist ein Sichtschutz, keine echte Sicherung. Wer den Quelltext liest, kommt auch ohne Code an die Inhalte.
const ZUGANG_HASH='a52afb5ded2b62f02235cdc21e7cd7765d5c37fc323e89a2e98890a1487735ea';
(function(){
  const lokal=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||location.protocol==='file:';
  if(!ZUGANG_HASH||lokal)return;
  // Der Code wird bei jedem Öffnen und Neuladen gefragt, nichts wird gemerkt (alten Merker aus der ersten Fassung löschen)
  try{localStorage.removeItem('fliegerhorst-zugang')}catch(e){}
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()}); // auch beim Zurückblättern neu fragen
  const root=document.documentElement;root.classList.add('gesperrt');
  const st=document.createElement('style');
  st.textContent=`.gesperrt body{overflow:hidden}
#zugang{position:fixed;inset:0;display:grid;place-items:center;padding:16px;background:var(--soft,#f5f1ff);z-index:99}
#zugang form{width:min(380px,100%);background:var(--bg,#fff);border-radius:14px;padding:30px;box-shadow:0 8px 30px rgba(78,61,128,.15)}
#zugang h1{font:400 40px/1.05 'Bebas Neue',Arial,sans-serif;color:var(--plum,#4E3D80);margin:0 0 6px;letter-spacing:.02em}
#zugang p{margin:0 0 18px;color:var(--mut,#615a75)}
#zugang label{display:block;font-weight:600;margin-bottom:6px}
#zugang input{width:100%;min-height:44px;font:16px Inter,Arial,sans-serif;padding:0 12px;border:2px solid var(--line,#e6dffa);border-radius:10px;background:var(--bg,#fff);color:var(--ink,#1f1a2e)}
#zugang input:focus{outline:3px solid var(--lila,#B49CFC);outline-offset:1px}
#zugang button{margin-top:14px;width:100%}
#zugang .fehler{color:#b3261e;min-height:1.5em;margin:10px 0 0}`;
  document.head.appendChild(st);
  const pruefwert=async t=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('fliegerhorst|'+t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
  addEventListener('DOMContentLoaded',()=>{
    const d=document.createElement('div');d.id='zugang';
    d.innerHTML=`<form><h1>Fliegerhorstgärten</h1><p>Diese Seite ist noch in Arbeit. Bitte gib den Zugangscode ein.</p>
<label for="zugangCode">Zugangscode</label><input id="zugangCode" type="password" autocomplete="off" required>
<button class="btn" type="submit">Öffnen</button><p class="fehler" role="alert"></p></form>`;
    document.body.prepend(d);
    const f=d.querySelector('form'),i=d.querySelector('input'),e=d.querySelector('.fehler');i.focus();
    f.addEventListener('submit',async ev=>{ev.preventDefault();
      if(await pruefwert(i.value.trim())===ZUGANG_HASH){
        d.remove();root.classList.remove('gesperrt');dispatchEvent(new Event('resize'))}
      else{e.textContent='Der Code stimmt nicht.';i.select()}});
  });
})();
