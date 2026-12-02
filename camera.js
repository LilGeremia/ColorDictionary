/* Scansione colore: anteprima live, mirino centrale, mediana dei pixel, ranking CIEDE2000.
   Se il migliore è entro CONFIDENT_DE si va dritti alla pagina colore, altrimenti si mostrano i candidati. */
(function () {
  const CONFIDENT_DE = 7;   // soglia sul ΔE2000 del 1° candidato (da tarare con prove reali)
  const MAX_CANDIDATES = 5;
  const RET_PX = 72;        // diametro del mirino in px CSS (vedi #reticle)
  const { medianRGB, rankColors } = window.ColorMath;

  const cam = $('#cam'), vid = $('#vid'), photo = $('#photo'), marker = $('#marker');
  const sc = document.createElement('canvas'); sc.width = sc.height = 24;
  const sctx = sc.getContext('2d', { willReadFrequently: true });
  let stream = null, timer = null, mode = 'live', cur = null, session = 0, errKey = null;

  const rgbCss = r => `rgb(${r[0]},${r[1]},${r[2]})`;
  const hex = r => '#' + r.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  const pct = de => Math.round(100 * Math.exp(-de / 12));

  function setMode(m) {
    mode = m; cur = null;
    vid.hidden = m !== 'live'; $('#reticle').hidden = m !== 'live'; $('#camCal').hidden = m !== 'live';
    if (m !== 'live') { calPanel(null); endCal(); }
    photo.hidden = m !== 'photo'; marker.hidden = true;
    $('#camTip').textContent = t(m === 'live' ? 'scan_tip' : 'photo_tip');
  }
  function showErr(key) {
    errKey = key; $('#camErr').hidden = !key;
    if (key) $('#camErrTxt').textContent = t(key);
  }
  function readout(rgb) {
    const top = rankColors(rgb)[0];
    $('#rsw').style.background = rgbCss(rgb);
    $('#rname').textContent = C[top.i][0];
    $('#rinfo').textContent = hex(rgb) + ' · ' + pct(top.de) + '% ' + t('similarity');
  }

  function rawVideo() {
    const vw = vid.videoWidth, vh = vid.videoHeight, r = vid.getBoundingClientRect();
    const scale = Math.max(r.width / vw, r.height / vh);        // object-fit: cover
    const side = Math.max(4, Math.min(vw, vh, (RET_PX * 0.7) / scale)); // quadrato inscritto nel mirino
    sctx.drawImage(vid, vw / 2 - side / 2, vh / 2 - side / 2, side, side, 0, 0, 24, 24);
    return medianRGB(sctx.getImageData(0, 0, 24, 24).data);
  }
  const sampleVideo = () => applyCal(rawVideo());

  /* ---- Taratura facoltativa: foglio bianco/grigio → guadagni per canale (salvati sul dispositivo) ---- */
  const CAL_KEY = 'cd-cal', SKIP_KEY = 'cd-cal-skip';
  let cal = null, calState = null, calOnly = false, lockDone = false;
  try { cal = JSON.parse(localStorage.getItem(CAL_KEY)); } catch (e) { cal = null; }
  if (!cal || !Array.isArray(cal.g) || cal.g.length !== 3 || !cal.g.every(x => x > 0.3 && x < 3)) cal = null;
  const clamp255 = v => Math.max(0, Math.min(255, Math.round(v)));
  function applyCal(rgb) { return cal ? rgb.map((v, i) => clamp255(v * cal.g[i])) : rgb; }
  function makeGains(rgb) {
    const [r, g, b] = rgb, y = (r + g + b) / 3;
    if (y < 60) return { err: 'cal_dark' };
    if (Math.max(r, g, b) >= 252) return { err: 'cal_bright' };
    if (Math.max(r, g, b) / Math.max(1, Math.min(r, g, b)) > 1.6) return { err: 'cal_not_neutral' };
    return { g: [y / r, y / g, y / b] };
  }
  const calSkipped = () => { try { return !!localStorage.getItem(SKIP_KEY); } catch (e) { return false; } };
  function calPanel(state) {
    calState = state;
    const p = $('#calPanel'); p.hidden = !state;
    if (!state) return;
    $('#calT').textContent = t(state === 'intro' ? 'cal_title' : 'cal_active');
    $('#calP').innerHTML = state === 'intro' ? t('cal_intro') : t('cal_note');
    $('#calB').innerHTML = state === 'intro'
      ? `<button class="btn" data-cal="start">${t('cal_now')}</button><button class="btn ghost light" data-cal="skip">${t('cal_skip')}</button>`
      : `<button class="btn" data-cal="start">${t('cal_redo')}</button><button class="btn ghost light" data-cal="remove">${t('cal_remove')}</button><button class="btn ghost light" data-cal="hide">${t('close')}</button>`;
  }
  function endCal() {
    cam.classList.remove('calibrating'); $('#calBar').hidden = true;
    $('#camTip').textContent = t(mode === 'live' ? 'scan_tip' : 'photo_tip');
  }
  function calAction(a) {
    if (a === 'start') { calPanel(null); cam.classList.add('calibrating'); $('#calBar').hidden = false; $('#camTip').textContent = t('cal_tip'); }
    else if (a === 'skip') { try { localStorage.setItem(SKIP_KEY, '1'); } catch (e) { /* ignore */ } calPanel(null); }
    else if (a === 'hide') calPanel(null);
    else if (a === 'remove') { cal = null; try { localStorage.removeItem(CAL_KEY); } catch (e) { /* ignore */ } calPanel(null); toast(t('cal_removed')); }
    else if (a === 'go') {
      if (!vid.videoWidth) return;
      if (!lockDone) { toast(t('cal_wait')); return; }
      const res = makeGains(rawVideo());
      if (res.err) { toast(t(res.err)); return; }
      cal = { g: res.g, t: Date.now() };
      try { localStorage.setItem(CAL_KEY, JSON.stringify(cal)); } catch (e) { /* ignore */ }
      endCal(); toast(t('cal_saved'));
      if (calOnly) close();
    } else if (a === 'cancel') { endCal(); if (calOnly) close(); }
  }
  function tick() {
    if (mode !== 'live' || !vid.videoWidth) return;
    cur = sampleVideo(); readout(cur);
  }

  // Tentativo facoltativo: blocca il bilanciamento del bianco (supportato solo da alcuni Chrome Android)
  function lockWhiteBalance(track) {
    try {
      const caps = track.getCapabilities && track.getCapabilities();
      if (caps && caps.whiteBalanceMode && caps.whiteBalanceMode.includes('single-shot'))
        track.applyConstraints({ advanced: [{ whiteBalanceMode: 'single-shot' }] }).catch(() => {});
    } catch (e) { /* non supportato: si va avanti */ }
  }

  async function open() {
    const mine = ++session; lockDone = false;
    cam.hidden = false; document.body.classList.add('noscroll');
    setMode('live'); showErr(null); $('#rname').textContent = '—'; $('#rinfo').textContent = '';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { showErr('cam_unavailable'); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (mine !== session) { s.getTracks().forEach(x => x.stop()); return; }
      stream = s; vid.srcObject = s;
      await vid.play().catch(() => {});
      timer = setInterval(tick, 200);
      if (calOnly) calAction('start'); // aperta dal menu: parte subito dal passo di taratura
      setTimeout(() => {
        if (mine !== session || !stream) return;
        lockWhiteBalance(stream.getVideoTracks()[0]);
        // Prima apertura: propone la taratura (facoltativa), dopo il blocco del bilanciamento del bianco
        setTimeout(() => { lockDone = true; }, 400);
        if (!cal && !calSkipped() && !calOnly) setTimeout(() => { if (mine === session && stream && !calState) calPanel('intro'); }, 400);
      }, 1500);
    } catch (e) {
      if (mine === session) showErr(e && e.name === 'NotAllowedError' ? 'cam_denied' : 'cam_unavailable');
    }
  }
  function stopStream() {
    clearInterval(timer); timer = null;
    if (stream) { stream.getTracks().forEach(x => x.stop()); stream = null; }
    vid.srcObject = null;
  }
  function close() { calOnly = false; session++; stopStream(); calPanel(null); endCal(); cam.hidden = true; document.body.classList.remove('noscroll'); }

  /* ---- Fallback foto ---- */
  function loadImage(file) {
    return new Promise((res, rej) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { URL.revokeObjectURL(u); res(im); };
      im.onerror = rej; im.src = u;
    });
  }
  async function onFile(e) {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    let src;
    try { src = await createImageBitmap(f, { imageOrientation: 'from-image' }); }
    catch (err) { try { src = await loadImage(f); } catch (e2) { return; } }
    const w = src.width, h = src.height, k = Math.min(1, 1600 / Math.max(w, h));
    photo.width = Math.round(w * k); photo.height = Math.round(h * k);
    photo.getContext('2d', { willReadFrequently: true }).drawImage(src, 0, 0, photo.width, photo.height);
    session++; stopStream(); showErr(null); setMode('photo');
    $('#rname').textContent = '—'; $('#rinfo').textContent = '';
  }
  function onPhotoTap(e) {
    const r = photo.getBoundingClientRect(), cw = photo.width, ch = photo.height;
    const s = Math.min(r.width / cw, r.height / ch);
    const px = (e.clientX - r.left - (r.width - cw * s) / 2) / s;
    const py = (e.clientY - r.top - (r.height - ch * s) / 2) / s;
    if (px < 0 || py < 0 || px >= cw || py >= ch) return;
    const side = Math.round(Math.max(6, Math.min(cw, ch) * 0.03));
    const x0 = Math.min(Math.max(0, Math.round(px - side / 2)), cw - side);
    const y0 = Math.min(Math.max(0, Math.round(py - side / 2)), ch - side);
    cur = medianRGB(photo.getContext('2d').getImageData(x0, y0, side, side).data);
    marker.hidden = false; marker.style.left = e.clientX + 'px'; marker.style.top = e.clientY + 'px';
    readout(cur);
  }

  /* ---- Risultato ---- */
  function goColor(i) {
    Scan.chosen = i; $('#cdlg').open && $('#cdlg').close();
    setColor(i, true);
  }
  function showCandidates() {
    if (!Scan.ranked) return;
    const rows = Scan.ranked.map(({ i, de }) => {
      const [nm, hx] = C[i];
      return `<div class="cand" data-pick="${i}"><div class="sw" style="background:${hx}"></div><div class="info"><b>${nm}</b><span>${hx.toUpperCase()}</span></div><div class="pct">${pct(de)}%</div></div>`;
    }).join('');
    $('#cbody').innerHTML = `<h2>${t('cand_title')}</h2><p class="note">${t('cand_hint')}</p>
      <div class="read"><div class="sw" style="background:${rgbCss(Scan.rgb)}"></div><div><b>${t('read_color')}</b><br><code>${hex(Scan.rgb)}</code></div></div>
      ${rows}<div class="nav"><span></span><button class="btn ghost" data-close>${t('close')}</button></div>`;
    if (!$('#cdlg').open) $('#cdlg').showModal();
  }
  function handle(rgb) {
    const ranked = rankColors(rgb);
    Scan.rgb = rgb; Scan.ranked = ranked.slice(0, MAX_CANDIDATES);
    if (ranked[0].de <= CONFIDENT_DE) { goColor(ranked[0].i); toast(t('matched', C[ranked[0].i][0])); }
    else { Scan.chosen = null; showCandidates(); }
  }
  function sampleNow() {
    if (mode === 'live') { if (!vid.videoWidth) return; cur = sampleVideo(); }
    if (!cur) { toast(t('tap_photo_first')); return; }
    const rgb = cur; close(); handle(rgb);
  }

  $('#scanBtn').onclick = open;
  $('#camClose').onclick = close;
  $('#camSample').onclick = sampleNow;
  $('#camCal').onclick = () => calPanel(cal ? 'active' : 'intro');
  $('#calGo').onclick = () => calAction('go');
  $('#calCancel').onclick = () => calAction('cancel');
  $('#calPanel').addEventListener('click', e => { const b = e.target.closest('[data-cal]'); if (b) calAction(b.dataset.cal); });
  $('#camPhoto').onclick = $('#camPhotoBig').onclick = () => $('#file').click();
  $('#file').addEventListener('change', onFile);
  photo.addEventListener('click', onPhotoTap);
  $('#falt').onclick = showCandidates;
  $('#cdlg').addEventListener('click', e => { const p = e.target.closest('[data-pick]'); if (p) goColor(+p.dataset.pick); });
  addEventListener('pagehide', stopStream);

  window.CameraUI = {
    relang() {
      $('#camTip').textContent = t(mode === 'live' ? 'scan_tip' : 'photo_tip');
      if (errKey) $('#camErrTxt').textContent = t(errKey);
      if (calState) calPanel(calState);
      if ($('#cdlg').open) showCandidates();
    },
    calibrate() { calOnly = true; return open(); },
    calStatus: () => !!cal,
    _test: { handle, rankColors, makeGains, applyCal, calPanel, calAction, getCal: () => cal },
  };
})();
