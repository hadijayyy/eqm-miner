const test = require('node:test'), assert = require('node:assert');
const T = require('../core.js'), { LEVEL } = require('../levels.js'), { BOT, main } = require('../tools/bot.js');
// papan kecil buatan: huruf = kartu, spasi = sudah diambil, '.' = lubang, huruf besar = dijepit
function papan(baris, x = {}) {
  const C = baris[0].length, ch = baris.join('').split('');
  const b = { R: baris.length, C, sel: ch.map(c => (/[a-z]/i.test(c) ? c.toLowerCase().charCodeAt(0) - 97 : null)), lubang: new Set(ch.flatMap((c, i) => (c === '.' ? [i] : []))), jepit: new Set(ch.flatMap((c, i) => (/[A-Z]/.test(c) ? [i] : []))),
    pakai: new Set(), jahitan: [], pudar: 0, tembok: 2, angin: 0, jalur: [], beruntun: 0, pas: 0, selesai: '', benang: 99, modal: 99, b3: 9, b2: 5, ...x };
  b.pasang = b.total = b.sel.filter(k => k !== null).length / 2; return b;
}
const tarik = (b, ...p) => { let x = T.mulai(b, p[0]); for (const i of p.slice(1)) x = T.maju(b, i); return x; };

test('30 level: kartu genap, tiap gambar tepat dua, semua pasangan bisa dicapai, bentuk cukup', () => {
  assert.equal(LEVEL.length, 30);
  LEVEL.forEach(lv => { const r = T.rng(lv.no); for (let k = 0; k < 40; k++) {
    const b = T.buat(lv, r), n = {}; b.sel.forEach(x => { if (x !== null) n[x] = (n[x] || 0) + 1; });
    assert.ok(Object.values(n).every(x => x === 2)); assert.ok(!T.kusut(b)); assert.ok(lv.peta.every(z => z.length === lv.peta[0].length)); assert.ok(b.b3 >= b.b2 && b.b2 >= 1 && b.b3 < b.modal);
  } });
});
test('kocokan adil: 3 bintang selalu mungkin kalau ingatannya sempurna', () => {
  LEVEL.forEach(lv => { const r = T.rng(lv.no * 13); for (let k = 0; k < 25; k++) { const b = T.buat(lv, r), i = T.ideal(b); assert.ok(i <= lv.wajar); assert.ok(lv.benang - i > lv.b3, 'level ' + lv.no); } });
});
test('tiap kartu yang dimasuki memakai 1 benang, mundur gratis tapi tidak mengembalikan', () => {
  const b = papan(['abc', 'cba']); T.mulai(b, 0); T.maju(b, 1); assert.equal(b.benang, 97); assert.ok(T.maju(b, 0).mundur); assert.equal(b.benang, 97); T.maju(b, 1); assert.equal(b.benang, 96);
  assert.equal(T.maju(b, 3).ok, false); assert.equal(b.benang, 96); assert.deepEqual(T.lepas(b), [0, 1]); assert.equal(b.pasang, 3);
});
test('ketemu kembaran: pasangan hilang, rute terpendek berturut-turut dapat bonus', () => {
  const b = papan(['aabb', 'ccdd']); let x = tarik(b, 0, 1); assert.ok(x.cocok && x.pas); assert.equal(x.bonus, 0);
  x = tarik(b, 2, 3); assert.equal(x.bonus, 1); x = tarik(b, 4, 5); assert.equal(x.bonus, 2); x = tarik(b, 6, 7); assert.equal(x.bonus, 2); assert.equal(b.selesai, 'menang');
  const c = papan(['aa', 'bb']); x = tarik(c, 0, 2, 3, 1); assert.ok(x.cocok && !x.pas); assert.equal(c.beruntun, 0);
});
test('jahitan terakhir jadi tembok, boleh disilang, dan memudar setelah lewat batas', () => {
  const b = papan(['acad', 'bfge', 'bfge', 'cdhh'], { tembok: 1 }); tarik(b, 0, 1, 2);
  T.mulai(b, 1); assert.equal(T.maju(b, 2).sebab, 'tumpuk'); assert.ok(T.maju(b, 5).ok); T.lepas(b);
  tarik(b, 5, 9); T.mulai(b, 1); assert.ok(T.maju(b, 2).ok);
});
test('kartu dijepit bisa dibuka dan jadi tujuan, tapi tidak bisa dilewati', () => {
  const b = papan(['aBa', 'cbc']); T.mulai(b, 0); assert.ok(T.maju(b, 1).ok); assert.equal(T.maju(b, 2).sebab, 'jepit'); assert.ok(T.maju(b, 0).mundur); T.lepas(b);
  assert.ok(tarik(b, 4, 1).cocok); assert.ok(tarik(b, 0, 1, 2).cocok);
});
test('benang habis: kalah, dan tarikan berhenti', () => {
  const b = papan(['abc', 'cba'], { benang: 3 }); T.mulai(b, 0); T.maju(b, 1); T.maju(b, 2); assert.equal(T.maju(b, 5).sebab, 'habis'); T.lepas(b); assert.equal(T.periksa(b), 'habis'); assert.equal(T.bintang(b), 0);
});
test('papan tidak pernah buntu, angin hanya menukar kartu bebas, semua bot selesai atau kehabisan benang', () => {
  LEVEL.forEach(lv => { const r = T.rng(lv.no * 77); for (let k = 0; k < 25; k++) {
    const b = T.buat(lv, r); b.benang = 999;
    while (!b.selesai) {
      const [a, z] = T.acak(T.pasangan(b), r)[0], p = T.rute(b, a, z); assert.ok(p, 'buntu di level ' + lv.no);
      T.mulai(b, p[0]); for (const i of p.slice(1)) assert.ok(T.maju(b, i).ok); assert.equal(b.jalur.length, 0); T.periksa(b);
      const s = T.tiup(b, r); if (s) { assert.ok(lv.angin); s.forEach(i => { assert.ok(b.sel[i] !== null && !b.jepit.has(i)); }); assert.ok(!T.kusut(b)); }
    }
  } });
  const r = T.rng(3); for (const k in BOT) assert.match(main(LEVEL[9], BOT[k], r).sebab, /menang|habis/);
});
