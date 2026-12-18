# Fliegerhorst Gärten – Projektwissen für Claude Code

## Worum es geht
Studentischer Entwurf im Kurs **New Natures · Stegreif Entwurf III** (Fallstudie Alexandra Daisy Ginsberg).
Die Website überträgt die Idee von **Pollinator Pathmaker** (https://pollinator.art/about/how-it-works) auf einen
konkreten Ort: den **ganzen ehemaligen Fliegerhorst Oldenburg**. Kein einzelnes Teilareal erwähnen, Bezug ist immer das gesamte Gelände.

- Die Startseite besteht **nur** aus der Karte des ganzen Geländes mit Parzellenraster, Titel „Fliegerhorstgärten Oldenburg“, Text und Button „Garten erstellen“.
- Das Raster überzieht alle freien Flächen: **Zelle 6 × 6 m = Garten 4 × 4 m + ringsum 1 m Weg** (2 m Weg zwischen zwei Gärten). 8 × 8 Zellen = ein Feld (48 m). 20.573 freie Parzellen.
- Gesperrt: Gebäude, Wohn- und Gewerbegebiete, Wald, Gebüsch, Wasser, Straßen, Solarparks, Sportplätze, Schutzgebiete, Reste unter 16 Parzellen.
- Jede Parzelle wird von einer anderen Person geplant, in **8 × 8 Feldern à 50 × 50 cm** (wie Ginsbergs Pflanzpläne).
- Ein Algorithmus wählt und ordnet die Pflanzen für **Bestäuber** (Wildbienen, Hummeln, Schmetterlinge, Schwebfliegen),
  nicht nach menschlichem Geschmack.
- Von oben ergeben alle Gärten zusammen **ein gemeinsames Bild**, das sich mit den Monaten verändert.
- Zwei Blicke ziehen sich durch das Projekt: **Bienenblick** (Panorama, gewölbt) und **Imkerblick** (Close-up durch den Schleier).

Alle Texte auf der Seite sind **auf Deutsch**. Antworte der Nutzerin / dem Nutzer auf Deutsch.

## Technik
- Reines HTML, CSS und JavaScript, **ohne Build und ohne Framework**. Kein npm nötig.
- Ansehen: `index.html` im Browser öffnen, oder `python3 -m http.server 8000` und http://localhost:8000 aufrufen.
- Die JS-Dateien sind **klassische Skripte mit globalen Variablen**. Die Reihenfolge in `index.html` ist wichtig:
  `hilfen.js → lageplan.js → daten.js → pathmaker.js → algorithmus.js → zeichnen.js → speicher.js → pdfdatei.js → karte.js → app.js`.
  Eine Funktion aus einer späteren Datei darf in einer früheren nur zur Laufzeit (in Event-Handlern) benutzt werden,
  nicht beim ersten Ausführen.
- **Zugangscode** (`js/zugang.js`, im `<head>` vor allen anderen Skripten): Abdeckung mit Codefeld, gespeichert nur der SHA-256-Prüfwert `ZUGANG_HASH` von "fliegerhorst|"+Code. Leer = aus; auf localhost nie aktiv. Wird bei jedem Laden gefragt, nichts wird gemerkt (Wunsch der Nutzerin / des Nutzers). Setzen nur über `zugangscode-setzen.ps1` (Nutzerin/Nutzer tippt den Code selbst, nie im Chat erfragen). Nur Sichtschutz, keine echte Sicherung.
- Navigation über den Hash: `#start`, `#planen`, `#gesamtbild`, `#pflanzen`, `#projekt` (Funktion `show()` in `app.js`).

## Dateien
| Datei | Inhalt |
|---|---|
| `index.html` | Gerüst aller fünf Ansichten (Sections `#v-start`, `#v-planen`, …) |
| `css/style.css` | Gesamtes Styling, nach Ansichten gegliedert |
| `js/hilfen.js` | `$`, `hash`, `rng` (Zufall mit Startwert), `nz` (Rauschen), `esc` (HTML-Escaping) |
| `js/daten.js` | Bestäubergruppen `GR`, Pflanzenpalette `RAW`/`P`/`K`, Parzellenraster `RA`, `parz(id)`, `parzAn`, `parzNahe`, Standorte `ZONEN` |
| `js/algorithmus.js` | `candidates`, `choose`, `arrange`, `generate`, `stats`, Beispielgärten `beispiel()` |
| `js/zeichnen.js` | Farben + Bienenblick (`beeCol`), `drawPlan`, `drawScene` (Gartenansicht) |
| `js/speicher.js` | Gepflanzte Gärten laden/speichern (`planted`, `gardenAt`) |
| `js/lageplan.js` | Vektordaten aus OpenStreetMap und Parzellenraster (nur Daten, 1 Einheit = 1 m) |
| `js/karte.js` | Zoombare Karte `karte(canvas, optionen)` für Startseite, Planer und Gesamtbild |
| `js/app.js` | Oberfläche: Planer, Gesamtbild, Startseite, Pflanzen-Lexikon, Projekt-Seite, Ansichtswechsel |
| `img/` | `panorama.jpg` (Bienenblick), `closeup.jpg` (Imkerblick) – eigene Bilder des Projekts |

## Pflanzenpalette (`RAW` in `js/daten.js`)
Eine Zeile pro Art:
`[kürzel, Name, Latein, blüht von (Monat), bis, Höhe cm, Blütenfarbe, Farbe 2, Licht, Boden, Form, [Wildbienen, Hummeln, Falter, Schwebfliegen], Spezialistin, heimisch, Alexanderheide, Winterstand, UV-Saftmal, Notiz]`

- Licht: `S` sonnig, `H` halbschattig, `T` schattig (mehrere möglich, z. B. `'SH'`).
- Boden: `s` sandig & mager, `l` lehmig, `f` feucht (mehrere möglich).
- Form: `korb, schale, nelke, dolde, koepfchen, glocke, lippe, aehre, schmetterling, heide, gras` – bestimmt die Zeichnung.
- Bestäuberwerte 0–3 sind eine **vereinfachte Einschätzung**. Spezialistinnen = Wildbienen, die nur an dieser Gattung Pollen sammeln.
- **Kürzel nie ändern oder neu vergeben**: Gespeicherte Gärten verweisen über die Kürzel auf die Pflanzen.
- Neue Arten: am Ende ergänzen, Fakten (Blühzeit, Höhe, Standort, Bestäuber) aus seriösen Quellen prüfen.
- **Neuplanung Dez. 2026** (Kriterien und Begründung in `Palette-Neuplanung.md`): nur heimische, mehrjährige Arten, die nach Ellenberg auf mindestens einen Standorttyp am Fliegerhorst passen. `AUSGEBLENDET` in `daten.js` (15 Arten: kein Sand, wuchernd oder nicht heimisch) bleiben in `RAW` für alte Gärten und Links; `PA` = aktive Palette (67 Arten) für Algorithmus, Malen, Lexikon und Zahlen. Nie Zeilen löschen, nur ausblenden.

## Algorithmus (`js/algorithmus.js`)
1. **Standort filtern** (`candidates`): nur Arten für Licht und Boden; bei zu wenigen werden ähnliche Standorte ergänzt (`relaxed`).
2. **Arten wählen** (`choose`): gierig nach dem größten Zuwachs an Nahrung je Bestäubergruppe und Monat, mit abnehmendem Nutzen;
   Frühjahr/Herbst zählen mehr (`MW`). Boni für Spezialistinnen, neue Blütenformen, Winterstand, heimisch, Alexanderheide.
   Ein Gras kommt dazu.
3. **Anordnen** (`arrange`): Flugbahnen (Bézier-Kurven) aus niedrigen Dauerblühern; Rest als gewichtetes Voronoi mit Rauschen
   (abgeleitet aus den Reglern „Anlage“ klar ↔ komplex und „Flugrouten oder Terrains“, `abgeleitet()` in `app.js`); hohe Pflanzen eher nach Norden (oben im Plan).
4. **Kennzahlen** (`stats`): Empathie-Wert 0–100 = Versorgung der vier Gruppen März–Oktober.
Alles ist **deterministisch** über Startwerte (`rng(hash(...))`): gleiche Eingaben → gleicher Garten.

## Speichern (`js/speicher.js`)
- Auf claude.ai lief die Seite als Artifact mit `window.claude.use("db")` (gemeinsame Karte für alle Besucher).
- **Lokal gibt es das nicht** → es wird nur im eigenen Browser gespeichert (`localStorage`, Schlüssel `fliegerhorst-gaerten-v1`).
- Für eine echte gemeinsame Karte ein Backend anbinden (z. B. Supabase oder Firebase) und nur `speicher.js` austauschen.
  Datenformat eines Gartens: `{v:1, p:"AK21-c5", name, by, t, sun, soil, cells:"k1,k2,…"}` (64 Kürzel, Zeile für Zeile von Nord nach Süd).
- Werte aus dem Speicher oder von anderen Menschen sind **immer Text**: mit `textContent` oder `esc()` einsetzen, nie als HTML.

## Gestaltung
- Farben: **Weiß**, **Flieder `#B49CFC`** (Akzent, Logo), **Pflaume `#4E3D80`** (Überschriften, Buttons, Text-Akzente).
  Tokens in `:root` von `css/style.css`, mit `light-dark()` für den Dunkelmodus.
- Schriften: **Bebas Neue** für Überschriften, **Inter** für Text (Google Fonts).
- Weit gesperrte Großbuchstaben („F L I E G E R H O R S T") **nur für Logo und Startbild** – wie auf den Postkarten des Projekts.
- Muss auf dem Handy ab 360 px funktionieren: kein seitliches Scrollen, Tippziele mindestens 44 px.
- **Eine Farbe je Pflanze** (`PF` in `daten.js`, `p.f`) mit Nummer `p.nr`, in Pflanzplänen und Karten wie bei Pollinator Pathmaker. Karte in drei Stufen: Feld einfarbig → Parzelle einfarbig → 8 × 8-Pflanzraster; es zählt immer die häufigste Pflanze. `p.c` ist die natürliche Blütenfarbe für Gartenansicht und Lexikon.
- Canvas-Farben aus CSS-Variablen über `css('--name')` holen (löst `light-dark()` richtig auf).

## Annahmen, die man kennen sollte
- **Umriss des Geländes**: nur die Stadtteilgrenze „Fliegerhorst“ aus OpenStreetMap (Relation 3677216, 259 ha), auf allen Karten gestrichelt. Flächen westlich davon gehören nicht dazu (Vorgabe der Nutzerin / des Nutzers).
- **Standorte je Parzelle** (`BODEN`/`ZONEN`, Klassen in `raster`): **Licht** = mögliche Sonnenstunden (Mitte April bis Mitte September, klarer Himmel), berechnet aus DOM1/DGM1 des LGLN von April 2021; ab 6 h sonnig, 3–6 h halbschattig, darunter schattig. Bäume gelten als undurchsichtig, spätere Bauten und Fällungen fehlen. **Boden** = Bodentyp der BK50 (LBEG, 1 : 50 000): Podsole und Plaggenesch → sandig & mager, Gleye → feucht; `l` (lehmig) kommt nicht vor, weil Lehm nur im Untergrund liegt. Im Planer fest vorgegeben und nicht änderbar.
- **Standort wie bei Pollinator Pathmaker** (fest je Parzelle, `ortAt(i,j)`): Boden `tex` (K/L/S/T, laut BK50 überall S), pH `ph` (s/n/a: sauer, neutral angenommen nah an Gebäuden/Belag wegen Bauschutt), Licht `sun`, Wind `wind` (g/u aus DOM1/DGM1, Hauptwindrichtung S–NW), Feuchte `fe` (t/f aus dem Bodentyp). Pflanzen tragen dieselben Merkmale (`ANSPRUCH` in `daten.js`, vereinfachte Einschätzung); `passt(p,o)` listet Abweichungen. `soil` bleibt nur für Zeichnung und gespeicherte Gärten.
- **Fünf Bestäubergruppen** (`GR`): Wildbienen, Hummeln, Schmetterlinge, Schwebfliegen, Käfer (Werte aus `KAEFER`, an `p.p` angehängt).
- **Empathie-Werkzeuge** wie bei Pollinator Pathmaker: Pflanzenarten (weniger ↔ mehr), Anlage (klar = Generalisten in ruhigen Flächen ↔ komplex = Spezialistinnen, kleinteilig; wirkt in `choose` über `o.komplex`), Flugrouten ↔ Terrains (Bänder für Bienen ↔ große Flächen für Käfer). Dazu Lieblingspflanze.
- **Empathie-Wert** (`stats(cells,o)`, groß über den Reglern): 25 Nahrung März–Okt., 20 Artenzahl, 25 komplexe Anlage (60 % Regler `komplex`, 40 % Anteil verschiedener Nachbarn im Plan), 10 Insektenarten versorgt (`insektenCheck`, Liste `INSEKTEN` in `daten.js`: da = unterstützen, neu = ansiedeln, neu zählt 1,5-fach; Suchverhalten `SUCHE`: Wildbienen, Hummeln = Flugrouten; Falter, Schwebfliegen, Käfer = Terrain; ohne passende Struktur im Plan ×0,8), 10 Blütenformen, 5 Flugrouten oder Terrains, 5 Standort. Mehr Arten und komplexer = höher. Ändert sich mit jedem Regler und jedem gemalten Feld.
- **Szenario**: Ein Teil der Parzellen ist von erfundenen Menschen belegt (`BEL`, `simBelegt`, `simGarten` in `algorithmus.js`), je Feld unterschiedlich viele, aber **immer mindestens eine**, damit jedes große Feld eine Farbe hat. Die Gärten sind 40 Vorlagen je Standort, überall als erfunden gekennzeichnet. Freie Parzellen sind hell mit lila Rand und Plus; nur sie lassen sich auswählen (`istFrei`). Auf den Karten sollen **nur die Parzellen farbig auffallen**: Landebahn, Gebäude und Umgebung bleiben neutral.
- Der **Bienenblick** ist eine vereinfachte Falschfarben-Simulation (Rot = Bienen-Grün, Grün = Blau, Blau = UV).

## Winter, Untersaat, Teilen, Zertifikat (wie Pollinator Pathmaker)
- `FRUCHT` in `daten.js`: Arten mit Früchten bis in den Winter (Bibernell-Rose, Preiselbeere); `choose` gibt einen Bonus, bis eine davon dabei ist.
- Gräser haben keine eigenen Felder mehr: `generate` liefert `gras`, `untersaat(cells,gras)` markiert Felder mit Pflanzen ohne Winterstand (`!p.w`). Im Plan vier Punkte je Feld, in 3D kurze Grashalme. `stats(cells,o,gras)` und `insektenCheck(cells,gras)` zählen das Gras mit. Gärten speichern `gras`.
- Ersatz für Pathmaker heißt „ähnliche Eigenschaften, heimisch, für Sand geeignet“, nicht „wächst auf dem Fliegerhorst“; Texte sagen deshalb „Art unserer Palette“, Feld-Info/PDF nutzen `pmText` („heimischer Ersatz für … (Pathmaker)“, „Wildform statt der Sorte …“). Zuordnung nach der Neuplanung mit `PA` neu berechnet (Verfahren unverändert: Punktzahl ≥ 7, höchstens 3 je Art): 52 Zuordnungen auf 33 Arten; keine Art hat mehr die Regel „nur in Kombination“.
- Arten vom Fliegerhorst (`lok`) tragen im Pflanzplan und im Kunstwerk eine Raute (`drawPlan`), dazu Legende im Planer und PDF, Kennzeichnung in der PDF-Pflanzliste und ein Absatz im Projekttext (Website und PDF).
- Alexanderheide: `lok` = belegt auf dem Fliegerhorst: prägende Arten laut NSG-Verordnung § 3 (Heide-Nelke, Hasen-Klee, Silber-Fingerkraut, Scharfer Mauerpfeffer, Kartäuser-Nelke, Raue Nelke, Rauer Löwenzahn, Acker-Hornkraut, Mäusewicke) und Teufelsabbiss laut Stadt Oldenburg. Nicht aufgenommen: Schmielenhafer (einjährige Zwerggräser), Cladonia-Flechten. Nur `lok`-Arten bekommen die Raute; `choose` wählt je Garten zufällig zwei voll passende `lok`-Arten als „Ortsarten“ (großer Bonus), die übrigen `lok`-Arten bekommen einen kleinen. Für Vielfalt zwischen den Gärten hat jeder Garten außerdem feste Vorlieben (`vor`, Faktor 0,5–1,5 je Art) statt nur ±10 % Zufall je Runde. `SANDTYP` = typisch für Sandmagerrasen (kleiner Bonus). Nicht heimische Arten (Sonnenhüte, Ysop, Lavendel) sind ausgeblendet. Untersaat im Plan: grüner Punkt oben rechts im Feld (ohne Rand). Zwei blühende Arten pro Feld: `zweitArten` (kurz blühende Art ≤3 Monate + später blühende, Anteil steigt mit komplex), Feld `zwei` (64 Einträge, '' = keine) läuft durch generate, stats(…,zwei), drawPlan/drawScene (o.zwei), Speichern (`zwei` als Komma-Liste), Teilen (Parameter w, '-' = keine). Plan: unteres linkes Dreieck = zweite Art; Legende wie bei Pathmaker (#planLeg, PDF). Malen setzt immer nur eine Art.
- Pathmaker-Daten: `pathmaker-daten/pflanzen-deutschland.json` (öffentlicher Pflanzenfinder, api.pollinator.art/plants/all, Region 6). `js/pathmaker.js` (nach daten.js) enthält die einmal berechnete Zuordnung `PM_ZU` (nur gute Treffer, max. 3 je eigener Art), Regeln `PM_FL` → p.flug (Flugroute), p.mx (Gras darunter, null = !w), p.ko (nur im geteilten Feld, z. B. Berg-Aster) und `PM_ORT`/`pmOrt(o)` (Bonus +.8 in choose). Pflanzanleitungen/AGB von Pathmaker wurden bewusst nicht akzeptiert (Lizenz CC BY-NC-ND). Teilen-Zeichensatz ZEI hat Platz für 94 Arten (nur hinten verlängern).
- Pro generiertem Garten ersetzt jede Palette-Art höchstens eine Pathmaker-Pflanze (`pmVorbilder` in `pathmaker.js`, `PM_ORT` enthält Indizes in `PM_ZU`); angezeigt in der Feld-Info und der PDF-Pflanzliste.
- Teilen: `teilLink`/`ausLink` in `app.js`, Hash `#gesamtbild?p=…&z=…&g=…&n=…&v=…` (ein Zeichen aus `ZEI` je Feld = Palettennummer − 1). Neue Arten nur hinten anhängen, sonst ändern sich alte Links.
- PDF (Pflanzanleitung, `pdfErstellen`), je Abschnitt eine Seite: Deckblatt mit Sommer-3D-Ansicht → Kunstwerk (Plan ohne Zahlen, `drawPlan` mit `ohneZahl`) mit Name und Künstlername → Echtheitszertifikat mit Werknummer (Hash aus Parzelle, Feldern, Gras) → Projekt → Anleitung (Pflanzzeit, Schritte, Wildform, Pflege) → Bepflanzungsplan mit Nummern → Grasmatrix (`drawPlan` mit `nurGras`) → Pflanzliste mit Gras (Felder, Pflanzen je Feld aus `dens`, Anzahl) → Jahreszeiten (Mai, Juli, September, Januar) → Bestäuber-Kalender → Insektenarten. Download ohne Druckfenster: `pdfHtml` baut das HTML, `js/pdfdatei.js` (vor app.js) rendert jede `<section>` per SVG-foreignObject als Bild (Webschriften als data-URL eingebettet), bricht lange Abschnitte zwischen Zeilen um und schreibt selbst eine A4-PDF mit JPEG-Seiten. Klappt das nicht, öffnet `pdfDrucken` wie früher die Druckansicht.

## Quellen
- Kartendaten Lageplan: © OpenStreetMap-Mitwirkende, ODbL. Der Hinweis auf der Karte muss sichtbar bleiben.
- Licht: © GeoBasis-DE/LGLN 2026, DOM1/DGM1, CC BY 4.0, Daten verändert. Boden: NIBIS® Kartenserver (2026), BK50, © LBEG Hannover. Beide Hinweise müssen auf der Website bleiben; eine kommerzielle Veröffentlichung braucht eine Genehmigung des LBEG.
- Pollinator Pathmaker – How it works: https://pollinator.art/about/how-it-works
- NLWKN, Naturschutzgebiet „Alexanderheide": https://www.nlwkn.niedersachsen.de/naturschutzgebiete/naturschutzgebiet-alexanderheide-127104.html
- Stadt Oldenburg, Fliegerhorst: https://www.oldenburg.de/fliegerhorst
- FloraWeb (BfN): Blühmonate und Wuchshöhe (Rothmaler), Ellenberg-Zeigerwerte L/R/F, Stand Dez. 2026 abgeglichen. Licht: L≥8 sonnig (nie schattig), L7 sonnig + halbschattig, L5–6 auch halbschattig, L≤4 nicht sonnig. pH: R1–2 sauer, R3–6 sauer/neutral, R7–8 neutral/kalk, R9 kalk, Rx alle. Wasser: F≤5 trocken bis frisch, F6 beides, F≥7 feucht, Fx beides.
- Spezialisierte Wildbienen: Uni Würzburg „Spezialisten fördern", wildbienen.info „Stauden für Wildbienen" (nach Westrich)
