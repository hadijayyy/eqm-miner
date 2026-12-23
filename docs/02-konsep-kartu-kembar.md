# Kartu Kembar

Game memory biasa untuk HP dan laptop. **Buka dua kartu. Kalau gambarnya sama, jadi pasangan. Kalau beda, tertutup lagi.**

Versi sebelumnya, Benang Merah, memakai aturan menarik benang antar kartu. Aturan itu dibuang karena yang diinginkan memory seperti biasa. Kodenya masih ada di riwayat git, commit `bb00002`.

## Aturan

1. Ketuk satu kartu, lalu satu kartu lagi. Itu dihitung satu langkah.
2. Gambarnya sama: keduanya tetap terbuka.
3. Gambarnya beda: keduanya menutup setelah 0,9 detik, atau langsung menutup kalau kamu mengetuk kartu lain.
4. Semua pasangan ketemu: level selesai dan level berikutnya terbuka. Tidak ada kalah.
5. Makin sedikit langkah, makin banyak bintang.

Aturannya sama di semua level. Yang bertambah cuma jumlah kartu.

| Bab | Level | Jumlah kartu |
|---|---|---|
| Pemanasan | 1-6 | 4, 6, 8, 10, 12, 16 |
| Santai | 7-12 | 12, 16, 18, 16, 20, 24 |
| Menantang | 13-18 | 16, 18, 20, 24, 20, 28 |
| Sulit | 19-24 | 18, 20, 24, 28, 24, 30 |
| Ahli | 25-30 | 24, 28, 30, 28, 30, 36 |

## Yang bikin mau main lagi

- **Tidak perlu menunggu.** Kartu berikutnya bisa langsung diketuk.
- **Tiga bintang di atas layar** padam satu per satu saat langkahnya bertambah.
- **Rekor langkah** disimpan per level, dan kartunya selalu dikocok ulang.
- **Pasangan beruntun** dihitung, dan nadanya naik.
- **30 level, 90 bintang**, warna kertas berganti tiap bab.

## Batas bintang

Dihitung dari pemain tiruan, 1.500 game per ukuran papan (`npm run kalibrasi`). Tiga bintang: 95% kocokan bisa dicapai pemain dengan ingatan sempurna. Dua bintang: sekitar separuh pemain pelupa bisa.

| Kartu | 3 bintang | 2 bintang |
|---|---|---|
| 4 | 3 langkah | 5 langkah |
| 12 | 10 langkah | 12 langkah |
| 20 | 17 langkah | 22 langkah |
| 30 | 25 langkah | 37 langkah |
| 36 | 30 langkah | 46 langkah |

Pemain tiruan bukan manusia. Kalau bintangnya terasa terlalu pelit atau terlalu gampang, ubah aturannya di `tools/kalibrasi.js`.
