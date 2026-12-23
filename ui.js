{
  const { LEVEL, BAB } = LV, $ = i => document.getElementById(i), papan = $('papan'), KUNCI = 'benang-merah-1', NS = 'http://www.w3.org/2000/svg';
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, BINTANG = ART.NAMA.indexOf('bintang');
  let data = { bintang: [], suara: true };
  const muat = () => { try { const d = JSON.parse(localStorage.getItem(KUNCI)); return d && Array.isArray(d.bintang) ? d : null; } catch { return null; } };
  data = { ...data, ...muat() };
  const simpan = () => { // gabung dengan yang tersimpan, supaya tab lain tidak pernah menurunkan bintang
    (muat()?.bintang || []).forEach((x, i) => { data.bintang[i] = Math.max(data.bintang[i] || 0, x || 0); });
    try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch {} };
  const r = BM.rng((Date.now() ^ (Math.random() * 2 ** 31)) >>> 0);

  // ---- suara
  let ac; const NADA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
  function petik(semi, t = 0, v = .2, d = .32, tipe = 'triangle') {
    if (!data.suara) return;
    try {
      ac = ac || new (self.AudioContext || self.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = tipe; o.frequency.value = 262 * 2 ** (semi / 12);
      g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .02);
    } catch {}
  }
  const getar = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };
  const tombolSuara = () => $('suara').setAttribute('aria-pressed', data.suara); tombolSuara();
  $('suara').onclick = () => { data.suara = !data.suara; tombolSuara(); simpan(); petik(7); };

  const bintangHTML = n => `<span class="bintang" role="img" aria-label="${n} dari 3 bintang">${[0, 1, 2].map(i => ART.ikon(BINTANG).replace('<svg ', `<svg class="${i < n ? '' : 'mati'}" `)).join('')}</span>`;

  // ---- daftar level
  const terbuka = i => i === 0 || data.bintang[i - 1] > 0;
  function peta() {
    sesi++; b = null; $('main').hidden = $('hasil').hidden = true; $('peta').hidden = false; document.body.dataset.bab = 0;
    const belum = LEVEL.findIndex((_, i) => !data.bintang[i]), kini = belum < 0 ? LEVEL.length - 1 : belum, jum = data.bintang.reduce((a, x) => a + (x || 0), 0);
    $('peta').innerHTML = `<section id="judul"><svg viewBox="0 0 360 132" aria-hidden="true"><g transform="translate(8 14) scale(1.700)">${ART.bentuk(0)}</g><g transform="translate(352 14) scale(-1.700 1.700)">${ART.bentuk(18)}</g><path d="M66 112C96 146 128 116 152 92s34-20 32 4-34 18-26-6 60-30 84-2 38 38 52 24" fill="none" stroke="#fffdf6" stroke-width="9" stroke-linecap="round"/><path d="M66 112C96 146 128 116 152 92s34-20 32 4-34 18-26-6 60-30 84-2 38 38 52 24" fill="none" stroke="#c8102e" stroke-width="5" stroke-linecap="round"/></svg>
      <h1>Benang Merah</h1><p>Tarik benang dari satu kartu ke kembarannya. Ingat yang sempat kelihatan.</p><button class="utama" id="gas">${jum ? `Lanjut level ${kini + 1}` : 'Mulai'}</button>${jum ? `<p style="margin:12px auto 0">${jum} dari 90 bintang</p>` : ''}</section>` +
      BAB.map((B, k) => `<section class="bab" data-bab="${k}"><h2>${B.nama}</h2><p>${B.baru}</p><div class="deret">${LEVEL.slice(k * 6, k * 6 + 6).map((l, j) => { const i = k * 6 + j, ada = terbuka(i); return `<button class="lv ${i === kini && jum ? 'kini' : ''}" data-l="${i}" ${ada ? '' : 'disabled'} aria-label="Level ${i + 1}${ada ? '' : ', terkunci'}">${i + 1}${data.bintang[i] ? bintangHTML(data.bintang[i]) : ''}</button>`; }).join('')}</div></section>`).join('');
    $('gas').onclick = () => mulaiLevel(kini);
    document.querySelectorAll('.lv').forEach(e => { e.onclick = () => mulaiLevel(+e.dataset.l); });
  }

  // ---- papan
  let b = null, no = 0, sesi = 0, U = 60, G = 8, kartu = [], svg, lapisJahit, lapisTarik, jarum, ujung = null, jeda = 0, sambung = -1, kursor = 0, elKursor, tutup = new Map(), pernah = {};
  const xy = i => [(i % b.C) * (U + G) + U / 2, Math.floor(i / b.C) * (U + G) + U / 2];
  const pesan = t => { $('pesan').textContent = t; };
  function el(kls, i) { const e = document.createElement('div'); e.className = kls; letak(e, i); papan.append(e); return e; }
  function letak(e, i) { const [x, y] = xy(i); Object.assign(e.style, { left: x - U / 2 + 'px', top: y - U / 2 + 'px', width: U + 'px', height: U + 'px' }); }
  function ukur() {
    if (!b) return; const w = $('wadah').clientWidth, h = $('wadah').clientHeight - 14; if (w < 50 || h < 50) return;
    const s = Math.min((w - 4) / b.C, h / b.R, 104); G = Math.max(6, s * .1); U = s - G;
    papan.style.width = b.C * (U + G) - G + 'px'; papan.style.height = b.R * (U + G) - G + 'px';
    papan.querySelectorAll('.petak').forEach(e => letak(e, +e.dataset.i)); kartu.forEach((e, i) => e && letak(e, i)); if (elKursor) letak(elKursor, kursor);
    gambarJahit(); gambarTarik();
  }
  new ResizeObserver(ukur).observe($('wadah'));

  function mulaiLevel(n) {
    sesi++; no = n; const lv = LEVEL[n]; b = BM.buat(lv, r); document.body.dataset.bab = lv.bab; tutup.forEach(clearTimeout); tutup.clear(); ujung = null; sambung = -1; pernah = {};
    $('peta').hidden = $('hasil').hidden = true; $('main').hidden = false; $('nolevel').textContent = `Level ${n + 1}`;
    papan.innerHTML = ''; kartu = b.sel.map((k, i) => {
      if (b.lubang.has(i)) return null; el('petak', i).dataset.i = i; const e = el('k', i);
      e.innerHTML = `<div class="kertas">${ART.ikon(k)}<i class="f f1"></i><i class="f f2"></i><i class="f f3"></i><i class="f f4"></i></div>` + (b.jepit.has(i) ? '<svg class="jepit" viewBox="0 0 20 44"><path d="M5 12v20a5 5 0 0 0 10 0V9a4 4 0 0 0-8 0v20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M5 12v20a5 5 0 0 0 10 0V9a4 4 0 0 0-8 0v20" fill="none" stroke="#4c5563" stroke-width="2.800" stroke-linecap="round"/></svg>' : '');
      return e;
    });
    svg = document.createElementNS(NS, 'svg'); svg.innerHTML = '<g id="jahit"></g><g id="tarik"></g><g id="jarum" visibility="hidden"><path d="M-2 0L24-2.200 34 0 24 2.200z" fill="#5d6878"/><path d="M-2 0L24-2.200 34 0z" fill="#c4ccd8"/><ellipse cx="4" cy="0" rx="3" ry="1" fill="#fff"/></g>'; papan.append(svg);
    [lapisJahit, lapisTarik, jarum] = svg.children; kursor = b.sel.findIndex(k => k !== null); elKursor = el('kursor', kursor);
    ukur(); hud();
    pesan(n === 0 ? 'Tekan satu kartu, lalu tarik ke kartu lain tanpa melepas.' : n === 1 ? 'Kartu yang dilewati terbuka sekilas. Ingat tempatnya.' : n === 2 ? 'Rute terpendek berturut-turut dapat bonus benang.' : n === 3 ? 'Baru: benang tidak boleh menumpuk jahitan terakhir. Menyilang boleh.' : n === 5 ? 'Sekarang dua jahitan terakhir jadi tembok.' : n % 6 === 0 ? 'Baru: ' + BAB[lv.bab].baru : '');
    if (n === 0 && !data.bintang[0]) { const j = document.createElement('div'); j.className = 'jari'; const [x, y] = xy(0); j.style.left = x + 'px'; j.style.top = y + 'px'; j.style.setProperty('--geser', 2 * (U + G) + 'px'); j.innerHTML = '<svg viewBox="0 0 46 46"><path d="M15 6a4 4 0 0 1 8 0v14l12 3c4 1 5 4 4 8l-2 8c-1 3-3 5-6 5H22c-3 0-5-1-7-4L7 29c-2-3 1-6 4-4l4 3z" fill="#fff" stroke="#23382e" stroke-width="2.600" stroke-linejoin="round"/></svg>'; papan.append(j); }
  }
  function hud() {
    $('benang').textContent = b.benang; const [i, u, v] = $('bar').children, p = x => Math.min(100, x / b.modal * 100) + '%';
    i.style.width = p(b.benang); u.style.left = p(b.b3); v.style.left = p(b.b2); $('main').classList.toggle('tipis', b.benang <= Math.max(5, b.modal * .1) && !b.selesai);
    $('meter').setAttribute('aria-label', `Sisa ${b.benang} benang`);
  }

  function garis(titik) { // jalur halus dengan belokan membulat
    if (!titik.length) return ''; let d = `M${titik[0]}`; const q = (U + G) * .3;
    for (let k = 1; k < titik.length; k++) {
      const [x, y] = titik[k], n = titik[k + 1], [px, py] = titik[k - 1]; if (!n) { d += `L${x} ${y}`; break; }
      const l1 = Math.hypot(x - px, y - py) || 1, l2 = Math.hypot(n[0] - x, n[1] - y) || 1, a = Math.min(q, l1 / 2), c = Math.min(q, l2 / 2);
      d += `L${x - (x - px) / l1 * a} ${y - (y - py) / l1 * a}Q${x} ${y} ${x + (n[0] - x) / l2 * c} ${y + (n[1] - y) / l2 * c}`;
    }
    return d;
  }
  const tali = (d, w = Math.max(5, U * .1)) => `<path d="${d}" transform="translate(1.500 3)" stroke="rgba(40,20,20,.28)" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#fffdf6" stroke-width="${w + 4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#c8102e" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#f0687c" stroke-width="${w * .28}" stroke-dasharray="${w * .7} ${w * .8}" fill="none"/>`;
  function gambarJahit() {
    if (!lapisJahit) return; const K = new Set(BM.keras(b));
    lapisJahit.innerHTML = b.jahitan.map(J => { const d = garis(J.map(xy)); return K.has(J) && !b.selesai ? tali(d) : `<path d="${d}" stroke="#c8102e" opacity=".3" stroke-width="2.500" stroke-dasharray="2 7" fill="none" stroke-linecap="round"/>`; }).join('');
  }
  function gambarTarik() {
    if (!lapisTarik) return; const J = b.jalur; if (!J.length) { lapisTarik.innerHTML = ''; jarum.setAttribute('visibility', 'hidden'); return; }
    const t = J.map(xy), h = t[t.length - 1]; let dx = 0, dy = 0;
    if (ujung) { dx = ujung[0] - h[0]; dy = ujung[1] - h[1]; const l = Math.hypot(dx, dy) || 1, m = Math.min(l, U * .42); dx = dx / l * m; dy = dy / l * m; }
    const e = [h[0] + dx, h[1] + dy]; if (Math.hypot(dx, dy) > 3) t.push(e);
    lapisTarik.innerHTML = tali(garis(t)); const p = t[t.length - 2] || [e[0] - 1, e[1]], sud = Math.atan2(e[1] - p[1], e[0] - p[0]) * 180 / Math.PI;
    jarum.setAttribute('visibility', 'visible'); jarum.setAttribute('transform', `translate(${e}) rotate(${sud}) scale(${U / 62})`);
  }

  const buka = i => { clearTimeout(tutup.get(i)); tutup.delete(i); kartu[i] && kartu[i].classList.add('buka'); };
  function tutupNanti(i, ms) { const e = kartu[i]; if (!e) return; clearTimeout(tutup.get(i)); tutup.set(i, setTimeout(() => { tutup.delete(i); if (kartu[i] && !b.jalur.includes(i)) kartu[i].classList.remove('buka'); else if (kartu[i] && b.jalur[0] !== i && b.jalur[b.jalur.length - 1] !== i) kartu[i].classList.remove('buka'); }, ms)); }
  function sobekan(i) {
    if (tenang) return; const [x, y] = xy(i), w = ['#ee7d5f', '#f2a900', '#3f6fd9', '#2f9e62', '#e5568f', '#fffdf6'];
    for (let k = 0; k < 9; k++) { const e = document.createElement('i'), a = Math.random() * 6.283, d = U * (.6 + Math.random() * .8); e.className = 'sobek'; e.style.cssText = `left:${x - 6}px;top:${y - 6}px;background:${w[k % 6]};clip-path:polygon(0 0,100% 30%,40% 100%)`; papan.append(e);
      e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 26}px) rotate(${Math.random() * 540 - 270}deg)`, opacity: 0 }], { duration: 520 + Math.random() * 300, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => e.remove(); }
  }
  const plus = (i, t) => { const e = document.createElement('div'); e.className = 'plus'; e.textContent = t; const [x, y] = xy(i); e.style.left = x + 'px'; e.style.top = y + 'px'; papan.append(e); setTimeout(() => e.remove(), 900); };

  function tarik(i) {
    if (!b || !BM.mulai(b, i).ok) return false;
    papan.querySelector('.jari')?.remove(); buka(i); kartu[i].classList.add('awal'); petik(NADA[0]); getar(6); hud(); gambarTarik(); return true;
  }
  function langkah(i) {
    const dari = b.jalur[b.jalur.length - 1], awal = b.jalur[0], x = BM.maju(b, i);
    if (!x.ok) {
      if (x.sebab === 'habis') { lepas(); return x; }
      if (x.sebab && pernah.i !== dari + '>' + i) { pernah.i = dari + '>' + i; petik(-9, 0, .12, .15, 'square'); papan.classList.remove('goyang'); papan.getBoundingClientRect(); papan.classList.add('goyang'); pesan(x.sebab === 'tumpuk' ? 'Tidak boleh menumpuk jahitan terakhir. Cari jalan lain.' : 'Kartu dijepit. Benang berhenti di sini.'); }
      return x;
    }
    pernah.i = ''; if (x.mundur) { if (dari !== awal) tutupNanti(dari, 500); petik(NADA[Math.min(12, b.jalur.length - 1)], 0, .1); gambarTarik(); return x; }
    buka(i); if (dari !== awal) tutupNanti(dari, 900); getar(6); hud();
    if (!x.cocok) { petik(NADA[Math.min(12, b.jalur.length - 1)]); gambarTarik(); return x; }
    cocok(x, awal, i); return x;
  }
  function cocok(x, a, z) {
    const n = x.jalur.length; [0, 4, 7, 12].forEach((s, k) => petik(NADA[Math.min(12, n - 1)] + s, k * .045, .16, .5)); getar([12, 30, 18]);
    x.jalur.slice(1, -1).forEach(i => kartu[i] && tutupNanti(i, 650));
    for (const i of [a, z]) { const e = kartu[i]; kartu[i] = null; clearTimeout(tutup.get(i)); tutup.delete(i); e.classList.remove('awal'); e.classList.add('buka', 'pop'); setTimeout(() => e.remove(), 440); sobekan(i); }
    plus(z, x.bonus ? `Pas! +${x.bonus}` : x.pas ? 'Pas!' : 'Dapat'); pesan(''); ujung = null; sambung = z; jeda = performance.now() + 160;
    gambarJahit(); gambarTarik(); hud(); if (BM.periksa(b)) return usai();
    const s = BM.tiup(b, r); if (s) angin(s);
  }
  function angin([x, y]) {
    [kartu[x], kartu[y]] = [kartu[y], kartu[x]]; for (const i of [x, y]) { const e = kartu[i]; clearTimeout(tutup.get(i)); tutup.delete(i); e.classList.remove('buka'); e.classList.add('terbang'); letak(e, i); setTimeout(() => e.classList.remove('terbang'), 620); }
    pesan('Wuss! Dua kartu bertukar tempat.'); [14, 12, 9, 7].forEach((s, k) => petik(s, .1 + k * .07, .07, .3, 'sine'));
  }
  function lepas() {
    if (!b || !b.jalur.length) return; const J = BM.lepas(b); J.forEach(i => { if (kartu[i]) { kartu[i].classList.remove('awal'); tutupNanti(i, 520); } });
    ujung = null; if (J.length > 1) petik(-5, 0, .13, .22); gambarTarik(); if (BM.periksa(b)) usai();
  }

  function usai() {
    const s = ++sesi, menang = b.selesai === 'menang', n = BM.bintang(b); jari = false; hud(); gambarJahit();
    if (menang) { data.bintang[no] = Math.max(data.bintang[no] || 0, n); simpan(); [0, 4, 7, 12, 16, 19].forEach((x, k) => petik(x, .25 + k * .08, .16, .5)); }
    else { pesan('Ini yang tadi kamu cari.'); [7, 4, 0, -5].forEach((x, k) => petik(x, .15 + k * .13, .14, .4)); setTimeout(() => { if (s === sesi) kartu.forEach((e, i) => { if (e) { clearTimeout(tutup.get(i)); tutup.delete(i); e.classList.add('buka'); } }); }, 250); }
    setTimeout(() => {
      if (s !== sesi) return; const akhir = no === LEVEL.length - 1, batas = n === 2 ? b.b3 : b.b2, h = $('hasil');
      h.innerHTML = menang ? `${bintangHTML(n)}<h2>${akhir ? 'Semua terhubung!' : n === 3 ? 'Ingatan tajam!' : n === 2 ? 'Rapi!' : 'Lolos!'}</h2><p>Sisa ${b.benang} benang, ${b.pas} dari ${b.total} lewat rute terpendek.${n < 3 ? ` Sisakan ${batas} untuk ${n + 1} bintang.` : ''}</p><div class="dua"><button id="lagi">Ulang</button><button class="utama" id="next">${akhir ? 'Daftar level' : 'Level ' + (no + 2)}</button></div>`
        : `<h2>Benang habis</h2><p>${b.pasang === 1 ? 'Tinggal satu pasang lagi!' : `Kurang ${b.pasang} pasang lagi.`}</p><div class="dua"><button id="next">Level</button><button class="utama" id="lagi">Coba lagi</button></div>`;
      h.hidden = false; $('lagi').onclick = () => mulaiLevel(no); $('next').onclick = () => (menang && !akhir ? mulaiLevel(no + 1) : peta()); h.querySelector('.utama').focus({ preventScroll: true });
    }, menang ? 750 : 1500);
  }

  // ---- jari dan mouse
  let jari = false, lama = null;
  const titik = e => { const q = papan.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
  function petak([x, y], ketat) {
    const c = Math.floor((x + G / 2) / (U + G)), w = Math.floor((y + G / 2) / (U + G)); if (c < 0 || w < 0 || c >= b.C || w >= b.R) return -1;
    const i = w * b.C + c, [cx, cy] = xy(i); return b.lubang.has(i) || (ketat && (Math.abs(x - cx) > U * .37 || Math.abs(y - cy) > U * .37)) ? -1 : i;
  }
  function menuju(i, t) {
    const h = b.jalur[b.jalur.length - 1]; if (i === h) return;
    if (!BM.tetangga(b, h).includes(i)) { // gerak miring: lewat petak antara yang paling dekat dengan jari
      const antara = BM.tetangga(b, h).filter(n => BM.tetangga(b, i).includes(n)).sort((p, q) => { const [a, c] = xy(p), [d, f] = xy(q); return Math.hypot(a - t[0], c - t[1]) - Math.hypot(d - t[0], f - t[1]); });
      if (!antara.some(n => { const x = langkah(n); return x.ok; }) || !b.jalur.length) return;
    }
    langkah(i);
  }
  papan.addEventListener('pointerdown', e => {
    if (!b || b.selesai || jari !== false) return; e.preventDefault(); lama = titik(e); const i = petak(lama); jari = e.pointerId; sambung = -1; try { papan.setPointerCapture(e.pointerId); } catch {}
    if (i >= 0 && b.sel[i] !== null) { ujung = lama; tarik(i); }
  });
  papan.addEventListener('pointermove', e => {
    if (!b || jari !== e.pointerId) return; const t = titik(e), n = Math.max(1, Math.ceil(Math.hypot(t[0] - lama[0], t[1] - lama[1]) / (U * .2)));
    for (let k = 1; k <= n && !b.selesai && jari !== false; k++) {
      const p = [lama[0] + (t[0] - lama[0]) * k / n, lama[1] + (t[1] - lama[1]) * k / n], i = petak(p, true); if (i < 0) continue;
      if (b.jalur.length) menuju(i, p); else if (i !== sambung && performance.now() > jeda && b.sel[i] !== null) { sambung = -1; tarik(i); } // sambung tanpa angkat jari
    }
    lama = t; if (b.jalur.length) { ujung = t; gambarTarik(); }
  });
  const angkat = e => { if (jari !== e.pointerId) return; jari = false; sambung = -1; lepas(); };
  papan.addEventListener('pointerup', angkat); papan.addEventListener('pointercancel', angkat);

  // ---- papan ketik
  papan.addEventListener('keydown', e => {
    if (!b || b.selesai) return; const d = { ArrowUp: -b.C, ArrowDown: b.C, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); const n = kursor + d; if (!BM.tetangga(b, kursor).includes(n)) return; if (b.jalur.length) { if (!langkah(n).ok) return; } kursor = n; letak(elKursor, n); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); b.jalur.length ? lepas() : tarik(kursor); } else if (e.key === 'Escape') lepas();
  });
  $('balik').onclick = peta; $('ulang').onclick = () => mulaiLevel(no);
  peta();
}
