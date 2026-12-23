// Memuat berkas satu per satu supaya kemajuannya kelihatan, lalu membuka layar utama.
(() => {
  const D = ['vendor/three.js', 'js/angka3d.js', 'js/aturan.js', 'js/simpan.js', 'js/suara.js', 'js/monster.js', 'js/arena.js', 'js/dunia.js', 'js/main.js', 'js/layar.js'], isi = document.getElementById('muatIsi'), teks = document.getElementById('muatTeks');
  const muat = i => {
    isi.style.transform = `scaleX(${(i + .3) / D.length})`; if (i === D.length) { LAYAR.buka(); return; } if (i > 0) teks.textContent = i < 5 ? 'Menyusun manik…' : 'Membangunkan monster…';
    const s = document.createElement('script'); s.src = D[i]; s.onload = () => muat(i + 1); s.onerror = () => { teks.textContent = 'Gagal memuat. Cek koneksi, lalu buka ulang halaman ini.'; }; document.body.append(s);
  };
  muat(0);
})();
