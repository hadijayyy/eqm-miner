// Bot yang menarik kartu dengan mouse di layar sungguhan. node test/layar.e2e.js [folder-screenshot]
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
const T = require('../core.js'), { LEVEL } = require('../levels.js'), foto = process.argv[2], url = 'file://' + path.join(__dirname, '..', 'index.html');
(async () => {
  const br = await chromium.launch(), galat = [];
  const buka = async (w, h, bintang = []) => {
    const c = await br.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); p.on('pageerror', e => galat.push(e.message));
    await p.goto(url); await p.evaluate(d => localStorage.setItem('benang-merah-1', d), JSON.stringify({ bintang, suara: false })); await p.reload(); return p;
  };
  const jepret = (p, n) => foto && p.screenshot({ path: path.join(foto, n + '.png') });
  const benang = async p => +(await p.textContent('#benang'));
  async function baca(p, lv) { // baca papan dari yang tergambar
    const d = await p.evaluate(() => { const P = document.getElementById('papan'), q = P.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height, k: [...P.querySelectorAll('.k:not(.pop)')].map(e => [parseFloat(e.style.left), parseFloat(e.style.top), e.querySelector('.kertas svg').innerHTML, !!e.querySelector('.jepit')]) }; });
    const R = lv.peta.length, C = lv.peta[0].length, b = T.buat(lv, T.rng(1)), id = {}; let n = 0; b.sel = b.sel.map(() => null); b.jepit = new Set(); b.angin = 0; const sx = d.w / C, sy = d.h / R;
    d.k.forEach(([x, y, g, j]) => { const i = Math.round(y / (d.h / R)) * C + Math.round(x / (d.w / C)); b.sel[i] = id[g] ?? (id[g] = n++); if (j) b.jepit.add(i); });
    return { b, sel: b.sel, ke: i => [d.x + (i % C + .5) * sx, d.y + (Math.floor(i / C) + .5) * sy] };
  }
  const geser = async (p, L, J, steps = 2) => { await p.mouse.move(...L.ke(J[0])); await p.mouse.down(); for (const i of J.slice(1)) await p.mouse.move(...L.ke(i), { steps }); await p.mouse.up(); };
  async function tamatkan(p, n) {
    const lv = LEVEL[n]; let L = await baca(p, lv), B = L.b;
    for (let k = 0; !B.selesai && k < 60; k++) {
      const [a, z] = T.pasangan(B).sort((x, y) => T.jarak(B, ...x) - T.jarak(B, ...y))[0], J = T.rute(B, a, z); B.benang = await benang(p);
      T.mulai(B, J[0]); J.slice(1).forEach(i => T.maju(B, i)); await geser(p, L, J); assert.equal(await benang(p), B.benang, `benang level ${n + 1}`);
      if (!B.selesai) B.sel = (await baca(p, lv)).sel; // angin bisa menukar kartu
      assert.equal(B.sel.filter(x => x !== null).length, B.pasang * 2, `sisa kartu level ${n + 1}`);
    }
    await p.waitForSelector('#hasil:not([hidden])'); assert.match(await p.textContent('#hasil h2'), /Ingatan|Rapi|Lolos|Semua/); return B;
  }
  const bagian = {
    async lengkap(m) { const p = await buka(390, 780, Array(29).fill(1)); for (let n = m; n < 30; n += 4) { await p.evaluate(n => document.querySelector(`[data-l="${n}"]`).click(), n); await tamatkan(p, n); if (foto && (n === 8 || n === 21 || n === 29)) await p.waitForTimeout(1000); if (n === 8 || n === 21 || n === 29) await jepret(p, 'menang' + (n + 1)); await p.evaluate(() => document.getElementById('balik').click()); }
      const d = await p.evaluate(() => JSON.parse(localStorage.getItem('benang-merah-1')).bintang); for (let n = m; n < 30; n += 4) assert.equal(d[n], 3, `level ${n + 1} bintang ${d[n]}`); },
    async alur() { // baru pertama kali: level 1 -> 2, terkunci, simpan, kalah, coba lagi
      const p = await buka(390, 780); assert.equal(await p.locator('.lv:not([disabled])').count(), 1); await p.click('#gas'); await p.waitForSelector('.jari'); await p.waitForTimeout(500); await jepret(p, 'level1'); await tamatkan(p, 0); await p.click('#next'); assert.equal(await p.textContent('#nolevel'), 'Level 2');
      const L = await baca(p, LEVEL[1]); let k = 0; while (await benang(p) > 1 && k++ < 90) { const i = L.sel.findIndex((x, i) => i >= k % 12 && x !== null); await geser(p, L, [i]); } // buang benang
      await p.waitForSelector('#hasil:not([hidden])'); await jepret(p, 'kalah'); assert.match(await p.textContent('#hasil'), /Benang habis.*Kurang 6 pasang/s); await p.click('#lagi'); assert.equal(await benang(p), LEVEL[1].benang);
      await p.reload(); assert.equal(await p.locator('.lv:not([disabled])').count(), 2); assert.match(await p.textContent('#gas'), /Lanjut level 2/);
    },
    async rasa() { // gerak miring cepat, sambung tanpa angkat jari, tembok, papan ketik
      const p = await buka(390, 780, Array(29).fill(1)), pilih = n => p.evaluate(n => { document.getElementById('balik').click(); document.querySelector(`[data-l="${n}"]`).click(); }, n);
      let ok = false; for (let t = 0; t < 40 && !ok; t++) { await pilih(2); const L = await baca(p, LEVEL[2]), s = L.sel; if (s[0] === s[5] || s[0] === s[1] || s[0] === s[4]) continue; ok = true; await p.mouse.move(...L.ke(0)); await p.mouse.down(); await p.mouse.move(...L.ke(5), { steps: 2 }); assert.equal(await benang(p), LEVEL[2].benang - 3); assert.equal(await p.locator('.k.buka').count(), 3); await p.mouse.up(); await p.waitForTimeout(800); assert.equal(await p.locator('.k.buka').count(), 0); } assert.ok(ok);
      ok = false; for (let t = 0; t < 200 && !ok; t++) { await pilih(2); const L = await baca(p, LEVEL[2]), s = L.sel, a = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14].find(i => s[i] === s[i + 1] && i % 4 < 2); if (a === undefined) continue; ok = true;
        await p.mouse.move(...L.ke(a)); await p.mouse.down(); await p.mouse.move(...L.ke(a + 1), { steps: 3 }); await p.waitForTimeout(220); await p.mouse.move(...L.ke(a + 2), { steps: 4 }); assert.equal(await p.locator('.k.awal').count(), 1, 'tarikan baru tersambung'); await p.mouse.up(); } assert.ok(ok, 'tidak ketemu susunan uji');
      ok = false; for (let t = 0; t < 200 && !ok; t++) { await pilih(3); const L = await baca(p, LEVEL[3]), s = L.sel, a = [0, 1, 4, 5, 8, 9].find(i => i % 4 < 2 && s[i] === s[i + 2]); if (a === undefined) continue; ok = true; await geser(p, L, [a, a + 1, a + 2]); const x = await benang(p); await p.waitForTimeout(200); await p.mouse.move(...L.ke(a + 1)); await p.mouse.down(); await p.mouse.move(...L.ke(a + 2), { steps: 4 }); assert.equal(await benang(p), x - 1); assert.match(await p.textContent('#pesan'), /menumpuk/); await jepret(p, 'tembok'); await p.mouse.up(); } assert.ok(ok, 'tidak ketemu susunan tembok');
      await pilih(0); await p.focus('#papan'); await p.keyboard.press(' '); await p.keyboard.press('ArrowRight'); assert.equal(await benang(p), LEVEL[0].benang - 2);
    },
    async layar() { for (const [w, h, n] of [[360, 600, 29], [390, 780, 23], [700, 820, 16], [1200, 760, 29]]) { const p = await buka(w, h, Array(29).fill(2)); const lebar = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(lebar <= 0); await p.evaluate(n => document.querySelector(`[data-l="${n}"]`).click(), n);
      const meleset = () => p.evaluate(() => { const S = [...document.querySelectorAll('.petak')].map(e => e.getBoundingClientRect()); return Math.max(...[...document.querySelectorAll('.k')].map((e, i) => { const q = e.getBoundingClientRect(); return Math.abs(q.left - S[i].left) + Math.abs(q.top - S[i].top) + Math.abs(q.width - S[i].width); })); });
      assert.ok(await meleset() < 1, 'kartu tidak di petaknya saat dibuka'); await jepret(p, `u${w}`);
      await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(60); assert.ok(await meleset() < 1, 'kartu tidak di petaknya setelah layar diputar'); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(60);
      const m = await p.evaluate(() => { const q = [...document.querySelectorAll('.k')].map(e => e.getBoundingClientRect()); return { kartu: Math.round(q[0].width), kiri: Math.min(...q.map(r => r.left)), kanan: innerWidth - Math.max(...q.map(r => r.right)), bawah: innerHeight - Math.max(...q.map(r => r.bottom)) }; }); console.log(`${w}x${h} level ${n + 1}`, JSON.stringify(m)); assert.ok(m.kiri >= 0 && m.kanan >= 0 && m.bawah >= 0 && m.kartu >= 44); } },
  };
  const kerja = [...[0, 1, 2, 3].map(m => ['level ' + (m + 1) + ',' + (m + 5) + ',...', () => bagian.lengkap(m)]), ...['alur', 'rasa', 'layar'].map(n => [n, bagian[n]])];
  await Promise.all(kerja.map(async ([n, f]) => { const t = Date.now(); await f().catch(e => { e.message = `[${n}] ${e.message}`; throw e; }); console.log('ok', n, ((Date.now() - t) / 1000).toFixed(1) + ' dtk'); }));
  await br.close(); assert.deepEqual(galat, []); console.log('LULUS, 30 level selesai tanpa error halaman');
})().catch(e => { console.error('GAGAL', e); process.exit(1); });
