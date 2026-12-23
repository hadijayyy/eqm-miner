// Bot yang mengetuk kartu di layar sungguhan. node test/layar.e2e.js [folder-screenshot]
const { chromium, devices } = require('playwright'), assert = require('assert'), path = require('path');
const { LEVEL } = require('../levels.js'), foto = process.argv[2], url = 'file://' + path.join(__dirname, '..', 'index.html'), KUNCI = 'kartu-kembar-1';
(async () => {
  const br = await chromium.launch(), galat = [];
  const buka = async (opsi, bintang = []) => {
    const c = await br.newContext(opsi), p = await c.newPage(); p.on('pageerror', e => galat.push(e.message)); await p.goto(url);
    await p.evaluate(([k, d]) => localStorage.setItem(k, d), [KUNCI, JSON.stringify({ bintang, rekor: [], suara: false })]); await p.reload(); return p;
  };
  const uk = (width, height) => ({ viewport: { width, height } }), jepret = (p, n) => foto && p.screenshot({ path: path.join(foto, n + '.png') });
  const ke = (p, n) => p.evaluate(n => { document.getElementById('balik').click(); document.querySelector(`[data-l="${n}"]`).click(); }, n);
  const isi = p => p.evaluate(() => [...document.querySelectorAll('.k')].map(e => e.querySelector('svg').innerHTML)), langkah = async p => parseInt(await p.textContent('#langkah'));
  const pasangan = g => { const m = new Map(), o = []; g.forEach((x, i) => (m.has(x) ? o.push([m.get(x), i]) : m.set(x, i))); return o; };
  const titik = p => p.evaluate(() => [...document.querySelectorAll('.k')].map(e => { const q = e.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }));
  async function tamatkan(p, n, sentuh) {
    const P = pasangan(await isi(p)), T = await titik(p), k = i => (sentuh ? p.touchscreen.tap(...T[i]) : p.mouse.click(...T[i])); assert.equal(P.length, LEVEL[n].kartu / 2);
    for (const [a, z] of P) { await k(a); await k(z); } assert.equal(await langkah(p), P.length); assert.equal(await p.locator('.k.cocok').count(), P.length * 2); await p.waitForSelector('#hasil:not([hidden])'); assert.match(await p.textContent('#hasil h2'), /Ingatan tajam|Semua level/);
  }
  const bagian = {
    async lengkap(m) { const p = await buka(uk(390, 780), Array(29).fill(1)); for (let n = m; n < 30; n += 3) { await ke(p, n); await tamatkan(p, n); if (foto && (n === 5 || n === 29)) { await p.waitForTimeout(900); await jepret(p, 'menang' + (n + 1)); } }
      const d = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), KUNCI); for (let n = m; n < 30; n += 3) { assert.equal(d.bintang[n], 3); assert.equal(d.rekor[n], LEVEL[n].kartu / 2); } },
    async alur() { // pertama kali: level 1 lalu 2, terkunci, tersimpan
      const p = await buka(uk(390, 780)); await jepret(p, 'awal'); assert.equal(await p.locator('.lv:not([disabled])').count(), 1); await p.click('#gas'); await jepret(p, 'level1'); await tamatkan(p, 0); await p.click('#next'); assert.match(await p.textContent('#nolevel'), /Level 2/); assert.equal(await p.locator('.k').count(), 6);
      await p.reload(); assert.equal(await p.locator('.lv:not([disabled])').count(), 2); assert.match(await p.textContent('#gas'), /Lanjut level 2/); assert.match(await p.textContent('#judul'), /3 dari 90/);
    },
    async rasa() { // beda menutup sendiri, ketukan ketiga tidak menunggu, bintang turun, rekor, papan ketik
      const p = await buka(uk(390, 780), Array(29).fill(1)); await ke(p, 5); const g = await isi(p), [[a, a2], [c], [d]] = pasangan(g), T = await titik(p), k = i => p.mouse.click(...T[i]), terbuka = () => p.locator('.k.buka').count();
      await k(a); await k(a); assert.equal(await terbuka(), 1); assert.equal(await langkah(p), 0); await k(c); assert.equal(await terbuka(), 2); assert.equal(await langkah(p), 1); await p.waitForTimeout(250); await jepret(p, 'beda'); await p.waitForTimeout(1000); assert.equal(await terbuka(), 0, 'menutup sendiri');
      await k(a); await k(c); await k(d); assert.equal(await terbuka(), 1, 'ketukan ketiga langsung'); await p.waitForTimeout(1100); assert.equal(await terbuka(), 1, 'kartu ketiga tidak ikut tertutup'); await k(a); await k(a); await k(a2); assert.equal(await p.locator('.k.cocok').count(), 2, 'kartu yang masih terbuka bisa langsung dipilih');
      await ke(p, 0); const [[x, x2], [y, y2]] = pasangan(await isi(p)), U = await titik(p), u = i => p.mouse.click(...U[i]); for (let i = 0; i < 6; i++) { await u(x); await u(y); await p.waitForTimeout(950); } assert.equal(await p.locator('#nilai .mati').count(), 2); await u(x); await u(x2); await u(y); await u(y2); await p.waitForSelector('#hasil:not([hidden])'); assert.match(await p.textContent('#hasil'), /8 langkah.*Untuk 2 bintang, paling banyak 5 langkah/s);
      await p.click('#lagi'); await tamatkan(p, 0); assert.match(await p.textContent('#hasil p'), /Rekor baru, sebelumnya 8/);
      await ke(p, 5); await p.focus('.k'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); assert.equal(await p.locator('.k.buka').getAttribute('data-i'), '5'); assert.doesNotMatch(await p.locator('.k.buka').getAttribute('aria-label'), /tertutup/);
    },
    async sentuh() { const p = await buka({ ...devices['Pixel 7'] }, Array(29).fill(1)); for (const n of [0, 11, 29]) { await ke(p, n); await tamatkan(p, n, true); } },
    async layar() { for (const [w, h, n] of [[360, 600, 29], [390, 780, 23], [700, 820, 16], [1200, 760, 29], [780, 390, 26]]) { const p = await buka(uk(w, h), Array(29).fill(2)); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await ke(p, n); assert.ok(await p.evaluate(() => { const e = document.getElementById('langkah'); e.textContent = '188 langkah'; const x = e.getClientRects(), ok = x.length === 1 && x[0].right <= document.getElementById('ulang').getBoundingClientRect().left; e.textContent = '0 langkah'; return ok; }), 'tulisan langkah muat satu baris'); await jepret(p, `u${w}`);
      const lihat = () => p.evaluate(() => { const q = [...document.querySelectorAll('.k')].map(e => e.getBoundingClientRect()); return { kartu: Math.round(q[0].width), kolom: new Set(q.map(x => Math.round(x.left))).size, tepi: Math.round(Math.min(...q.map(x => Math.min(x.left, innerWidth - x.right, x.top - document.querySelector('header').getBoundingClientRect().bottom, innerHeight - x.bottom)))) }; });
      const m = await lihat(); console.log(`${w}x${h} ${LEVEL[n].kartu} kartu`, JSON.stringify(m)); assert.ok(m.tepi >= 0 && m.kartu >= 40); await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(80); const v = await lihat(); assert.ok(v.tepi >= 0 && v.kolom === m.kolom, 'susunan tetap setelah layar diputar ' + JSON.stringify(v)); } },
  };
  const kerja = [...[0, 1, 2].map(m => [`level ${m + 1},${m + 4},...`, () => bagian.lengkap(m)]), ...['alur', 'rasa', 'sentuh', 'layar'].map(n => [n, bagian[n]])];
  await Promise.all(kerja.map(async ([n, f]) => { const t = Date.now(); await f().catch(e => { e.message = `[${n}] ${e.message}`; throw e; }); console.log('ok', n, ((Date.now() - t) / 1000).toFixed(1) + ' dtk'); }));
  await br.close(); assert.deepEqual(galat, []); console.log('LULUS, 30 level selesai tanpa error halaman');
})().catch(e => { console.error('GAGAL', e); process.exit(1); });
