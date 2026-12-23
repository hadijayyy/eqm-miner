// Permainan: satu mesin ketik-jawab untuk semua mode, plus Flash Anzan.
(function (root) {
  const $ = s => document.querySelector(s), { angka, OP, NAMA_OP } = AT, d = () => SIMPAN.d, fmt = (x, n = 1) => x.toFixed(n).replace('.', ','), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const svg = (isi, v = '0 0 24 24') => `<svg viewBox="${v}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${isi}</svg>`;
  const IKON = { jeda: svg('<path d="M8 5v14M16 5v14"/>'), balik: svg('<path d="M15 5l-7 7 7 7"/>'), maju: svg('<path d="M9 5l7 7-7 7"/>'), hapus: svg('<path d="M9 5h11a1 1 0 011 1v12a1 1 0 01-1 1H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/>'), atur: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'), kunci: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>'), bintang: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8l-6.3 3.6 1.5-7.1L1.8 9.4 9 8.6z"/></svg>', manik: '<svg viewBox="0 0 30 20" aria-hidden="true" fill="currentColor"><path d="M9 1h12l8 9-8 9H9L1 10z"/></svg>' };
  const LAMBANG = { '+': '+', '-': '−', x: '×', ':': ':', campur: '+ − × :' };
  const M = { mode: null, jalan: false, jeda: false, ketik: '', salah: false, pernahSalah: false, lama: 0, combo: 0, soal: null, no: 0, ulang: null };
  let akhir = 0, W = {};

  // ---------- pembantu layar ----------
  const kelas = (el, k) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); };
  function getar(p) { if (d().setel.getar && navigator.vibrate) try { navigator.vibrate(p); } catch { /* tidak didukung */ } }
  function lempar(teks, k = '') { const e = document.createElement('div'); e.className = 'luka ' + k; e.textContent = teks; e.style.left = 50 + (Math.random() - .5) * 22 + '%'; $('#lempar').append(e); setTimeout(() => e.remove(), 760); }
  function kartu(html, besar) { const k = $('#kartu'); k.hidden = !html; k.className = besar ? 'besar' : ''; k.innerHTML = html || ''; }
  const butuhTombol = () => { const s = d().setel.tombol; return s === 'selalu' || (s === 'auto' && (matchMedia('(pointer: coarse)').matches || innerWidth < 760)); };
  function ukurTepi() {
    if (!$('#main').hidden) { const p = $('#papan').getBoundingClientRect(), a = $('#hudAtas').getBoundingClientRect(), t = $('#tombol').getBoundingClientRect(), miring = t.width && t.left > 40 && t.top < 10; DUNIA.tepi(a.bottom, innerHeight - p.top, miring ? innerWidth - t.left : 0); }
    else { const a = $('.rumahAtas'), b = $('.rumahBawah'); if (a && b) DUNIA.tepi(a.getBoundingClientRect().bottom, innerHeight - b.getBoundingClientRect().top + 6); }
  }
  addEventListener('resize', () => { pasangTombol(); tulisSoal(); ukurTepi(); });
  function pasangTombol() { document.body.classList.toggle('tanpaTombol', !butuhTombol()); const b = d().setel.susunan === 'telepon' ? '123456789' : '789456123', t = $('#tombol'); if (t.dataset.s === b) return; t.dataset.s = b; t.innerHTML = [...b].map(x => `<button type="button" data-k="${x}">${x}</button>`).join('') + `<button type="button" class="lain" data-k="C" aria-label="Kosongkan">C</button><button type="button" data-k="0">0</button><button type="button" class="lain" data-k="B" aria-label="Hapus satu angka">${IKON.hapus}</button>`; }
  $('#tombol').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); b.classList.add('tekan'); setTimeout(() => b.classList.remove('tekan'), 90); getar(7); masuk(b.dataset.k); });
  $('#tombol').addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail === 0) masuk(b.dataset.k); }); // pembaca layar
  addEventListener('keydown', e => { if ($('#main').hidden && $('#kilat').hidden) return; if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') { e.preventDefault(); M.jeda ? lanjut() : jeda(); return; } if (M.jeda) return; const k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? 'B' : /^(c|Delete)$/i.test(e.key) ? 'C' : ''; if (!k) return; e.preventDefault(); if (e.repeat && k !== 'B') return; const b = $(`#tombol [data-k="${k}"]`); if (b) { b.classList.add('tekan'); setTimeout(() => b.classList.remove('tekan'), 90); } masuk(k); });

  // ---------- ketik jawaban ----------
  function masuk(k) {
    if (!M.jalan || M.jeda || !M.soal) return; const benar = String(M.soal.jawab);
    if (k === 'C') { M.ketik = ''; M.salah = false; SUARA.main('hapus'); } else if (k === 'B') { M.ketik = M.ketik.slice(0, -1); M.salah = false; SUARA.main('hapus'); } else { if (M.salah) M.ketik = ''; M.salah = false; if (M.ketik === '0') M.ketik = ''; M.ketik += k; SUARA.main('ketik'); }
    if (M.ketik === benar) { tepat(); return; } if (M.ketik.length >= benar.length) { M.salah = true; M.pernahSalah = true; SUARA.main('salah'); getar(30); tulisJawab(); kelas($('#jawab'), 'salah'); if (M.mode.salah) M.mode.salah(); return; } tulisJawab();
  }
  function tepat() { const s = M.soal, ms = M.lama * 1000; if (M.mode.catat !== false) { AT.catat(d().stat, AT.kunciHari(), s, ms, M.pernahSalah); } M.combo = M.pernahSalah ? 1 : M.combo + 1; SUARA.main('benar', M.combo - 1); SUARA.tenaga(M.combo / 14); getar(12); const lama = M.lama, salah = M.pernahSalah; M.no++; M.mode.benar(s, lama, salah); tulisCombo(); }
  function pasangSoal(s) { M.soal = s; M.ketik = ''; M.salah = M.pernahSalah = false; M.lama = 0; tulisSoal(); tulisJawab(); if (s) kelas($('#jawab'), 'benar'); }
  function tulisSoal() { const e = $('#soal'); if (!M.soal || !M.jalan || M.jeda) { e.textContent = M.jeda ? 'Dijeda' : M.mode ? 'Siap…' : ''; e.style.fontSize = '34px'; return; } const t = M.soal.teks.replace(/ - /g, ' − '); e.textContent = t; const besar = innerHeight < 520 ? 34 : innerWidth >= 760 ? 68 : 54; e.style.fontSize = besar + 'px'; if (e.scrollWidth > e.clientWidth) e.style.fontSize = Math.floor(besar * e.clientWidth / e.scrollWidth * 10 - 2) / 10 + 'px'; }
  function tulisJawab() { const e = $('#jawab'); e.className = M.ketik ? (M.salah ? 'salah' : '') : 'kosong'; e.textContent = M.ketik ? angka(M.ketik) : ''; }
  function tulisCombo() { const e = $('.beruntun'); if (e) e.innerHTML = M.combo > 1 ? `Beruntun <b class="angka">${M.combo}</b>` : ''; }
  const jantung = (n, m) => `<span class="jantung" role="img" aria-label="Nyawa ${n} dari ${m}">${Array.from({ length: m }, (_, i) => IKON.manik.replace('<svg', `<svg class="${i < n ? '' : 'mati'}"`)).join('')}</span>`;

  // ---------- putaran ----------
  function putar(t) { const dt = Math.min(.1, (t - akhir) / 1000 || 0); akhir = t; if (M.mode && M.jalan && !M.jeda) langkah(dt); requestAnimationFrame(putar); }
  function langkah(dt) { M.lama += dt; M.mode.detik(dt); }
  function masukMode(mode, ulang) {
    clearTimeout(W.tunda); Object.assign(M, { mode, jalan: false, jeda: false, combo: 0, no: 0, soal: null, ketik: '', salah: false, pernahSalah: false, lama: 0, ulang }); LAYAR.sembunyi(); $('#tutup').hidden = true; $('#kilat').hidden = true; $('#main').hidden = false; $('#lempar').innerHTML = ''; $('#bisik').textContent = mode.bisik || ''; $('#papanAtas').hidden = false; pasangTombol(); $('#tombol').hidden = false; DUNIA.beku(false); mode.pasang(); tulisSoal(); tulisJawab(); tulisCombo(); ukurTepi();
  }
  function mulaiMain() { M.jalan = true; kartu(''); if (M.mode.mulai) M.mode.mulai(); tulisSoal(); }
  function hitungMundur(sesudah = mulaiMain, n = 3) { if (n === 0) { SUARA.main('mulai'); sesudah(); return; } kartu(`<b>${n}</b>`, true); SUARA.main('hitung'); W.tunda = setTimeout(() => (M.jeda ? (W.lanjut = () => hitungMundur(sesudah, n)) : hitungMundur(sesudah, n - 1)), 620); }
  function jeda() { if (!M.mode || M.jeda || M.usai) return; if (M.mode.flash) { M.mode.jeda(); return; } M.jeda = true; tulisSoal(); SUARA.redam(true); kotak(`<h2 tabindex="-1">Dijeda</h2><button class="t utama lebar" data-a="lanjutMain">Lanjut</button><div class="baris"><button class="t" data-a="ulang">Ulang dari awal</button><button class="t" data-a="rumah">Keluar</button></div>`); }
  function lanjut() { if (!M.jeda) return; M.jeda = false; $('#tutup').hidden = true; SUARA.redam(false); tulisSoal(); if (W.lanjut) { const f = W.lanjut; W.lanjut = null; f(); } }
  $('#tJeda').innerHTML = IKON.jeda; $('#tJeda').addEventListener('click', () => jeda());
  document.addEventListener('visibilitychange', () => { if (document.hidden && M.mode && !M.mode.flash && !$('#main').hidden && $('#tutup').hidden) jeda(); });
  function kotak(html) { const t = $('#tutup'); t.innerHTML = `<div class="kotak" role="dialog" aria-modal="true">${html}</div>`; t.hidden = false; const h = t.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }
  function usai(tunda, html, sesudah) { M.jalan = false; M.usai = true; M.soal = null; SIMPAN.tulis(); SUARA.tenaga(0); W.tunda = setTimeout(() => { M.usai = false; M.mode = null; $('#main').hidden = true; DUNIA.tepi(60, Math.min(innerHeight * .62, 440)); kotak(html); if (sesudah) sesudah(); }, tunda); }
  function keluar() { clearTimeout(W.tunda); cancelAnimationFrame(W.kilat || 0); W.lanjut = null; Object.assign(M, { mode: null, jalan: false, jeda: false, usai: false, soal: null }); $('#main').hidden = true; $('#kilat').hidden = true; $('#tutup').hidden = true; DUNIA.beku(false); SUARA.redam(false); }
  const bintang = (n, m = 3) => `<span class="bintang" role="img" aria-label="${n} dari ${m} bintang">${Array.from({ length: m }, (_, i) => IKON.bintang.replace('<svg', `<svg class="${i < n ? 'ya' : ''}" style="animation-delay:${i * .16}s"`)).join('')}</span>`;
  const bunyiBintang = n => { for (let i = 0; i < n; i++) setTimeout(() => SUARA.main('bintang', i), 120 + i * 170); };

  // ---------- STORY ----------
  function story(no) {
    const L = AT.LAWAN[no], B = AT.BABAK[L.babak], D = AT.duelBaru(L, Math.random), pertama = !d().story.bintang.some(Boolean); let awas = false;
    const meter = () => { W.darah.style.transform = `scaleX(${D.darah / D.darahMaks})`; W.nyawa.style.transform = `scaleX(${D.nyawa / AT.NYAWA})`; W.hp.textContent = `${D.darah}/${D.darahMaks}`; };
    masukMode({
      bisik: pertama ? 'Ketik jawabannya, langsung menyerang. Bar kuning penuh = lawan menyerang.' : '',
      pasang() {
        $('#hudTengah').innerHTML = `<div class="lawanNama"><span>${esc(L.nama)}</span><span class="angka" id="hp"></span></div><div class="meter"><i id="darah"></i></div><div class="meter serang" id="rMarah"><i id="marah"></i></div>`; $('#hudKanan').innerHTML = ''; $('#papanAtas').innerHTML = `<span>Kamu</span><div class="meter nyawa"><i id="nyawa"></i></div><span class="beruntun"></span>`; W.darah = $('#darah'); W.nyawa = $('#nyawa'); W.hp = $('#hp'); W.marah = $('#marah'); W.rMarah = $('#rMarah'); meter(); W.marah.style.transform = 'scaleX(0)';
        DUNIA.adegan('duel', L.babak); DUNIA.angka(0); DUNIA.lawan(L.badan, L.babak); DUNIA.darah(D.darah); SUARA.musik(L.bos ? 'bos' : 'main', L.babak); SUARA.main('muncul'); kartu(`<small>${esc(B.nama)}, lawan ${L.urut + 1} dari 6. ${NAMA_OP[L.op]}</small><b>${esc(L.nama)}</b><p>“${esc(LAYAR.UCAPAN[no])}”</p>`); const go = () => { pasangSoal(D.soal); mulaiMain(); SUARA.main('mulai'); }; W.tunda = setTimeout(() => (M.jeda ? (W.lanjut = go) : go()), 1900);
      },
      detik(dt) {
        const x = AT.detikDuel(D, dt); W.marah.style.transform = `scaleX(${D.marah})`; const b = D.marah > .72; if (b !== awas) { awas = b; W.rMarah.classList.toggle('bahaya', b); if (b) SUARA.main('awas'); } DUNIA.marah(D.marah);
        if (x) { M.combo = 0; tulisCombo(); meter(); DUNIA.serang(); SUARA.main('kena'); SUARA.tenaga(0); getar([40, 30, 60]); kelas($('#main'), 'kena'); lempar('−20', 'sakit'); if (D.selesai) selesai(); }
      },
      benar(s) { const x = AT.pukul(D), mati = D.selesai === 'menang'; DUNIA.pukul(angka(s.jawab), { ...x, mati }); DUNIA.angka(s.jawab); DUNIA.darah(D.darah); SUARA.main(x.jurus ? 'jurus' : x.kritis ? 'kritis' : 'pukul'); setTimeout(() => { meter(); lempar(x.jurus ? 'JURUS MANIK!' : (x.kritis ? 'Kilat! −' : '−') + x.luka, x.jurus ? 'jurus' : x.kritis ? 'kritis' : ''); }, 230); if ($('#bisik').textContent && D.benar > 2) $('#bisik').textContent = ''; if (mati) selesai(); else pasangSoal(D.soal); },
    }, () => story(no));
    function selesai() {
      const menang = D.selesai === 'menang', b = AT.bintangDuel(D), S = d().story, baruBabak = menang && L.bos && !S.bintang[no] && L.babak < 4, rata = D.benar ? D.waktu / D.benar : 0; if (menang) S.bintang[no] = Math.max(S.bintang[no], b); setTimeout(() => SUARA.main(menang ? 'menang' : 'kalah'), menang ? 420 : 200);
      usai(menang ? 1900 : 1100, `<h2 tabindex="-1">${menang ? (no === 29 ? 'Kamu juara dunia!' : `${esc(L.nama)} hancur!`) : `${esc(L.nama)} menang`}</h2>${menang ? bintang(b) : ''}<p>${menang ? (baruBabak ? `Babak baru terbuka: <strong>${esc(AT.BABAK[L.babak + 1].nama)}</strong>.` : no === 29 ? 'Raja Hitung tumbang. Semua manik kembali ke batangnya.' : b < 3 ? 'Sisa nyawa 75 ke atas dapat 3 bintang.' : 'Nyaris tidak tersentuh.') : `Sisa darah lawan ${Math.ceil(D.darah / D.darahMaks * 100)}%.`} ${D.benar} jawaban benar, rata-rata <strong>${fmt(rata)} detik</strong>, beruntun terbaik ${D.terbaik}.</p>${menang ? (no < 29 ? `<button class="t utama lebar" data-a="story" data-n="${no + 1}">Lawan berikutnya: ${esc(AT.LAWAN[no + 1].nama)}</button>` : '') : `<button class="t utama lebar" data-a="ulang">Coba lagi</button>`}<div class="baris">${menang ? '<button class="t" data-a="ulang">Ulang</button>' : ''}<button class="t" data-a="layar" data-n="story">Peta Story</button><button class="t" data-a="rumah">Menu</button></div>`, () => { if (menang) bunyiBintang(b); });
    }
  }

  // ---------- ENDLESS ----------
  function endless(keras) {
    const E = AT.endlessBaru(keras, Math.random), kunci = keras ? 'hardcore' : 'normal', lamaRekor = d().endless[kunci], arena = () => Math.min(4, Math.floor((AT.tkEndless(E) - 1) / 4)); let waktu = 0, k = 0;
    const hud = () => { $('#hudTengah').innerHTML = `<div class="waktu angka">${E.benar}</div><div class="balapTeks">Tingkat ${AT.tkEndless(E)}. Rekor ${Math.max(lamaRekor, E.benar)}</div>`; $('#hudKanan').innerHTML = keras ? '<span class="hitungan">1<small>nyawa</small></span>' : jantung(E.nyawa, 3); };
    const kena = () => { M.combo = 0; tulisCombo(); hud(); DUNIA.lariKena(); SUARA.main('kena'); SUARA.tenaga(0); getar([40, 30, 60]); kelas($('#main'), 'kena'); if (E.selesai) selesai(); else pasangSoal(E.soal); };
    masukMode({
      bisik: keras ? 'Hardcore: sekali salah atau terlambat, tamat.' : 'Jawab sebelum monsternya sampai.',
      pasang() { $('#papanAtas').innerHTML = `<span>Jarak</span><div class="meter serang" id="rMarah"><i id="marah"></i></div><span class="beruntun"></span>`; W.marah = $('#marah'); W.rMarah = $('#rMarah'); hud(); DUNIA.adegan('lari', 0); SUARA.musik(keras ? 'bos' : 'main', 0); hitungMundur(() => { pasangSoal(E.soal); mulaiMain(); }); },
      detik(dt) { waktu += dt; const x = AT.detikEndless(E, dt), f = Math.min(1, E.lama / E.batas); W.marah.style.transform = `scaleX(${1 - f})`; W.rMarah.classList.toggle('bahaya', f > .68); DUNIA.lariMaju(f); if (x) kena(); },
      salah() { if (keras) { AT.gagalEndless(E); kena(); } },
      benar(s) { const x = AT.benarEndless(E); DUNIA.lariHancur(angka(s.jawab), x.cepat); SUARA.main(x.cepat ? 'kritis' : 'pukul'); if (x.cepat) lempar('Cepat!', 'kritis'); hud(); if (E.benar > 3) $('#bisik').textContent = ''; const a = arena(); if (a !== k) { k = a; setTimeout(() => { DUNIA.lariArena(k); SUARA.musik(keras ? 'bos' : 'main', k); lempar(AT.BABAK[k].nama, 'jurus'); }, 260); } pasangSoal(E.soal); },
    }, () => endless(keras));
    function selesai() {
      const rekor = E.benar > lamaRekor; if (rekor) d().endless[kunci] = E.benar; const s = M.soal; SUARA.main(rekor ? 'menang' : 'kalah'); if (rekor) DUNIA.menang();
      usai(900, `<h2 tabindex="-1">${keras ? 'Hardcore' : 'Endless'} selesai</h2><p class="besar angka">${E.benar} <small>benar</small></p>${rekor ? '<span class="rekor">Rekor baru!</span>' : ''}<p>${rekor ? '' : `Rekormu ${lamaRekor}. `}Bertahan ${Math.round(waktu)} detik, sampai tingkat ${AT.tkEndless(E)} dari 20.${s ? ` Soal terakhir: <strong>${esc(s.teks.replace(/ - /g, ' − '))} = ${angka(s.jawab)}</strong>.` : ''}</p><button class="t utama lebar" data-a="ulang">Main lagi</button><div class="baris"><button class="t" data-a="layar" data-n="endless">Ganti pilihan</button><button class="t" data-a="rumah">Menu</button></div>`);
    }
  }

  // ---------- HITUNG WAKTU: timer, tantangan, harian, ujian pangkat, ujian loncat ----------
  // atur: { judul, ambil(i), batas?, jumlah?, arena, bisik, garis? = { teks, posisi(waktu) }, selesai({ benar, waktu, tepat, habis, seri }) }
  function hitung(atur, ulang) {
    let waktu = 0, tepat1 = 0, genting = 9; const seri = [];
    const hud = () => { W.isi.style.transform = `scaleX(${atur.batas && !atur.jumlah ? (atur.sasaran ? Math.min(1, M.no / Math.max(atur.sasaran, M.no, 1)) : 1 - waktu / atur.batas) : M.no / atur.jumlah})`; $('#hudKanan').innerHTML = `<span class="hitungan angka">${M.no}${atur.jumlah ? `/${atur.jumlah}` : ''}<small>benar</small></span>`; };
    const selesai = habis => { SUARA.main(habis && atur.jumlah ? 'kalah' : 'menang'); if (!habis || !atur.jumlah) DUNIA.menang(); const [html, f] = atur.selesai({ benar: M.no, waktu, tepat: tepat1, habis, seri }); usai(850, html, f); };
    masukMode({
      bisik: atur.bisik || '',
      pasang() { $('#hudTengah').innerHTML = `<div class="waktu angka" id="waktu"></div><div class="balap"><i id="isi"></i>${atur.garis ? '<u id="garis"></u>' : ''}</div><div class="balapTeks">${atur.garis ? esc(atur.garis.teks) : esc(atur.judul)}</div>`; $('#papanAtas').innerHTML = '<span></span><span></span><span class="beruntun"></span>'; W.waktu = $('#waktu'); W.isi = $('#isi'); W.garis = $('#garis'); W.teks = ''; tampil(); hud(); DUNIA.adegan('latih', atur.arena); DUNIA.angka(0); SUARA.musik('main', atur.arena); hitungMundur(() => { pasangSoal(atur.ambil(0)); mulaiMain(); }); },
      detik(dt) { waktu += dt; if (atur.batas && waktu >= atur.batas) { waktu = atur.batas; tampil(); selesai(true); return; } tampil(); const sisa = atur.batas ? Math.ceil(atur.batas - waktu) : 99; if (sisa <= 5 && sisa < genting) { genting = sisa; W.waktu.classList.add('genting'); SUARA.main('awas'); } if (atur.batas && !atur.jumlah && !atur.sasaran) hud(); },
      benar(s, lama, salah) { if (!salah) tepat1++; seri.push(lama); DUNIA.benar(angka(s.jawab), M.no, lama < s.par * .7); hud(); if ($('#bisik').textContent && M.no > 2) $('#bisik').textContent = ''; if (atur.jumlah && M.no >= atur.jumlah) { selesai(false); return; } pasangSoal(atur.ambil(M.no)); },
    }, ulang);
    function tampil() { const x = atur.batas ? fmt(Math.max(0, atur.batas - waktu)) : fmt(waktu); if (x !== W.teks) W.waktu.textContent = W.teks = x; if (W.garis) W.garis.style.left = `calc(3px + (100% - 10px) * ${Math.min(1, atur.garis.posisi(waktu))})`; }
  }
  const benih = () => Math.floor(Math.random() * 0x100000), labelTimer = p => `${NAMA_OP[AT.PILIHAN_OP[p.op]]}, ${AT.SULIT[p.sulit].nama}`, kunciTimer = p => [AT.FORMAT[p.format].id, AT.PILIHAN_OP[p.op], p.sulit].join('|');
  const nilaiTeks = (format, x) => (AT.FORMAT[format].soal ? `${fmt(x, 2)} detik` : `${x} benar`);
  function timer(p, lawan) {
    const F = AT.FORMAT[p.format], b = lawan ? lawan.benih : benih(), ambil = AT.aliran(b, AT.PILIHAN_OP[p.op], AT.SULIT[p.sulit].tk), skorLawan = lawan ? (F.soal ? lawan.skor / 100 : lawan.skor) : 0;
    hitung({ judul: `${F.nama}. ${labelTimer(p)}`, ambil, batas: F.detik, jumlah: F.soal, arena: p.sulit + (F.soal ? 1 : 0), sasaran: lawan && !F.soal ? skorLawan : 0, garis: lawan ? { teks: `Garis putih = temanmu (${nilaiTeks(p.format, skorLawan)})`, posisi: F.soal ? w => w / skorLawan : w => w / F.detik } : null,
      selesai({ benar, waktu, tepat, seri }) {
        const x = F.soal ? Math.round(waktu * 100) / 100 : benar, k = kunciTimer(p), lama = d().timer[k], rekor = (F.soal || x > 0) && (lama === undefined || (F.soal ? x < lama : x > lama)); if (rekor) d().timer[k] = x; const kode = AT.kodeTantangan({ ...p, benih: b, skor: F.soal ? x * 100 : x }), beda = lawan ? (F.soal ? skorLawan - x : x - skorLawan) : 0, cepat = seri.length ? Math.min(...seri) : 0;
        const judul = lawan ? (Math.abs(beda) < .005 ? 'Seri!' : beda > 0 ? 'Kamu menang!' : 'Temanmu masih unggul') : F.nama;
        return [`<h2 tabindex="-1">${judul}</h2><p class="besar angka">${F.soal ? fmt(x, 2) : x} <small>${F.soal ? 'detik' : 'benar'}</small></p>${lawan ? `<p>Temanmu: <strong>${nilaiTeks(p.format, skorLawan)}</strong>. Soalnya sama persis.</p>` : ''}${rekor ? '<span class="rekor">Rekor baru!</span>' : lama !== undefined ? `<p>Rekormu ${nilaiTeks(p.format, lama)}.</p>` : ''}<p>${labelTimer(p)}.${benar ? ` Rata-rata ${fmt(waktu / benar, 2)} detik per soal, tercepat ${fmt(cepat, 2)}. Tanpa salah ketik: ${tepat} dari ${benar}.` : ''}</p>${benar ? LAYAR.kotakTantang(kode, p, x) : ''}<button class="t utama lebar" data-a="ulang">${lawan ? 'Balas lagi' : 'Main lagi'}</button><div class="baris"><button class="t" data-a="layar" data-n="timer">Ganti pilihan</button><button class="t" data-a="rumah">Menu</button></div>`];
      } }, () => timer(p, lawan));
  }
  function harian() {
    const k = AT.kunciHari(), S = AT.harian(k), sudah = d().harian[k];
    hitung({ judul: 'Tantangan harian', ambil: i => S[i], jumlah: AT.HARIAN_N, arena: 3, bisik: 'Semua orang dapat 12 soal yang sama hari ini.', selesai({ waktu, tepat }) {
      const x = Math.round(waktu * 100) / 100; if (!sudah) { d().harian[k] = { detik: x, tepat }; const h = Object.keys(d().harian).sort(); while (h.length > 120) delete d().harian[h.shift()]; }
      const teks = `Tantangan harian Juara Sempoa ${LAYAR.tanggal(k)}: 12 soal dalam ${fmt(sudah ? sudah.detik : x, 2)} detik. Kamu berapa?`;
      return [`<h2 tabindex="-1">Tantangan harian selesai</h2><p class="besar angka">${fmt(x, 2)} <small>detik</small></p><p>${sudah ? `Ini latihan ulang. Hasil resmimu hari ini tetap <strong>${fmt(sudah.detik, 2)} detik</strong>.` : 'Ini hasil resmimu hari ini.'} Tanpa salah ketik: ${tepat} dari 12.</p>${LAYAR.kotakBagi(teks)}<button class="t utama lebar" data-a="layar" data-n="harian">Lihat riwayat</button><div class="baris"><button class="t" data-a="ulang">Latihan ulang</button><button class="t" data-a="rumah">Menu</button></div>`];
    } }, harian);
  }
  function ujian(no) {
    const P = AT.PANGKAT[no], U = AT.ujianPangkat(no, Math.random);
    hitung({ judul: `Ujian ${P.nama}`, ambil: i => U.soal[i], jumlah: AT.UJIAN.n, batas: U.batas, arena: Math.floor(no / 4), bisik: `Selesaikan 12 soal. Minimal ${AT.UJIAN.tepat} harus tanpa salah ketik.`, selesai({ benar, waktu, tepat, habis }) {
      const lulus = !habis && tepat >= AT.UJIAN.tepat, naik = lulus && no > d().pangkat; if (naik) d().pangkat = no;
      return [`<h2 tabindex="-1">${lulus ? 'Lulus!' : 'Belum lulus'}</h2><div class="lencana"><b>${P.nama}</b><p>${lulus ? (naik ? 'Ini tingkatanmu sekarang.' : 'Tingkatanmu sudah di atas ini.') : habis ? `Waktu habis di soal ${benar + 1}.` : `Tanpa salah ketik ${tepat} soal, butuh ${AT.UJIAN.tepat}.`}</p></div><p>${benar} dari 12 soal selesai dalam ${fmt(waktu)} dari ${fmt(U.batas)} detik.</p>${lulus && no < 19 ? `<button class="t utama lebar" data-a="ujian" data-n="${no + 1}">Lanjut ujian ${AT.PANGKAT[no + 1].nama}</button>` : lulus ? '' : '<button class="t utama lebar" data-a="ulang">Coba lagi</button>'}<div class="baris"><button class="t" data-a="layar" data-n="pangkat">Semua tingkatan</button><button class="t" data-a="rumah">Menu</button></div>`];
    } }, () => ujian(no));
  }
  function loncat(k) {
    const U = AT.ujianLoncat(k, Math.random), B = AT.BABAK[k];
    hitung({ judul: `Ujian loncat ke ${B.nama}`, ambil: i => U.soal[i], jumlah: AT.LONCAT.n, batas: U.batas, arena: k - 1, bisik: 'Selesaikan 10 soal sebelum waktu habis.', selesai({ benar, waktu, habis }) {
      if (!habis && !d().story.loncat.includes(k)) d().story.loncat.push(k);
      return [`<h2 tabindex="-1">${habis ? 'Belum bisa loncat' : `${esc(B.nama)} terbuka!`}</h2><p>${habis ? `${benar} dari 10 soal selesai sebelum waktu habis.` : `10 soal selesai dalam ${fmt(waktu)} dari ${fmt(U.batas)} detik.`}</p><button class="t utama lebar" ${habis ? 'data-a="ulang">Coba lagi' : `data-a="story" data-n="${k * 6}">Lawan ${esc(AT.LAWAN[k * 6].nama)}`}</button><div class="baris"><button class="t" data-a="layar" data-n="story">Peta Story</button><button class="t" data-a="rumah">Menu</button></div>`];
    } }, () => loncat(k));
  }

  // ---------- FLASH ANZAN ----------
  function flash(no, atur) {
    const F = atur || AT.FLASH[no], ronde = atur ? 1 : AT.FLASH_RONDE, K = $('#kilat'), A = $('#kilatAngka'), B = $('#kilatBawah'); let r = 0, benar = 0, soal = null, sisa = 0, coba = 0, tahap = '';
    const judul = atur ? 'Flash Anzan bebas' : `Flash Anzan ${no + 1}`, ulang = () => flash(no, atur);
    const berhenti = () => { cancelAnimationFrame(W.kilat); clearTimeout(W.tunda); };
    const mode = { flash: true, catat: false,
      pasang() { $('#hudTengah').innerHTML = `<div class="waktu angka" id="waktu"></div><div class="balapTeks">${judul}${ronde > 1 ? '. Soal <span id="ronde">1</span> dari 3' : ''}</div>`; $('#papanAtas').innerHTML = ''; $('#hudKanan').innerHTML = `<span class="hitungan angka"><span id="flashBenar">0</span><small>benar</small></span>`; W.waktu = $('#waktu'); DUNIA.adegan('latih', atur ? 1 : Math.floor(no / 4)); DUNIA.angka(0); SUARA.musik('rumah', 1); SUARA.redam(true); mulaiRonde(); },
      jeda() { berhenti(); K.hidden = true; M.jeda = true; kotak(`<h2 tabindex="-1">Berhenti?</h2><p>Angka yang sudah lewat tidak bisa diulang, jadi soal ini dimulai lagi dari awal.</p><button class="t utama lebar" data-a="ulang">Mulai lagi</button><button class="t lebar" data-a="rumah">Keluar</button>`); },
      detik(dt) { if (tahap !== 'jawab') return; sisa -= dt; W.waktu.textContent = fmt(Math.max(0, sisa)); if (sisa < 5) W.waktu.classList.add('genting'); if (sisa <= 0) nilai(false); },
      salah() { if (++coba >= 2) nilai(false); else $('#bisik').textContent = 'Salah. Satu kesempatan lagi.'; }, benar() { benar++; nilai(true); } };
    masukMode(mode, ulang);
    function mulaiRonde() { tahap = 'lihat'; M.jalan = false; M.soal = null; coba = 0; soal = AT.buatFlash(Math.random, F.digit, F.n); if ($('#ronde')) $('#ronde').textContent = r + 1; DUNIA.beku(true); K.hidden = false; K.querySelectorAll('.ikon').forEach(x => x.remove()); K.insertAdjacentHTML('afterbegin', `<button class="ikon" type="button" data-a="jeda" aria-label="Berhenti">${IKON.jeda}</button>`); B.textContent = `${F.n} angka, ${F.digit} digit, ${fmt(F.detik)} detik. Jumlahkan semuanya.`; A.className = ''; mundur(3); }
    function mundur(n) { if (!n) { A.textContent = ''; W.tunda = setTimeout(tayang, 420); return; } A.textContent = n; A.style.color = '#7fa593'; SUARA.main('hitung'); W.tunda = setTimeout(() => mundur(n - 1), 560); }
    function tayang() { A.style.color = ''; B.textContent = ''; const per = F.detik * 1000 / F.n; let kini = -1, mulai = 0; // kalau perangkat tersendat, jadwal digeser supaya tidak ada angka yang terlewat
      A.style.fontSize = `min(${Math.floor(86 / (F.digit * .56))}vw,46vh)`; const f = t => { if (kini < 0 || t - mulai >= per) { if (++kini >= F.n) { A.textContent = ''; W.tunda = setTimeout(tanya, 160); return; } mulai = kini && t - mulai < per * 1.3 ? mulai + per : t; A.textContent = soal.angka[kini]; A.style.visibility = 'visible'; SUARA.main('kilat'); } else if (t - mulai > per * .72) A.style.visibility = 'hidden'; W.kilat = requestAnimationFrame(f); }; W.kilat = requestAnimationFrame(f); }
    function tanya() { A.style.visibility = 'visible'; A.style.fontSize = ''; K.hidden = true; DUNIA.beku(false); tahap = 'jawab'; sisa = AT.FLASH_JAWAB; M.jalan = true; W.waktu.classList.remove('genting'); $('#bisik').textContent = ''; pasangSoal({ teks: 'Jumlahnya?', jawab: soal.jawab, par: 5, op: '+' }); ukurTepi(); }
    function nilai(ya) { tahap = 'nilai'; M.jalan = false; M.soal = null; r++; $('#flashBenar').textContent = benar; DUNIA.angka(soal.jawab); if (ya) { DUNIA.benar(angka(soal.jawab), soal.jawab, true); SUARA.main('kritis'); } else { SUARA.main('kena'); DUNIA.goyang(.6); } $('#soal').textContent = ya ? 'Benar!' : 'Jawabannya'; $('#jawab').className = ''; $('#jawab').textContent = angka(soal.jawab); W.tunda = setTimeout(() => (r < ronde ? mulaiRonde() : selesai()), 1600); }
    function selesai() {
      SUARA.redam(false); let isi; if (atur) isi = `<h2 tabindex="-1">${benar ? 'Benar!' : 'Belum tepat'}</h2><p>Angkanya: ${soal.angka.join(' + ')} = <strong>${angka(soal.jawab)}</strong></p><button class="t utama lebar" data-a="ulang">Lagi</button><div class="baris"><button class="t" data-a="layar" data-n="flash">Ubah aturan</button><button class="t" data-a="rumah">Menu</button></div>`;
      else { const lulus = benar >= AT.FLASH_LULUS, s = d().flash; s[no] = Math.max(s[no], lulus ? benar : 0); if (lulus) DUNIA.menang(); isi = `<h2 tabindex="-1">${lulus ? 'Lulus!' : 'Belum lulus'}</h2>${bintang(benar)}<p>${benar} dari 3 benar.${lulus ? '' : ' Butuh 2 untuk lulus.'} Soal terakhir: ${soal.angka.join(' + ')} = <strong>${angka(soal.jawab)}</strong></p>${lulus && no < 19 ? `<button class="t utama lebar" data-a="flash" data-n="${no + 1}">Tingkat ${no + 2}</button>` : `<button class="t utama lebar" data-a="ulang">Coba lagi</button>`}<div class="baris"><button class="t" data-a="layar" data-n="flash">Semua tingkat</button><button class="t" data-a="rumah">Menu</button></div>`; if (lulus) SUARA.main('menang'); }
      usai(200, isi, () => bunyiBintang(atur ? 0 : benar));
    }
  }

  requestAnimationFrame(putar);
  root.MAIN = { M, IKON, LAMBANG, story, endless, timer, harian, ujian, loncat, flash, jeda, lanjut, keluar, ulang: () => M.ulang && M.ulang(), bintang, fmt, esc, kotak, ukurTepi, pasangTombol, kunciTimer, nilaiTeks, labelTimer, langkah, masuk };
})(self);
