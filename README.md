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
- Italiano e inglese, cambia lingua dalle impostazioni (ingranaggio).

### Consigli per la scansione
Usa luce naturale e diffusa, evita riflessi e ombre, inquadra una zona uniforme del tessuto. I colori a schermo e quelli letti dalla fotocamera sono approssimazioni: i risultati sono un aiuto, non una misura.

### Sviluppo locale
Nessuna build: sono file statici. Per provarla in locale serve un server (la fotocamera richiede HTTPS o `localhost`), per esempio `python -m http.server`.

### Struttura
`index.html`, `style.css`, `app.js` (interfaccia), `camera.js` (scansione), `color.js` (Lab, CIEDE2000), `i18n.js` (traduzioni), `data.js` (dati), `manifest.webmanifest`, `icon.svg` (segnaposto).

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
- Italian and English, switch language from the settings (gear icon).

### Scanning tips
Use soft natural light, avoid glare and shadows, aim at a uniform area of the fabric. On-screen colors and camera readings are approximations: results are a guide, not a measurement.

### Local development
No build step: everything is static. To try it locally you need a server (the camera requires HTTPS or `localhost`), e.g. `python -m http.server`.

### Structure
`index.html`, `style.css`, `app.js` (UI), `camera.js` (scanning), `color.js` (Lab, CIEDE2000), `i18n.js` (translations), `data.js` (data), `manifest.webmanifest`, `icon.svg` (placeholder).

### Credits
- Created by [LilGeremia](https://github.com/LilGeremia).
- Data: [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations) (MIT).
- Original work: Sanzo Wada, *Haishoku Sōkan* (1933–34); book *A Dictionary of Color Combinations*, Seigensha, 2010. The originals can be read for free at the [National Diet Library](https://ndlsearch.ndl.go.jp/en/books/R100000002-I000000769429).

License: MIT (see `LICENSE`).
