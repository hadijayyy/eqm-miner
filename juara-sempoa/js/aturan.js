// Aturan Juara Sempoa tanpa tampilan. Dipakai layar (AT) dan tes (module.exports).
(function (root) {
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const acakInt = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const acak = (a, r) => { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const digit = n => String(Math.abs(n)).length;
  const batas = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- soal ----------
  // Tiap operasi punya 20 tingkat. Isinya jumlah digit tiap angka.
  const OP = ['+', '-', 'x', ':'];
  const NAMA_OP = { '+': 'Tambah', '-': 'Kurang', x: 'Kali', ':': 'Bagi', campur: 'Campur' };
  const BENTUK = {
    '+': [[1, 1], [2, 1], [2, 2], [2, 2], [3, 2], [2, 2, 2], [3, 3], [3, 3], [2, 2, 2, 2], [3, 3, 3], [4, 3], [4, 4], [3, 3, 3, 3], [4, 4, 4], [5, 4], [5, 5], [4, 4, 4, 4], [5, 5, 5], [5, 5, 5, 5], [6, 6, 6]],
    '-': [[1, 1], [2, 1], [2, 2], [2, 2], [3, 2], [3, 2], [3, 3], [3, 3], [3, 2, 2], [4, 3], [4, 3], [4, 4], [4, 3, 3], [4, 3, 3], [5, 4], [5, 5], [5, 4, 4], [5, 4, 4], [5, 4, 4, 4], [6, 5, 5]],
    x: [[1, 1], [1, 1], [1, 1], [2, 1], [2, 1], [2, 1], [2, 1], [3, 1], [3, 1], [3, 1], [2, 2], [2, 2], [4, 1], [2, 2], [2, 2], [3, 2], [3, 2], [4, 2], [3, 3], [4, 3]],
    ':': [[1, 1], [1, 1], [1, 1], [2, 1], [2, 1], [2, 1], [2, 1], [3, 1], [3, 1], [1, 2], [2, 2], [2, 2], [4, 1], [2, 2], [2, 2], [3, 2], [3, 2], [4, 2], [3, 3], [4, 3]], // [hasil, pembagi]
  };
  const BEBAN = { x: { 11: .5, 21: 1.6, 31: 2.6, 41: 3.6, 22: 5.5, 32: 8.8, 42: 12, 33: 16, 43: 22 }, ':': { 11: .6, 21: 1.9, 31: 3, 41: 4.2, 12: 2.4, 22: 6, 32: 9.5, 42: 13, 33: 17, 43: 23 } };
  const MAKS_TINGKAT = 20;
  const angka = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  function satuSoal(r, op, tk) {
    const d = BENTUK[op][tk - 1], ambil = n => acakInt(r, n === 1 ? (tk >= 3 ? 3 : 2) : 10 ** (n - 1) + 1, 10 ** n - 1);
    let a, jawab, teks;
    if (op === '+') { a = d.map(ambil); jawab = a.reduce((x, y) => x + y); teks = a.map(angka).join(' + '); }
    else if (op === '-') {
      a = d.map(ambil); if (tk === 1) a[0] += acakInt(r, 0, 9);
      if (d.length === 2 && a[0] < a[1]) a.reverse();
      jawab = a.slice(1).reduce((x, y) => x - y, a[0]); if (jawab < 1) return null; teks = a.map(angka).join(' - ');
    } else if (op === 'x') { a = d.map(ambil); if (a.some(x => x % 10 === 0)) return null; jawab = a[0] * a[1]; teks = `${angka(a[0])} × ${angka(a[1])}`; }
    else { const [h, p] = d.map(ambil); if (p % 10 === 0) return null; a = [h * p, p]; jawab = h; teks = `${angka(h * p)} : ${angka(p)}`; }
    // par = detik untuk kecepatan standar (indeks 100): membaca, menghitung, mengetik
    const hitung = op === '+' || op === '-' ? a.slice(1).reduce((s, x) => s + .25 + .5 * digit(x), 0) : BEBAN[op][d.join('')];
    return { op, tk, angka: a, teks, jawab, par: Math.round((.7 + .3 * digit(jawab) + hitung) * 100) / 100 };
  }
  function buatSoal(r, op, tk, hindari) {
    tk = batas(Math.round(tk), 1, MAKS_TINGKAT); const o = op === 'campur' ? OP[Math.floor(r() * 4)] : op;
    for (;;) { const s = satuSoal(r, o, tk); if (s && s.teks !== hindari) return s; }
  }

  // ---------- story: 5 babak, 6 lawan ----------
  const BABAK = [
    { nama: 'Lomba RT', tempat: 'Lapangan kampung, sore 17-an', tk: [1, 4], lawan: ['Ular Tambah', 'Hantu Kurang', 'Laba-laba Kali', 'Kepiting Bagi', 'Kembar Campur', 'Pak RT Besi'] },
    { nama: 'Kejuaraan Kota', tempat: 'Atap gedung, malam hari', tk: [4, 8], lawan: ['Ular Kabel', 'Hantu Lift', 'Laba-laba Jalan Tol', 'Kepiting Parkir', 'Kembar Halte', 'Wali Kota Baja'] },
    { nama: 'Nasional', tempat: 'Stadion utama', tk: [8, 12], lawan: ['Naga Tribun', 'Hantu Peluit', 'Laba-laba Gawang', 'Kepiting Emas', 'Kembar Garuda', 'Jenderal Manik'] },
    { nama: 'Piala Asia', tempat: 'Danau lampion', tk: [11, 15], lawan: ['Naga Lampion', 'Hantu Teratai', 'Laba-laba Sutra', 'Kepiting Giok', 'Kembar Barongsai', 'Kaisar Soroban'] },
    { nama: 'Final Dunia', tempat: 'Panggung di orbit', tk: [14, 19], lawan: ['Naga Komet', 'Hantu Nebula', 'Laba-laba Satelit', 'Kepiting Meteor', 'Kembar Gerhana', 'Raja Hitung'] },
  ];
  const OP_LAWAN = ['+', '-', 'x', ':', 'campur', 'campur'], BADAN = ['ular', 'hantu', 'laba', 'kepiting', 'kembar', 'bos'];
  const LAWAN = BABAK.flatMap((B, k) => B.lawan.map((nama, j) => {
    const [a, z] = B.tk, bos = j === 5;
    return { no: k * 6 + j, babak: k, urut: j, nama, op: OP_LAWAN[j], badan: BADAN[j], bos, tk: [a + Math.floor(j / 2.5 * (z - a) / 4), Math.min(z, a + 1 + Math.ceil(j / 5 * (z - a - 1)))], sanggup: 1.9 - 1.25 * (k * 6 + j) / 29 - (bos ? .06 : 0) };
  }));
  // sanggup = pemain yang selambat ini (kelipatan waktu standar) kira-kira pas kalah. Dari situ dihitung seberapa sering lawan menyerang.
  const NYAWA = 100, SAKIT = 20, MUNDUR = .2;

  function duelBaru(L, r) {
    const d = { L, r, nyawa: NYAWA, marah: 0, beruntun: 0, terbaik: 0, benar: 0, waktu: 0, soal: null, selesai: '' };
    d.parRata = [L.tk[0], L.tk[1]].flatMap(t => Array.from({ length: 12 }, () => buatSoal(r, L.op, t).par)).reduce((a, x) => a + x, 0) / 24;
    const n = batas(42 / d.parRata, 9, 20) * (L.bos ? 1.6 : 1), soalKalah = n * 1.25 / batas(1 / L.sanggup, .7, 2.2);
    d.darah = d.darahMaks = Math.round(n * 14); d.jeda = d.parRata * L.sanggup / (NYAWA / SAKIT / soalKalah + MUNDUR);
    soalDuel(d); return d;
  }
  function soalDuel(d) { d.soal = buatSoal(d.r, d.L.op, acakInt(d.r, d.L.tk[0], d.L.tk[1]), d.soal && d.soal.teks); d.lama = 0; }
  // Waktu berjalan. Hasil 'serang' kalau lawan memukul.
  function detikDuel(d, dt) {
    if (d.selesai) return null; d.waktu += dt; d.lama += dt; d.marah += dt / d.jeda;
    if (d.marah < 1) return null; d.marah = 0; d.beruntun = 0; d.nyawa = Math.max(0, d.nyawa - SAKIT); if (!d.nyawa) d.selesai = 'kalah'; return 'serang';
  }
  function pukul(d) {
    const cepat = d.soal.par / Math.max(.25, d.lama), kali = batas(cepat, .7, 2.2) * (1 + Math.min(d.beruntun, 20) * .02), luka = Math.max(1, Math.round(10 * kali));
    d.benar++; d.beruntun++; d.terbaik = Math.max(d.terbaik, d.beruntun); d.darah = Math.max(0, d.darah - luka); d.marah = Math.max(0, d.marah - MUNDUR);
    const x = { luka, kritis: cepat >= 1.6, jurus: d.beruntun % 10 === 0, soal: d.soal }; if (!d.darah) d.selesai = 'menang'; else soalDuel(d); return x;
  }
  const bintangDuel = d => (d.selesai !== 'menang' ? 0 : d.nyawa >= 75 ? 3 : d.nyawa >= 40 ? 2 : 1);
  const LONCAT = { n: 10, longgar: 1.15 };
  function ujianLoncat(babak, r) { const L = LAWAN[babak * 6 - 1], s = []; for (let i = 0; i < LONCAT.n; i++) s.push(buatSoal(r, OP[i % 4], acakInt(r, L.tk[0], L.tk[1]))); return { soal: acak(s, r), batas: s.reduce((a, x) => a + x.par, 0) * LONCAT.longgar }; }

  // ---------- endless ----------
  const endlessBaru = (keras, r) => { const e = { keras, r, nyawa: keras ? 1 : 3, benar: 0, naik: 0, soal: null, selesai: false, beruntun: 0 }; soalEndless(e); return e; };
  const tkEndless = e => Math.min(MAKS_TINGKAT, 1 + Math.floor(e.naik / 4));
  function soalEndless(e) { e.soal = buatSoal(e.r, 'campur', tkEndless(e), e.soal && e.soal.teks); e.lama = 0; e.batas = e.soal.par * (.35 + 2.4 * Math.exp(-e.naik / 60)) + .6; }
  function detikEndless(e, dt) { if (e.selesai) return null; e.lama += dt; if (e.lama < e.batas) return null; return gagalEndless(e); }
  function gagalEndless(e) { e.nyawa--; e.beruntun = 0; if (e.nyawa <= 0) e.selesai = true; else soalEndless(e); return 'kena'; }
  function benarEndless(e) { const cepat = e.lama < e.soal.par * .75; e.benar++; e.beruntun++; e.naik += cepat ? 2 : 1; soalEndless(e); return { cepat }; }

  // ---------- timer, harian, tantangan ----------
  const FORMAT = [{ id: 't30', nama: '30 detik', detik: 30 }, { id: 't60', nama: '60 detik', detik: 60 }, { id: 's20', nama: '20 soal secepatnya', soal: 20 }];
  const SULIT = [{ nama: 'Mudah', tk: [2, 4] }, { nama: 'Sedang', tk: [5, 8] }, { nama: 'Sulit', tk: [9, 12] }, { nama: 'Juara', tk: [13, 17] }];
  const PILIHAN_OP = ['campur', ...OP];
  // Aliran soal dari satu benih: benih yang sama selalu memberi soal yang sama.
  function aliran(benih, op, tk) { const r = rng(benih); let akhir = ''; return () => { const s = buatSoal(r, op, acakInt(r, tk[0], tk[1]), akhir); akhir = s.teks; return s; }; }
  const HARIAN_N = 12;
  const kunciHari = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function harian(kunci) { const r = rng([...kunci].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261)), ops = acak([...OP, ...OP, ...OP], r); return ops.map((o, i) => buatSoal(r, o, 3 + Math.floor(i * .75))); }

  // Kode tantangan: 10 huruf/angka = 50 bit. format 2, operasi 3, tingkat 2, benih 20, skor 17, pemeriksa 6.
  const HURUF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', cek = n => Number(n % 61n);
  function kodeTantangan({ format, op, sulit, benih, skor }) {
    let n = BigInt(format); n = n << 3n | BigInt(op); n = n << 2n | BigInt(sulit); n = n << 20n | BigInt(benih & 0xFFFFF); n = n << 17n | BigInt(batas(Math.round(skor), 0, 131071)); n = n << 6n | BigInt(cek(n));
    let s = ''; for (let i = 0; i < 10; i++) { s = HURUF[Number(n & 31n)] + s; n >>= 5n; } return s;
  }
  function bacaTantangan(teks) {
    const m = String(teks || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').match(/(?:^|T-|[^0-9A-Z])([0-9A-HJKMNP-TV-Z]{10})\s*$/); if (!m) return null;
    let n = 0n; for (const c of m[1]) n = n << 5n | BigInt(HURUF.indexOf(c)); const p = Number(n & 63n); n >>= 6n; if (cek(n) !== p) return null;
    const ambil = b => { const x = Number(n & ((1n << BigInt(b)) - 1n)); n >>= BigInt(b); return x; }, skor = ambil(17), benih = ambil(20), sulit = ambil(2), op = ambil(3), format = ambil(2);
    return FORMAT[format] && PILIHAN_OP[op] ? { format, op, sulit, benih, skor, kode: m[1] } : null; // skor: jumlah benar, atau seperseratus detik untuk 20 soal
  }

  // ---------- flash anzan ----------
  const FLASH = [[1, 5, 5], [1, 8, 6], [1, 10, 6], [2, 5, 6], [2, 6, 6], [2, 8, 7], [2, 10, 8], [2, 10, 6], [2, 12, 6.5], [2, 15, 7.5], [3, 5, 5], [3, 8, 8], [3, 10, 9], [3, 10, 7], [3, 12, 7], [3, 15, 8], [3, 15, 6], [3, 15, 4.5], [3, 15, 3.2], [3, 15, 2.2]].map(([digit, n, detik], i) => ({ no: i, digit, n, detik }));
  const FLASH_RONDE = 3, FLASH_LULUS = 2, FLASH_JAWAB = 15;
  function buatFlash(r, d, n) { const a = []; while (a.length < n) { const x = acakInt(r, 10 ** (d - 1), 10 ** d - 1); if (x !== a[a.length - 1]) a.push(x); } return { angka: a, jawab: a.reduce((x, y) => x + y) }; }

  // ---------- pangkat kyu dan dan ----------
  const PANGKAT = Array.from({ length: 20 }, (_, i) => ({ no: i, nama: i < 10 ? `Kyu ${10 - i}` : `Dan ${i - 9}`, tk: i + 1, longgar: Math.round(2.2 * (.5 / 2.2) ** (i / 19) * 100) / 100 }));
  const UJIAN = { n: 12, tepat: 9 };
  function ujianPangkat(no, r) { const P = PANGKAT[no], s = acak([...OP, ...OP, ...OP], r).map(o => buatSoal(r, o, P.tk)); return { soal: s, batas: s.reduce((a, x) => a + x.par, 0) * P.longgar }; }

  // ---------- statistik ----------
  // stat[hari][op] = [jumlah soal, total ms, total par ms, soal yang sempat salah]
  function catat(stat, hari, soal, ms, salah) {
    if (!(ms > 0) || ms > 60000) return stat; const h = stat[hari] = stat[hari] || {}, x = h[soal.op] = h[soal.op] || [0, 0, 0, 0]; x[0]++; x[1] += Math.round(ms); x[2] += Math.round(soal.par * 1000); if (salah) x[3]++;
    const k = Object.keys(stat).sort(); while (k.length > 180) delete stat[k.shift()]; return stat;
  }
  const gabung = a => { const t = a.reduce((s, x) => s.map((v, i) => v + x[i]), [0, 0, 0, 0]); return { n: t[0], detik: t[0] ? t[1] / t[0] / 1000 : 0, indeks: t[1] ? Math.round(t[2] / t[1] * 100) : 0, tepat: t[0] ? Math.round((1 - t[3] / t[0]) * 100) : 0 }; };
  function ringkas(stat, hariTerakhir = 30) {
    const hari = Object.keys(stat).sort().slice(-hariTerakhir), op = Object.fromEntries(OP.map(o => [o, gabung(hari.map(h => stat[h][o]).filter(Boolean))]));
    const cukup = OP.filter(o => op[o].n >= 5);
    return { op, total: gabung(hari.flatMap(h => Object.values(stat[h]))), hari: hari.map(h => ({ hari: h, ...gabung(Object.values(stat[h])) })), terlambat: cukup.length > 1 ? cukup.reduce((a, o) => (op[o].indeks < op[a].indeks ? o : a)) : null };
  }

  const api = { rng, acakInt, acak, batas, angka, digit, OP, NAMA_OP, MAKS_TINGKAT, buatSoal, BABAK, LAWAN, NYAWA, duelBaru, detikDuel, pukul, bintangDuel, LONCAT, ujianLoncat, endlessBaru, tkEndless, detikEndless, gagalEndless, benarEndless,
    FORMAT, SULIT, PILIHAN_OP, aliran, HARIAN_N, kunciHari, harian, kodeTantangan, bacaTantangan, FLASH, FLASH_RONDE, FLASH_LULUS, FLASH_JAWAB, buatFlash, PANGKAT, UJIAN, ujianPangkat, catat, ringkas };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AT = api;
})(typeof self !== 'undefined' ? self : this);
