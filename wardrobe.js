/* Armadio: capi salvati sul dispositivo (IndexedDB), editor con colore rilevato, consigli nelle combinazioni.
   Capo: { id, name, type, season: 'winter'|'summer'|'all', color: indice Wada, photo: Blob JPEG|null, created }
   Outfit: { id, name, season, items: [id capo], created } */
(function () {
  const { rankColors, medianRGB, dominantRGB, rgb2lab, de2000 } = window.ColorMath;
  const TYPES = ['top', 'bottom', 'outer', 'dress', 'shoes', 'accessory'];
  const SEASONS = ['winter', 'summer', 'all'];
  const MAX_PHOTO = 800, MAX_OUTFITS = 5, DETECTED = 3;
  const NEIGHBORS = 3, MAX_DE = 12; // tolleranza: al massimo 3 colori vicini, ciascuno entro ΔE2000 12

  S.season = (() => { const m = new Date().getMonth() + 1; return m >= 10 || m <= 3 ? 'winter' : 'summer'; })();
  S.wtype = '';
  S.wsub = 'items'; // sezione dell'Armadio: 'items' | 'outfits'
  const W = { items: [], outfits: [], persistent: true };
  let E = null; // stato dell'editor capo
  let O = null; // stato dell'editor outfit

  /* ---------- Storage ---------- */
  let memId = 1;
  const dbp = new Promise(res => {
    try {
      const r = indexedDB.open('colordictionary', 2);
      r.onupgradeneeded = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains('garments')) db.createObjectStore('garments', { keyPath: 'id', autoIncrement: true });
        if (!db.objectStoreNames.contains('outfits')) db.createObjectStore('outfits', { keyPath: 'id', autoIncrement: true });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = r.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
  function req(db, store, mode, fn) {
    return new Promise((res, rej) => {
      const tx = db.transaction(store, mode), r = fn(tx.objectStore(store));
      tx.oncomplete = () => res(r.result); tx.onerror = tx.onabort = () => rej(tx.error);
    });
  }
  async function dbAll(store = 'garments') { const db = await dbp; return db ? req(db, store, 'readonly', s => s.getAll()) : []; }
  async function dbPut(item, store = 'garments') { const db = await dbp; if (!db) { item.id = item.id || memId++; return item.id; } return req(db, store, 'readwrite', s => s.put(item)); }
  async function dbDel(id, store = 'garments') { const db = await dbp; if (db) await req(db, store, 'readwrite', s => s.delete(id)); }

  /* ---------- Utilità ---------- */
  const urls = new Map();
  function urlFor(g) {
    if (!g.photo) return null;
    if (!urls.has(g.id)) urls.set(g.id, URL.createObjectURL(g.photo));
    return urls.get(g.id);
  }
  function dropUrl(id) { if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); } }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const visible = g => S.season === 'all' || g.season === 'all' || g.season === S.season;
  const typeLabel = ty => t('type_' + ty);
  const seasonLabel = s => t('season_' + s);
  const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  const canvasBlob = cv => new Promise(res => cv.toBlob(res, 'image/jpeg', 0.82));

  function seg() {
    return `<div class="seg">${SEASONS.map(s => `<button data-wseason="${s}" class="${S.season === s ? 'on' : ''}">${t('seg_' + s)}</button>`).join('')}</div>`;
  }
  function thumb(g, withCap, sim) {
    const u = urlFor(g), dot = C[g.color][1];
    const img = u ? `<img src="${u}" alt="">` : `<div class="nophoto" style="background:${dot}"></div>`;
    return `<div class="th${sim ? ' sim' : ''}">${img}<i class="gdot" style="background:${dot}"></i>${sim ? `<i class="approx" title="${esc(t('w_approx_title', C[g.color][0]))}">≈</i>` : ''}${withCap ? `<span>${esc(g.name || typeLabel(g.type))}</span>` : ''}</div>`;
  }

  /* ---------- Vista Armadio: sezioni Capi | Outfit ---------- */
  const subSel = () => `<div class="seg wsub">${['items', 'outfits'].map(x => `<button data-wsub="${x}" class="${S.wsub === x ? 'on' : ''}">${t('sub_' + x)}</button>`).join('')}</div>`;
  function outfitCard(o) {
    const gs = o.items.map(id => W.items.find(g => g.id === id)).filter(Boolean);
    const th = gs.slice(0, 4).map(g => { const u = urlFor(g); return u ? `<img src="${u}" alt="">` : `<i style="background:${C[g.color][1]}"></i>`; }).join('');
    return `<div class="ocard" data-woutfit="${o.id}"><div class="ostrip">${th || '<i></i>'}</div><div class="gtx"><b>${esc(o.name || t('outfit_default'))}</b><span>${t('n_items', gs.length)} · ${seasonLabel(o.season)}</span></div></div>`;
  }
  function html() {
    const q = S.q, head = `<h2 class="wtitle">${t('w_title')}</h2>${subSel()}`;
    const note = `<p class="note wnote">${t(W.persistent ? 'w_storage_note' : 'w_storage_err')}</p>`;
    const seasonRow = `<div class="frow"><span class="flabel">${t('w_season')}</span>${seg()}</div>`;
    if (S.wsub === 'outfits') {
      const list = W.outfits.filter(o => visible(o) && (!q || (o.name || '').toLowerCase().includes(q))).sort((a, b) => b.created - a.created);
      $('#count').textContent = t('n_outfits', list.length);
      return head + `<button class="btn wadd" data-w="onew">+ ${t('w_new_outfit')}</button>
        <div class="wfilters">${seasonRow}</div>
        ${list.length ? `<div class="gridw">${list.map(outfitCard).join('')}</div>` : `<p class="empty">${t(W.outfits.length ? 'w_no_match_filter' : 'w_outfits_empty')}</p>`}`;
    }
    const list = W.items.filter(g => visible(g) && (!S.wtype || g.type === S.wtype) &&
      (!q || (g.name || '').toLowerCase().includes(q) || C[g.color][0].toLowerCase().includes(q)))
      .sort((a, b) => b.created - a.created);
    $('#count').textContent = t('n_items', list.length);
    const chips = ['', ...TYPES].map(ty => `<button class="chip ${S.wtype === ty ? 'on' : ''}" data-wtype="${ty}">${ty ? typeLabel(ty) : t('all_types')}</button>`).join('');
    const cards = list.map(g => `<div class="gcard" data-wedit="${g.id}">${thumb(g)}<div class="gtx"><b>${esc(g.name || typeLabel(g.type))}</b><span>${typeLabel(g.type)} · ${seasonLabel(g.season)}</span><span>${C[g.color][0]}</span></div></div>`).join('');
    return head + `<button class="btn wadd" data-w="add">+ ${t('w_add')}</button>
      <div class="wfilters">${seasonRow}<div class="frow"><span class="flabel">${t('w_type')}</span><div class="chips">${chips}</div></div></div>
      ${list.length ? `<div class="gridw">${cards}</div>` : `<p class="empty">${t(W.items.length ? 'w_no_match_filter' : 'w_empty')}</p>`}
      <div class="wfoot"><b>${t('w_backup')}</b><div><button class="btn ghost" data-w="export">${t('w_export')}</button><button class="btn ghost" data-w="import">${t('w_import')}</button></div>${note}</div>`;
  }

  /* ---------- Consigli nella finestra della combinazione ---------- */
  /* Tolleranza: per ogni colore Wada, i NEIGHBORS colori più vicini entro MAX_DE (CIEDE2000) */
  let NEI = null;
  function neighbours() {
    if (NEI) return NEI;
    const labs = C.map(c => rgb2lab(c[2][0], c[2][1], c[2][2]));
    NEI = labs.map((l, i) => labs.map((m, j) => ({ j, de: j === i ? Infinity : de2000(l, m) }))
      .filter(x => x.de <= MAX_DE).sort((x, y) => x.de - y.de).slice(0, NEIGHBORS));
    return NEI;
  }
  // Capi con il colore c (d = 0) o con un suo vicino (d = ΔE), in ordine di vicinanza
  function matchesFor(c, vis) {
    const near = new Map(neighbours()[c].map(x => [x.j, x.de]));
    return vis.filter(g => g.color === c || near.has(g.color))
      .map(g => ({ g, d: g.color === c ? 0 : near.get(g.color) }))
      .sort((a, b) => a.d - b.d || b.g.created - a.g.created);
  }

  function outfits(k, per) {
    const lists = per.map(a => a.slice(0, 8)), res = [];
    (function rec(i, pick) {
      if (i === k.length) {
        const p = pick.filter(Boolean);
        if (p.length < 2 || new Set(p.map(x => x.g.type)).size !== p.length) return;
        res.push(p); return;
      }
      for (const x of lists[i]) rec(i + 1, pick.concat([x]));
      rec(i + 1, pick.concat([null]));
    })(0, []);
    const exact = o => o.filter(x => x.d === 0).length, dist = o => o.reduce((s, x) => s + x.d, 0);
    res.sort((a, b) => b.length - a.length || exact(b) - exact(a) || dist(a) - dist(b));
    const out = [];
    for (const o of res) {
      if (out.length >= MAX_OUTFITS) break;
      if (out.some(p => o.every(x => p.some(y => y.g === x.g)))) continue; // già coperto da un outfit migliore
      out.push(o);
    }
    return out;
  }
  function comboSection(k) {
    let h = `<div class="wsec"><div class="wsec-h"><b>${t('w_from')}</b>${seg()}</div>`;
    if (!W.items.length) return h + `<p class="note">${t('w_empty_combo')}</p><button class="btn ghost" data-wgoto>${t('w_add_first')}</button></div>`;
    const vis = W.items.filter(visible);
    const per = k.map(c => matchesFor(c, vis));
    if (!per.some(a => a.length)) return h + `<p class="note">${t('w_no_match')}</p></div>`;
    const outs = outfits(k, per);
    if (outs.length) {
      h += `<div class="wlabel">${t('w_outfits')}</div>` + outs.map(o => {
        const sims = o.filter(x => x.d > 0).length;
        return `<div class="outfit"><div class="ths">${o.map(x => thumb(x.g, true, x.d > 0)).join('')}</div><small>${o.length}/${k.length} ${o.length === k.length ? t('w_complete') : t('w_partial')}${sims ? ' · ' + t('w_similar', sims) : ''}</small></div>`;
      }).join('');
    }
    h += `<div class="wlabel">${t('w_by_color')}</div>` + k.map((c, i) =>
      `<div class="wc"><div class="sw" style="background:${C[c][1]}" title="${C[c][0]}"></div>${per[i].length ? `<div class="ths">${per[i].map(x => thumb(x.g, true, x.d > 0)).join('')}</div>` : `<i class="miss">${t('w_missing')}</i>`}</div>`).join('');
    return h + '</div>';
  }

  function refresh() {
    render();
    if ($('#dlg').open && curCombo) openCombo(curCombo);
  }

  /* ---------- Editor ---------- */
  function ensureDialog(id = 'wdlg') {
    let d = document.getElementById(id);
    if (!d) { d = document.createElement('dialog'); d.id = id; document.body.appendChild(d); }
    return d;
  }
  function openEditor(id) {
    const g = id != null ? W.items.find(x => x.id === id) : null;
    E = { id: g ? g.id : null, orig: g, color: g ? g.color : null, rgb: null, changed: false, hasPhoto: !!(g && g.photo) };
    const d = ensureDialog();
    d.innerHTML = `<div class="dl"><h2>${t(g ? 'w_title_edit' : 'w_title_add')}</h2>
      <div class="wphoto"><canvas id="wcv" hidden></canvas><div id="wph" class="wph">${t('w_no_photo')}</div><div id="wmark" class="wmark" hidden></div></div>
      <div class="acts"><button class="btn ghost" data-w="cam">${t('w_take')}</button><button class="btn ghost" data-w="gal">${t('w_gallery')}</button></div>
      <p class="note" id="wtip" hidden>${t('w_tap_hint')}</p>
      <div class="field"><label>${t('w_color')}</label>
        <div class="cpick"><button type="button" class="cp-trigger" data-w="cpt"><span class="sw" id="cpsw"></span><span id="cpname"></span><span class="car">▾</span></button>
          <div class="cp-panel" id="cpp" hidden><input type="search" id="cps" placeholder="${esc(t('w_search_color'))}"><div id="cpl"></div></div></div></div>
      <div class="field"><label>${t('w_type')}</label><select id="wtype">${TYPES.map(ty => `<option value="${ty}">${typeLabel(ty)}</option>`).join('')}</select></div>
      <div class="field"><label>${t('w_season')}</label><select id="wseason">${SEASONS.map(s => `<option value="${s}">${seasonLabel(s)}</option>`).join('')}</select></div>
      <div class="field"><label>${t('w_name')}</label><input type="text" id="wname" maxlength="80" placeholder="${esc(t('w_name_ph'))}"></div>
      <div class="nav"><button class="btn ghost" data-w="del" ${g ? '' : 'hidden'}>${t('w_delete')}</button><button class="btn ghost" data-close>${t('cancel')}</button><button class="btn" data-w="save">${t('w_save')}</button></div></div>`;
    $('#wtype').value = g ? g.type : 'top';
    $('#wseason').value = g ? g.season : 'all';
    $('#wname').value = g ? g.name || '' : '';
    $('#cps').addEventListener('input', renderPicker);
    $('#wcv').addEventListener('click', onPhotoTap);
    updateTrigger(); renderPicker();
    if (!d.open) d.showModal();
    if (g && g.photo) { // mostra la foto salvata (non cambia colore né rilevamento)
      createImageBitmap(g.photo).then(b => drawBitmap(b, false)).catch(() => {});
    }
  }
  function drawBitmap(src, detect) {
    const w = src.width, h = src.height, k = Math.min(1, MAX_PHOTO / Math.max(w, h));
    const cv = $('#wcv'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0, cv.width, cv.height);
    cv.hidden = false; $('#wph').hidden = true; $('#wtip').hidden = false;
    E.hasPhoto = true;
    if (detect) {
      const sm = document.createElement('canvas'); sm.width = sm.height = 48;
      const sctx = sm.getContext('2d', { willReadFrequently: true });
      sctx.drawImage(cv, 0, 0, 48, 48);
      setReference(dominantRGB(sctx.getImageData(0, 0, 48, 48).data, 48, 48));
    }
  }
  function setReference(rgb) {
    E.rgb = rgb; E.color = rankColors(rgb)[0].i;
    updateTrigger(); renderPicker();
  }
  async function loadFile(file) {
    if (!file || !E) return;
    let src;
    try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) {
      try { src = await new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = rej; im.src = u; }); }
      catch (e2) { return; }
    }
    E.changed = true; $('#wmark').hidden = true;
    drawBitmap(src, true);
  }
  function onPhotoTap(ev) {
    const cv = ev.currentTarget, r = cv.getBoundingClientRect(), cw = cv.width, ch = cv.height;
    const s = Math.min(r.width / cw, r.height / ch);
    const px = (ev.clientX - r.left - (r.width - cw * s) / 2) / s, py = (ev.clientY - r.top - (r.height - ch * s) / 2) / s;
    if (px < 0 || py < 0 || px >= cw || py >= ch) return;
    const side = Math.round(Math.max(6, Math.min(cw, ch) * 0.03));
    const x0 = Math.min(Math.max(0, Math.round(px - side / 2)), cw - side), y0 = Math.min(Math.max(0, Math.round(py - side / 2)), ch - side);
    const mk = $('#wmark'), wr = cv.parentElement.getBoundingClientRect();
    mk.hidden = false; mk.style.left = (ev.clientX - wr.left) + 'px'; mk.style.top = (ev.clientY - wr.top) + 'px';
    setReference(medianRGB(cv.getContext('2d').getImageData(x0, y0, side, side).data));
  }

  /* Selettore colore con campioni */
  function updateTrigger() {
    const c = E.color;
    $('#cpsw').style.background = c == null ? 'transparent' : C[c][1];
    $('#cpname').textContent = c == null ? t('w_pick_color') : C[c][0];
  }
  function renderPicker() {
    if (!E) return;
    const q = ($('#cps').value || '').trim().toLowerCase();
    let order, det = new Set();
    if (E.rgb) { order = rankColors(E.rgb).map(x => x.i); order.slice(0, DETECTED).forEach(i => det.add(i)); }
    else order = C.map((c, i) => i);
    const rows = order.filter(i => !q || C[i][0].toLowerCase().includes(q)).map(i =>
      `<div class="cp-row ${E.color === i ? 'sel' : ''}" data-wc="${i}"><span class="sw" style="background:${C[i][1]}"></span><span class="nm">${C[i][0]}</span>${det.has(i) ? `<em class="badge">${t('w_detected')}</em>` : ''}</div>`);
    $('#cpl').innerHTML = rows.join('') || `<p class="note">—</p>`;
  }

  async function save() {
    if (E.color == null) { toast(t('w_color_required')); return; }
    const item = {
      id: E.id != null ? E.id : undefined, name: $('#wname').value.trim(), type: $('#wtype').value, season: $('#wseason').value,
      color: E.color, photo: E.orig ? E.orig.photo : null, created: E.orig ? E.orig.created : Date.now(),
    };
    if (E.changed) item.photo = await canvasBlob($('#wcv'));
    if (item.id === undefined) delete item.id;
    try {
      item.id = await dbPut(item);
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { /* ignore */ }
    } catch (e) { toast(t('w_save_error')); return; }
    const i = W.items.findIndex(x => x.id === item.id);
    dropUrl(item.id);
    if (i >= 0) W.items[i] = item; else W.items.push(item);
    $('#wdlg').close(); toast(t('w_saved')); refresh();
  }
  async function remove() {
    if (!E || E.id == null) return;
    const used = W.outfits.filter(o => o.items.includes(E.id));
    if (!confirm(used.length ? t('w_confirm_delete_used', used.length) : t('w_confirm_delete'))) return;
    await dbDel(E.id); dropUrl(E.id);
    W.items = W.items.filter(x => x.id !== E.id);
    for (const o of used) { // il capo esce dagli outfit; quelli rimasti vuoti vengono eliminati
      o.items = o.items.filter(i => i !== E.id);
      if (o.items.length < 2) { await dbDel(o.id, 'outfits'); W.outfits = W.outfits.filter(x => x !== o); }
      else await dbPut(o, 'outfits');
    }
    $('#wdlg').close(); refresh();
  }

  /* ---------- Outfit ---------- */
  function openOutfitEditor(id) {
    const o = id != null ? W.outfits.find(x => x.id === id) : null;
    O = { id: o ? o.id : null, orig: o, sel: new Set(o ? o.items.filter(i => W.items.some(g => g.id === i)) : []) };
    const d = ensureDialog('odlg');
    const list = W.items.slice().sort((a, b) => b.created - a.created);
    d.innerHTML = `<div class="dl"><h2>${t(o ? 'w_outfit_edit' : 'w_outfit_new')}</h2>
      <div class="field"><label>${t('w_name')}</label><input type="text" id="oname" maxlength="80" placeholder="${esc(t('w_outfit_name_ph'))}"></div>
      <div class="field"><label>${t('w_season')}</label><select id="oseason">${SEASONS.map(s => `<option value="${s}">${seasonLabel(s)}</option>`).join('')}</select></div>
      <div class="wlabel" id="ocount"></div>
      ${list.length ? `<div class="pgrid">${list.map(g => `<div class="pk ${O.sel.has(g.id) ? 'sel' : ''}" data-wpick="${g.id}">${thumb(g, true)}<i class="chk">✓</i></div>`).join('')}</div>` : `<p class="note">${t('w_outfit_no_items')}</p>`}
      <div class="nav"><button class="btn ghost" data-w="odel" ${o ? '' : 'hidden'}>${t('w_delete')}</button><button class="btn ghost" data-close>${t('cancel')}</button><button class="btn" data-w="osave">${t('w_save')}</button></div></div>`;
    $('#oname').value = o ? o.name || '' : '';
    $('#oseason').value = o ? o.season : S.season;
    $('#ocount').textContent = t('n_selected', O.sel.size);
    if (!d.open) d.showModal();
  }
  async function saveOutfit() {
    if (O.sel.size < 2) { toast(t('w_outfit_min')); return; }
    const item = { name: $('#oname').value.trim(), season: $('#oseason').value, items: [...O.sel], created: O.orig ? O.orig.created : Date.now() };
    if (O.id != null) item.id = O.id;
    try { item.id = await dbPut(item, 'outfits'); } catch (e) { toast(t('w_save_error')); return; }
    const i = W.outfits.findIndex(x => x.id === item.id);
    if (i >= 0) W.outfits[i] = item; else W.outfits.push(item);
    $('#odlg').close(); toast(t('w_outfit_saved')); refresh();
  }
  async function removeOutfit() {
    if (!O || O.id == null || !confirm(t('w_outfit_confirm_delete'))) return;
    await dbDel(O.id, 'outfits');
    W.outfits = W.outfits.filter(x => x.id !== O.id);
    $('#odlg').close(); refresh();
  }

  /* ---------- Esporta / Importa ---------- */
  async function exportAll() {
    const items = [];
    for (const g of W.items) items.push({ ref: g.id, name: g.name, type: g.type, season: g.season, color: g.color, colorName: C[g.color][0], created: g.created, photo: g.photo ? await blobToDataURL(g.photo) : null });
    const outfits = W.outfits.map(o => ({ name: o.name, season: o.season, created: o.created, items: o.items }));
    const blob = new Blob([JSON.stringify({ app: 'ColorDictionary', version: 2, items, outfits })], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'colordictionary-armadio.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(t('w_exported', items.length));
  }
  async function importFile(file) {
    let data;
    try { data = JSON.parse(await file.text()); } catch (e) { toast(t('w_import_error')); return; }
    if (!data || data.app !== 'ColorDictionary' || !Array.isArray(data.items)) { toast(t('w_import_error')); return; }
    let n = 0; const idMap = new Map();
    for (const x of data.items) {
      if (!Number.isInteger(x.color) || !C[x.color]) continue;
      const item = { name: String(x.name || '').slice(0, 80), type: TYPES.includes(x.type) ? x.type : 'top', season: SEASONS.includes(x.season) ? x.season : 'all', color: x.color, created: +x.created || Date.now(), photo: null };
      if (typeof x.photo === 'string' && x.photo.startsWith('data:image/')) { try { item.photo = await (await fetch(x.photo)).blob(); } catch (e) { /* senza foto */ } }
      item.id = await dbPut(item); W.items.push(item); n++;
      if (x.ref != null) idMap.set(x.ref, item.id);
    }
    if (Array.isArray(data.outfits)) { // gli outfit puntano ai capi tramite il riferimento del file, rimappato sui nuovi id
      for (const x of data.outfits) {
        const ids = (Array.isArray(x.items) ? x.items : []).map(r => idMap.get(r)).filter(i => i != null);
        if (!ids.length) continue;
        const o = { name: String(x.name || '').slice(0, 80), season: SEASONS.includes(x.season) ? x.season : 'all', items: ids, created: +x.created || Date.now() };
        o.id = await dbPut(o, 'outfits'); W.outfits.push(o);
      }
    }
    toast(t('w_imported', n)); refresh();
  }

  /* ---------- Eventi ---------- */
  const fileCam = document.createElement('input'), fileGal = document.createElement('input'), fileImp = document.createElement('input');
  fileCam.type = fileGal.type = fileImp.type = 'file'; fileCam.accept = fileGal.accept = 'image/*'; fileCam.setAttribute('capture', 'environment');
  fileImp.accept = 'application/json,.json'; [fileCam, fileGal, fileImp].forEach(f => { f.hidden = true; document.body.appendChild(f); });
  [fileCam, fileGal].forEach(f => f.addEventListener('change', () => { const x = f.files[0]; f.value = ''; loadFile(x); }));
  fileImp.addEventListener('change', () => { const x = fileImp.files[0]; fileImp.value = ''; if (x) importFile(x); });

  document.addEventListener('click', e => {
    const tg = e.target;
    const s = tg.closest('[data-wseason]'); if (s) { S.season = s.dataset.wseason; refresh(); return; }
    const ty = tg.closest('[data-wtype]'); if (ty) { S.wtype = ty.dataset.wtype; render(); return; }
    const sb = tg.closest('[data-wsub]'); if (sb) { S.wsub = sb.dataset.wsub; render(); return; }
    const oe = tg.closest('[data-woutfit]'); if (oe) { openOutfitEditor(+oe.dataset.woutfit); return; }
    const pk = tg.closest('[data-wpick]');
    if (pk && O) {
      const id = +pk.dataset.wpick;
      if (O.sel.has(id)) O.sel.delete(id); else O.sel.add(id);
      pk.classList.toggle('sel', O.sel.has(id)); $('#ocount').textContent = t('n_selected', O.sel.size);
      return;
    }
    const ed = tg.closest('[data-wedit]'); if (ed) { openEditor(+ed.dataset.wedit); return; }
    const pick = tg.closest('[data-wc]'); if (pick && E) { E.color = +pick.dataset.wc; $('#cpp').hidden = true; updateTrigger(); renderPicker(); return; }
    if (tg.closest('[data-wgoto]')) { $('#dlg').close(); setTab('wardrobe'); window.scrollTo(0, 0); return; }
    const a = tg.closest('[data-w]'); if (!a) return;
    switch (a.dataset.w) {
      case 'add': openEditor(null); break;
      case 'onew': openOutfitEditor(null); break;
      case 'osave': saveOutfit(); break;
      case 'odel': removeOutfit(); break;
      case 'export': exportAll(); break;
      case 'import': fileImp.click(); break;
      case 'cam': fileCam.click(); break;
      case 'gal': fileGal.click(); break;
      case 'cpt': { const p = $('#cpp'); p.hidden = !p.hidden; if (!p.hidden) { $('#cps').value = ''; renderPicker(); const sel = p.querySelector('.sel'); if (sel) sel.scrollIntoView({ block: 'nearest' }); } break; }
      case 'save': save(); break;
      case 'del': remove(); break;
    }
  });

  window.Wardrobe = { html, comboSection, relang: refresh, _test: { W, outfits, openEditor, loadFile, neighbours, matchesFor, openOutfitEditor } };
  Promise.all([dbAll(), dbAll('outfits')]).then(([items, outs]) => { W.items = items; W.outfits = outs; }).catch(() => {}).then(async () => {
    W.persistent = !!(await dbp); refresh();
  });
})();
