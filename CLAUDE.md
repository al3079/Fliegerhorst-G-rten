# Fliegerhorst Gärten – Projektwissen für Claude Code

## Worum es geht
Studentischer Entwurf im Kurs **New Natures · Stegreif Entwurf III** (Fallstudie Alexandra Daisy Ginsberg).
Die Website überträgt die Idee von **Pollinator Pathmaker** (https://pollinator.art/about/how-it-works) auf einen
konkreten Ort: **Areal D des ehemaligen Fliegerhorsts Oldenburg**.

- Areal D ist ein Raster aus **112 quadratischen Parzellen** (Spalten A–N, Reihen 1–8), je **4 × 4 m**.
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
  `hilfen.js → daten.js → algorithmus.js → zeichnen.js → speicher.js → app.js`.
  Eine Funktion aus einer späteren Datei darf in einer früheren nur zur Laufzeit (in Event-Handlern) benutzt werden,
  nicht beim ersten Ausführen.
- Navigation über den Hash: `#start`, `#planen`, `#gesamtbild`, `#pflanzen`, `#projekt` (Funktion `show()` in `app.js`).

## Dateien
| Datei | Inhalt |
|---|---|
| `index.html` | Gerüst aller fünf Ansichten (Sections `#v-start`, `#v-planen`, …) |
| `css/style.css` | Gesamtes Styling, nach Ansichten gegliedert |
| `js/hilfen.js` | `$`, `hash`, `rng` (Zufall mit Startwert), `nz` (Rauschen), `esc` (HTML-Escaping) |
| `js/daten.js` | Bestäubergruppen `GR`, Pflanzenpalette `RAW`/`P`/`K`, Parzellen `PARC`/`PI`, Standortzonen `zone()` |
| `js/algorithmus.js` | `candidates`, `choose`, `arrange`, `generate`, `stats`, Beispielgärten `EX` |
| `js/zeichnen.js` | Farben + Bienenblick (`beeCol`), `drawPlan`, `drawScene` (Gartenansicht), `drawMap` (Areal D), `mapHit` |
| `js/speicher.js` | Gepflanzte Gärten laden/speichern (`planted`, `gardenAt`) |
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

## Algorithmus (`js/algorithmus.js`)
1. **Standort filtern** (`candidates`): nur Arten für Licht und Boden; bei zu wenigen werden ähnliche Standorte ergänzt (`relaxed`).
2. **Arten wählen** (`choose`): gierig nach dem größten Zuwachs an Nahrung je Bestäubergruppe und Monat, mit abnehmendem Nutzen;
   Frühjahr/Herbst zählen mehr (`MW`). Boni für Spezialistinnen, neue Blütenformen, Winterstand, heimisch, Alexanderheide.
   Ein Gras kommt dazu.
3. **Anordnen** (`arrange`): Flugbahnen (Bézier-Kurven) aus niedrigen Dauerblühern; Rest als gewichtetes Voronoi mit Rauschen
   (Regler „Muster": mutige Flächen ↔ kleinteilig); hohe Pflanzen eher nach Norden (oben im Plan).
4. **Kennzahlen** (`stats`): Empathie-Wert 0–100 = Versorgung der vier Gruppen März–Oktober.
Alles ist **deterministisch** über Startwerte (`rng(hash(...))`): gleiche Eingaben → gleicher Garten.

## Speichern (`js/speicher.js`)
- Auf claude.ai lief die Seite als Artifact mit `window.claude.use("db")` (gemeinsame Karte für alle Besucher).
- **Lokal gibt es das nicht** → es wird nur im eigenen Browser gespeichert (`localStorage`, Schlüssel `fliegerhorst-gaerten-v1`).
- Für eine echte gemeinsame Karte ein Backend anbinden (z. B. Supabase oder Firebase) und nur `speicher.js` austauschen.
  Datenformat eines Gartens: `{v:1, p:"C5", name, by, t, sun, soil, cells:"k1,k2,…"}` (64 Kürzel, Zeile für Zeile von Nord nach Süd).
- Werte aus dem Speicher oder von anderen Menschen sind **immer Text**: mit `textContent` oder `esc()` einsetzen, nie als HTML.

## Gestaltung
- Farben: **Weiß**, **Flieder `#B49CFC`** (Akzent, Logo), **Pflaume `#4E3D80`** (Überschriften, Buttons, Text-Akzente).
  Tokens in `:root` von `css/style.css`, mit `light-dark()` für den Dunkelmodus.
- Schriften: **Bebas Neue** für Überschriften, **Inter** für Text (Google Fonts).
- Weit gesperrte Großbuchstaben („F L I E G E R H O R S T") **nur für Logo und Startbild** – wie auf den Postkarten des Projekts.
- Muss auf dem Handy ab 360 px funktionieren: kein seitliches Scrollen, Tippziele mindestens 44 px.
- Canvas-Farben aus CSS-Variablen über `css('--name')` holen (löst `light-dark()` richtig auf).

## Annahmen, die man kennen sollte
- Die **Standortzonen auf Areal D** (`zone()` in `daten.js`) sind Entwurfsannahmen: Nordrand am Hangar halbschattig,
  alte Rasenflächen lehmig, Sandflächen an der alten Rollbahn, feuchte Senke am Graben im Osten, Baumgruppe im Südwesten.
  Mit einem echten Lageplan anpassen.
- **Beispielgärten** (`EX`) füllen etwa zwei Drittel der Parzellen, damit das Gesamtbild nicht leer ist. Sie sind als solche gekennzeichnet.
- Der **Bienenblick** ist eine vereinfachte Falschfarben-Simulation (Rot = Bienen-Grün, Grün = Blau, Blau = UV).

## Quellen
- Pollinator Pathmaker – How it works: https://pollinator.art/about/how-it-works
- NLWKN, Naturschutzgebiet „Alexanderheide": https://www.nlwkn.niedersachsen.de/naturschutzgebiete/naturschutzgebiet-alexanderheide-127104.html
- Stadt Oldenburg, Fliegerhorst: https://www.oldenburg.de/fliegerhorst
- Spezialisierte Wildbienen: Uni Würzburg „Spezialisten fördern", wildbienen.info „Stauden für Wildbienen" (nach Westrich)
