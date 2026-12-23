// Batas langkah bintang dari pemain tiruan, ditulis ke levels.js.   node tools/kalibrasi.js [--cek]
const fs = require('fs'), path = require('path'), K = require('../core.js'), { LEVEL } = require('../levels.js'), { BOT, main } = require('./bot.js');
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))], cek = process.argv.includes('--cek'), N = 1500;
const ukuran = [...new Set(LEVEL.map(l => l.kartu))].sort((a, b) => a - b), jalan = (kartu, k, s) => { const lv = LEVEL.find(l => l.kartu === kartu), r = K.rng(s + kartu); return Array.from({ length: N }, () => main(lv, BOT[k], r)); };
if (cek) {
  console.log('kartu 3* 2* | median langkah (3 bintang%, minimal 2 bintang%)'); for (const n of ukuran) { const l = LEVEL.find(x => x.kartu === n);
    console.log(String(n).padStart(5), l.b3, l.b2, '|', Object.keys(BOT).map(k => { const o = jalan(n, k, 777), p = x => (o.filter(b => K.bintang(b) >= x).length / N * 100).toFixed(0); return `${k} ${q(o.map(b => b.langkah).sort((a, b) => a - b), .5)} (${p(3)}, ${p(2)})`; }).join('  ')); }
} else {
  const B = {}; for (const n of ukuran) { const s = k => jalan(n, k, 1).map(b => b.langkah).sort((a, b) => a - b), b3 = q(s('sempurna'), .95); B[n] = [b3, Math.max(b3 + 2, q(s('pelupa'), .5))]; } // 3 bintang: 95% kocokan bisa dicapai ingatan sempurna. 2 bintang: separuh pemain pelupa
  const f = path.join(__dirname, '..', 'levels.js'), s = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, s.replace(/(kalibrasi:mulai\n)[\s\S]*?(\s*\/\/ kalibrasi:selesai)/, `$1  const BATAS = ${JSON.stringify(B)};$2`)); console.log(JSON.stringify(B));
}
