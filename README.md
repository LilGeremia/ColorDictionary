# ColorDictionary

🇮🇹 [Italiano](#italiano) · 🇬🇧 [English](#english)

---

## Italiano

**ColorDictionary** è una web app (installabile come PWA) per esplorare le **348 combinazioni di colori di Sanzo Wada** (*Haishoku Sōkan*, 1933–34), con una funzione in più: **inquadra un tessuto con la fotocamera e trova il colore Wada più vicino**, poi guarda le combinazioni che lo contengono.

**Apri l'app:** https://lilgeremia.github.io/ColorDictionary/

### Funzioni
- Elenco delle 348 combinazioni (filtri 2/3/4 colori, ricerca per nome o numero).
- Indice dei 159 colori: tocca un colore per vedere tutte le combinazioni che lo contengono.
- Codici HEX, RGB e CMYK, con copia in un tocco (anche come variabili CSS).
- Link diretti: `#combo-281`, `#color-12`.
- **Scansione con fotocamera:** mirino al centro, anteprima live, tocca *Campiona*. Il colore (mediana dei pixel dell'area) viene confrontato con i 159 colori tramite CIEDE2000. Se il risultato è netto vai subito alla pagina del colore, altrimenti scegli tra i candidati più vicini.
- **Fallback foto:** se la fotocamera non parte (per esempio nei browser interni di WhatsApp/Instagram) puoi scattare o caricare una foto e toccare il punto da leggere.
- **Taratura facoltativa:** alla prima apertura della fotocamera puoi tararla inquadrando un foglio bianco o grigio (circa 10 secondi), oppure saltare. Si ripete in qualsiasi momento dalla voce *Taratura fotocamera* del menu (viene salvata) e vale per la luce in cui è stata fatta; serve solo alla scansione dal vivo, non alle foto dell'armadio.
- **Menu** in alto a sinistra: Combinazioni, Indice colori, Armadio, Taratura fotocamera e Impostazioni.
- **Armadio:** salva i tuoi capi con una foto. L'app rileva il colore dominante (peso al centro; se sbaglia tocca un punto del capo) e lo propone in cima alla lista dei 159 colori Wada. Per ogni capo scegli tipo, stagione (inverno / estate / tutto l'anno) e un nome. Nell'Armadio ci sono solo due sezioni, *Capi* e *Outfit*: aggiungi capi e componi outfit scegliendo i capi salvati (nome, stagione, almeno 2 capi). Eliminando un capo viene tolto anche dagli outfit. Aprendo una combinazione vedi i capi che ne hanno i colori e gli outfit componibili (fino a 5), filtrati per stagione (il default dipende dal mese, cambi con un tocco).
- **Tolleranza sui colori:** oltre ai capi del colore esatto vengono consigliati quelli dal colore *simile* (al massimo i 3 colori Wada più vicini, entro una distanza CIEDE2000 di 12), segnati con "≈" e messi dopo quelli identici. Valori in `NEIGHBORS` e `MAX_DE` in `wardrobe.js`.
- **Privacy:** l'armadio resta solo sul tuo dispositivo (IndexedDB), nessuna foto viene inviata. Esporta/Importa in JSON per il backup; su iPhone aggiungi l'app alla Home, altrimenti Safari può cancellare i dati dopo qualche giorno di inutilizzo.
- Italiano e inglese, cambia lingua dalle impostazioni (ingranaggio).

### Consigli per la scansione
Usa luce naturale e diffusa, evita riflessi e ombre, inquadra una zona uniforme del tessuto. I colori a schermo e quelli letti dalla fotocamera sono approssimazioni: i risultati sono un aiuto, non una misura.

### Sviluppo locale
Nessuna build: sono file statici. Per provarla in locale serve un server (la fotocamera richiede HTTPS o `localhost`), per esempio `python -m http.server`.

### Struttura
`index.html`, `style.css`, `app.js` (interfaccia), `camera.js` (scansione), `wardrobe.js` (armadio), `color.js` (Lab, CIEDE2000, colore dominante), `i18n.js` (traduzioni), `data.js` (dati), `manifest.webmanifest`, `icon.svg` (segnaposto).

### Crediti
- Creato da [LilGeremia](https://github.com/LilGeremia).
- Dati: [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations) (MIT).
- Opera originale: Sanzo Wada, *Haishoku Sōkan* (1933–34); libro *A Dictionary of Color Combinations*, Seigensha, 2010. Gli originali sono consultabili gratis nella [Biblioteca Nazionale della Dieta](https://ndlsearch.ndl.go.jp/en/books/R100000002-I000000769429).

Licenza: MIT (vedi `LICENSE`).

---

## English

**ColorDictionary** is a web app (installable as a PWA) to browse **Sanzo Wada's 348 color combinations** (*Haishoku Sōkan*, 1933–34), with one extra: **point your camera at a fabric and find the closest Wada color**, then see the combinations that contain it.

**Open the app:** https://lilgeremia.github.io/ColorDictionary/

### Features
- List of all 348 combinations (2/3/4-color filters, search by name or number).
- Index of the 159 colors: tap a color to see every combination that contains it.
- HEX, RGB and CMYK codes, one-tap copy (also as CSS variables).
- Direct links: `#combo-281`, `#color-12`.
- **Camera scan:** center reticle, live preview, tap *Sample*. The color (median of the pixels in the area) is compared with the 159 colors using CIEDE2000. If the match is clear you go straight to the color page, otherwise you pick from the closest candidates.
- **Photo fallback:** if the camera won't start (e.g. in the in-app browsers of WhatsApp/Instagram) you can take or upload a photo and tap the spot to read.
- **Optional calibration:** the first time you open the camera you can calibrate it by pointing at a white or gray sheet (about 10 seconds), or skip it. Repeat it any time from *Camera calibration* in the menu (it is saved); it applies to the light it was made in and only to live scanning, not to wardrobe photos.
- **Menu** at the top left: Combinations, Color index, Wardrobe, Camera calibration and Settings.
- **Wardrobe:** save your clothes with a photo. The app detects the dominant color (center-weighted; if it is wrong, tap a spot on the garment) and puts it at the top of the list of the 159 Wada colors. For each item you choose type, season (winter / summer / all year) and a name. The Wardrobe has only two sections, *Items* and *Outfits*: add items and build outfits by picking saved items (name, season, at least 2 items). Deleting an item also removes it from outfits. Opening a combination shows the items that have its colors and the outfits you can build (up to 5), filtered by season (the default depends on the month, change it with a tap).
- **Color tolerance:** besides items of the exact color, items with a *similar* color are suggested (at most the 3 closest Wada colors, within a CIEDE2000 distance of 12), marked with "≈" and listed after the identical ones. Values are `NEIGHBORS` and `MAX_DE` in `wardrobe.js`.
- **Privacy:** the wardrobe stays only on your device (IndexedDB); no photo is uploaded. Export/Import as JSON for backups; on iPhone add the app to the Home Screen, otherwise Safari may delete the data after a few days of inactivity.
- Italian and English, switch language from the settings (gear icon).

### Scanning tips
Use soft natural light, avoid glare and shadows, aim at a uniform area of the fabric. On-screen colors and camera readings are approximations: results are a guide, not a measurement.

### Local development
No build step: everything is static. To try it locally you need a server (the camera requires HTTPS or `localhost`), e.g. `python -m http.server`.

### Structure
`index.html`, `style.css`, `app.js` (UI), `camera.js` (scanning), `wardrobe.js` (wardrobe), `color.js` (Lab, CIEDE2000, dominant color), `i18n.js` (translations), `data.js` (data), `manifest.webmanifest`, `icon.svg` (placeholder).

### Credits
- Created by [LilGeremia](https://github.com/LilGeremia).
- Data: [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations) (MIT).
- Original work: Sanzo Wada, *Haishoku Sōkan* (1933–34); book *A Dictionary of Color Combinations*, Seigensha, 2010. The originals can be read for free at the [National Diet Library](https://ndlsearch.ndl.go.jp/en/books/R100000002-I000000769429).

License: MIT (see `LICENSE`).
