// Aturan memory biasa, tanpa tampilan. Dipakai layar (KK) dan tes (module.exports).
(function (root) {
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function acak(a, r) { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
  const GAMBAR = 18;

  // lv: { kartu, b3, b2 }. b3 dan b2 = langkah terbanyak untuk 3 dan 2 bintang.
  function buat(lv, r) {
    const g = acak(Array.from({ length: GAMBAR }, (_, i) => i), r).slice(0, lv.kartu / 2);
    return { kartu: acak([...g, ...g], r), buka: [], cocok: new Set(), langkah: 0, beruntun: 0, b3: lv.b3, b2: lv.b2, selesai: false };
  }
  // Buka satu kartu. Dua kartu beda yang masih terbuka langsung dianggap tertutup, jadi pemain tidak perlu menunggu.
  function pilih(b, i) {
    if (b.selesai || !(i >= 0 && i < b.kartu.length) || b.cocok.has(i) || (b.buka.length === 1 && b.buka[0] === i)) return { ok: false };
    if (b.buka.length === 2) b.buka = [];
    b.buka.push(i); if (b.buka.length === 1) return { ok: true, jenis: 'satu' };
    const [a, z] = b.buka; b.langkah++;
    if (b.kartu[a] !== b.kartu[z]) { b.beruntun = 0; return { ok: true, jenis: 'beda', a, z }; }
    b.cocok.add(a).add(z); b.buka = []; b.beruntun++; b.selesai = b.cocok.size === b.kartu.length;
    return { ok: true, jenis: 'cocok', a, z };
  }
  const tutup = b => { if (b.buka.length === 2) b.buka = []; };
  const bintang = b => (b.langkah <= b.b3 ? 3 : b.langkah <= b.b2 ? 2 : 1);

  const api = { rng, acak, GAMBAR, buat, pilih, tutup, bintang };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KK = api;
})(typeof self !== 'undefined' ? self : this);
