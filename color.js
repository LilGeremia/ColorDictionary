/* Colore: sRGB -> CIELAB (D65), CIEDE2000, mediana RGB, ranking sulla palette Wada. Nessuna dipendenza. */
(function () {
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);

  function rgb2lab(r, g, b) {
    const R = lin(r), G = lin(g), B = lin(b);
    const x = (R * 0.4124564 + G * 0.3575761 + B * 0.1804375) / 0.95047;
    const y = R * 0.2126729 + G * 0.7151522 + B * 0.072175;
    const z = (R * 0.0193339 + G * 0.119192 + B * 0.9503041) / 1.08883;
    const fx = f(x), fy = f(y), fz = f(z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }

  // CIEDE2000 (Sharma et al.)
  function de2000(p, q) {
    const [L1, a1, b1] = p, [L2, a2, b2] = q;
    const rad = Math.PI / 180, deg = 180 / Math.PI;
    const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2);
    const Cb7 = Math.pow((C1 + C2) / 2, 7);
    const G = 0.5 * (1 - Math.sqrt(Cb7 / (Cb7 + 6103515625)));
    const ap1 = (1 + G) * a1, ap2 = (1 + G) * a2;
    const Cp1 = Math.hypot(ap1, b1), Cp2 = Math.hypot(ap2, b2);
    const hue = (y, x) => { if (x === 0 && y === 0) return 0; const h = Math.atan2(y, x) * deg; return h < 0 ? h + 360 : h; };
    const h1 = hue(b1, ap1), h2 = hue(b2, ap2);
    const dL = L2 - L1, dC = Cp2 - Cp1;
    let dh = 0;
    if (Cp1 * Cp2 !== 0) { dh = h2 - h1; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360; }
    const dH = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin(dh * rad / 2);
    const Lb = (L1 + L2) / 2, Cpb = (Cp1 + Cp2) / 2;
    let hb;
    if (Cp1 * Cp2 === 0) hb = h1 + h2;
    else if (Math.abs(h1 - h2) <= 180) hb = (h1 + h2) / 2;
    else hb = h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
    const T = 1 - 0.17 * Math.cos((hb - 30) * rad) + 0.24 * Math.cos(2 * hb * rad)
      + 0.32 * Math.cos((3 * hb + 6) * rad) - 0.2 * Math.cos((4 * hb - 63) * rad);
    const dTh = 30 * Math.exp(-Math.pow((hb - 275) / 25, 2));
    const Cpb7 = Math.pow(Cpb, 7);
    const Rc = 2 * Math.sqrt(Cpb7 / (Cpb7 + 6103515625));
    const Sl = 1 + (0.015 * Math.pow(Lb - 50, 2)) / Math.sqrt(20 + Math.pow(Lb - 50, 2));
    const Sc = 1 + 0.045 * Cpb, Sh = 1 + 0.015 * Cpb * T;
    const Rt = -Math.sin(2 * dTh * rad) * Rc;
    const x = dC / Sc, y = dH / Sh;
    return Math.sqrt(Math.pow(dL / Sl, 2) + x * x + y * y + Rt * x * y);
  }

  // Mediana per canale dei pixel RGBA (scarta ombre e riflessi isolati)
  function medianRGB(data) {
    const n = data.length / 4;
    const ch = [new Uint8Array(n), new Uint8Array(n), new Uint8Array(n)];
    for (let i = 0; i < n; i++) { ch[0][i] = data[i * 4]; ch[1][i] = data[i * 4 + 1]; ch[2][i] = data[i * 4 + 2]; }
    return ch.map(a => { a.sort(); return a[n >> 1]; });
  }

  // Colore dominante di un'immagine RGBA w×h: istogramma a 4 bit/canale con peso gaussiano
  // centrato (il capo sta di solito al centro, lo sfondo ai bordi). Ritorna la media del bin più pesante.
  function dominantRGB(data, w, h) {
    const bins = new Map(), border = new Map(), cx = (w - 1) / 2, cy = (h - 1) / 2, s2 = 2 * 0.4 * 0.4;
    const bx = Math.max(1, Math.round(w * 0.1)), by = Math.max(1, Math.round(h * 0.1));
    let nBorder = 0;
    for (let y = 0; y < h; y++) {
      const dy = (y - cy) / (h / 2);
      for (let x = 0; x < w; x++) {
        const dx = (x - cx) / (w / 2), wt = Math.exp(-(dx * dx + dy * dy) / s2), i = (y * w + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2], key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        let a = bins.get(key); if (!a) { a = [0, 0, 0, 0]; bins.set(key, a); }
        a[0] += wt; a[1] += wt * r; a[2] += wt * g; a[3] += wt * b;
        if (x < bx || y < by || x >= w - bx || y >= h - by) { border.set(key, (border.get(key) || 0) + 1); nBorder++; }
      }
    }
    // I colori molto presenti sul bordo sono quasi sempre sfondo (muro, letto, pavimento): peso ridotto.
    // Se il capo è l'unica cosa nell'immagine la penalità si applica a tutto e non cambia il vincitore.
    let best = null, bestScore = -1;
    bins.forEach((a, key) => {
      const share = (border.get(key) || 0) / nBorder;
      const score = a[0] * (1 - 0.85 * Math.min(1, share * 3));
      if (score > bestScore) { bestScore = score; best = a; }
    });
    return [Math.round(best[1] / best[0]), Math.round(best[2] / best[0]), Math.round(best[3] / best[0])];
  }

  let labs = null;
  function rankColors(rgb) {
    const C = window.WADA.colors;
    if (!labs) labs = C.map(c => rgb2lab(c[2][0], c[2][1], c[2][2]));
    const l = rgb2lab(rgb[0], rgb[1], rgb[2]);
    return labs.map((x, i) => ({ i, de: de2000(l, x) })).sort((a, b) => a.de - b.de);
  }

  window.ColorMath = { rgb2lab, de2000, medianRGB, dominantRGB, rankColors };
})();
