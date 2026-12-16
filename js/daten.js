// Fliegerhorst Gärten – Daten: Bestäubergruppen, Pflanzenpalette, Parzellen und Standortzonen von Areal D
// Klassisches Skript ohne Build: Variablen sind global und werden von den folgenden Dateien genutzt.
// Reihenfolge in index.html: hilfen → daten → algorithmus → zeichnen → speicher → app

const MON=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const MONL=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const GR=[{n:'Wildbienen',c:'#7a5cf0',d:'Mehr als die Hälfte der Arten steht auf der Roten Liste, fast die Hälfte nistet im Boden – offene Sandstellen sind deshalb wertvoll. Manche sammeln Pollen nur an einer Pflanzengattung.'},{n:'Hummeln',c:'#4E3D80',d:'Kräftig und pelzig, schon bei Kühle unterwegs. Mit langem Rüssel erreichen sie Nektar in Lippen- und Glockenblüten.'},{n:'Schmetterlinge',c:'#d0569b',d:'Sehr lange Rüssel für tiefe Röhren wie bei Nelken und Flockenblumen. Ihre Raupen brauchen eigene Futterpflanzen.'},{n:'Schwebfliegen',c:'#d99a0b',d:'Kurze Mundwerkzeuge: Sie lieben offene, flache Blüten wie Dolden und Körbchen. Ihre Larven fressen Blattläuse.'}];
const SUN={S:'sonnig',H:'halbschattig',T:'schattig'},SOIL={s:'sandig & mager',l:'lehmig',f:'feucht'};
const FORM={korb:'Körbchen',schale:'Schale',nelke:'Nelke',dolde:'Dolde',koepfchen:'Köpfchen',glocke:'Glocke',lippe:'Lippenblüte',aehre:'Ähre',schmetterling:'Schmetterlingsblüte',heide:'Heideblüte',gras:'Gras'};
// k, Name, Latein, von, bis, Höhe cm, Farbe, Farbe 2, Licht, Boden, Form, [Wildbienen, Hummeln, Falter, Schwebfliegen], Spezialistin, heimisch, Alexanderheide, Winterstand, UV-Saftmal, Notiz
const RAW=[
['ne','Gewöhnlicher Natternkopf','Echium vulgare',5,9,80,'#4766d8','#e06aa4','S','sl','aehre',[3,3,2,1],'Natternkopf-Mauerbiene (Osmia adunca)',1,0,1,0,'Wildpflanze des Jahres 2026. Blüht wochenlang und liefert viel Pollen.'],
['wi','Wiesen-Witwenblume','Knautia arvensis',6,9,60,'#a68ad8','#cdbcf0','S','sl','koepfchen',[3,2,3,2],'Knautien-Sandbiene (Andrena hattorfiana)',1,0,1,0,'Ein Magnet für Tagfalter und Wildbienen.'],
['rg','Rundblättrige Glockenblume','Campanula rotundifolia',6,9,30,'#7f8ff0','','SH','sl','glocke',[3,1,1,1],'Glockenblumen-Scherenbiene (Chelostoma rapunculi)',1,0,0,0,'Zart, aber zäh: wächst auch auf magerem Sand.'],
['pg','Pfirsichblättrige Glockenblume','Campanula persicifolia',6,8,80,'#9fb2f5','','SH','l','glocke',[3,2,0,1],'Glockenblumen-Sägehornbiene (Melitta haemorrhoidalis)',1,0,0,0,'In den großen Glocken übernachten Scherenbienen-Männchen.'],
['ws','Wiesen-Salbei','Salvia pratensis',5,8,50,'#5b4fd0','','S','l','lippe',[2,3,1,0],'',1,0,0,0,'Ein Hebelmechanismus pudert Hummeln den Rücken mit Pollen ein.'],
['sg','Gewöhnliche Schafgarbe','Achillea millefolium',6,10,50,'#f3efe6','#e2d6b8','S','sl','dolde',[3,1,2,3],'Buckel-Seidenbiene (Colletes daviesanus)',1,0,1,0,'Flache Blütenstände sind Landeplätze für Schwebfliegen.'],
['rf','Rainfarn','Tanacetum vulgare',7,9,100,'#f0c21c','','S','sl','dolde',[2,1,1,3],'Rainfarn-Maskenbiene (Hylaeus nigritus)',1,0,1,0,'Goldene Knöpfe bis in den Herbst; die Stängel bleiben über den Winter stehen.'],
['wf','Wiesen-Flockenblume','Centaurea jacea',6,10,60,'#b04fc4','','S','sl','korb',[3,3,3,1],'',1,0,1,0,'Eine der besten Nektarpflanzen für Tagfalter und Hummeln.'],
['hk','Gewöhnlicher Hornklee','Lotus corniculatus',5,9,20,'#f4be1e','#e0702a','S','sl','schmetterling',[3,2,2,0],'',1,0,0,0,'Raupenfutter für Bläulinge; nur kräftige Bienen öffnen die Blüte.'],
['hn','Heide-Nelke','Dianthus deltoides',6,9,20,'#e0386f','','S','s','nelke',[0,0,3,1],'',1,1,0,0,'Wächst wild in der Alexanderheide auf dem Fliegerhorst.'],
['kn','Kartäuser-Nelke','Dianthus carthusianorum',6,9,40,'#c41e6a','','S','s','nelke',[0,0,3,0],'',1,1,0,0,'Lange Kelchröhre: Nur Falter erreichen den Nektar.'],
['hs','Hasen-Klee','Trifolium arvense',6,9,20,'#e6c4cf','','S','s','koepfchen',[2,2,1,0],'',1,1,0,0,'Flauschige Köpfchen auf Sandmagerrasen, typisch für die Alexanderheide.'],
['sf','Silber-Fingerkraut','Potentilla argentea',6,9,25,'#f2e070','','S','s','schale',[2,0,0,2],'',1,1,0,1,'Silbrige Blätter schützen vor Hitze und Trockenheit.'],
['mp','Scharfer Mauerpfeffer','Sedum acre',6,7,8,'#f6d21e','','S','s','schale',[2,1,1,2],'',1,1,0,0,'Wächst sogar auf Resten alter Betonflächen.'],
['lk','Echtes Labkraut','Galium verum',6,9,50,'#f0d64a','','S','s','dolde',[1,0,2,2],'',1,1,0,0,'Duftet nach Honig; Raupen des Taubenschwänzchens fressen daran.'],
['bh','Besenheide','Calluna vulgaris',8,10,40,'#c98ad2','','S','s','heide',[3,2,2,1],'Heidekraut-Seidenbiene (Colletes succinctus)',1,0,1,0,'Die späte Heideblüte erinnert an den alten Namen Alexanderheide.'],
['th','Sand-Thymian','Thymus serpyllum',6,9,8,'#b46fc8','','S','s','lippe',[2,2,3,1],'',1,0,0,0,'Duftende Polster für sonnige, sandige Ränder.'],
['sd','Berg-Sandglöckchen','Jasione montana',6,8,30,'#7e98e8','','S','s','koepfchen',[3,1,2,1],'',1,0,0,0,'Typisch für Sandböden im Nordwesten.'],
['wm','Wilde Möhre','Daucus carota',6,9,80,'#f5f2ea','#6a2a3a','S','sl','dolde',[2,0,2,3],'',1,0,1,0,'Raupenfutter des Schwalbenschwanzes; Samenstände bleiben im Winter.'],
['wg','Gewöhnliche Wegwarte','Cichorium intybus',7,9,100,'#7ea6f2','','S','sl','korb',[2,1,0,2],'',1,0,0,0,'Öffnet ihre Blüten nur am Vormittag.'],
['mg','Margerite','Leucanthemum vulgare',5,8,60,'#ffffff','#f2c21a','S','l','korb',[2,1,2,3],'',1,0,0,0,'Klassiker der Blumenwiese, beliebt bei Schwebfliegen und Käfern.'],
['fk','Färber-Kamille','Cota tinctoria',6,9,50,'#f2c62a','#e0a010','S','s','korb',[3,1,1,3],'',1,0,0,0,'Leuchtend gelb und sehr trockenheitsfest.'],
['do','Gewöhnlicher Dost','Origanum vulgare',7,9,50,'#c97bbd','','S','sl','dolde',[2,2,3,2],'',1,0,1,0,'Wilder Oregano: ein Festmahl für Tagfalter.'],
['bw','Blutweiderich','Lythrum salicaria',6,9,120,'#c8378e','','SH','f','aehre',[3,3,2,1],'Blutweiderich-Sägehornbiene (Melitta nigricans)',1,0,1,0,'Für feuchte Senken und Grabenränder.'],
['wd','Wasserdost','Eupatorium cannabinum',7,9,150,'#d59abc','','SH','f','dolde',[1,2,3,2],'',1,0,1,0,'Tankstelle für Falter im Spätsommer.'],
['gw','Gewöhnlicher Gilbweiderich','Lysimachia vulgaris',6,8,100,'#f2c92a','','SH','f','schale',[2,0,0,1],'Schenkelbiene (Macropis europaea)',1,0,0,0,'Bietet Blütenöl statt Nektar – nur Spezialistinnen sammeln es.'],
['ms','Echtes Mädesüß','Filipendula ulmaria',6,8,120,'#f4ead0','','SH','f','dolde',[1,1,0,2],'',1,0,1,0,'Duftet nach Honig, bietet aber nur Pollen.'],
['gu','Kriechender Günsel','Ajuga reptans',4,6,15,'#4656cf','','HT','lf','lippe',[2,3,1,0],'',1,0,0,0,'Früher Nektar für Hummelköniginnen im Halbschatten.'],
['lu','Echtes Lungenkraut','Pulmonaria officinalis',3,5,25,'#9a6fd6','#e27ab0','HT','l','glocke',[2,3,1,0],'',1,0,0,0,'Blüten wechseln von Rosa zu Blau; erste Nahrung für Pelzbienen und Hummeln.'],
['tn','Gefleckte Taubnessel','Lamium maculatum',4,9,30,'#c76cae','','HT','lf','lippe',[2,3,1,0],'',1,0,0,0,'Blüht im Schatten fast das ganze Jahr.'],
['hl','Huflattich','Tussilago farfara',3,4,15,'#f6c91c','#e8a50c','S','sl','korb',[2,0,1,2],'',1,0,0,0,'Einer der ersten Blüher; besiedelt offene, gestörte Böden.'],
['sb','Wiesen-Schlüsselblume','Primula veris',4,5,20,'#f5cf3a','#e08a1a','SH','l','glocke',[1,2,2,0],'',1,0,0,0,'Frühe Nahrung für Hummeln und Zitronenfalter.'],
['mm','Moschus-Malve','Malva moschata',6,9,50,'#f0b4cf','','S','sl','schale',[3,2,1,1],'',1,0,0,0,'Große offene Schalen mit viel Pollen.'],
['jk','Echtes Johanniskraut','Hypericum perforatum',6,8,60,'#f3c418','','S','sl','schale',[2,0,0,2],'',1,0,1,0,'Pollenblume ohne Nektar, wichtig für Schwebfliegen.'],
['ba','Berg-Aster','Aster amellus',8,10,50,'#9a8af0','#f2c21a','S','l','korb',[2,1,3,2],'',1,0,0,0,'Später Blüher: Nahrung, wenn sonst wenig blüht.'],
['fh','Roter Fingerhut','Digitalis purpurea',6,7,120,'#c766b2','#f4e6f2','HT','sl','glocke',[1,3,0,0],'',1,0,0,0,'Hummeln krabbeln ganz in die Blütenröhre. Giftig.'],
['ak','Gewöhnliche Akelei','Aquilegia vulgaris',5,6,50,'#6a5fc8','','HT','l','glocke',[1,3,0,0],'',1,0,0,0,'Lange Sporne: Nektar für langrüsselige Hummeln.'],
['wz','Wald-Ziest','Stachys sylvatica',6,9,70,'#a8326e','','HT','lf','lippe',[2,3,0,0],'',1,0,0,0,'Unauffällig, aber eine sichere Hummelweide im Schatten.'],
['sh','Purpur-Sonnenhut','Echinacea purpurea',7,9,90,'#e46aa8','#c8641e','S','l','korb',[1,2,3,1],'',0,0,1,0,'Aus Nordamerika, nicht invasiv; die Samenstände füttern im Winter Vögel.'],
['rb','Gewöhnlicher Sonnenhut','Rudbeckia fulgida',8,10,60,'#f2a516','#3a2414','SH','lf','korb',[1,1,2,2],'',0,0,1,1,'Aus Nordamerika; zeigt Bienen ein UV-Saftmal.'],
['sz','Silbergras','Corynephorus canescens',6,7,25,'#c9cfc8','','S','s','gras',[0,0,0,0],'',1,0,1,0,'Pioniergras der Binnendünen; offene Stellen dazwischen sind Nistplätze für Sandbienen.'],
['fo','Schaf-Schwingel','Festuca ovina',5,6,25,'#b9c4b2','','S','sl','gras',[0,0,0,0],'',1,0,1,0,'Feine Horste geben Struktur und Deckung.'],
['rs','Rasen-Schmiele','Deschampsia cespitosa',6,8,70,'#d6cc94','','SH','lf','gras',[0,0,0,0],'',1,0,1,0,'Dichte Horste, in denen Insekten überwintern.']
];
const LEAVES=['#5d8c44','#6c9b4e','#557f3e','#77a458','#4f7a47','#6a9256'];
const P=RAW.map(a=>({k:a[0],n:a[1],l:a[2],b0:a[3],b1:a[4],h:a[5],c:a[6],c2:a[7],s:a[8],bo:a[9],t:a[10],p:a[11],sp:a[12],nat:a[13],lok:a[14],w:a[15],uv:a[16],x:a[17]}));
const K=Object.fromEntries(P.map(p=>[p.k,p]));
P.forEach(p=>{p.leaf=p.t==='gras'?'#94a98d':LEAVES[hash(p.k)%LEAVES.length]});

const blooms=(p,m)=>m>=p.b0&&m<=p.b1;
const val=p=>p.p[0]+p.p[1]+p.p[2]+p.p[3]+(p.sp?2:0);

// ---------- Parzellen ----------
const N=8,COLS='ABCDEFGHIJKLMN'.split(''),ROWS=8;
function zone(ci,ri){
  if(ri===0)return{sun:'H',soil:'l',z:'Nordrand am Hangar'};
  if(ri>=4&&ci>=11)return{sun:'S',soil:'f',z:'Senke am Graben'};
  if(ri===7&&ci<=2)return{sun:'T',soil:'l',z:'Baumgruppe'};
  if(ri>=4)return{sun:'S',soil:'s',z:'Sandfläche an der Rollbahn'};
  return{sun:'S',soil:'l',z:'Alte Rasenfläche'};
}
const PARC=[];COLS.forEach((c,ci)=>{for(let ri=0;ri<ROWS;ri++)PARC.push({id:c+(ri+1),ci,ri,...zone(ci,ri)})});
const PI=Object.fromEntries(PARC.map(p=>[p.id,p]));
