// Fliegerhorst Gärten – Daten: Bestäubergruppen, Pflanzenpalette, Parzellen und Standorte auf dem ganzen Fliegerhorst
// Klassisches Skript ohne Build: Variablen sind global und werden von den folgenden Dateien genutzt.
// Reihenfolge in index.html: hilfen → lageplan → daten → algorithmus → zeichnen → speicher → karte → app

const MON=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const MONL=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const GR=[{n:'Wildbienen',c:'#7a5cf0',d:'Mehr als die Hälfte der Arten steht auf der Roten Liste, fast die Hälfte nistet im Boden – offene Sandstellen sind deshalb wertvoll. Manche sammeln Pollen nur an einer Pflanzengattung.'},{n:'Hummeln',c:'#4E3D80',d:'Kräftig und pelzig, schon bei Kühle unterwegs. Mit langem Rüssel erreichen sie Nektar in Lippen- und Glockenblüten.'},{n:'Schmetterlinge',c:'#d0569b',d:'Sehr lange Rüssel für tiefe Röhren wie bei Nelken und Flockenblumen. Ihre Raupen brauchen eigene Futterpflanzen.'},{n:'Schwebfliegen',c:'#d99a0b',d:'Kurze Mundwerkzeuge: Sie lieben offene, flache Blüten wie Dolden und Körbchen. Ihre Larven fressen Blattläuse.'},{n:'Käfer',c:'#d8c07e',d:'Krabbeln über offene Dolden, Körbchen und Schalen und fressen Pollen. Sie suchen Blütenflächen eher zufällig ab, darum helfen ihnen große zusammenhängende Flächen (Terrains).'}];
const SUN={S:'sonnig',H:'halbschattig',T:'schattig'},SOIL={s:'sandig & mager',l:'lehmig',f:'feucht'};
// Standortmerkmale wie bei Pollinator Pathmaker (Boden, pH, Licht, Wind) und dazu die Feuchte
const TEX={K:'Kalk',L:'Lehm',S:'Sand',T:'Ton'},PH={s:'sauer',n:'neutral',a:'alkalisch'},WIND={g:'geschützt',u:'ungeschützt'},FEU={t:'trocken bis frisch',f:'feucht'};
const FORM={korb:'Körbchen',schale:'Schale',nelke:'Nelke',dolde:'Dolde',koepfchen:'Köpfchen',glocke:'Glocke',lippe:'Lippenblüte',aehre:'Ähre',schmetterling:'Schmetterlingsblüte',heide:'Heideblüte',gras:'Gras'};
// k, Name, Latein, von, bis, Höhe cm, Farbe, Farbe 2, Licht, Boden, Form, [Wildbienen, Hummeln, Falter, Schwebfliegen], Spezialistin, heimisch, Alexanderheide, Winterstand, UV-Saftmal, Notiz
const RAW=[
['ne','Gewöhnlicher Natternkopf','Echium vulgare',5,10,80,'#4766d8','#e06aa4','S','sl','aehre',[3,3,2,1],'Natternkopf-Mauerbiene (Osmia adunca)',1,0,1,0,'Wildpflanze des Jahres 2026. Blüht wochenlang und liefert viel Pollen.'],
['wi','Wiesen-Witwenblume','Knautia arvensis',7,8,60,'#a68ad8','#cdbcf0','SH','sl','koepfchen',[3,2,3,2],'Knautien-Sandbiene (Andrena hattorfiana)',1,0,1,0,'Ein Magnet für Tagfalter und Wildbienen.'],
['rg','Rundblättrige Glockenblume','Campanula rotundifolia',6,9,30,'#7f8ff0','','SH','sl','glocke',[3,1,1,1],'Glockenblumen-Scherenbiene (Chelostoma rapunculi)',1,0,0,0,'Zart, aber zäh: wächst auch auf magerem Sand.'],
['pg','Pfirsichblättrige Glockenblume','Campanula persicifolia',6,7,80,'#9fb2f5','','SH','l','glocke',[3,2,0,1],'Glockenblumen-Sägehornbiene (Melitta haemorrhoidalis)',1,0,0,0,'In den großen Glocken übernachten Scherenbienen-Männchen.'],
['ws','Wiesen-Salbei','Salvia pratensis',5,8,50,'#5b4fd0','','S','l','lippe',[2,3,1,0],'',1,0,0,0,'Ein Hebelmechanismus pudert Hummeln den Rücken mit Pollen ein.'],
['sg','Gewöhnliche Schafgarbe','Achillea millefolium',7,10,50,'#f3efe6','#e2d6b8','S','sl','dolde',[3,1,2,3],'Buckel-Seidenbiene (Colletes daviesanus)',1,0,1,0,'Flache Blütenstände sind Landeplätze für Schwebfliegen.'],
['rf','Rainfarn','Tanacetum vulgare',7,9,100,'#f0c21c','','S','sl','dolde',[2,1,1,3],'Rainfarn-Maskenbiene (Hylaeus nigritus)',1,0,1,0,'Goldene Knöpfe bis in den Herbst; die Stängel bleiben über den Winter stehen.'],
['wf','Wiesen-Flockenblume','Centaurea jacea',6,8,60,'#b04fc4','','S','sl','korb',[3,3,3,1],'',1,0,1,0,'Eine der besten Nektarpflanzen für Tagfalter und Hummeln.'],
['hk','Gewöhnlicher Hornklee','Lotus corniculatus',6,8,20,'#f4be1e','#e0702a','SH','sl','schmetterling',[3,2,2,0],'',1,0,0,0,'Raupenfutter für Bläulinge; nur kräftige Bienen öffnen die Blüte.'],
['hn','Heide-Nelke','Dianthus deltoides',6,9,20,'#e0386f','','S','s','nelke',[0,0,3,1],'',1,1,0,0,'Wächst wild in der Alexanderheide auf dem Fliegerhorst.'],
['kn','Kartäuser-Nelke','Dianthus carthusianorum',6,9,40,'#c41e6a','','S','s','nelke',[0,0,3,0],'',1,1,0,0,'Lange Kelchröhre: Nur Falter erreichen den Nektar.'],
['hs','Hasen-Klee','Trifolium arvense',6,9,20,'#e6c4cf','','S','s','koepfchen',[2,2,1,0],'',1,1,0,0,'Flauschige Köpfchen auf Sandmagerrasen, typisch für die Alexanderheide. Einjährig und meist selbstbestäubt, für Bestäuber eher wenig; steht in der Palette, weil er auf dem Fliegerhorst wächst.'],
['sf','Silber-Fingerkraut','Potentilla argentea',6,10,25,'#f2e070','','S','s','schale',[2,0,0,2],'',1,1,0,1,'Silbrige Blätter schützen vor Hitze und Trockenheit. Bestäubt sich meist selbst, bietet aber Wildbienen und Schwebfliegen Pollen; wächst auf dem Fliegerhorst.'],
['mp','Scharfer Mauerpfeffer','Sedum acre',6,8,8,'#f6d21e','','S','s','schale',[2,1,1,2],'',1,1,0,0,'Wächst sogar auf Resten alter Betonflächen.'],
['lk','Echtes Labkraut','Galium verum',6,9,50,'#f0d64a','','S','s','dolde',[1,0,2,2],'',1,0,0,0,'Duftet nach Honig; Raupen des Taubenschwänzchens fressen daran.'],
['bh','Besenheide','Calluna vulgaris',8,10,40,'#c98ad2','','S','s','heide',[3,2,2,1],'Heidekraut-Seidenbiene (Colletes succinctus)',1,0,1,0,'Die späte Heideblüte erinnert an den alten Namen Alexanderheide.'],
['th','Sand-Thymian','Thymus serpyllum',7,9,8,'#b46fc8','','SH','s','lippe',[2,2,3,1],'',1,0,0,0,'Duftende Polster für sonnige, sandige Ränder.'],
['sd','Berg-Sandglöckchen','Jasione montana',6,8,30,'#7e98e8','','SH','s','koepfchen',[3,1,2,1],'',1,0,0,0,'Typisch für Sandböden im Nordwesten.'],
['wm','Wilde Möhre','Daucus carota',6,9,80,'#f5f2ea','#6a2a3a','S','sl','dolde',[2,0,2,3],'',1,0,1,0,'Raupenfutter des Schwalbenschwanzes; Samenstände bleiben im Winter.'],
['wg','Gewöhnliche Wegwarte','Cichorium intybus',7,10,100,'#7ea6f2','','S','sl','korb',[2,1,0,2],'',1,0,0,0,'Öffnet ihre Blüten nur am Vormittag.'],
['mg','Margerite','Leucanthemum vulgare',5,9,60,'#ffffff','#f2c21a','S','l','korb',[2,1,2,3],'',1,0,0,0,'Klassiker der Blumenwiese, beliebt bei Schwebfliegen und Käfern.'],
['fk','Färber-Kamille','Cota tinctoria',6,9,50,'#f2c62a','#e0a010','S','s','korb',[3,1,1,3],'',1,0,0,0,'Leuchtend gelb und sehr trockenheitsfest.'],
['do','Gewöhnlicher Dost','Origanum vulgare',7,9,50,'#c97bbd','','SH','sl','dolde',[2,2,3,2],'',1,0,1,0,'Wilder Oregano: ein Festmahl für Tagfalter.'],
['bw','Blutweiderich','Lythrum salicaria',7,9,120,'#c8378e','','SH','f','aehre',[3,3,2,1],'Blutweiderich-Sägehornbiene (Melitta nigricans)',1,0,1,0,'Für feuchte Senken und Grabenränder.'],
['wd','Wasserdost','Eupatorium cannabinum',7,9,150,'#d59abc','','SH','f','dolde',[1,2,3,2],'',1,0,1,0,'Tankstelle für Falter im Spätsommer.'],
['gw','Gewöhnlicher Gilbweiderich','Lysimachia vulgaris',6,8,100,'#f2c92a','','SH','f','schale',[2,0,0,1],'Schenkelbiene (Macropis europaea)',1,0,0,0,'Bietet Blütenöl statt Nektar – nur Spezialistinnen sammeln es.'],
['ms','Echtes Mädesüß','Filipendula ulmaria',6,8,120,'#f4ead0','','SH','f','dolde',[1,1,0,2],'',1,0,1,0,'Duftet nach Honig, bietet aber nur Pollen.'],
['gu','Kriechender Günsel','Ajuga reptans',5,8,15,'#4656cf','','HT','lf','lippe',[2,3,1,0],'',1,0,0,0,'Früher Nektar für Hummelköniginnen im Halbschatten.'],
['lu','Echtes Lungenkraut','Pulmonaria officinalis',3,5,25,'#9a6fd6','#e27ab0','HT','l','glocke',[2,3,1,0],'',1,0,0,0,'Blüten wechseln von Rosa zu Blau; erste Nahrung für Pelzbienen und Hummeln.'],
['tn','Gefleckte Taubnessel','Lamium maculatum',4,9,30,'#c76cae','','HT','lf','lippe',[2,3,1,0],'',1,0,0,0,'Blüht im Schatten fast das ganze Jahr.'],
['hl','Huflattich','Tussilago farfara',3,4,15,'#f6c91c','#e8a50c','S','sl','korb',[2,0,1,2],'',1,0,0,0,'Einer der ersten Blüher; besiedelt offene, gestörte Böden.'],
['sb','Wiesen-Schlüsselblume','Primula veris',4,6,20,'#f5cf3a','#e08a1a','SH','l','glocke',[1,2,2,0],'',1,0,0,0,'Frühe Nahrung für Hummeln und Zitronenfalter.'],
['mm','Moschus-Malve','Malva moschata',6,10,50,'#f0b4cf','','S','sl','schale',[3,2,1,1],'',1,0,0,0,'Große offene Schalen mit viel Pollen.'],
['jk','Echtes Johanniskraut','Hypericum perforatum',6,8,60,'#f3c418','','SH','sl','schale',[2,0,0,2],'',1,0,1,0,'Pollenblume ohne Nektar, wichtig für Schwebfliegen.'],
['ba','Berg-Aster','Aster amellus',7,9,30,'#9a8af0','#f2c21a','S','l','korb',[2,1,3,2],'',1,0,0,0,'Später Blüher: Nahrung, wenn sonst wenig blüht.'],
['fh','Roter Fingerhut','Digitalis purpurea',6,8,120,'#c766b2','#f4e6f2','HT','sl','glocke',[1,3,0,0],'',1,0,0,0,'Hummeln krabbeln ganz in die Blütenröhre. Giftig.'],
['ak','Gewöhnliche Akelei','Aquilegia vulgaris',5,7,50,'#6a5fc8','','HT','l','glocke',[1,3,0,0],'',1,0,0,0,'Lange Sporne: Nektar für langrüsselige Hummeln.'],
['wz','Wald-Ziest','Stachys sylvatica',6,9,70,'#a8326e','','HT','lf','lippe',[2,3,0,0],'',1,0,0,0,'Unauffällig, aber eine sichere Hummelweide im Schatten.'],
['sh','Purpur-Sonnenhut','Echinacea purpurea',7,9,90,'#e46aa8','#c8641e','S','l','korb',[1,2,3,1],'',0,0,1,0,'Aus Nordamerika, nicht invasiv; die Samenstände füttern im Winter Vögel.'],
['rb','Gewöhnlicher Sonnenhut','Rudbeckia fulgida',8,10,60,'#f2a516','#3a2414','SH','lf','korb',[1,1,2,2],'',0,0,1,1,'Aus Nordamerika; zeigt Bienen ein UV-Saftmal.'],
['sz','Silbergras','Corynephorus canescens',6,7,25,'#c9cfc8','','S','s','gras',[0,0,0,0],'',1,0,1,0,'Pioniergras der Binnendünen; offene Stellen dazwischen sind Nistplätze für Sandbienen.'],
['fo','Schaf-Schwingel','Festuca ovina',5,7,25,'#b9c4b2','','SH','sl','gras',[0,0,0,0],'',1,0,1,0,'Feine Horste geben Struktur und Deckung.'],
['rs','Rasen-Schmiele','Deschampsia cespitosa',6,7,70,'#d6cc94','','SH','lf','gras',[0,0,0,0],'',1,0,1,0,'Dichte Horste, in denen Insekten überwintern.'],
// Früchte im Winter (wie bei Pollinator Pathmaker): Werte nach FloraWeb (Rothmaler, Ellenberg)
['br','Bibernell-Rose','Rosa spinosissima',5,6,60,'#f7efd8','#f2cf4a','S','s','schale',[2,2,0,2],'',1,0,1,0,'Heimische Wildrose der Küstendünen. Ihre schwarzen Hagebutten bleiben bis in den Winter: Futter für Vögel.'],
['pb','Preiselbeere','Vaccinium vitis-idaea',5,6,15,'#f4d9df','#c41e3a','SH','s','glocke',[2,3,0,0],'',1,0,1,0,'Immergrüner Zwergstrauch der Heide. Die roten Beeren hängen bis in den Winter.'],
// Typisch für Sandmagerrasen wie in der Alexanderheide, wichtig für Bestäuber. Werte nach FloraWeb (Rothmaler, Ellenberg)
['fe','Gewöhnliches Ferkelkraut','Hypochaeris radicata',6,9,40,'#f5d020','','S','s','korb',[3,1,2,2],'',1,0,0,0,'Gelbe Körbchen auf Sandrasen: von Juni bis September eine sichere Pollenquelle für Wildbienen.'],
['hb','Kleines Habichtskraut','Hieracium pilosella',5,10,15,'#f6e27a','#d84a2a','SH','s','korb',[3,1,1,2],'',1,0,0,0,'Flache Rosetten mit Ausläufern auf magerem Sand; blüht von Mai bis Oktober.'],
['gn','Sand-Grasnelke','Armeria maritima subsp. elongata',5,11,30,'#f0a6c8','','S','s','koepfchen',[2,2,3,1],'',1,0,0,0,'Rosa Köpfchen auf trockenem Sand bis in den November. Auf der Vorwarnliste der Roten Liste.'],
['ss','Sand-Strohblume','Helichrysum arenarium',7,8,20,'#f2b81e','','S','s','koepfchen',[2,0,2,2],'',1,0,1,0,'Gefährdet (Rote Liste 3). Die goldgelben Strohblumen bleiben bis in den Winter stehen.'],
// Nicht heimisch, aber nicht invasiv (wie bei Pollinator Pathmaker als Ausnahme): laut FloraWeb eingebürgert bzw. sich ansiedelnd
['ys','Echter Ysop','Hyssopus officinalis',7,10,40,'#4a5fd0','','S','s','lippe',[3,3,2,0],'',0,0,1,0,'Aus Südeuropa, bei uns eingebürgert, nicht invasiv. Blüht bis Oktober, wenn sonst wenig blüht.'],
['la','Echter Lavendel','Lavandula angustifolia',6,8,40,'#8a7ad8','','S','s','lippe',[2,3,2,0],'',0,0,1,0,'Aus dem Mittelmeerraum, nicht invasiv. Wildform kaufen, keine Zuchtsorte.'],
// Gräser und Seggen für die Untersaat (wie die Grasmatrix bei Pollinator Pathmaker), heimisch, Werte nach FloraWeb
['se','Sand-Segge','Carex arenaria',5,10,25,'#a99c6a','','SH','s','gras',[0,0,0,0],'',1,0,1,0,'Kriecht mit langen Ausläufern durch lockeren Sand und hält ihn fest.'],
['rt','Rotes Straußgras','Agrostis capillaris',6,7,40,'#b0705a','','SH','sl','gras',[0,0,0,0],'',1,0,1,0,'Feine rötliche Rispen auf mageren Sandrasen; Raupenfutter für Augenfalter.'],
['ru','Gewöhnliches Ruchgras','Anthoxanthum odoratum',5,6,35,'#c8b870','','SH','sl','gras',[0,0,0,0],'',1,0,1,0,'Duftet nach Heu; eines der ersten Gräser im Jahr.'],
['hf','Haar-Schwingel','Festuca filiformis',5,6,25,'#9fb39a','','SH','s','gras',[0,0,0,0],'',1,0,1,0,'Haarfeine Horste auf saurem Sand; Raupenfutter für Heufalter und Samtfalter.'],
['dz','Dreizahn','Danthonia decumbens',6,7,25,'#b8b08a','','S','s','gras',[0,0,0,0],'',1,0,1,0,'Niedriges Gras der Heiden und Sandmagerrasen.'],
// Schattenarten für halbschattige und schattige Parzellen (lichte Kiefern- und Eichenwälder auf Sand), heimisch, Werte nach FloraWeb
['gm','Salbei-Gamander','Teucrium scorodonia',7,9,40,'#e8e4b0','#b8a85a','SH','s','lippe',[2,3,1,1],'',1,0,1,0,'Blüht im Halbschatten lichter Wälder von Juli bis September, sehr beliebt bei Hummeln.'],
['hd','Heidelbeere','Vaccinium myrtillus',4,6,30,'#f2c6cf','#3b4a8c','HT','s','glocke',[2,3,0,0],'',1,0,1,0,'Zwergstrauch der Kiefernwälder; die Glöckchen öffnen Hummeln im April, die Beeren fressen Vögel.'],
['hv','Hain-Veilchen','Viola riviniana',4,6,15,'#8f7fd6','','HT','s','lippe',[2,2,2,0],'',1,0,0,0,'Frühe Nahrung im Schatten; Raupenfutter für Perlmutterfalter.'],
['aw','Busch-Windröschen','Anemone nemorosa',3,5,15,'#f6f4f0','#f2d36b','HT','s','schale',[2,1,0,2],'',1,0,0,0,'Blüht im März, bevor die Bäume Laub tragen; Pollen für die ersten Wildbienen.'],
['gr','Gewöhnliche Goldrute','Solidago virgaurea',7,10,60,'#f2d23a','','SH','s','korb',[3,1,2,2],'',1,0,1,0,'Heimische Goldrute lichter Wälder, nicht die invasive Kanadische. Blüht bis Oktober.'],
['ee','Echter Ehrenpreis','Veronica officinalis',6,8,10,'#a9b8ef','','SH','s','aehre',[2,1,0,2],'',1,0,0,0,'Kriechender Teppich an Waldrändern und Heiden.'],
['wh','Wald-Habichtskraut','Hieracium murorum',5,8,40,'#f4cf3a','','HT','s','korb',[2,1,1,2],'',1,0,1,0,'Gelbe Körbchen auch im Schatten lichter Wälder.'],
['ps','Pillen-Segge','Carex pilulifera',5,6,20,'#8e9a6a','','SHT','s','gras',[0,0,0,0],'',1,0,1,0,'Kleine Horstsegge auf saurem Sand, auch im Schatten.'],
['ds','Draht-Schmiele','Avenella flexuosa',6,8,40,'#b59a8a','','SH','s','gras',[0,0,0,0],'',1,0,1,0,'Feines Gras der Kiefernwälder und Heiden; Raupenfutter für Augenfalter.'],
['hh','Haar-Hainsimse','Luzula pilosa',4,5,20,'#7d8f62','','HT','s','gras',[0,0,0,0],'',1,0,1,0,'Bewimperte Hainsimse schattiger Wälder.'],
// Weitere Arten aus der Alexanderheide auf dem Fliegerhorst: laut NSG-Verordnung (§ 3, prägende Pflanzenarten) bzw. Stadt Oldenburg (Teufelsabbiss).
// Werte nach FloraWeb (Blühmonate, Wuchshöhe nach Rothmaler, Zeigerwerte nach Ellenberg; Raue Nelke ohne Zeigerwerte, daher vereinfacht)
['da','Raue Nelke','Dianthus armeria',6,8,45,'#d81b60','#ffffff','SH','s','nelke',[0,0,2,0],'',1,1,0,0,'Zweijährig, bestäubt sich meist selbst; Tagfalter besuchen die kleinen gepunkteten Blüten. Prägende Art der Alexanderheide.'],
['lh','Rauer Löwenzahn','Leontodon hispidus',6,10,35,'#f2c12e','','S','sl','korb',[3,1,1,2],'Gewöhnliche Zottelbiene (Panurgus calcaratus)',1,1,0,0,'Gelbe Körbchen bis in den Oktober, Pollen für Wildbienen, die nur Korbblütler mit Zungenblüten sammeln.'],
['ca','Acker-Hornkraut','Cerastium arvense',4,7,20,'#fbfbf2','#e8e2a0','S','s','schale',[2,0,1,3],'',1,1,0,0,'Weiße Polster im Frühjahr, wichtig für Schwebfliegen und kleine Wildbienen.'],
['op','Mäusewicke','Ornithopus perpusillus',5,6,15,'#ffd6e0','#f2f2f2','S','s','schmetterling',[1,0,0,0],'',1,1,0,0,'Winziger einjähriger Schmetterlingsblütler auf offenem Sand; wird jedes Jahr nachgesät oder sät sich selbst aus.'],
['ta','Teufelsabbiss','Succisa pratensis',7,9,50,'#5847c9','','SH','sl','koepfchen',[3,3,3,2],'Skabiosen-Sandbiene (Andrena marginata)',1,1,1,0,'Blauviolette Köpfchen im Spätsommer, Magnet für Falter und Hummeln. Laut Stadt Oldenburg auffällige Art der Alexanderheide.'],
// Neuplanung Dezember 2026 (siehe Palette-Neuplanung.md): heimische, mehrjährige Arten für Heide, feuchte und schattige Parzellen auf Sand.
// Werte nach FloraWeb (Blühmonate und Wuchshöhe nach Rothmaler, Zeigerwerte nach Ellenberg), Bestäuberwerte vereinfacht.
['gt','Färber-Ginster','Genista tinctoria',5,8,40,'#f2c200','','S','s','schmetterling',[3,3,1,0],'',1,0,1,0,'Zwergstrauch der Heiden und Magerrasen; Hummeln und Bienen öffnen die Schmetterlingsblüten. Früher zum Gelbfärben genutzt.'],
['gp','Behaarter Ginster','Genista pilosa',5,6,25,'#f4c430','','SH','s','schmetterling',[2,2,0,0],'',1,0,1,0,'Niedriger Zwergstrauch saurer Sandheiden, blüht im Frühsommer.'],
['ga','Englischer Ginster','Genista anglica',4,6,50,'#f7d000','','S','s','schmetterling',[2,2,0,0],'',1,0,1,0,'Dorniger Zwergstrauch der atlantischen Heiden, blüht schon im April.'],
['bz','Blutwurz','Potentilla erecta',5,8,25,'#f6d10f','','SH','sf','schale',[2,0,1,2],'Tormentill-Sandbiene (Andrena tarsata)',1,0,0,0,'Vier gelbe Blütenblätter statt fünf; der rote Wurzelstock gab den Namen. Einzige Pollenquelle der Tormentill-Sandbiene.'],
['gh','Glockenheide','Erica tetralix',6,9,30,'#f1a7c3','','S','f','heide',[2,3,1,0],'',1,0,1,0,'Zwergstrauch der Feuchtheiden mit rosa Glöckchen, für feuchte Parzellen.'],
['sa','Sumpf-Schafgarbe','Achillea ptarmica',7,9,60,'#ffffff','#e8e4c8','S','f','dolde',[2,0,1,3],'',1,0,0,0,'Weiße Blütenköpfchen für feuchte Parzellen, blüht bis in den September.'],
['sk','Sumpf-Hornklee','Lotus pedunculatus',6,7,40,'#f4c20d','#e07a1f','SH','f','schmetterling',[2,3,1,0],'',1,0,0,0,'Wie der Hornklee, aber für feuchte Böden; Hummeln öffnen die Blüten.'],
['hz','Harzer Labkraut','Galium saxatile',6,8,15,'#ffffff','','SH','s','dolde',[1,0,0,2],'',1,0,0,0,'Zartes, niedriges Labkraut saurer Magerrasen, Heiden und lichter Kiefernwälder.'],
['sc','Schattenblümchen','Maianthemum bifolium',5,6,15,'#fbfbf2','','HT','s','aehre',[1,0,0,1],'',1,0,0,0,'Kleine Pflanze der Kiefernwälder auf Sand mit duftenden weißen Blütentrauben.'],
['si','Siebenstern','Trientalis europaea',5,7,15,'#ffffff','','HT','sf','schale',[1,0,0,1],'',1,0,0,0,'Sternförmige weiße Blüten, meist mit sieben Blütenblättern; für schattige und feuchte Parzellen.'],
['ft','Große Fetthenne','Hylotelephium telephium',7,9,50,'#c76b98','','S','s','dolde',[3,2,3,2],'',1,0,1,0,'Dickblättrige Staude, blüht spät im Sommer und bleibt im Winter stehen.']
];
const LEAVES=['#5d8c44','#6c9b4e','#557f3e','#77a458','#4f7a47','#6a9256'];
const P=RAW.map(a=>({k:a[0],n:a[1],l:a[2],b0:a[3],b1:a[4],h:a[5],c:a[6],c2:a[7],s:a[8],bo:a[9],t:a[10],p:a[11],sp:a[12],nat:a[13],lok:a[14],w:a[15],uv:a[16],x:a[17]}));
const K=Object.fromEntries(P.map(p=>[p.k,p]));
// Ausgeblendet nach der Neuplanung (Dezember 2026): passen auf keine Parzelle des Fliegerhorsts (brauchen Lehm, Kalk oder nährstoffreichen Boden),
// wuchern oder sind nicht heimisch. Sie bleiben in RAW, damit gespeicherte Gärten und Teilen-Links weiter funktionieren,
// werden aber nicht mehr vorgeschlagen, gemalt oder im Lexikon gezeigt. PA = aktive Palette.
const AUSGEBLENDET=['pg','ws','gu','lu','tn','sb','ba','ak','wz','hl','sh','rb','rf','ys','la'];
P.forEach(p=>{p.aus=AUSGEBLENDET.includes(p.k)});const PA=P.filter(p=>!p.aus);
// Früchte, die bis in den Winter an der Pflanze bleiben: Nahrung und Lebensraum in der kalten Jahreszeit
const FRUCHT={br:'schwarze Hagebutten',pb:'rote Beeren'};P.forEach(p=>{p.fr=FRUCHT[p.k]||''});
// Typisch für Sandmagerrasen und Sandheiden (laut FloraWeb-Standortangabe), wie in der Alexanderheide. lok = belegt in der Alexanderheide (NSG-Verordnung § 3, Stadt Oldenburg).
const SANDTYP=['gt','gp','ga','hz','fe','hb','gn','ss','sd','th','sz','fo','bh','se','hf','dz','rt'];P.forEach(p=>{p.sand=SANDTYP.includes(p.k)});
// Planfarbe f: genau eine, klar unterscheidbare Farbe je Art für Pflanzpläne und Karten (angelehnt an die Blütenfarbe,
// kräftiger als in echt). Nummer nr: Position in der Palette. Neue Arten brauchen hier auch einen Eintrag.
const PF={ne:'#4b35ff',wi:'#a98bff',rg:'#7a86ff',pg:'#a9c2ff',ws:'#5a22c4',sg:'#f3e6bd',rf:'#ffcb00',wf:'#b81fd1',hk:'#ff9d00',hn:'#ff2f6d',kn:'#d6007f',hs:'#ffc2d9',sf:'#f6f58a',mp:'#e2ff00',lk:'#ffe94a',bh:'#dd8ce8',th:'#c45cff',sd:'#5c9dff',wm:'#dfe8c6',wg:'#38b6ff',mg:'#fbf4dc',fk:'#ffb300',do:'#e77ad0',bw:'#ff1fb4',wd:'#eaa6d6',gw:'#ffd91f',ms:'#ead9a0',gu:'#2b2fd6',lu:'#8d4bea',tn:'#cf4f9f',hl:'#ffdf00',sb:'#fff05c',mm:'#ff9ccc',jk:'#f5b800',ba:'#8f6bff',fh:'#ef6bff',ak:'#4a2d9c',wz:'#9c1f6b',sh:'#ff5f93',rb:'#ff7a1a',sz:'#b9f5c0',fo:'#97f584',rs:'#b4ea3c',br:'#ffc98a',pb:'#a3123a',fe:'#b8a000',hb:'#fff2b0',gn:'#ff8fc8',ss:'#e09a00',ys:'#2f4fd6',la:'#8f7bff',se:'#8f9a5a',rt:'#b5806a',ru:'#c9bd7a',hf:'#a3bfa0',dz:'#bdb58e',gm:'#d8cf6a',hd:'#3f4fa0',hv:'#6a4fd0',aw:'#eef0ff',gr:'#f0c000',ee:'#7f95ea',wh:'#e0a800',ps:'#7a8a50',ds:'#a08070',hh:'#5f7a48',da:'#ff8fb3',lh:'#c9b200',ca:'#f8f8e8',op:'#ffd6e0',ta:'#3d2fa8'};
Object.assign(PF,{gt:'#d9a400',gp:'#a6c400',ga:'#ffef99',bz:'#ff6a3d',gh:'#e0559a',sa:'#e6f2ff',sk:'#ff8c42',hz:'#d0f0e0',sc:'#cfe8a9',si:'#f2f7ff',ft:'#b03a7a'});
P.forEach((p,i)=>{p.f=PF[p.k]||p.c;p.nr=i+1});
// Standortansprüche je Art: [Bodenarten (K Kalk, L Lehm, S Sand, T Ton), pH (s sauer, n neutral, a alkalisch), Wasser (t trocken bis frisch, f feucht), verträgt Wind (u) oder nur geschützt ('')]
// Standortansprüche: pH und Wasser aus den Ellenberg-Zeigerwerten (Reaktions- und Feuchtezahl) laut FloraWeb, Bodenart und Wind vereinfachte Einschätzung
const ANSPRUCH={ne:['SLK','na','t','u'],wi:['SLK','sna','t','u'],rg:['SL','sna','tf','u'],pg:['LK','na','t',''],ws:['LK','na','t','u'],sg:['SLK','sna','t','u'],rf:['SLT','na','t','u'],wf:['SLK','sna','tf','u'],hk:['SLK','na','t','u'],hn:['S','sn','t','u'],kn:['SK','na','t','u'],hs:['S','s','t','u'],sf:['S','sn','t','u'],mp:['SK','sna','t','u'],lk:['SLK','na','t','u'],bh:['S','s','tf','u'],th:['S','sn','t','u'],sd:['S','sn','t','u'],wm:['SLK','sna','t','u'],wg:['SLK','na','t','u'],mg:['SLK','sna','t','u'],fk:['SK','sn','t','u'],do:['SLK','na','t','u'],bw:['SLT','sn','f','u'],wd:['SLT','na','f','u'],gw:['SLT','sna','f','u'],ms:['SLT','sna','f','u'],gu:['LT','sn','tf','u'],lu:['LK','na','t',''],tn:['LT','na','tf',''],hl:['LTK','na','tf','u'],sb:['LK','na','t','u'],mm:['SL','na','t','u'],jk:['SLK','sn','t','u'],ba:['LK','a','t','u'],fh:['SL','sn','t',''],ak:['LK','na','t',''],wz:['LT','na','f',''],sh:['L','n','t','u'],rb:['L','n','tf','u'],sz:['S','sn','t','u'],fo:['S','sn','tf','u'],rs:['SLT','sna','f','u'],br:['SLK','na','t','u'],pb:['S','s','t','u'],fe:['SL','sn','t','u'],hb:['SK','sna','t','u'],gn:['S','sn','t','u'],ss:['S','sn','t','u'],ys:['SK','na','t','u'],la:['SK','na','t','u'],se:['S','s','t','u'],rt:['SL','sn','tf','u'],ru:['SL','sn','tf','u'],hf:['S','sn','t','u'],dz:['S','sn','tf','u'],gm:['SL','s','t','u'],hd:['SL','s','t','u'],hv:['SL','sn','t','u'],aw:['SL','sna','tf',''],gr:['SL','sn','t','u'],ee:['SL','sn','t','u'],wh:['SL','sn','t','u'],ps:['S','sn','tf','u'],ds:['SL','s','t','u'],hh:['SL','sn','t',''],da:['S','sna','t','u'],lh:['SL','na','t','u'],ca:['SL','sn','t','u'],op:['S','s','t','u'],ta:['SL','sna','f','u'],gt:['SL','sn','tf','u'],gp:['S','s','tf','u'],ga:['S','s','t','u'],bz:['SL','sna','tf','u'],gh:['S','s','f','u'],sa:['SL','sn','f','u'],sk:['SL','sn','f','u'],hz:['S','s','t','u'],sc:['S','sn','t','u'],si:['S','sn','tf','u'],ft:['S','sn','t','u']};
// Käfer (fünfte Gruppe): offene Dolden, Körbchen und Schalen sind für sie gut erreichbar. Vereinfachte Einschätzung.
const KAEFER={gr:2,wh:1,aw:1,fe:2,hb:1,ss:1,br:3,sg:3,rf:3,wm:3,do:2,wd:2,ms:3,lk:2,mg:3,fk:3,wf:1,wg:1,hl:1,ba:1,sh:2,rb:2,sf:2,mp:1,gw:2,mm:2,jk:2,wi:2,sd:1,ne:1,bw:1,hk:1,lh:1,ca:1,ta:1,sa:2,hz:1,ft:1,bz:1};
P.forEach(p=>{if(p.p.length<5)p.p.push(p.t==='gras'?0:(KAEFER[p.k]||0))});
// Insektenarten, die der Garten unterstützen soll. da = in Nordwestdeutschland auf Sandböden verbreitet, am Fliegerhorst zu erwarten;
// neu = Zielart, die sich mit passenden Pflanzen ansiedeln könnte. Flugzeit in Monaten, Futter = Blüten für die Erwachsenen, raupe = Futter der Larven.
// Vereinfachte Einschätzung nach Literatur, keine Kartierung am Fliegerhorst.
// Suchverhalten wie bei Pollinator Pathmaker: Flugrouten-Insekten (Wildbienen, Hummeln) merken sich Blütenstandorte und fliegen feste Routen (Traplines);
// Terrain-Insekten (Falter, Schwebfliegen, Käfer) suchen Blütenflächen frei und eher zufällig ab. Feste Routen sind bei heimischen Faltern nicht belegt.
const SUCHE=['route','route','terrain','terrain','terrain'],SUCHE_N={route:'Flugrouten',terrain:'Terrain'};
// Alle Arten sind Fluginsekten (Pterygota). Ordnung je Gruppe: Wildbienen und Hummeln = Hautflügler, dann Schmetterlinge, Zweiflügler, Käfer.
const ORDNUNG=[['Hautflügler','Hymenoptera'],['Schmetterlinge','Lepidoptera'],['Zweiflügler','Diptera'],['Käfer','Coleoptera']],ORD_VON_GR=[0,0,1,2,3];
const INSEKTEN=[
 {n:'Ackerhummel',l:'Bombus pascuorum',g:1,st:'da',f:[4,10],futter:['ws','tn','gu','hk','wz','do','th','ak','fh','wf','bw','lu','ys','la','gm','hd','hv','ta','gt','gp','ga','sk','gh']},
 {n:'Dunkle Erdhummel',l:'Bombus terrestris',g:1,st:'da',f:[3,10],futter:['bh','wf','ne','bw','hk','th','mm','lu','gu','pb','ys','la','gn','hd','gm','gh','gt','ft']},
 {n:'Gemeine Sandbiene',l:'Andrena flavipes',g:0,st:'da',f:[4,8],futter:['hl','sg','rf','mg','fk','wm','hk','sf','jk','br','fe','hb','aw','wh','lh','ca','bz','ft']},
 {n:'Hauhechel-Bläuling',l:'Polyommatus icarus',g:2,st:'da',f:[5,9],futter:['th','hk','do','wf','sd','fk','hb','gn'],raupe:['hk']},
 {n:'Kleiner Feuerfalter',l:'Lycaena phlaeas',g:2,st:'da',f:[4,10],futter:['th','sg','fk','hk','ba','bh','wg','hb','ss','fe','lh','ta','ft','sa']},
 {n:'Tagpfauenauge',l:'Aglais io',g:2,st:'da',f:[3,10],futter:['wd','do','bw','wf','sh','ba','hl','gr','ta','ft']},
 {n:'Hain-Schwebfliege',l:'Episyrphus balteatus',g:3,st:'da',f:[3,10],futter:['sg','wm','rf','mg','fk','sf','mp','jk','hl','fe','hb','aw','gr','wh','ee','lh','ca','bz','sa','hz']},
 {n:'Kleiner Heufalter',l:'Coenonympha pamphilus',g:2,st:'da',f:[5,9],futter:['th','hk','sd','fk','sg','hs','hb','fe'],raupe:['fo','rs','hf','ru','rt','ds']},
 {n:'Mistbiene',l:'Eristalis tenax',g:3,st:'da',f:[3,10],futter:['sg','wm','rf','fk','mg','wd','do','hl','sa','ft']},
 {n:'Goldglänzender Rosenkäfer',l:'Cetonia aurata',g:4,st:'da',f:[5,8],futter:['wm','sg','rf','mg','ms','do','mm','br']},
 {n:'Roter Weichkäfer',l:'Rhagonycha fulva',g:4,st:'da',f:[6,8],futter:['wm','sg','rf','do','ms','wd','sa']},
 {n:'Heidekraut-Seidenbiene',l:'Colletes succinctus',g:0,st:'neu',f:[8,9],futter:['bh','gh'],sp:1},
 {n:'Glockenblumen-Scherenbiene',l:'Chelostoma rapunculi',g:0,st:'neu',f:[6,8],futter:['rg','pg'],sp:1},
 {n:'Natternkopf-Mauerbiene',l:'Osmia adunca',g:0,st:'neu',f:[6,7],futter:['ne'],sp:1},
 {n:'Knautien-Sandbiene',l:'Andrena hattorfiana',g:0,st:'neu',f:[6,8],futter:['wi'],sp:1},
 {n:'Tormentill-Sandbiene',l:'Andrena tarsata',g:0,st:'neu',f:[6,8],futter:['bz'],sp:1},
 {n:'Skabiosen-Sandbiene',l:'Andrena marginata',g:0,st:'neu',f:[7,9],futter:['ta','wi'],sp:1},
 {n:'Ockerbindiger Samtfalter',l:'Hipparchia semele',g:2,st:'neu',f:[7,9],futter:['bh','th','do'],raupe:['fo','sz','hf','rt']},
 {n:'Sechsfleck-Widderchen',l:'Zygaena filipendulae',g:2,st:'neu',f:[6,8],futter:['wf','wi','th','do'],raupe:['hk']},
 {n:'Gemeiner Bienenkäfer',l:'Trichodes apiarius',g:4,st:'neu',f:[5,7],futter:['wm','sg','do','ms','rf']}
];
P.forEach(p=>{const a=ANSPRUCH[p.k]||['SLKT','sna','tf','u'];p.tx=a[0];p.ph=a[1];p.fe=a[2];p.wi=a[3]});
// Was an einem Standort nicht passt (leer = passt): Licht prüft candidates() getrennt
function passt(p,o){const m=[];if(!p.tx.includes(o.tex))m.push('Boden');if(!p.ph.includes(o.ph))m.push('pH');if(!p.fe.includes(o.fe))m.push('Wasser');if(o.wind==='u'&&!p.wi)m.push('Wind');return m}
P.forEach(p=>{p.leaf=p.t==='gras'?'#94a98d':LEAVES[hash(p.k)%LEAVES.length]});

