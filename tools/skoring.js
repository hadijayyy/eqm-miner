// Skoring 10 ide + uji ketahanan. Jalankan: node tools/skoring.js
// Nilai 1-10 adalah penilaian desain, bukan data pemain. Nilai "baru" mengikuti
// game termirip yang ketemu saat riset (lihat docs/01-riset-10-ide.md).
const bobot = { baru: 20, lagi: 15, penasaran: 15, gengsi: 15, koleksi: 10, jelas: 10, bikin: 10, awet: 5 };
const K = Object.keys(bobot);
const ide = {
  //                 baru lagi pnsrn gengsi kolek jelas bikin awet
  'Tempat Aman':      [8, 8, 10, 8, 10, 9, 9, 9],
  'Satu Nyawa':       [8, 7, 7, 10, 4, 8, 7, 7],
  'Saksi Palsu':      [8, 7, 9, 9, 5, 8, 5, 3],
  'Kata Punah':       [8, 6, 8, 9, 9, 8, 3, 7],
  'Korek Terakhir':   [7, 9, 8, 5, 4, 8, 9, 8],
  'Warung Tanpa Jam': [6, 9, 5, 7, 6, 9, 9, 7],
  'Antrean Sebelah':  [6, 8, 6, 7, 4, 10, 8, 7],
  'Tangga Skor':      [8, 7, 6, 10, 5, 6, 4, 6],
  'Andai':            [8, 8, 8, 6, 4, 5, 7, 7],
  'Alibi Numpuk':     [6, 7, 7, 7, 4, 8, 6, 4],
};
const total = (v, w) => v.reduce((a, x, i) => a + x * w[i], 0) / w.reduce((a, b) => a + b, 0) * 10;
const rank = (w, src = ide) => Object.entries(src).map(([n, v]) => [n, total(v, w)]).sort((a, b) => b[1] - a[1]);
const W = K.map(k => bobot[k]);

console.log('SKOR (0-100), bobot', JSON.stringify(bobot));
rank(W).forEach(([n, s], i) => console.log(String(i + 1).padStart(2), n.padEnd(18), s.toFixed(1), ide[n].join(' ')));

const top3 = w => rank(w).slice(0, 3).map(([n, s]) => `${n} ${s.toFixed(1)}`).join(' | ');
console.log('\nUJI BOBOT');
console.log('semua sama     ', top3(K.map(() => 1)));
console.log('kebaruan x2    ', top3(K.map(k => bobot[k] * (k === 'baru' ? 2 : 1))));
K.forEach((k, i) => console.log(`tanpa ${k}`.padEnd(15), top3(W.map((x, j) => (j === i ? 0 : x)))));

let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const N = 20000, menang = {};
for (let t = 0; t < N; t++) {
  const w = K.map(() => -Math.log(rnd()));                       // bobot acak
  const src = {};                                                // tiap nilai meleset -2..+2
  for (const n in ide) src[n] = ide[n].map(x => Math.min(10, Math.max(1, x + Math.floor(rnd() * 5) - 2)));
  const j = rank(w, src)[0][0]; menang[j] = (menang[j] || 0) + 1;
}
console.log(`\n${N} percobaan: bobot acak + tiap nilai digeser acak -2..+2, siapa juara 1`);
Object.entries(menang).sort((a, b) => b[1] - a[1]).forEach(([n, c]) => console.log(n.padEnd(18), (c / N * 100).toFixed(1) + '%'));
const turun = Object.fromEntries(Object.entries(ide).map(([n, v]) => [n, n === 'Tempat Aman' ? v.map(x => x - 1) : v]));
console.log('\nkalau semua nilai Tempat Aman dikurangi 1:', rank(W, turun).slice(0, 2).map(([n, s]) => `${n} ${s.toFixed(1)}`).join(' | '));
