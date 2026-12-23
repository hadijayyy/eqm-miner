// Pemain tiruan. ingat = peluang sebuah kartu yang terlihat masuk ingatan, lupa = peluang hilang tiap kartu berikutnya dibuka.
const T = require('../core.js');
const BOT = { jago: { ingat: .95, lupa: .004 }, biasa: { ingat: .8, lupa: .015 }, pelupa: { ingat: .5, lupa: .05 }, 'tanpa ingatan': { ingat: 0, lupa: 1 } };
function main(lv, bot, r, benang, maks = 80) {
  const b = T.buat(lv, r); if (benang !== undefined) b.modal = b.benang = benang; const tahu = new Map(), awal = b.benang; let tarikan = 0, langkah = 0;
  const lihat = i => { langkah++; for (const k of [...tahu.keys()]) if (r() < bot.lupa) tahu.delete(k); if (b.sel[i] !== null && r() < bot.ingat) tahu.set(i, b.sel[i]); };
  const beres = J => J.forEach(i => { if (b.sel[i] === null) tahu.delete(i); });
  while (!b.selesai && tarikan++ < maks) {
    const m = new Map(); let p = null;
    for (const [i, k] of tahu) { if (m.has(k)) { const q = T.rute(b, m.get(k), i); if (q && (!p || q.length < p.length)) p = q; } else m.set(k, i); }
    if (p) { T.mulai(b, p[0]); let x; for (const i of p.slice(1)) { x = T.maju(b, i); if (!x.ok) break; if (!x.cocok) lihat(i); } if (b.jalur.length) T.lepas(b); beres(p); }
    else { // menjelajah: tarik lewat kartu yang belum dikenal
      const ada = b.sel.map((k, i) => (k === null ? -1 : i)).filter(i => i >= 0), asing = ada.filter(i => !tahu.has(i));
      const i0 = T.acak(asing.length ? asing : ada, r)[0]; if (!T.mulai(b, i0).ok) break; lihat(i0); let h = i0, J = [i0];
      for (let n = 0; n < 6 && b.jalur.length; n++) {
        const kenal = [...tahu].find(([i, k]) => i !== i0 && k === b.sel[i0]); // ternyata tahu kembarannya: langsung ke sana
        const q = kenal && T.rute(b, h, kenal[0]);
        const op = q && q.length > 1 && !b.jalur.includes(q[1]) ? [q[1]] : T.acak(T.tetangga(b, h), r).filter(x => !b.jalur.includes(x) && !b.pakai.has(T.tepi(h, x))).sort((x, y) => (b.sel[x] === null) - (b.sel[y] === null) || tahu.has(x) - tahu.has(y));
        if (!op.length || (!q && (b.sel[op[0]] === null || tahu.has(op[0])))) break;
        const x = T.maju(b, op[0]); if (!x.ok) break; J.push(op[0]); h = op[0]; if (!x.cocok) lihat(h);
      }
      if (b.jalur.length) T.lepas(b); beres(J);
    }
    T.periksa(b);
    const s = T.tiup(b, r); if (s) { const [x, y] = s, a = tahu.get(x), z = tahu.get(y); tahu.delete(x); tahu.delete(y); if (a !== undefined && r() < bot.ingat) tahu.set(y, a); if (z !== undefined && r() < bot.ingat) tahu.set(x, z); }
  }
  return { b, menang: b.selesai === 'menang', sebab: b.selesai, sisa: b.benang, habis: awal - b.benang, tarikan, langkah, bintang: T.bintang(b) };
}
module.exports = { BOT, main };
