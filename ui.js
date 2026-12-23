{
  const { LEVEL, BAB } = LV, $ = i => document.getElementById(i), papan = $('papan'), KUNCI = 'kartu-kembar-1';
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, BINTANG = ART.NAMA.indexOf('bintang'), JEDA = 900;
  const r = KK.rng((Date.now() ^ (Math.random() * 2 ** 31)) >>> 0);

  // ---- simpanan: bintang terbaik dan langkah tersedikit per level
  const muat = () => { try { const d = JSON.parse(localStorage.getItem(KUNCI)); return d && Array.isArray(d.bintang) && Array.isArray(d.rekor) ? d : null; } catch { return null; } };
  const data = { bintang: [], rekor: [], suara: true, ...muat() };
  const simpan = () => { // gabung dengan yang tersimpan, supaya tab lain tidak pernah menurunkan hasil
    const d = muat(); if (d) { d.bintang.forEach((x, i) => { data.bintang[i] = Math.max(data.bintang[i] || 0, x || 0); }); d.rekor.forEach((x, i) => { if (x) data.rekor[i] = Math.min(data.rekor[i] || x, x); }); }
    try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch {}
  };

  // ---- suara
  let ac; const NADA = [0, 2, 4, 7, 9, 12, 14, 16, 19];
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
  const hias = (x, sudut, isi) => `<g transform="translate(${x} 66) rotate(${sudut})"><rect x="-41" y="-37" width="82" height="82" rx="9" fill="#28321e" opacity=".16"/><g transform="translate(-41 -41)">${isi}</g></g>`;
  const muka = `<rect width="82" height="82" rx="9" fill="#fffdf6"/><path d="M82 9v64a9 9 0 0 1-9 9H9a9 9 0 0 1-6.400-2.600L79.400 2.600A9 9 0 0 1 82 9z" fill="#f1eadb"/><g transform="translate(9 9)">${ART.bentuk(0)}</g>`;
  const punggung = '<clipPath id="pk"><rect width="82" height="82" rx="9"/></clipPath><g clip-path="url(#pk)"><path d="M0 0h82L41 41z" fill="#ee7d5f"/><path d="M82 0v82L41 41z" fill="#d2553a"/><path d="M0 82h82L41 41z" fill="#c4492f"/><path d="M0 0v82l41-41z" fill="#e2674a"/></g>';
  function peta() {
    sesi++; clearTimeout(jam); b = null; $('main').hidden = $('hasil').hidden = true; $('peta').hidden = false; document.body.dataset.bab = 0;
    const belum = LEVEL.findIndex((_, i) => !data.bintang[i]), kini = belum < 0 ? LEVEL.length - 1 : belum, jum = data.bintang.reduce((a, x) => a + (x || 0), 0);
    $('peta').innerHTML = `<section id="judul"><svg viewBox="0 0 360 132" aria-hidden="true">${hias(76, -8, muka)}${hias(180, 3, punggung)}${hias(284, 8, muka)}</svg>
      <h1>Kartu Kembar</h1><p>Buka dua kartu. Kalau gambarnya sama, jadi pasangan.</p><button class="utama" id="gas">${jum ? `Lanjut level ${kini + 1}` : 'Mulai'}</button>${jum ? `<p style="margin:12px auto 0">${jum} dari ${LEVEL.length * 3} bintang</p>` : ''}</section>` +
      BAB.map((B, k) => `<section class="bab" data-bab="${k}"><h2>${B.nama}</h2><p>${Math.min(...B.kartu)} sampai ${Math.max(...B.kartu)} kartu</p><div class="deret">${B.kartu.map((_, j) => { const i = k * 6 + j, ada = terbuka(i); return `<button class="lv ${i === kini && jum ? 'kini' : ''}" data-l="${i}" ${ada ? '' : 'disabled'} aria-label="Level ${i + 1}${ada ? '' : ', terkunci'}">${i + 1}${data.bintang[i] ? bintangHTML(data.bintang[i]) : ''}</button>`; }).join('')}</div></section>`).join('');
    $('gas').onclick = () => mulaiLevel(kini);
    document.querySelectorAll('.lv').forEach(e => { e.onclick = () => mulaiLevel(+e.dataset.l); });
  }

  // ---- papan
  let b = null, no = 0, sesi = 0, C = 4, kartu = [], jam = 0;
  const sisi = (c, n, w, h) => Math.min(w / c, h / (n / c), 124), ruang = () => [$('wadah').clientWidth - 4, $('wadah').clientHeight - 14];
  function ukur() {
    if (!b) return; const [w, h] = ruang(); if (w < 50 || h < 50) return;
    const s = sisi(C, b.kartu.length, w, h), g = Math.max(6, s * .1); papan.style.gap = g + 'px'; papan.style.gridTemplateColumns = `repeat(${C}, ${s - g}px)`; papan.style.gridAutoRows = s - g + 'px';
  }
  new ResizeObserver(ukur).observe($('wadah'));

  function mulaiLevel(n) {
    sesi++; clearTimeout(jam); no = n; const lv = LEVEL[n], N = lv.kartu; b = KK.buat(lv, r); document.body.dataset.bab = lv.bab;
    $('peta').hidden = $('hasil').hidden = true; $('main').hidden = false; $('nolevel').textContent = `Level ${n + 1}`;
    // jumlah kolom dipilih sekali di awal, supaya letak kartu tidak berubah kalau layar diputar
    const [w, h] = ruang(); let besar = 0; for (let c = 2; c <= N / 2; c++) if (N % c === 0 && sisi(c, N, w, h) > besar) { besar = sisi(c, N, w, h); C = c; }
    papan.innerHTML = b.kartu.map((k, i) => `<button class="k" data-i="${i}"><span class="kertas">${ART.ikon(k)}<i class="f f1"></i><i class="f f2"></i><i class="f f3"></i><i class="f f4"></i></span></button>`).join('');
    kartu = [...papan.children]; kartu.forEach((_, i) => nama(i)); ukur(); hud(); $('pesan').textContent = n === 0 && !data.bintang[0] ? 'Buka dua kartu yang gambarnya sama.' : '';
  }
  const nama = i => kartu[i].setAttribute('aria-label', `Kartu ${i + 1}, ${b.cocok.has(i) ? ART.NAMA[b.kartu[i]] + ', sudah cocok' : b.buka.includes(i) ? ART.NAMA[b.kartu[i]] : 'tertutup'}`);
  function hud() { $('langkah').textContent = `${b.langkah} langkah`; $('nilai').innerHTML = bintangHTML(KK.bintang(b)); }
  function tutupBeda(kecuali = -1) { clearTimeout(jam); const p = b.buka.length === 2 ? b.buka : []; KK.tutup(b); p.forEach(i => { kartu[i].classList.remove('beda'); if (i !== kecuali) kartu[i].classList.remove('buka'); nama(i); }); }
  function sobekan(i) {
    if (tenang) return; const q = kartu[i].getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, w = ['#ee7d5f', '#f2a900', '#3f6fd9', '#2f9e62', '#e5568f', '#fffdf6'];
    for (let k = 0; k < 8; k++) { const e = document.createElement('i'), a = Math.random() * 6.283, d = q.width * (.6 + Math.random() * .8); e.className = 'serpih'; e.style.cssText = `left:${x - 6}px;top:${y - 6}px;background:${w[k % 6]};clip-path:polygon(0 0,100% 30%,40% 100%)`; document.body.append(e);
      e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 26}px) rotate(${Math.random() * 540 - 270}deg)`, opacity: 0 }], { duration: 520 + Math.random() * 300, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => e.remove(); }
  }

  function ketuk(i) {
    if (!b || b.selesai || b.cocok.has(i)) return; tutupBeda(i); const x = KK.pilih(b, i); if (!x.ok) return;
    kartu[i].classList.add('buka'); nama(i); getar(6);
    if (x.jenis === 'satu') { petik(4, 0, .14); $('pesan').textContent = ''; return; }
    hud();
    if (x.jenis === 'beda') { petik(2, 0, .14); petik(-3, .12, .12); [x.a, x.z].forEach(j => kartu[j].classList.add('beda')); jam = setTimeout(() => tutupBeda(), JEDA); return; }
    const n = NADA[Math.min(NADA.length - 1, b.beruntun - 1)]; [0, 4, 7, 12].forEach((d, k) => petik(n + d, k * .05, .16, .5)); getar([12, 30, 18]);
    [x.a, x.z].forEach(j => { kartu[j].classList.add('cocok'); nama(j); sobekan(j); }); $('pesan').textContent = b.beruntun > 1 ? `${b.beruntun} pasang beruntun!` : '';
    if (b.selesai) usai();
  }
  papan.addEventListener('click', e => { const k = e.target.closest('.k'); if (k) ketuk(+k.dataset.i); });
  papan.addEventListener('keydown', e => {
    const d = { ArrowUp: -C, ArrowDown: C, ArrowLeft: -1, ArrowRight: 1 }[e.key], i = kartu.indexOf(document.activeElement); if (!d || i < 0) return; e.preventDefault();
    if (Math.abs(d) === 1 && Math.floor((i + d) / C) !== Math.floor(i / C)) return; kartu[i + d]?.focus();
  });

  function usai() {
    const s = ++sesi, n = KK.bintang(b), lama = data.rekor[no], akhir = no === LEVEL.length - 1; data.bintang[no] = Math.max(data.bintang[no] || 0, n); data.rekor[no] = Math.min(lama || b.langkah, b.langkah); simpan();
    [0, 4, 7, 12, 16, 19].forEach((x, k) => petik(x, .25 + k * .08, .16, .5));
    setTimeout(() => {
      if (s !== sesi) return; const h = $('hasil'), rekor = !lama ? '' : b.langkah < lama ? ` Rekor baru, sebelumnya ${lama}.` : ` Rekormu ${lama}.`;
      h.innerHTML = `${bintangHTML(n)}<h2>${akhir ? 'Semua level selesai!' : n === 3 ? 'Ingatan tajam!' : n === 2 ? 'Bagus!' : 'Selesai!'}</h2><p>${b.langkah} langkah.${rekor}${n < 3 ? ` Untuk ${n + 1} bintang, paling banyak ${n === 2 ? b.b3 : b.b2} langkah.` : ''}</p><div class="dua"><button id="lagi">Ulang</button><button class="utama" id="next">${akhir ? 'Daftar level' : 'Level ' + (no + 2)}</button></div>`;
      h.hidden = false; $('lagi').onclick = () => mulaiLevel(no); $('next').onclick = () => (akhir ? peta() : mulaiLevel(no + 1)); $('next').focus({ preventScroll: true });
    }, 800);
  }
  $('balik').onclick = peta; $('ulang').onclick = () => mulaiLevel(no);
  peta();
}
