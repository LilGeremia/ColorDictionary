/* Traduzioni IT / EN. I nomi dei colori restano in inglese (sono i nomi del dataset). */
const I18N = {
  it: {
    doc_title: 'ColorDictionary — Combinazioni di colori di Sanzo Wada',
    h1: '配色事典 · ColorDictionary',
    sub: 'Le 348 combinazioni di Sanzo Wada (1933–34), esplorabili, linkabili e… scansionabili con la fotocamera',
    about_sum: 'Il libro in breve',
    about_p1: '<b>A Dictionary of Color Combinations</b> (配色事典, Seigensha, 2010) raccoglie 348 combinazioni da 2, 3 e 4 colori tratte dall\'opera in 6 volumi <i>Haishoku Sōkan</i> (配色総鑑), pubblicata da Sanzo Wada tra il 1933 e il 1934. Wada (1883–1967) fu pittore, insegnante e costumista — vinse l\'Oscar per i costumi di <i>La porta dell\'inferno</i> (1953).',
    about_p2: 'Questa app riporta i dati delle combinazioni (nomi inglesi dei 159 colori, HEX, RGB, CMYK) dal dataset open source di Matt DesLauriers. I colori a schermo sono approssimazioni di quelli stampati. Il libro Seigensha è in commercio (vol. 1 e vol. 2); gli originali del 1933–35 sono consultabili gratis nella <a href="https://ndlsearch.ndl.go.jp/en/books/R100000002-I000000769429">Biblioteca Nazionale della Dieta</a>.',
    about_p3: 'Tocca una combinazione per i codici; tocca il nome di un colore per vedere tutte le combinazioni che lo contengono. Con il pulsante fotocamera puoi inquadrare un tessuto e trovare il colore Wada più vicino. Ogni combinazione ha un link diretto (es. <a href="#combo-281">#combo-281</a>).',
    tab_all: 'Tutte', tab_2: '2 colori', tab_3: '3', tab_4: '4', tab_colors: 'Indice colori',
    search_ph: 'Cerca colore o n° (es. Lilac, 12)',
    btn_scan: 'Scansiona un colore con la fotocamera', btn_settings: 'Impostazioni',
    n_combos: n => (n === 1 ? '1 combinazione' : n + ' combinazioni'),
    n_colors_total: n => (n === 1 ? '1 colore' : n + ' colori'),
    with_color: 'Combinazioni con', clear_filter: '✕ Rimuovi filtro', see_alt: 'Vedi alternative',
    combo_no: 'N°', combo_title: n => 'Combinazione N° ' + n, n_colors: n => n + ' colori',
    short_combos: 'comb.', copy: 'Copia', copy_hex: 'Copia palette HEX', copy_css: 'Copia CSS', close: 'Chiudi',
    copied: 'Copiato: ', copy_denied: 'Copia non consentita',
    footer: 'Creato da <a href="https://github.com/LilGeremia">LilGeremia</a>. Dati: <a href="https://github.com/mattdesl/dictionary-of-colour-combinations">mattdesl/dictionary-of-colour-combinations</a> (MIT). Opera originale: Sanzo Wada, <i>Haishoku Sōkan</i>, 1933–34.',
    settings: 'Impostazioni', language: 'Lingua', settings_note: 'I nomi dei colori restano in inglese, come nel dataset originale.',
    scan_tip: 'Punta il mirino sul tessuto, poi tocca Campiona. Meglio con luce naturale.',
    photo_tip: 'Tocca un punto della foto per leggerne il colore.',
    sample: 'Campiona', photo: 'Foto', photo_big: 'Scatta o carica una foto',
    cam_denied: 'Accesso alla fotocamera negato. Puoi scattare o caricare una foto.',
    cam_unavailable: 'La fotocamera non è disponibile in questo browser (succede nei browser interni di WhatsApp, Instagram, ecc.). Apri il link in Safari/Chrome oppure usa una foto.',
    similarity: 'somiglianza', read_color: 'Colore letto',
    cand_title: 'Quale colore intendi?', cand_hint: 'Non sono sicuro: ecco i colori Wada più vicini.',
    matched: n => 'Colore riconosciuto: ' + n, tap_photo_first: 'Tocca prima un punto della foto',
  },
  en: {
    doc_title: 'ColorDictionary — Sanzo Wada color combinations',
    h1: '配色事典 · ColorDictionary',
    sub: 'The 348 color combinations by Sanzo Wada (1933–34): browsable, linkable and… scannable with your camera',
    about_sum: 'About the book',
    about_p1: '<b>A Dictionary of Color Combinations</b> (配色事典, Seigensha, 2010) collects 348 combinations of 2, 3 and 4 colors from the 6-volume <i>Haishoku Sōkan</i> (配色総鑑), published by Sanzo Wada in 1933–1934. Wada (1883–1967) was a painter, teacher and costume designer — he won an Academy Award for the costumes of <i>Gate of Hell</i> (1953).',
    about_p2: 'This app uses the combination data (English names of the 159 colors, HEX, RGB, CMYK) from Matt DesLauriers\' open source dataset. On-screen colors are approximations of the printed ones. The Seigensha book is in print (vol. 1 and vol. 2); the 1933–35 originals can be read for free at the <a href="https://ndlsearch.ndl.go.jp/en/books/R100000002-I000000769429">National Diet Library</a>.',
    about_p3: 'Tap a combination for its codes; tap a color name to see every combination that contains it. Use the camera button to point at a fabric and find the closest Wada color. Every combination has a direct link (e.g. <a href="#combo-281">#combo-281</a>).',
    tab_all: 'All', tab_2: '2 colors', tab_3: '3', tab_4: '4', tab_colors: 'Color index',
    search_ph: 'Search a color or no. (e.g. Lilac, 12)',
    btn_scan: 'Scan a color with the camera', btn_settings: 'Settings',
    n_combos: n => (n === 1 ? '1 combination' : n + ' combinations'),
    n_colors_total: n => (n === 1 ? '1 color' : n + ' colors'),
    with_color: 'Combinations with', clear_filter: '✕ Clear filter', see_alt: 'See alternatives',
    combo_no: 'No.', combo_title: n => 'Combination No. ' + n, n_colors: n => n + ' colors',
    short_combos: 'combos', copy: 'Copy', copy_hex: 'Copy HEX palette', copy_css: 'Copy CSS', close: 'Close',
    copied: 'Copied: ', copy_denied: 'Copy not allowed',
    footer: 'Created by <a href="https://github.com/LilGeremia">LilGeremia</a>. Data: <a href="https://github.com/mattdesl/dictionary-of-colour-combinations">mattdesl/dictionary-of-colour-combinations</a> (MIT). Original work: Sanzo Wada, <i>Haishoku Sōkan</i>, 1933–34.',
    settings: 'Settings', language: 'Language', settings_note: 'Color names stay in English, as in the original dataset.',
    scan_tip: 'Point the reticle at the fabric, then tap Sample. Natural light works best.',
    photo_tip: 'Tap a spot on the photo to read its color.',
    sample: 'Sample', photo: 'Photo', photo_big: 'Take or upload a photo',
    cam_denied: 'Camera access was denied. You can take or upload a photo instead.',
    cam_unavailable: 'The camera is not available in this browser (this happens in the in-app browsers of WhatsApp, Instagram, etc.). Open the link in Safari/Chrome or use a photo.',
    similarity: 'match', read_color: 'Detected color',
    cand_title: 'Which color do you mean?', cand_hint: 'Not sure — here are the closest Wada colors.',
    matched: n => 'Color found: ' + n, tap_photo_first: 'Tap a spot on the photo first',
  },
};

let LANG = 'it';
try {
  const saved = localStorage.getItem('cd-lang');
  if (saved === 'it' || saved === 'en') LANG = saved;
  else LANG = (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en';
} catch (e) { LANG = (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en'; }

function t(key, arg) {
  const v = (I18N[LANG] && I18N[LANG][key] !== undefined) ? I18N[LANG][key] : I18N.it[key];
  return typeof v === 'function' ? v(arg) : v;
}
