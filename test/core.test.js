const test = require('node:test'), assert = require('node:assert');
const T = require('../core.js');

test('24 tempat dan 12 barang, id unik', () => {
  assert.equal(T.SPOTS.length, 24); assert.equal(new Set(T.SPOTS.map(s => s.id)).size, 24);
  assert.equal(T.ITEMS.length, 12); assert.equal(new Set(T.ITEMS.map(s => s.id)).size, 12);
});

test('rencana maling: tempat berbeda, jumlah pas, tidak tahu isi rumah', () => {
  const r = T.rng(1), rumah = T.rumahBaru();
  for (let k = 1; k <= 24; k++) {
    const p = T.rencanaMaling(rumah, k, r);
    assert.equal(p.length, k); assert.equal(new Set(p).size, k);
  }
  assert.equal(T.rencanaMaling.length, 4); // (rumah, k, r, barang): daftar barang saja, bukan posisinya
});

test('maling makin sering mendatangi tempat yang sering dipakai', () => {
  const r = T.rng(2), a = T.rumahBaru(), b = T.rumahBaru(); b.hafal[11] = 6;
  const kena = h => { let n = 0; for (let i = 0; i < 4000; i++) n += T.rencanaMaling(h, 4, r).includes(11); return n / 4000; };
  assert.ok(kena(b) > 3 * kena(a), `${kena(a)} -> ${kena(b)}`);
});

test('maling mempelajari pasangan barang-tempat, dan hanya saat barangnya ada', () => {
  const h = T.rumahBaru(), r = T.rng(6);
  for (let i = 0; i < 3; i++) { const g = T.mulai(h); T.mulaiMalam(g, h, r); g.barang = [1]; T.sembunyikan(g, h, 1, 15, 0); T.malamMaling(g, h, r); }
  assert.deepEqual(T.pasanganHafal(h).map(x => [x.item, x.spot]), [[1, 15]]);
  assert.ok(T.bobotMaling(h, [1])[15] > 2 * T.bobotMaling(h, [2])[15]);
});

test('satu tempat hanya muat satu barang per malam', () => {
  const h = T.rumahBaru(), g = T.mulai(h), r = T.rng(3); const [a, b] = T.mulaiMalam(g, h, r);
  assert.ok(T.sembunyikan(g, h, a, 5, 0).ok); assert.equal(T.sembunyikan(g, h, b, 5, 0).ok, false);
});

test('salah tebak: nyawa turun, barang jadi harta di tempat aslinya, lalu bisa ketemu lagi dengan nilai lebih', () => {
  const h = T.rumahBaru(), g = T.mulai(h), r = T.rng(4); const [a] = T.mulaiMalam(g, h, r);
  T.sembunyikan(g, h, a, 5, 0); g.tanya = [a];
  const x = T.jawab(g, h, a, 6, 0);
  assert.equal(x.benar, false); assert.equal(g.nyawa, 2);
  assert.deepEqual(h.harta.map(z => [z.item, z.spot]), [[a, 5]]);
  T.mulaiMalam(g, h, r); const y = T.sembunyikan(g, h, g.barang[0], 5, 3 * 864e5);
  assert.equal(y.nemu.item, a); assert.equal(y.nemu.hari, 3);
  assert.ok(y.nemu.nilai > T.ITEMS[a].nilai * 2); assert.equal(h.harta.length, 0);
  assert.equal(h.album[T.ITEMS[a].id].kali, 1);
});

test('harta terlupa tidak pernah dicuri maling', () => {
  const h = T.rumahBaru(), r = T.rng(5); h.harta.push({ item: 0, spot: 0, malam: 0, ts: 0 });
  const g = T.mulai(h); T.mulaiMalam(g, h, r); g.malam = 18; T.sembunyikan(g, h, g.barang[0], 9, 0);
  T.malamMaling(g, h, r); assert.equal(h.harta.length, 1);
});

test('barang tidak pernah lenyap: ingat + dicuri + harta = semua yang disembunyikan', () => {
  for (let s = 0; s < 400; s++) {
    const r = T.rng(s), h = T.rumahBaru(), g = T.mulai(h); let total = 0;
    while (!g.selesai) {
      T.mulaiMalam(g, h, r); const sp = T.acak(T.SPOTS.map((_, i) => i), r);
      g.barang.forEach((it, i) => { T.sembunyikan(g, h, it, sp[i], 0); total++; });
      T.malamMaling(g, h, r);
      while (!g.selesai && g.tanya.length) { const it = g.tanya[0]; T.jawab(g, h, it, r() < 0.7 ? g.taruh[it] : Math.floor(r() * 24), 0); }
    }
    T.akhiri(g, h, 0);
    assert.equal(g.stat.ingat + g.stat.dicuri + g.stat.nemu + h.harta.length, total);
    assert.equal(new Set(h.harta.map(x => x.spot)).size, h.harta.length);
  }
});

test('kode rampok bolak-balik, dan kode rusak ditolak', () => {
  const r = T.rng(9), semua = T.SPOTS.map((_, i) => i);
  for (const sp of [[0, 1, 2, 3, 4], [23, 22, 21, 20, 19], ...Array.from({ length: 3000 }, () => T.acak(semua, r).slice(0, 5))]) {
    const k = T.buatKode('Budi', sp); assert.match(k, /^[a-z0-9-]+$/);
    assert.deepEqual(T.bacaKode('coba rampok ' + k + ' ya'), { nama: 'BUDI', spots: sp });
  }
  const k = T.buatKode('Budi', [1, 2, 3, 4, 5]);
  for (const x of ['', null, 'halo', k.replace('budi', 'dodi'), k.slice(0, -1) + (k.endsWith('a') ? 'b' : 'a')]) assert.equal(T.bacaKode(x), null);
  assert.match(T.buatKode('<b>é 😀', [1, 2, 3, 4, 5]), /^b-/);
});
