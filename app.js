const C = window.WADA.colors, K = window.WADA.combos;
const S = { tab: 'all', color: null, q: '' };
const Scan = { chosen: null, rgb: null, ranked: null }; // ultimo risultato della fotocamera
let curCombo = null;
const $ = s => document.querySelector(s);

const byColor = C.map(() => []);
K.forEach((k, i) => k.forEach(c => byColor[c].push(i)));

function toast(msg) {
  const e = $('#toast'); e.textContent = msg; e.classList.add('on');
  clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 1600);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast(t('copied') + text); }
  catch (e) { toast(t('copy_denied')); }
}

function render() {
  const out = $('#out'); let h = '';
  // Info sul libro solo sulla home delle combinazioni, non in Armadio e Indice colori
  document.body.classList.toggle('aux-view', S.tab === 'wardrobe' || S.tab === 'colors');
  document.body.classList.toggle('wardrobe-view', S.tab === 'wardrobe');
  $('#q').placeholder = t(S.tab === 'wardrobe' ? 'search_w' : 'search_ph'); // niente tab né fotocamera: sono delle combinazioni
  if (S.tab === 'wardrobe') {
    out.innerHTML = window.Wardrobe ? window.Wardrobe.html() : '';
    $('#filter').classList.remove('show');
    return;
  }
  if (S.tab === 'colors') {
    const list = C.map((c, i) => i).filter(i => !S.q || C[i][0].toLowerCase().includes(S.q));
    $('#count').textContent = t('n_colors_total', list.length);
    h = '<div class="cgrid">' + list.map(i =>
      `<div class="col" data-c="${i}"><div class="sw" style="background:${C[i][1]}"></div><div class="t"><b>${C[i][0]}</b><span>${C[i][1]} · ${byColor[i].length} ${t('short_combos')}</span></div></div>`).join('') + '</div>';
  } else {
    const list = K.map((k, i) => i).filter(i => {
      const k = K[i];
      if (S.tab !== 'all' && k.length != +S.tab) return false;
      if (S.color !== null && !k.includes(S.color)) return false;
      if (S.q) {
        if (/^\d+$/.test(S.q)) return String(i + 1).startsWith(S.q);
        return k.some(c => C[c][0].toLowerCase().includes(S.q));
      }
      return true;
    });
    $('#count').textContent = t('n_combos', list.length);
    h = '<div class="grid">' + list.map(i =>
      `<a class="combo" href="#combo-${i + 1}"><div class="strip">${K[i].map(c => `<div style="background:${C[c][1]}"></div>`).join('')}</div><div class="meta"><b>${t('combo_no')} ${i + 1}</b><span>${t('n_colors', K[i].length)}</span></div></a>`).join('') + '</div>';
  }
  out.innerHTML = h;
  const f = $('#filter');
  if (S.color !== null && S.tab !== 'colors') {
    f.classList.add('show');
    $('#fsw').style.background = C[S.color][1];
    $('#ftxt').innerHTML = t('with_color') + ' <b>' + C[S.color][0] + '</b>';
    $('#falt').hidden = !(Scan.chosen === S.color && Scan.ranked);
  } else f.classList.remove('show');
}

function setColor(i, fromScan) {
  S.color = i;
  if (!fromScan) Scan.chosen = null;
  if (S.tab === 'colors') setTab('all'); else render();
  location.hash = 'color-' + (i + 1);
  window.scrollTo(0, 0);
}
function setTab(tab) {
  S.tab = tab;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  render();
}