const blooms=(p,m)=>m>=p.b0&&m<=p.b1;
const val=p=>p.p[0]+p.p[1]+p.p[2]+p.p[3]+(p.sp?2:0);

// ---------- Parzellen ----------
// Raster über dem ganzen Fliegerhorst (Daten in lageplan.js): Zelle 6 × 6 m = Garten 4 × 4 m + ringsum 1 m Weg,
// zwischen zwei Gärten liegen also 2 m. 8 × 8 Zellen bilden ein Feld (48 × 48 m).
// Parzellen-Name: Feld + Platz, z. B. "AK21-c5" = Feld AK21, Spalte c, Reihe 5.
const N=8;
// Standort je Parzelle aus amtlichen Daten: Licht = Sonnenstunden am Tag (Mitte April bis Mitte September) aus den Höhendaten des LGLN,
// ab 6 sonnig, 3–6 halbschattig, darunter schattig. Boden = Bodentyp der Bodenkarte BK50 des LBEG, hier den drei Bodenarten zugeordnet.
// Bodentyp → Bodenart der Oberfläche (laut BK50 überall Sand) und Feuchte (Gleye: Grundwasser nah, also feucht)
const BODEN=[['Gley-Podsol','s'],['Pseudogley-Podsol','s'],['Plaggenesch über Podsol','s'],['Gley','f'],['Podsol-Gley','f'],['Gley mit Niedermoor','f']];
const ZONEN=[null,...BODEN.flatMap(([z,soil])=>['S','H','T'].map(sun=>({sun,soil,z,tex:'S',fe:soil==='f'?'f':'t'})))];
const RA=(()=>{
  const r=LAGEPLAN.raster,k=new Uint8Array(r.nx*r.ny);let p=0;
  for(const t of r.rle.split(' ')){const l=parseInt(t.slice(1),36);k.fill(parseInt(t[0],36),p,p+l);p+=l}
  const e=new Uint8Array(r.nx*r.ny);p=0;for(const t of r.zus.split(' ')){const l=parseInt(t.slice(1),36);e.fill(parseInt(t[0],36),p,p+l);p+=l}
  const F=new Map(),anz=ZONEN.map(()=>0);
  for(let j=0;j<r.ny;j++)for(let i=0;i<r.nx;i++){const c=k[j*r.nx+i];if(!c)continue;anz[c]++;
    const ci=i>>3,ri=j>>3,id=ci+','+ri;if(!F.has(id))F.set(id,{ci,ri,x:r.x0+ci*48,y:r.y0+ri*48,n:0,z:[]});const f=F.get(id);f.n++;f.z.push([i&7,j&7,c])}
  return{e,s:r.s,x0:r.x0,y0:r.y0,nx:r.nx,ny:r.ny,k,felder:[...F.values()],anz,frei:anz.reduce((a,b)=>a+b),box:[1382,607,3494,2674]}; // box: Ausdehnung der Fliegerhorst-Grenze in Metern
})();
const spalte=c=>(c>=26?String.fromCharCode(64+Math.floor(c/26)):'')+String.fromCharCode(65+c%26);
const parzId=(i,j)=>`${spalte(i>>3)}${(j>>3)+1}-${'abcdefgh'[i&7]}${(j&7)+1}`;
// Standort einer Rasterzelle: Licht, Bodentyp, Boden, Feuchte, pH, Wind
function ortAt(i,j){const q=j*RA.nx+i,z=ZONEN[RA.k[q]],e=RA.e[q]-1;return z?{...z,wind:e&1?'g':'u',ph:e&2?'n':'s'}:null}
const ortKey=o=>o.sun+o.tex+o.ph+o.fe+o.wind;
// Name → Parzelle mit Standort und Mittelpunkt in Metern; null, wenn es sie nicht gibt oder die Fläche gesperrt ist
function parz(id){
  const t=/^([A-Z]{1,2})(\d{1,2})-([a-h])([1-8])$/.exec(String(id));if(!t)return null;
  const c=t[1].length===2?(t[1].charCodeAt(0)-64)*26+t[1].charCodeAt(1)-65:t[1].charCodeAt(0)-65;
  const i=c*8+t[3].charCodeAt(0)-97,j=(t[2]-1)*8+(+t[4])-1;if(i>=RA.nx||j<0||j>=RA.ny)return null;
  const z=RA.k[j*RA.nx+i];return z?{id,i,j,kl:z,x:RA.x0+i*6+3,y:RA.y0+j*6+3,...ortAt(i,j)}:null;
}
function parzAn(X,Y){const i=Math.floor((X-RA.x0)/6),j=Math.floor((Y-RA.y0)/6);return i>=0&&j>=0&&i<RA.nx&&j<RA.ny&&RA.k[j*RA.nx+i]?parzId(i,j):null}
function parzNahe(X,Y,rad,ok){let b=null,bd=rad;for(const f of RA.felder){if(Math.abs(f.x+24-X)>rad+24||Math.abs(f.y+24-Y)>rad+24)continue;for(const[i,j]of f.z){const d=Math.hypot(f.x+i*6+3-X,f.y+j*6+3-Y);if(d<bd&&(!ok||ok(parzId(f.ci*8+i,f.ri*8+j)))){bd=d;b=parzId(f.ci*8+i,f.ri*8+j)}}}return b}
