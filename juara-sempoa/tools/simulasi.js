// Peluang menang pemain tiruan. s = lama menjawab dibanding waktu standar (0,5 = dua kali lebih cepat).
const A = require('../js/aturan.js');
const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r()), lama = (r, par, s) => Math.max(.45, par * s * Math.exp(.32 * normal(r)));
function duel(L, s, r) { const d = A.duelBaru(L, r); while (!d.selesai) { let t = lama(r, d.soal.par, s); while (t > 0 && !d.selesai) { const dt = Math.min(.05, t); A.detikDuel(d, dt); t -= dt; } if (!d.selesai) A.pukul(d); } return d; }
function endless(keras, s, r) { const e = A.endlessBaru(keras, r); while (!e.selesai && e.benar < 400) { const t = lama(r, e.soal.par, s); if (t >= e.batas) A.detikEndless(e, e.batas); else if (keras && r() < .02) A.gagalEndless(e); else { A.detikEndless(e, t); A.benarEndless(e); } } return e.benar; }
module.exports = { duel, endless, lama };
if (require.main === module) {
  const S = [.4, .6, .8, 1, 1.3, 1.7], N = 120, med = a => a.sort((x, y) => x - y)[a.length >> 1];
  console.log('STORY  menang% (rata-rata bintang) untuk kecepatan', S.join(' '));
  A.LAWAN.forEach(L => { const r = A.rng(L.no + 1), o = S.map(s => Array.from({ length: N }, () => duel(L, s, r))); console.log(String(L.no + 1).padStart(2), L.nama.padEnd(20), 'tk' + L.tk.join('-').padEnd(6), o.map(x => `${Math.round(x.filter(d => d.selesai === 'menang').length / N * 100)}(${(x.reduce((a, d) => a + A.bintangDuel(d), 0) / N).toFixed(1)})`.padEnd(9)).join(''), 'detik', S.map((_, i) => Math.round(med(o[i].map(d => d.waktu)))).join('/')); });
  const r = A.rng(9); console.log('ENDLESS normal median', S.map(s => med(Array.from({ length: 60 }, () => endless(false, s, r)))).join(' '), '| hardcore', S.map(s => med(Array.from({ length: 60 }, () => endless(true, s, r)))).join(' '));
  console.log('PANGKAT tertinggi yang lulus >50%', S.map(s => { let t = '-'; for (const P of A.PANGKAT) { let ok = 0; for (let k = 0; k < 60; k++) { const u = A.ujianPangkat(P.no, r); if (u.soal.reduce((a, q) => a + lama(r, q.par, s), 0) <= u.batas) ok++; } if (ok > 30) t = P.nama; } return t; }).join(', '));
}
