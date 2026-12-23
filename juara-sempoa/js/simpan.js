// Simpanan di perangkat ini saja (localStorage). Kalau diblokir, permainan tetap jalan tanpa menyimpan.
(function (root) {
  const KUNCI = 'juara-sempoa-1', KOSONG = () => ({ story: { bintang: Array(30).fill(0), loncat: [] }, endless: { normal: 0, hardcore: 0 }, timer: {}, flash: Array(AT.FLASH.length).fill(0), atur: { digit: 2, n: 8, detik: 7 }, pangkat: -1, harian: {}, stat: {}, pilih: { format: 1, op: 0, sulit: 1 }, setel: { musik: true, suara: true, getar: true, mutu: 'auto', susunan: 'telepon', tombol: 'auto' } });
  let D = KOSONG(), bisa = true;
  try { const x = JSON.parse(localStorage.getItem(KUNCI) || 'null'); if (x && typeof x === 'object') for (const k in D) if (x[k] !== undefined) D[k] = D[k] && typeof D[k] === 'object' && !Array.isArray(D[k]) ? { ...D[k], ...x[k] } : x[k]; if (!Array.isArray(D.story.bintang) || D.story.bintang.length !== 30) D.story = KOSONG().story; } catch { bisa = false; }
  root.SIMPAN = { get d() { return D; }, tulis() { try { localStorage.setItem(KUNCI, JSON.stringify(D)); } catch { bisa = false; } }, bisa: () => bisa, hapus() { const s = D.setel; D = KOSONG(); D.setel = s; root.SIMPAN.tulis(); },
    terbuka(no) { const s = D.story; return no === 0 || s.bintang[no - 1] > 0 || s.bintang[no] > 0 || (no % 6 === 0 && s.loncat.includes(no / 6)); }, babakTerbuka: k => k === 0 || root.SIMPAN.terbuka(k * 6), lanjut() { for (let i = 29; i >= 0; i--) if (!D.story.bintang[i] && root.SIMPAN.terbuka(i)) return i; return 29; } };
})(self);
