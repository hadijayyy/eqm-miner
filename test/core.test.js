const test = require('node:test'), assert = require('node:assert');
const K = require('../core.js'), { LEVEL, BAB } = require('../levels.js'), { BOT, main } = require('../tools/bot.js');
const papan = (s, x = {}) => ({ ...K.buat({ kartu: 4, b3: 3, b2: 5 }, K.rng(1)), kartu: [...s], ...x });

test('30 level, kartu genap, tiap gambar tepat dua, kocokan berubah', () => {
  assert.equal(LEVEL.length, 30); assert.equal(BAB.length, 5);
  LEVEL.forEach(lv => { const r = K.rng(lv.no); assert.ok(lv.kartu % 2 === 0 && lv.kartu / 2 <= K.GAMBAR); assert.ok(lv.b3 >= lv.kartu / 2 && lv.b2 > lv.b3);
    const b = K.buat(lv, r), n = {}; b.kartu.forEach(k => { n[k] = (n[k] || 0) + 1; }); assert.equal(b.kartu.length, lv.kartu); assert.ok(Object.values(n).every(x => x === 2)); });
  const r = K.rng(5); assert.notDeepEqual(K.buat(LEVEL[29], r).kartu, K.buat(LEVEL[29], r).kartu);
});
test('dua kartu sama jadi pasangan dan tetap terbuka, langkah bertambah satu', () => {
  const b = papan('abab'); assert.equal(K.pilih(b, 0).jenis, 'satu'); assert.equal(b.langkah, 0); assert.equal(K.pilih(b, 2).jenis, 'cocok'); assert.equal(b.langkah, 1); assert.deepEqual([...b.cocok], [0, 2]);
  assert.equal(K.pilih(b, 0).ok, false); K.pilih(b, 1); K.pilih(b, 3); assert.ok(b.selesai); assert.equal(b.beruntun, 2); assert.equal(K.pilih(b, 1).ok, false);
});
test('dua kartu beda tertutup lagi, beruntun putus', () => {
  const b = papan('aabb', { beruntun: 3 }); K.pilih(b, 0); assert.equal(K.pilih(b, 2).jenis, 'beda'); assert.equal(b.beruntun, 0); assert.equal(b.cocok.size, 0); K.tutup(b); assert.deepEqual(b.buka, []);
});
test('ketukan ketiga langsung membuka kartu baru tanpa menunggu, juga kalau kartunya salah satu dari dua tadi', () => {
  const b = papan('aabb'); K.pilih(b, 0); K.pilih(b, 2); assert.equal(K.pilih(b, 3).jenis, 'satu'); assert.deepEqual(b.buka, [3]);
  const c = papan('aabb'); K.pilih(c, 0); K.pilih(c, 2); assert.equal(K.pilih(c, 2).jenis, 'satu'); assert.equal(K.pilih(c, 3).jenis, 'cocok');
});
test('kartu yang sama diketuk dua kali tidak dihitung', () => { const b = papan('aabb'); K.pilih(b, 0); assert.equal(K.pilih(b, 0).ok, false); assert.equal(b.langkah, 0); assert.equal(K.pilih(b, 9).ok, false); });
test('bintang turun sesuai langkah', () => { for (const [n, x] of [[3, 3], [4, 2], [5, 2], [6, 1], [99, 1]]) assert.equal(K.bintang({ langkah: n, b3: 3, b2: 5 }), x); });
test('ingatan menentukan hasil: makin bagus ingatan, makin sedikit langkah', () => {
  for (const lv of LEVEL.filter(l => l.kartu >= 16)) { const rata = k => { const r = K.rng(lv.no); let n = 0; for (let i = 0; i < 60; i++) n += main(lv, BOT[k], r).langkah; return n / 60; }; const [a, b, c, d] = ['sempurna', 'biasa', 'pelupa', 'asal tebak'].map(rata); assert.ok(a < b && b < c && c < d, 'level ' + lv.no); }
});
