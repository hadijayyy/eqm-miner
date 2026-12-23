{
  const T = TA, $ = i => document.getElementById(i), KUNCI = 'tempat-aman-1';
  const body = document.body, svg = $('rumah'), pelan = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rp = n => 'Rp' + (n === 0 ? 0 : n >= 1000 ? (n / 1000).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' jt' : n + ' rb');
  const nama = i => T.ITEMS[i].nama, tempat = i => T.SPOTS[i].nama, kecil = s => (/^(HP|TV)/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
  const tidur = ms => new Promise(r => setTimeout(r, ms));
  const r = T.rng((Date.now() ^ (Math.random() * 2 ** 31)) >>> 0);

  // simpanan
  let data = { rumah: T.rumahBaru(), lanjut: null, suara: true, nama: '' };
  try { const d = JSON.parse(localStorage.getItem(KUNCI)); if (d && d.rumah && d.rumah.hafal.length === T.SPOTS.length) data = { ...data, ...d, rumah: { ...T.rumahBaru(), ...d.rumah } }; } catch {}
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch {} };

  // suara, dibuat saat sentuhan pertama
  let ac;
  function bunyi(...nada) {
    if (!data.suara) return;
    try {
      ac = ac || new (self.AudioContext || self.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      nada.forEach(([f, t = 0, d = .12, tipe = 'triangle', v = .16, ke = f]) => {
        const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
        o.type = tipe; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(ke, s + d);
        g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d);
      });
    } catch {}
  }
  const SFX = {
    taruh: () => bunyi([300, 0, .1, 'triangle', .2, 160]), tolak: () => bunyi([150, 0, .12, 'square', .06]),
    benar: n => bunyi([523 * 1.06 ** n, 0, .1], [784 * 1.06 ** n, .08, .18]), salah: () => bunyi([220, 0, .3, 'sawtooth', .1, 90]),
    langkah: () => bunyi([95, 0, .07, 'sine', .3, 60], [80, .16, .07, 'sine', .25, 50]), curi: () => bunyi([700, 0, .3, 'square', .08, 180]),
    nemu: () => bunyi(...[523, 659, 784, 1047, 1319].map((f, i) => [f, i * .08, .25, 'triangle', .16])), detik: () => bunyi([1200, 0, .03, 'square', .04]),
  };

  svg.innerHTML = ART.rumah(T.SPOTS);
  const S = [...svg.querySelectorAll('.s')], senter = svg.querySelector('#senter'), maling = svg.querySelector('#maling'), efek = svg.querySelector('#efek');
  const pusat = i => { const [x, y, w, h] = ART.KOTAK[i]; return [x + w / 2, y + h / 2]; };
  $('suara').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#2b1533" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#2b1533"/><path class="bunyi" d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/><path class="bisu" d="M17 9.500l5 5M22 9.500l-5 5"/></svg>';
  const ikonSuara = () => $('suara').setAttribute('aria-pressed', data.suara); ikonSuara();
  $('suara').onclick = () => { data.suara = !data.suara; ikonSuara(); simpan(); if (data.suara) SFX.taruh(); };

  let g = null, giliran = 0, klik = null; // giliran naik tiap ganti layar supaya proses lama berhenti
  const fase = f => { body.dataset.fase = f; };
  const gerak = (i, kls) => { S[i].classList.remove('goyang', 'buka'); S[i].getBoundingClientRect(); S[i].classList.add(kls); };
  function lempar(i, item, kls) {
    const [x, y] = pusat(i), u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    for (const [k, v] of Object.entries({ href: '#b' + item, x: x - 24, y: y - 24, width: 48, height: 48, class: kls })) u.setAttribute(k, v);
    efek.append(u); setTimeout(() => u.remove(), 1000);
  }
  function hud() {
    $('nyawa').innerHTML = Array.from({ length: T.NYAWA }, (_, i) => `<svg class="${i < g.nyawa ? '' : 'off'}" viewBox="0 0 24 24"><path d="M12 21C3 14 2 10 2 7.500 2 4.500 4.500 3 7 3c2 0 4 1 5 3 1-2 3-3 5-3 2.500 0 5 1.500 5 4.500 0 2.500-1 6.500-10 13.500z" fill="#e5383b" stroke="#2b1533" stroke-width="1.500"/></svg>`).join('');
    $('nyawa').setAttribute('aria-label', g.nyawa + ' nyawa'); $('malam').textContent = 'Malam ' + g.malam; $('uang').textContent = rp(g.uang);
  }
  function pita(item, judul, ket = '') { $('kartu').innerHTML = item === null ? '' : ART.ikon(item); $('kartu').style.visibility = item === null ? 'hidden' : ''; $('judul').textContent = judul; $('ket').textContent = ket; }
  let tt; function toast(t, kls = '', ms = 1700) { const e = $('toast'); e.textContent = t; e.className = 'ada ' + kls; clearTimeout(tt); tt = setTimeout(() => { e.className = kls; }, ms); }
  const lembar = html => { $('lembar').innerHTML = html; $('lembar').scrollTop = 0; };
  const pasang = o => { for (const k in o) { const e = $(k); if (e) e.onclick = o[k]; } };

  function sentuh(i) { if (klik) klik(i); }
  S.forEach((e, i) => { e.addEventListener('click', () => sentuh(i)); e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); sentuh(i); } }); });
  const lamanya = n => (n.hari > 0 ? n.hari + ' hari' : n.malam + ' malam') + ' lalu';
  function nemu(i, n) {
    SFX.nemu(); lempar(i, n.item, 'muncul'); hud();
    toast(n.malam || n.hari ? `Nemu ${kecil(nama(n.item))}! Kamu lupa ini ${lamanya(n)}. +${rp(n.nilai)}` : `Nemu ${kecil(nama(n.item))} yang barusan kamu lupa! +${rp(n.nilai)}`, 'nemu', 2600);
  }

  // ---- permainan utama
  function main() { data.lanjut = null; g = T.mulai(data.rumah); T.mulaiMalam(g, data.rumah, r); malam(); }
  function malam() {
    data.lanjut = JSON.parse(JSON.stringify({ g, rumah: data.rumah })); simpan();
    const ini = ++giliran, barang = g.barang.slice(), n = barang.length; let habis, mulai, limit, item, tik;
    fase('sembunyi'); lembar(''); hud(); S.forEach(e => e.classList.remove('isi'));
    const h = T.pasanganHafal(data.rumah).find(x => barang.includes(x.item)), f = T.palingHafal(data.rumah, 1)[0];
    const curiga = h ? `Maling curiga: ${kecil(nama(h.item))} biasanya di ${kecil(tempat(h.spot))}.` : f !== undefined ? `Maling mulai hafal ${kecil(tempat(f))}.` : g.malam === 1 ? 'Yang susah ditebak maling, tapi gampang kamu ingat.' : `Malam ini maling menggeledah ${T.jumlahGeledah(g.malam)} tempat.`;
    function berikut() {
      item = barang.shift();
      if (item === undefined) { klik = null; $('waktu').firstChild.style.transform = 'scaleX(0)'; return tidur(700).then(() => ini === giliran && geledah(ini)); }
      pita(item, `Sembunyikan ${kecil(nama(item))}`, `${n - barang.length} dari ${n}. ${curiga}`);
      limit = T.waktuSembunyi(g.malam) + (data.rumah.main === 1 && g.malam === 1 ? 8000 : 0); mulai = performance.now(); tik = 3;
      cancelAnimationFrame(habis); habis = requestAnimationFrame(jalan);
    }
    function jalan(t) {
      if (ini !== giliran || !klik) return;
      const sisa = 1 - (t - mulai) / limit; $('waktu').firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, sisa))})`;
      if (sisa * limit < tik * 500) { tik--; SFX.detik(); }
      if (sisa > 0) return void (habis = requestAnimationFrame(jalan));
      let i; do i = Math.floor(r() * 24); while (g.isi[i] !== undefined);
      const b = item; taruh(i); toast(`Kelamaan! ${nama(b)} keburu dilempar ke ${kecil(tempat(i))}.`);
    }
    function taruh(i) {
      const x = T.sembunyikan(g, data.rumah, item, i, Date.now());
      if (!x.ok) { SFX.tolak(); gerak(i, 'goyang'); return toast('Sudah ada isinya. Pilih tempat lain.'); }
      SFX.taruh(); gerak(i, 'buka'); lempar(i, item, 'masuk'); S[i].classList.add('isi');
      if (x.nemu) nemu(i, x.nemu);
      berikut();
    }
    klik = taruh; berikut();
  }

  async function geledah(ini) {
    fase('maling'); S.forEach(e => e.classList.remove('isi')); hud();
    pita(null, 'Sstt... maling masuk', `Dia menggeledah ${T.jumlahGeledah(g.malam)} tempat.`);
    let pos = [200, 560]; const ke = t => { senter.setAttribute('cx', t[0]); senter.setAttribute('cy', t[1]); maling.setAttribute('transform', `translate(${Math.max(20, Math.min(370, t[0] + (t[0] < 200 ? 34 : -34)))} ${t[1] + 14}) scale(.95)`); };
    ke(pos); await tidur(900); if (ini !== giliran) return;
    const rute = T.malamMaling(g, data.rumah, r), cepat = rute.length > 8 ? .7 : 1; let dapat = 0;
    for (const { spot, item } of rute) {
      const a = pos, b = pusat(spot), ms = (pelan ? 1 : 340) * cepat, t0 = performance.now(); SFX.langkah();
      await new Promise(ok => { const f = t => { const k = Math.min(1, (t - t0) / ms), e = k * k * (3 - 2 * k); ke([a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]); k < 1 && ini === giliran ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
      if (ini !== giliran) return; pos = b; gerak(spot, 'goyang'); await tidur(210 * cepat);
      if (item !== null) { dapat++; SFX.curi(); lempar(spot, item, 'muncul'); pita(item, `${nama(item)} dicuri!`, `Ketemu di ${kecil(tempat(spot))}.`); await tidur(850); }
      else { pita(null, 'Kosong.', tempat(spot) + ' aman.'); await tidur(230 * cepat); }
      if (ini !== giliran) return;
    }
    await tidur(400); if (ini !== giliran) return;
    if (g.selesai) return tamat();
    toast(dapat ? `${dapat} barang hilang. Sisanya, kamu ingat di mana?` : 'Semua aman! Sekarang, kamu ingat di mana?'); pagi(ini);
  }

  function pagi(ini) {
    fase('ingat'); hud();
    const tanya = () => { const it = g.tanya[0]; pita(it, `Di mana ${kecil(nama(it))}?`, g.beruntun > 1 ? `Beruntun ${g.beruntun}, uang x${Math.min(3, 1 + .2 * g.beruntun).toFixed(1).replace('.', ',')}` : 'Sentuh tempatnya. Kesempatan cuma sekali.'); return it; };
    let it = tanya();
    klik = async i => {
      const x = T.jawab(g, data.rumah, it, i, Date.now()); klik0(); gerak(i, 'buka');
      if (x.benar) { SFX.benar(Math.min(8, g.beruntun)); lempar(i, it, 'muncul'); if (!x.nemu) toast(`Ketemu! +${rp(x.dapat)}`, '', 900); }
      else { SFX.salah(); if (!x.nemu) toast((x.isinya !== null ? `Itu isinya ${kecil(nama(x.isinya))}. ` : 'Kosong. ') + `${nama(it)} masih di rumah ini, entah di mana.`, '', 2300); }
      hud(); if (x.nemu) nemu(i, x.nemu);
      await tidur(x.benar && !x.nemu ? 420 : 1300); if (ini !== giliran) return;
      if (g.selesai) return tamat();
      if (g.tanya.length) { it = tanya(); klik = simpanKlik; return; }
      const t = T.tutupMalam(g, data.rumah); hud();
      const m = g.malam; pita(null, t.sempurna ? 'Malam sempurna!' : `Malam ${m} lewat`, t.bonusNyawa ? 'Tidak ada yang dicuri atau terlupa. Nyawa +1.' : `Uang selamat sejauh ini ${rp(g.uang)}.`);
      lembar(`<button class="utama" id="lanjut">Malam ke-${m + 1}</button>`); $('lanjut').onclick = () => { T.mulaiMalam(g, data.rumah, r); malam(); };
    };
    const simpanKlik = klik, klik0 = () => { klik = null; };
  }

  const BARIS = { o: '🟩', '-': '🟥', x: '🥷', n: '✨' };
  function tamat() {
    giliran++; klik = null; data.lanjut = null; $('toast').className = '';
    const { rekor } = T.akhiri(g, data.rumah, Date.now()), H = data.rumah.harta.length; simpan();
    fase('hasil'); const s = g.stat, ps = T.pasanganHafal(data.rumah)[0], hf = T.palingHafal(data.rumah).map(i => kecil(tempat(i)));
    const kotak = g.log.map(l => [...l].map(c => BARIS[c]).join('')).filter(Boolean).join('\n');
    const teks = `Tempat Aman\n${g.malam} malam, ${rp(g.uang)}\n${kotak}\n${H ? `${H} barangku masih hilang di rumahku sendiri.` : 'Tidak ada yang terlupa.'}`;
    lembar(`<h1>${g.sebab === 'ludes' ? 'Ludes dibawa maling' : 'Kalah sama ingatan sendiri'}</h1>
      <div><span class="besar">${rp(g.uang)}</span> <span class="samar">${g.malam} malam${rekor ? ', rekor baru!' : `, rekor ${rp(data.rumah.rekorUang)}`}</span></div>
      <div class="angka"><span><b>${s.ingat}</b>ingat</span><span><b>${s.dicuri}</b>dicuri</span><span><b>${s.lupa}</b>lupa</span><span><b>${s.nemu}</b>nemu lagi</span></div>
      ${H ? `<div class="hilang"><b>${H}</b><span>barang masih hilang di rumah ini. Nilainya naik tiap hari, jadi ditinggal pun tidak rugi.</span></div>` : ''}
      ${ps ? `<p class="samar">Maling sudah hafal: ${kecil(nama(ps.item))} selalu di ${kecil(tempat(ps.spot))}.</p>` : hf.length ? `<p class="samar">Maling sudah hafal: ${hf.join(', ')}.</p>` : ''}
      <button class="utama" id="lagi">Main lagi</button>
      <div class="baris"><button id="salin">Salin hasil</button><button id="tantang">Tantang teman</button><button id="pulang">Beranda</button></div>`);
    pasang({ lagi: main, pulang: beranda, tantang: titip, salin: () => salin(teks) });
  }

  async function salin(teks) {
    try { await navigator.clipboard.writeText(teks); toast('Tersalin. Tinggal tempel di chat.'); }
    catch { let e = $('manual'); if (!e) { e = document.createElement('p'); e.id = 'manual'; e.className = 'kode'; e.style.cssText = 'white-space:pre-wrap;font-size:15px'; $('lembar').append(e); } e.textContent = teks; e.scrollIntoView(); toast('Tekan lama teksnya untuk menyalin.'); }
  }

  // ---- layar lain
  function beranda() {
    giliran++; klik = null; fase('beranda'); S.forEach(e => e.classList.remove('isi'));
    const R = data.rumah, H = R.harta, l = data.lanjut, tua = H.length ? Math.floor((Date.now() - Math.min(...H.map(h => h.ts))) / 864e5) : 0;
    lembar(`${R.main ? `<div class="baris samar"><span>Rekor ${rp(R.rekorUang)}</span><span>Terlama ${R.rekorMalam} malam</span></div>` : '<p>Sembunyikan barangmu dari maling. Besok paginya, <b>kamu sendiri</b> yang harus ingat di mana.</p>'}
      ${H.length ? `<div class="hilang"><b>${H.length}</b><span>barangmu masih hilang di rumah ini${tua ? `. Yang paling lama sudah ${tua} hari` : ''}.</span></div>` : ''}
      ${l ? `<button class="utama" id="terus">Lanjut malam ke-${l.g.malam}</button>` : ''}<button class="${l ? '' : 'utama'}" id="main">${l ? 'Mulai baru' : 'Main'}</button>
      <div class="baris"><button id="rampok">Rampok teman</button><button id="tantang">Tantang teman</button><button id="album">Buku Nemu ${Object.keys(R.album).length}/12</button></div>`);
    pasang({ main, album, rampok: () => masukKode(), tantang: titip, terus: () => { g = l.g; data.rumah = l.rumah; malam(); } });
  }
  function album() {
    giliran++; fase('menu'); const A = data.rumah.album;
    lembar(`<h1>Buku Nemu</h1><p class="samar">Isinya barang yang pernah kamu lupa, lalu ketemu lagi tanpa sengaja.</p>
      <div class="album">${T.ITEMS.map((b, i) => { const a = A[b.id]; return `<div class="${a ? '' : 'kosong'}">${ART.ikon(i)}${a ? `${b.nama}<br>${a.kali}x, terlama ${a.hari ? a.hari + ' hari' : a.malam + ' malam'}` : 'Belum'}</div>`; }).join('')}</div><button id="pulang">Beranda</button>`);
    pasang({ pulang: beranda });
  }

  function titip() { // sembunyikan 5 barang buat dirampok teman
    const ini = ++giliran, spots = []; fase('titip'); lembar('<button id="pulang">Batal</button>'); pasang({ pulang: beranda });
    $('nyawa').innerHTML = ''; $('malam').textContent = 'Tantang teman'; $('uang').textContent = ''; $('waktu').firstChild.style.transform = 'scaleX(0)'; S.forEach(e => e.classList.remove('isi'));
    const tanya = () => pita(T.RAMPOK_ITEM[spots.length], `Sembunyikan ${kecil(nama(T.RAMPOK_ITEM[spots.length]))}`, `${spots.length + 1} dari 5. Temanmu punya ${T.RAMPOK_COBA} kali tebak.`);
    klik = async i => {
      if (spots.includes(i)) { SFX.tolak(); return gerak(i, 'goyang'); }
      SFX.taruh(); gerak(i, 'buka'); lempar(i, T.RAMPOK_ITEM[spots.length], 'masuk'); S[i].classList.add('isi'); spots.push(i);
      if (spots.length < 5) return tanya();
      klik = null; await tidur(600); if (ini !== giliran) return;
      fase('menu'); S.forEach(e => e.classList.remove('isi'));
      lembar(`<h1>Siapa yang paling kenal kamu?</h1><p>Kirim kode ini. Temanmu harus menebak kamu naruh barang di mana.</p>
        <label class="samar" for="namaku">Nama kamu di kode</label><input id="namaku" maxlength="10" autocomplete="off" placeholder="mis. BUDI"><div class="kode" id="kode"></div>
        <button class="utama" id="salin">Salin tantangan</button><button id="pulang">Beranda</button>`);
      $('namaku').value = data.nama; const kode = () => T.buatKode($('namaku').value, spots), tulis = () => { $('kode').textContent = kode(); };
      $('namaku').oninput = () => { data.nama = T.bersih($('namaku').value) === 'TEMAN' ? '' : T.bersih($('namaku').value); simpan(); tulis(); }; tulis();
      let link = ''; try { if (self.top === self && /^http/.test(location.protocol)) link = location.origin + location.pathname + '#r-'; } catch {}
      pasang({ pulang: beranda, salin: () => salin(`Aku nyembunyiin 5 barang di rumahku. Kamu punya 8 tebakan, bisa nemu berapa?\n${link ? link + kode() : `Buka Tempat Aman, pilih Rampok teman, masukkan kode: ${kode()}`}`) });
    };
    tanya();
  }
  function masukKode(salah = '') {
    giliran++; klik = null; fase('menu');
    lembar(`<h1>Rampok rumah teman</h1><p>Tempel kode dari temanmu. Kamu punya ${T.RAMPOK_COBA} tebakan untuk 5 barang.</p>${salah ? `<p style="color:#b3202a">${salah}</p>` : ''}
      <label class="samar" for="isikode">Kode</label><input id="isikode" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="budi-abc1234"><button class="utama" id="masuk">Masuk diam-diam</button><button id="pulang">Beranda</button>`);
    const coba = () => { const k = T.bacaKode($('isikode').value.replace(/^.*#r-/s, '')); k ? rampok(k) : masukKode('Kodenya tidak cocok. Cek lagi, mungkin ada huruf yang terpotong.'); };
    pasang({ masuk: coba, pulang: beranda }); $('isikode').onkeydown = e => { if (e.key === 'Enter') coba(); };
  }
  function rampok({ nama: siapa, spots }) {
    const ini = ++giliran, sudah = new Set(); let sisa = T.RAMPOK_COBA, dapat = 0, jejak = '';
    fase('rampok'); lembar(''); $('nyawa').innerHTML = ''; $('waktu').firstChild.style.transform = 'scaleX(0)'; senter.setAttribute('cx', 200); senter.setAttribute('cy', 290);
    const info = () => { $('malam').textContent = `Dapat ${dapat} dari 5`; $('uang').textContent = `${sisa} tebakan`; };
    pita(null, `Rumah ${siapa}`, 'Kalau kamu jadi dia, kamu taruh di mana?'); info();
    klik = async i => {
      if (sudah.has(i)) return gerak(i, 'goyang'); sudah.add(i); sisa--; const [x, y] = pusat(i); senter.setAttribute('cx', x); senter.setAttribute('cy', y); gerak(i, 'buka');
      const k = spots.indexOf(i);
      if (k >= 0) { dapat++; jejak += '🟨'; SFX.nemu(); lempar(i, T.RAMPOK_ITEM[k], 'muncul'); pita(T.RAMPOK_ITEM[k], `Dapat ${kecil(nama(T.RAMPOK_ITEM[k]))}!`, `Disembunyikan di ${kecil(tempat(i))}.`); }
      else { jejak += '⬛'; SFX.langkah(); pita(null, 'Kosong.', `${siapa} tidak naruh apa-apa di ${kecil(tempat(i))}.`); }
      info(); if (sisa && dapat < 5) return;
      klik = null; await tidur(1100); if (ini !== giliran) return; fase('hasil');
      const sisaBarang = spots.map((s, j) => [s, j]).filter(([s]) => !sudah.has(s)).map(([s, j]) => `${kecil(nama(T.RAMPOK_ITEM[j]))} di ${kecil(tempat(s))}`);
      const cap = ['Kamu belum kenal dia', 'Baru kenal kulitnya', 'Lumayan kenal', 'Kamu hafal kebiasaannya', 'Kamu kenal dia banget', 'Kalian satu otak'][dapat];
      lembar(`<h1>${cap}</h1><div><span class="besar">${dapat} dari 5</span> <span class="samar">barang ${siapa} kamu dapat</span></div>${sisaBarang.length ? `<p class="samar">Yang lolos: ${sisaBarang.join(', ')}.</p>` : ''}
        <button class="utama" id="balas">Tantang balik</button><div class="baris"><button id="salin">Salin hasil</button><button id="pulang">Beranda</button></div>`);
      pasang({ balas: titip, pulang: beranda, salin: () => salin(`Aku merampok rumah ${siapa}: dapat ${dapat} dari 5\n${jejak}\n${cap}.`) });
    };
  }
  function dariHash() { const k = /^#r-/.test(location.hash) && T.bacaKode(location.hash.slice(3)); if (k) rampok(k); return !!k; }
  addEventListener('hashchange', dariHash);
  if (!dariHash()) beranda();
}
