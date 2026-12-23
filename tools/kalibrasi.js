// Menghitung jatah benang dan batas bintang tiap level dari pemain tiruan, lalu menulisnya ke levels.js.
// node tools/kalibrasi.js          hitung ulang dan tulis
// node tools/kalibrasi.js --cek    laporkan peluang menang dengan angka yang sekarang
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), path = require('path'), os = require('os');
const T = require('../core.js'), { LEVEL } = require('../levels.js'), { BOT, main } = require('./bot.js');
const N = 500, q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
if (!isMainThread) {
  const { cek } = workerData;
  parentPort.on('message', i => {
    const lv = { ...LEVEL[i] }; if (!cek) { lv.wajar = 0; const r = T.rng(i + 1); lv.wajar = q(Array.from({ length: 200 }, () => T.ideal(T.buat(lv, r))).sort((a, b) => a - b), .6); }
    const jalan = (k, benang) => { const r = T.rng(1000 * (cek ? 7 : 1) + i); return Array.from({ length: N }, () => main(lv, BOT[k], r, benang)); };
    if (cek) return parentPort.postMessage([i, Object.keys(BOT).map(k => { const o = jalan(k); return [o.filter(x => x.menang).length / N, o.filter(x => x.bintang === 3).length / N]; })]);
    const h = Object.fromEntries(['jago', 'biasa', 'pelupa'].map(k => [k, jalan(k, 999).map(x => (x.menang ? x.habis : 999)).sort((a, b) => a - b)]));
    const target = .95 - .5 * (i / (LEVEL.length - 1)); // peluang menang pemain pelupa: 95% di level 1, 45% di level 30
    const benang = q(h.pelupa, target);
    parentPort.postMessage([i, [benang, Math.max(1, benang - q(h.jago, .55)), Math.max(1, benang - q(h.biasa, .65)), lv.wajar]]);
  });
} else {
  const cek = process.argv.includes('--cek'), hasil = []; let n = 0, sisa = LEVEL.length;
  const W = Array.from({ length: Math.max(1, os.cpus().length) }, () => new Worker(__filename, { workerData: { cek } }));
  W.forEach(w => { const beri = () => (n < LEVEL.length ? w.postMessage(n++) : null); w.on('message', ([i, x]) => { hasil[i] = x; --sisa ? beri() : selesai(); }); beri(); });
  function selesai() {
    W.forEach(w => w.terminate());
    if (cek) { console.log('level kartu benang | menang% (3 bintang%): ' + Object.keys(BOT).join(', ')); hasil.forEach((x, i) => console.log(String(i + 1).padStart(5), String(LEVEL[i].peta.join('').replace(/\./g, '').length).padStart(5), String(LEVEL[i].benang).padStart(6), '|', x.map(([m, b]) => `${(m * 100).toFixed(0)} (${(b * 100).toFixed(0)})`.padEnd(9)).join(' '))); return; }
    const f = path.join(__dirname, '..', 'levels.js'), s = fs.readFileSync(f, 'utf8');
    fs.writeFileSync(f, s.replace(/(kalibrasi:mulai\n)[\s\S]*?(\s*\/\/ kalibrasi:selesai)/, `$1  const HITUNG = ${JSON.stringify(hasil)};$2`)); console.log('ditulis', JSON.stringify(hasil));
  }
}
