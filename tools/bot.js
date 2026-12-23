// Pemain tiruan. ingat = peluang kartu yang dilihat tersimpan, lupa = peluang tiap ingatan hilang per langkah.
const K = require('../core.js');
const BOT = { sempurna: { ingat: 1, lupa: 0 }, jago: { ingat: .95, lupa: .004 }, biasa: { ingat: .8, lupa: .015 }, pelupa: { ingat: .5, lupa: .05 }, 'asal tebak': { ingat: 0, lupa: 1 } };
function main(lv, bot, r) {
  const b = K.buat(lv, r), tahu = new Map(), pilihAcak = a => a[Math.floor(r() * a.length)];
  while (!b.selesai) {
    const sisa = b.kartu.map((_, i) => i).filter(i => !b.cocok.has(i)), lihat = i => { if (r() < bot.ingat) tahu.set(i, b.kartu[i]); };
    const kembar = (g, i) => sisa.find(j => j !== i && tahu.get(j) === g), asing = i => { const x = sisa.filter(j => j !== i && !tahu.has(j)); return pilihAcak(x.length ? x : sisa.filter(j => j !== i)); };
    const siap = sisa.find(i => tahu.has(i) && kembar(tahu.get(i), i) !== undefined), a = siap ?? asing(-1);
    K.pilih(b, a); const z = kembar(b.kartu[a], a) ?? asing(a); lihat(a); K.pilih(b, z); lihat(z);
    for (const i of [...tahu.keys()]) if (r() < bot.lupa) tahu.delete(i);
  }
  return b;
}
module.exports = { BOT, main };
