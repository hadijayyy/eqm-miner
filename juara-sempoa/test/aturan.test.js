const test = require('node:test'), assert = require('node:assert/strict'), AT = require('../js/aturan.js');

test('4 operasi x 20 tingkat: jawabannya benar, positif, bulat, dan waktu standarnya masuk akal', () => {
  const r = AT.rng(7);
  for (const op of AT.OP) for (let tk = 1; tk <= 20; tk++) for (let i = 0; i < 60; i++) {
    const s = AT.buatSoal(r, op, tk), a = s.teks.replace(/\./g, '').split(/ [-+×:] /).map(Number), hasil = op === '+' ? a.reduce((x, y) => x + y) : op === '-' ? a.reduce((x, y) => x - y) : op === 'x' ? a[0] * a[1] : a[0] / a[1];
    assert.equal(hasil, s.jawab, s.teks); assert.ok(Number.isInteger(s.jawab) && s.jawab > 0, s.teks); assert.ok(s.par > .8 && s.par < 30, `${s.teks} ${s.par}`);
  }
});
test('makin tinggi tingkatnya, makin panjang waktu standarnya', () => {
  const r = AT.rng(3), rata = (op, tk) => { let n = 0; for (let i = 0; i < 80; i++) n += AT.buatSoal(r, op, tk).par; return n / 80; };
  for (const op of AT.OP) for (const [a, b] of [[1, 6], [6, 12], [12, 20]]) assert.ok(rata(op, b) > rata(op, a), `${op} ${a}-${b}`);
});
test('Story: 5 babak, 30 lawan, tiap babak ditutup bos, lawan makin menuntut', () => {
  assert.equal(AT.LAWAN.length, 30); assert.deepEqual(AT.LAWAN.filter(l => l.bos).map(l => l.no), [5, 11, 17, 23, 29]);
  for (const l of AT.LAWAN) { assert.ok(l.tk[0] <= l.tk[1] && l.tk[1] <= 20); if (l.no) assert.ok(l.sanggup <= AT.LAWAN[l.no - 1].sanggup + .07, l.nama); }
});
test('duel: jawaban cepat lebih sakit, diam saja kalah, nyawa habis setelah 5 serangan', () => {
  const L = AT.LAWAN[8], a = AT.duelBaru(L, AT.rng(1)), b = AT.duelBaru(L, AT.rng(1)); a.lama = a.soal.par / 3; b.lama = b.soal.par * 3; const x = AT.pukul(a), y = AT.pukul(b); assert.ok(x.luka > y.luka * 2); assert.ok(x.kritis && !y.kritis);
  const c = AT.duelBaru(L, AT.rng(2)); let n = 0; for (let i = 0; i < 1e5 && !c.selesai; i++) if (AT.detikDuel(c, .05) === 'serang') n++; assert.equal(c.selesai, 'kalah'); assert.equal(n, 5); assert.equal(AT.bintangDuel(c), 0);
});
test('Endless: Normal 3 nyawa, Hardcore 1, batas waktu menyusut', () => {
  for (const [keras, n] of [[false, 3], [true, 1]]) { const e = AT.endlessBaru(keras, AT.rng(5)); let k = 0; while (!e.selesai) { if (AT.detikEndless(e, .1)) k++; } assert.equal(k, n); }
  const e = AT.endlessBaru(false, AT.rng(6)), awal = e.batas / e.soal.par; for (let i = 0; i < 60; i++) AT.benarEndless(e); assert.ok(e.batas / e.soal.par < awal * .5); assert.ok(AT.tkEndless(e) > 10);
});
test('soal harian dan aliran tantangan sama persis untuk kunci yang sama', () => {
  const t = a => a.map(s => s.teks).join('|'); assert.equal(t(AT.harian('2026-12-23')), t(AT.harian('2026-12-23'))); assert.notEqual(t(AT.harian('2026-12-23')), t(AT.harian('2026-12-24'))); assert.equal(AT.harian('2026-01-01').length, AT.HARIAN_N);
  for (const o of AT.OP) assert.equal(AT.harian('2026-05-05').filter(s => s.op === o).length, 3);
  const a = AT.aliran(991, 'campur', [5, 8]), b = AT.aliran(991, 'campur', [5, 8]); for (let i = 0; i < 100; i++) assert.equal(a().teks, b().teks);
});
test('kode tantangan bolak-balik utuh, tahan salah baca O/0 dan I/1, menolak kode rusak', () => {
  const r = AT.rng(11); let lolos = 0, coba = 0;
  for (let i = 0; i < 400; i++) { const p = { format: AT.acakInt(r, 0, 2), op: AT.acakInt(r, 0, 4), sulit: AT.acakInt(r, 0, 3), benih: AT.acakInt(r, 0, 0xFFFFF), skor: AT.acakInt(r, 0, 99999) }, k = AT.kodeTantangan(p); assert.match(k, /^[0-9A-Z]{10}$/);
    for (const t of [k, k.toLowerCase(), `#t-${k}`, `https://contoh.id/a/b#t-${k}`, `Kalahkan aku! Kode: ${k}`, k.replace(/0/g, 'O').replace(/1/g, 'l')]) { const b = AT.bacaTantangan(t); assert.ok(b, t); for (const q in p) assert.equal(b[q], p[q]); }
    const j = AT.acakInt(r, 0, 9), h = '23456789ABCDEFGH'[AT.acakInt(r, 0, 15)]; if (h !== k[j]) { coba++; if (AT.bacaTantangan(k.slice(0, j) + h + k.slice(j + 1))) lolos++; } }
  assert.ok(lolos / coba < .06, `${lolos}/${coba}`); for (const x of ['', null, 'halo', '123', '#t-']) assert.equal(AT.bacaTantangan(x), null);
});
test('Flash Anzan: 20 tingkat, jumlahnya benar, tidak ada angka kembar berurutan', () => {
  assert.equal(AT.FLASH.length, 20); const r = AT.rng(4); for (const F of AT.FLASH) for (let i = 0; i < 20; i++) { const s = AT.buatFlash(r, F.digit, F.n); assert.equal(s.angka.length, F.n); assert.equal(s.angka.reduce((a, b) => a + b), s.jawab); s.angka.forEach((x, k) => { assert.equal(String(x).length, F.digit); if (k) assert.notEqual(x, s.angka[k - 1]); }); }
});
test('ujian Kyu 10 sampai Dan 10: 12 soal, waktu makin ketat', () => {
  assert.equal(AT.PANGKAT[0].nama, 'Kyu 10'); assert.equal(AT.PANGKAT[9].nama, 'Kyu 1'); assert.equal(AT.PANGKAT[10].nama, 'Dan 1'); assert.equal(AT.PANGKAT[19].nama, 'Dan 10');
  AT.PANGKAT.forEach((P, i) => { const u = AT.ujianPangkat(i, AT.rng(i)); assert.equal(u.soal.length, 12); if (i) assert.ok(P.longgar < AT.PANGKAT[i - 1].longgar); });
});
test('statistik: indeks 200 kalau dua kali lebih cepat, operasi terlambat ketemu', () => {
  const st = {}, r = AT.rng(9); for (let i = 0; i < 20; i++) for (const o of AT.OP) { const s = AT.buatSoal(r, o, 5); AT.catat(st, '2026-12-23', s, s.par * 1000 / (o === ':' ? 1 : 2), o === 'x' && i < 5); }
  const R = AT.ringkas(st); assert.ok(Math.abs(R.op['+'].indeks - 200) <= 1); assert.equal(R.op[':'].indeks, 100); assert.equal(R.terlambat, ':'); assert.equal(R.op.x.tepat, 75); assert.equal(R.total.n, 80);
  AT.catat(st, '2026-12-23', AT.buatSoal(r, '+', 1), 99999, false); assert.equal(AT.ringkas(st).total.n, 80);
});