function openCombo(n) {
  const k = K[n - 1]; if (!k) return;
  curCombo = n;
  const dlg = $('#dlg');
  dlg.innerHTML = `<div class="big">${k.map(c => `<div style="background:${C[c][1]}"></div>`).join('')}</div><div class="dl"><h2>${t('combo_title', n)}</h2>
 ${k.map(c => { const [nm, hx, rgb, cm] = C[c]; return `<div class="row"><div class="sw" style="background:${hx}"></div><div class="info"><b data-go="${c}">${nm}</b><br><code>HEX ${hx.toUpperCase()} · RGB ${rgb.join(', ')} · CMYK ${cm.join(' / ')}</code></div><button class="btn ghost" data-cp="${hx.toUpperCase()}">${t('copy')}</button></div>`; }).join('')}
 ${window.Wardrobe ? window.Wardrobe.comboSection(k) : ''}
 <div class="acts"><button class="btn" data-cp="${k.map(c => C[c][1].toUpperCase()).join(', ')}">${t('copy_hex')}</button><button class="btn ghost" data-cp="${k.map((c, j) => '--c' + (j + 1) + ': ' + C[c][1] + ';').join(' ')}">${t('copy_css')}</button></div>
 <div class="nav"><button class="btn ghost" data-nav="${n - 1}" ${n < 2 ? 'disabled' : ''}>← ${n > 1 ? n - 1 : ''}</button><button class="btn ghost" data-close>${t('close')}</button><button class="btn ghost" data-nav="${n + 1}" ${n >= K.length ? 'disabled' : ''}>${n < K.length ? n + 1 : ''} →</button></div></div>`;
  if (!dlg.open) dlg.showModal();
}

/* ---- Lingua ---- */
function applyLang() {
  document.documentElement.lang = LANG;
  document.title = t('doc_title');
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach(e => { e.innerHTML = t(e.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-label]').forEach(e => { const v = t(e.dataset.i18nLabel); e.setAttribute('aria-label', v); e.title = v; });
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
  render();
  if ($('#dlg').open && curCombo) openCombo(curCombo);
  if (window.CameraUI) window.CameraUI.relang();
  if (window.Wardrobe) window.Wardrobe.relang();
}
function setLang(l) {
  LANG = l;
  try { localStorage.setItem('cd-lang', l); } catch (e) { /* ignore */ }
  applyLang();
}

/* ---- Eventi ---- */
document.addEventListener('click', e => {
  const tg = e.target;
  const cp = tg.closest('[data-cp]'); if (cp) { copy(cp.dataset.cp); return; }
  const go = tg.closest('[data-go]'); if (go) { $('#dlg').close(); setColor(+go.dataset.go); return; }
  const nv = tg.closest('[data-nav]'); if (nv) { location.hash = 'combo-' + nv.dataset.nav; return; }
  if (tg.closest('[data-close]')) { const d = tg.closest('dialog'); if (d) d.close(); return; }
  const mn = tg.closest('[data-menu]');
  if (mn) {
    $('#mdlg').close();
    const v = mn.dataset.menu;
    if (v === 'settings') $('#sdlg').showModal();
    else if (v === 'calibrate') { if (window.CameraUI) window.CameraUI.calibrate(); }
    else {
      S.q = ''; $('#q').value = ''; // la ricerca non deve restare tra una vista e l'altra
      setTab(v === 'home' ? 'all' : v); window.scrollTo(0, 0);
    }
    return;
  }
  const lg = tg.closest('[data-lang]'); if (lg) { setLang(lg.dataset.lang); return; }
  const col = tg.closest('.col'); if (col) { setColor(+col.dataset.c); return; }
  const tb = tg.closest('#tabs button'); if (tb) { setTab(tb.dataset.t); return; }
});
['#dlg', '#sdlg', '#cdlg', '#mdlg'].forEach(id => $(id).addEventListener('click', e => { if (e.target.id === id.slice(1)) e.target.close(); }));
$('#dlg').addEventListener('close', () => {
  curCombo = null;
  if (/^#combo-/.test(location.hash)) history.replaceState(null, '', S.color !== null ? '#color-' + (S.color + 1) : location.pathname);
});
$('#menuBtn').onclick = () => {
  const on = !!(window.CameraUI && window.CameraUI.calStatus());
  $('#calStat').textContent = t(on ? 'cal_on' : 'cal_off');
  $('#mdlg').showModal();
};
$('#fclear').onclick = () => { S.color = null; Scan.chosen = null; history.replaceState(null, '', location.pathname); render(); };
$('#q').oninput = e => { S.q = e.target.value.trim().toLowerCase(); render(); };

function route() {
  const h = location.hash; let m;
  if ((m = h.match(/^#combo-(\d+)$/))) openCombo(+m[1]);
  else if ((m = h.match(/^#color-(\d+)$/))) {
    const i = +m[1] - 1;
    if (C[i] && S.color !== i) { S.color = i; if (S.tab === 'colors') S.tab = 'all'; setTab(S.tab); }
  }
}
addEventListener('hashchange', route);
applyLang();
route();
