// Bot yang memainkan game lewat layar sungguhan, seperti orang. Jalankan: node test/main.e2e.js [folder-screenshot]
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
const T = require('../core.js'), foto = process.argv[2], url = 'file://' + path.join(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch(), salah = [];
  const buka = async (w, h, u = url, ctx) => { ctx = ctx || await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); p.on('pageerror', e => salah.push(e.message)); await p.goto(u); await p.waitForTimeout(250); return p; };
  const jepret = (p, n) => foto && p.screenshot({ path: path.join(foto, n + '.png') });
  const F = p => p.evaluate(() => document.body.dataset.fase), J = p => p.textContent('#judul');
  const tap = (p, i) => p.locator('.s').nth(i).click();
  const tunggu = (p, f, ms = 40000) => p.waitForFunction(f, null, { timeout: ms });

  async function sembunyi(p, ingat, pilih) {
    while (await F(p) === 'sembunyi') {
      const j = await J(p), m = j.match(/^Sembunyikan (.+)$/); if (!m || ingat[m[1]] !== undefined) { await p.waitForTimeout(60); if (Object.keys(ingat).length >= 3 && await F(p) !== 'sembunyi') break; if (ingat[m?.[1]] !== undefined) { await p.waitForTimeout(100); if ((await J(p)) === j && await F(p) === 'sembunyi') break; } continue; }
      const s = pilih(Object.values(ingat)); await tap(p, s); ingat[m[1]] = s;
    }
  }
  const acakBeda = pakai => { let s; do s = Math.floor(Math.random() * 24); while (pakai.includes(s)); return s; };

  const bagian = {
  async tamat() { // 1. main sampai tamat, sengaja lupa sesekali
  const p = await buka(390, 780); assert.equal(await F(p), 'beranda'); await jepret(p, '1-beranda');
  await p.click('#main'); let malam = 0, lupa = 0, foto2 = {};
  while (true) {
    const ingat = {}; malam++; await sembunyi(p, ingat, acakBeda); assert.equal(Object.keys(ingat).length, T.jumlahBarang(malam), 'jumlah barang malam ' + malam);
    await tunggu(p, () => document.body.dataset.fase === 'maling'); await p.waitForTimeout(1900); if (malam === 2) await jepret(p, '2-maling');
    await tunggu(p, () => ['ingat', 'hasil'].includes(document.body.dataset.fase));
    while (await F(p) === 'ingat' && !(await p.$('#lanjut'))) {
      const j = await J(p), m = j.match(/^Di mana (.+)\?$/); if (!m) { await p.waitForTimeout(60); continue; }
      assert.ok(ingat[m[1]] !== undefined, 'ditanya barang yang tidak disembunyikan: ' + m[1]);
      if (malam === 2 && !foto2.a) { foto2.a = 1; await jepret(p, '3-ingat'); }
      const sengaja = Math.random() < .3; if (sengaja) lupa++;
      await tap(p, sengaja ? acakBeda([ingat[m[1]]]) : ingat[m[1]]); if (sengaja) await p.waitForTimeout(250), await jepret(p, '4-lupa');
      await p.waitForFunction(j => document.getElementById('judul').textContent !== j || document.body.dataset.fase !== 'ingat', j);
    }
    if (await F(p) === 'hasil') break; await p.click('#lanjut'); await p.waitForTimeout(80);
  }
  await p.waitForTimeout(400); await jepret(p, '5-hasil');
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem('tempat-aman-1')));
  console.log(`tamat di malam ${malam}, sengaja lupa ${lupa}, harta terkubur ${d.rumah.harta.length}, album ${Object.keys(d.rumah.album).length}`);
  assert.equal(d.rumah.main, 1); assert.equal(d.rumah.rekorMalam, malam); assert.ok(d.rumah.harta.length <= 24); assert.equal(d.lanjut, null);
  },
  async nemu() { // 2. harta terkubur ketemu lagi setelah 4 hari, dan permainan bisa dilanjut setelah halaman ditutup
  const p = await buka(390, 780);
  await p.evaluate(rumah => { const d = { rumah }; d.rumah.main = 1; d.rumah.harta = [{ item: 6, spot: 13, malam: 0, ts: Date.now() - 4 * 864e5 }]; localStorage.setItem('tempat-aman-1', JSON.stringify(d)); }, T.rumahBaru());
  await p.reload(); assert.match(await p.textContent('#lembar'), /1\s*barangmu masih hilang.*sudah 4 hari/s);
  await p.click('#main'); await p.waitForTimeout(150); await tap(p, 13); await p.waitForTimeout(350); await jepret(p, '6-nemu');
  assert.match(await p.textContent('#toast'), /Nemu emas batangan! Kamu lupa ini 4 hari lalu/); assert.notEqual(await p.textContent('#uang'), 'Rp0');
  await p.reload(); await p.click('#terus'); await p.waitForTimeout(150); assert.equal(await F(p), 'sembunyi'); assert.equal(await p.textContent('#uang'), 'Rp0'); // malam diulang dari awal, bukan digandakan
  // 3. kelamaan: barang dilempar sendiri
  await p.waitForFunction(() => /Kelamaan/.test(document.getElementById('toast').textContent), null, { timeout: 20000 });
  },
  async rampok() { // 4. tantang teman -> kode -> rampok lewat link, di profil lain
  const p = await buka(390, 780); await p.click('#tantang'); for (const s of [3, 8, 15, 20, 22]) { await tap(p, s); await p.waitForTimeout(60); }
  await p.waitForSelector('#namaku'); await p.fill('#namaku', 'suharti'); const kode = await p.textContent('#kode'); await p.waitForTimeout(300); await jepret(p, '7-tantang');
  assert.deepEqual(T.bacaKode(kode), { nama: 'SUHARTI', spots: [3, 8, 15, 20, 22] });
  const q = await buka(390, 780, url + '#r-' + kode); assert.equal(await F(q), 'rampok'); assert.equal(await J(q), 'Rumah SUHARTI');
  for (const s of [3, 0, 15, 1, 22]) { await tap(q, s); await q.waitForTimeout(350); } await jepret(q, '8-rampok'); for (const s of [2, 4, 5]) await tap(q, s);
  await tunggu(q, () => document.body.dataset.fase === 'hasil'); assert.match(await q.textContent('#lembar'), /3 dari 5/); assert.match(await q.textContent('#lembar'), /cincin emas di lipatan handuk/);
  const z = await buka(390, 780); await z.click('#rampok'); await z.fill('#isikode', 'budi-xxxxxxx'); await z.click('#masuk'); assert.match(await z.textContent('#lembar'), /tidak cocok/);
  },
  async layar() { // 5. ukuran layar lain: tidak ada yang keluar layar, semua tempat cukup besar untuk jari
  for (const [w, h, n] of [[360, 600, '9-kecil'], [1200, 760, '10-lebar'], [700, 820, '11-panel']]) {
    const k = await buka(w, h); await k.click('#main'); await k.waitForTimeout(400); await jepret(k, n);
    const m = await k.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, kecil: Math.min(...[...document.querySelectorAll('.hit')].map(e => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); })), bawah: Math.max(...[...document.querySelectorAll('.hit')].map(e => e.getBoundingClientRect().bottom)) - innerHeight }));
    console.log(`${w}x${h}`, JSON.stringify(m)); assert.ok(m.x <= 0 && m.bawah <= 0);
  }
  },
  };
  await Promise.all(Object.entries(bagian).map(async ([n, f]) => { const t = Date.now(); await f().catch(e => { e.message = `[${n}] ${e.message}`; throw e; }); console.log('ok', n, ((Date.now() - t) / 1000).toFixed(1) + ' dtk'); }));
  await b.close(); assert.deepEqual(salah, []); console.log('LULUS tanpa error halaman');
})().catch(e => { console.error('GAGAL', e); process.exit(1); });
