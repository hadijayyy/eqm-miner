// Aturan Benang Merah. Murni logika, tanpa tampilan, supaya bisa dites dan disimulasikan.
(function (root) {
  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function acak(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const GAMBAR = 18, WARNA = 6;
  const tepi = (a, z) => (a < z ? a + '-' + z : z + '-' + a);

  // Level: peta baris teks. '#' kartu, '.' lubang sobek. Lihat levels.js untuk arti field lain.
  function buat(lv, r) {
    const R = lv.peta.length, C = lv.peta[0].length, sel = [], lubang = new Set();
    lv.peta.forEach((b, y) => [...b].forEach((ch, x) => { if (ch === '.') lubang.add(y * C + x); }));
    const isi = Array.from({ length: R * C }, (_, i) => i).filter(i => !lubang.has(i)), P = isi.length / 2;
    if (P % 1) throw new Error('jumlah kartu ganjil');
    for (let coba = 0; coba < 500; coba++) {
      // id kartu = gambar + warna*GAMBAR. Pada level "mirip", satu gambar dipakai dua pasangan beda warna.
      const g = acak(Array.from({ length: GAMBAR }, (_, i) => i), r), id = [];
      for (let p = 0; p < P; p++) id.push(lv.mirip ? g[p >> 1] + (1 + (p % 2)) * GAMBAR : g[p]);
      sel.length = 0; for (let i = 0; i < R * C; i++) sel.push(null);
      acak([...id, ...id], r).forEach((k, n) => { sel[isi[n]] = k; });
      const b = { R, C, sel: sel.slice(), lubang, jepit: new Set(acak(isi, r).slice(0, lv.jepit || 0)), pakai: new Set(), jahitan: [], pudar: 0, tembok: lv.tembok || 0,
        angin: lv.angin || 0, jalur: [], pasang: P, total: P, beruntun: 0, pas: 0, selesai: '' };
      if (kusut(b) || (lv.wajar && coba < 400 && ideal(b) > lv.wajar)) continue; // kocokan yang rutenya kepanjangan tidak adil
      b.modal = b.benang = lv.benang; b.b3 = lv.b3; b.b2 = lv.b2;
      return b;
    }
    throw new Error('tidak ketemu susunan yang bisa diselesaikan');
  }

  // benang yang habis kalau semua kartu sudah diketahui dan selalu ambil pasangan terdekat (tanpa angin)
  function ideal(asal) {
    const b = { ...asal, sel: asal.sel.slice(), pakai: new Set(asal.pakai), jahitan: asal.jahitan.slice(), jalur: [], benang: 9999, angin: 0 };
    while (!b.selesai) {
      let p = null; for (const [a, z] of pasangan(b)) { const x = rute(b, a, z); if (x && (!p || x.length < p.length)) p = x; }
      if (!p) return Infinity; mulai(b, p[0]); for (const i of p.slice(1)) maju(b, i); periksa(b);
    }
    return 9999 - b.benang;
  }

  const kolom = (b, i) => i % b.C;
  function tetangga(b, i) {
    const o = [], x = kolom(b, i);
    if (i >= b.C) o.push(i - b.C); if (i < b.C * (b.R - 1)) o.push(i + b.C); if (x) o.push(i - 1); if (x < b.C - 1) o.push(i + 1);
    return o.filter(n => !b.lubang.has(n));
  }
  // Benang boleh menyilang jahitan, tapi tidak boleh menumpuk di ruas yang sama.
  // Yang jadi tembok hanya sekian jahitan terakhir (b.tembok). Yang lebih lama memudar dan bebas dilewati.
  const ruasBebas = (b, a, z) => !b.pakai.has(tepi(a, z));
  const keras = b => b.jahitan.slice(Math.max(b.pudar, b.jahitan.length - b.tembok));
  function hitungTembok(b) { b.pakai = new Set(); for (const J of keras(b)) for (let k = 1; k < J.length; k++) b.pakai.add(tepi(J[k - 1], J[k])); }

  function rute(b, a, z) { // jalur terpendek a -> z, atau null
    const dari = new Map([[a, -1]]), q = [a];
    while (q.length) {
      const i = q.shift(); if (i === z) { const p = []; for (let k = z; k !== -1; k = dari.get(k)) p.unshift(k); return p; }
      if (i !== a && b.jepit.has(i) && b.sel[i] !== null) continue; // kartu dijepit: benang berhenti
      for (const n of tetangga(b, i)) if (!dari.has(n) && ruasBebas(b, i, n)) { dari.set(n, i); q.push(n); }
    }
    return null;
  }
  const jarak = (b, a, z) => { const p = rute(b, a, z); return p ? p.length - 1 : Infinity; };
  function pasangan(b) { const m = new Map(), o = []; b.sel.forEach((k, i) => { if (k === null) return; if (m.has(k)) o.push([m.get(k), i]); else m.set(k, i); }); return o; }
  const kusut = b => pasangan(b).some(([a, z]) => !rute(b, a, z));

  // Tarikan. Membuka satu kartu atau melangkah satu petak memakai 1 benang.
  function mulai(b, i) {
    if (b.selesai || b.jalur.length || b.benang < 1 || b.sel[i] === null || b.lubang.has(i)) return { ok: false };
    b.benang--; b.jalur = [i]; return { ok: true };
  }
  function maju(b, i) {
    const J = b.jalur, h = J[J.length - 1];
    if (!J.length) return { ok: false };
    if (J.length > 1 && i === J[J.length - 2]) { J.pop(); return { ok: true, mundur: true }; } // mundur gratis, tapi benangnya tidak kembali
    if (!tetangga(b, h).includes(i) || J.includes(i)) return { ok: false };
    if (!ruasBebas(b, h, i)) return { ok: false, sebab: 'tumpuk' };
    if (J.length > 1 && b.jepit.has(h) && b.sel[h] !== null) return { ok: false, sebab: 'jepit' };
    if (b.benang < 1) return { ok: false, sebab: 'habis' };
    b.benang--; J.push(i);
    if (b.sel[i] === null || b.sel[i] !== b.sel[J[0]]) return { ok: true, cocok: false };
    // ketemu kembarannya
    const a = J[0], pas = J.length - 1 === jarak(b, a, i), id = b.sel[i]; b.jalur = [];
    b.jahitan.push(J.slice()); b.sel[a] = b.sel[i] = null; b.pasang--;
    b.beruntun = pas ? b.beruntun + 1 : 0; if (pas) b.pas++;
    const bonus = Math.min(2, Math.max(0, b.beruntun - 1)); b.benang += bonus;
    if (!b.pasang) b.selesai = 'menang';
    hitungTembok(b);
    // Kalau ada pasangan yang terkurung, jahitan tertua memudar lebih cepat. Papan tidak pernah buntu.
    while (b.pakai.size && kusut(b)) { b.pudar = b.jahitan.length - keras(b).length + 1; hitungTembok(b); }
    return { ok: true, cocok: true, id, jalur: J, pas, bonus };
  }
  function lepas(b) { const J = b.jalur; b.jalur = []; if (J.length) b.beruntun = 0; return J; }
  function periksa(b) { // dipanggil setelah tiap tarikan
    if (b.selesai) return b.selesai;
    if (b.benang < 2) return (b.selesai = 'habis');
    return '';
  }
  // Angin menukar dua kartu tertutup. Hanya setelah pasangan ke-n, dan tidak pernah membuat papan buntu.
  function tiup(b, r) {
    if (!b.angin || b.selesai || b.pasang < 2 || (b.total - b.pasang) % b.angin) return null;
    const ada = b.sel.map((k, i) => (k === null || b.jepit.has(i) ? -1 : i)).filter(i => i >= 0);
    for (let c = 0; c < 30; c++) {
      const [x, y] = acak(ada, r); if (y === undefined) return null; if (b.sel[x] === b.sel[y]) continue;
      [b.sel[x], b.sel[y]] = [b.sel[y], b.sel[x]];
      if (kusut(b)) { [b.sel[x], b.sel[y]] = [b.sel[y], b.sel[x]]; continue; }
      return [x, y];
    }
    return null;
  }
  const bintang = b => (b.selesai !== 'menang' ? 0 : b.benang >= b.b3 ? 3 : b.benang >= b.b2 ? 2 : 1);

  const api = { rng, acak, GAMBAR, WARNA, tepi, buat, tetangga, rute, jarak, pasangan, kusut, ideal, keras, mulai, maju, lepas, periksa, tiup, bintang };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BM = api;
})(typeof self !== 'undefined' ? self : this);
