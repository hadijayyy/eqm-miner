// Simulasi keseimbangan dengan pemain tiruan. Jalankan: node tools/simulasi.js
// Ini menguji ATURAN (lama main, apakah ada strategi curang), bukan seru atau tidaknya.
const T = require('../core.js');
const ACAK = T.SPOTS.map((_, i) => i);
const strategi = {
  'selalu tempat sama': (st, g, r) => ACAK.slice(0, 8),
  'tempat paling umum': (st, g, r) => ACAK.slice().sort((a, b) => T.SPOTS[b].umum - T.SPOTS[a].umum),
  'tiap barang 1 tempat': (st, g, r) => g.barang.map(it => it * 2 + 1).concat(ACAK), // hafal mati, tanpa usaha ingat
  'pola geser': (st, g, r) => { st.geser = ((st.geser || 0) + 5) % 24; return ACAK.map(i => (i + st.geser) % 24); },
  'acak murni': (st, g, r) => T.acak(ACAK, r),
  'hindari yang dihafal': (st, g, r, h) => { const w = T.bobotMaling(h, g.barang); return T.acak(ACAK, r).sort((a, b) => w[a] - w[b]); },
};
// Peluang ingat: turun kalau barang banyak, dan kalau barang yang sama pernah ditaruh di tempat lain
// (gangguan ingatan lama). Tempat tetap lebih mudah diingat. Angkanya asumsi.
function peluang(p, st, g, item) {
  if (p === 1 || g.taruh[item] === st.tetap?.[item]) return Math.max(p, 0.98);
  const beban = Math.max(0, Object.keys(g.taruh).length - 3) * 0.035;
  const pindah = (st.riwayat[item] || new Set()).size;
  return Math.max(0.15, p - beban - Math.min(0.2, 0.05 * Math.max(0, pindah - 1)));
}
function sesi(strat, p, nMain, seed) {
  const r = T.rng(seed), h = T.rumahBaru(), out = [], st = { riwayat: {}, tetap: strat === 'tiap barang 1 tempat' ? T.ITEMS.map((_, i) => i * 2 + 1) : null };
  for (let m = 0; m < nMain; m++) {
    const g = T.mulai(h); let detik = 0;
    while (!g.selesai && g.malam < 60) {
      T.mulaiMalam(g, h, r); const urut = strategi[strat](st, g, r, h); let i = 0;
      for (const it of g.barang) {
        while (!T.sembunyikan(g, h, it, urut[i], 0).ok) i++;
        (st.riwayat[it] ||= new Set()).add(urut[i]); i++; detik += 2.5;
      }
      detik += 2 + T.malamMaling(g, h, r).length * 0.6;
      while (!g.selesai && g.tanya.length) {
        const it = g.tanya[0], ok = r() < peluang(p, st, g, it); let s = g.taruh[it];
        if (!ok) do s = Math.floor(r() * 24); while (s === g.taruh[it]);
        T.jawab(g, h, it, s, 0); detik += 2.5;
      }
      T.tutupMalam(g, h);
    }
    T.akhiri(g, h, 0); out.push({ malam: g.malam, uang: g.uang, detik, ...g.stat, sisa: h.harta.length, ludes: g.sebab === 'ludes' });
  }
  return out;
}
const rata = (a, k) => a.reduce((x, y) => x + Number(y[k]), 0) / a.length;
for (const [nama, p] of [['pemula 0.75', 0.75], ['biasa 0.88', 0.88], ['jago 0.96', 0.96], ['pakai catatan 1.0', 1]]) {
  console.log(`\n== ingatan ${nama} (300 pemain x 12 permainan, dihitung dari permainan ke-3)`);
  console.log('strategi'.padEnd(22), 'malam', ' detik', '  uang', 'dicuri', ' lupa', ' nemu', ' sisa', 'ludes%');
  for (const s in strategi) {
    let a = []; for (let i = 0; i < 300; i++) a = a.concat(sesi(s, p, 12, i * 101 + 1).slice(2));
    console.log(s.padEnd(22), rata(a, 'malam').toFixed(1).padStart(5), rata(a, 'detik').toFixed(0).padStart(6), rata(a, 'uang').toFixed(0).padStart(6),
      ...['dicuri', 'lupa', 'nemu', 'sisa'].map(k => rata(a, k).toFixed(2).padStart(5)), (rata(a, 'ludes') * 100).toFixed(0).padStart(5));
  }
}
