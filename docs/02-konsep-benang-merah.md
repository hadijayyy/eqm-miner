# Benang Merah

Game memory untuk HP dan laptop. **Tarik benang dari satu kartu ke kembarannya. Kartu yang dilewati terbuka sekilas, jadi salah jalan pun tetap memberi ingatan.**

Namanya dari ungkapan "menarik benang merah": menemukan hubungan antara dua hal.

## Aturan

1. Tekan satu kartu tertutup. Kartu itu terbuka.
2. Tarik ke kartu sebelahnya tanpa melepas jari. Tiap kartu yang dimasuki terbuka dan memakai 1 benang.
3. Sampai di kembarannya, keduanya hilang. Lepas sebelum ketemu, semuanya menutup lagi.
4. Lewat rute terpendek disebut "Pas!". Berturut-turut dapat bonus 1 sampai 2 benang.
5. Jahitan terakhir jadi tembok: boleh disilang, tidak boleh ditumpuk. Jahitan lama memudar.
6. Semua kartu habis sebelum benang habis: menang. Sisa benang menentukan 1 sampai 3 bintang.

| Bab | Level | Yang baru |
|---|---|---|
| Lembar baru | 1-6 | Dasar, lalu jahitan jadi tembok mulai level 4 |
| Kertas sobek | 7-12 | Papan berlubang, benang harus memutar |
| Penjepit | 13-18 | Kartu dijepit bisa dibuka tapi tidak bisa dilewati |
| Angin | 19-24 | Dua kartu bertukar tempat di depan matamu |
| Beda warna | 25-30 | Bentuk sama, warna beda, bukan kembaran |

## Yang berbeda dari game memory biasa

Di memory biasa kamu membuka dua kartu, lalu menunggu keduanya menutup. Di sini satu tarikan bisa membuka banyak kartu, dan rutenya kamu pilih sendiri. Jadi ada dua hal yang dipikirkan sekaligus: di mana kembarannya, dan jalan mana yang paling banyak memberi info.

Dua putaran pencarian web tidak menemukan game yang sama. Yang paling dekat [Onet Connect](https://play.google.com/store/apps/details?id=com.gamebility.onet) (menghubungkan kembaran, tapi kartunya terbuka semua) dan [Flow Free](https://en.wikipedia.org/wiki/Flow_Free) (menarik garis antar titik, tanpa ingatan). Ini berarti **tidak ketemu**, bukan jaminan belum pernah ada.

## Kenapa bikin mau main lagi

| Dorongan | Di game |
|---|---|
| Penasaran | Tiap tarikan membuka kartu baru. Kartu yang sempat kelihatan bikin "tadi di mana ya?" |
| Hampir berhasil | Saat kalah, semua sisa kartu dibuka dan ditulis berapa pasang lagi. Ulang cukup satu ketukan |
| Makin jago | Kocokan selalu baru, jadi yang meningkat ingatan dan caramu menarik, bukan hafalan level |
| Progres | 30 level, 90 bintang, 5 bab dengan warna kertas dan aturan sendiri |
| Enak disentuh | Benang mengikuti jari, nadanya naik tiap langkah, kartu membuka seperti lipatan amplop. Bisa lanjut menarik tanpa angkat jari |

Sengaja tidak ada nyawa yang habis, hitungan mundur, hadiah harian yang hangus, atau iklan. Belum ada unsur gengsi sosial, misalnya kirim tantangan ke teman.

## Yang diubah karena Tempat Aman tidak disukai

| Keluhan | Jawaban |
|---|---|
| Kurang seru: lambat, banyak menunggu | Tidak ada jeda wajib. Tarikan berikutnya bisa dimulai saat animasi masih jalan |
| Kurang tegang | Jatah benang selalu kelihatan dan berdenyut saat menipis |
| Tema dan tampilan | Diganti total ke kertas origami, sesuai gaya yang dipilih |

## Seimbang atau tidak

Jatah benang dihitung dari pemain tiruan dengan ingatan berbeda, 500 game per level per pemain. Angka di bawah dari pengecekan terpisah dengan kocokan lain (`npm run peluang`).

| Level | Kartu | Ingatan jago | Biasa | Pelupa | Tanpa ingatan |
|---|---|---|---|---|---|
| 1 | 6 | 100% | 100% | 98% | 39% |
| 6 | 20 | 100% | 100% | 84% | 0% |
| 12 | 26 | 100% | 100% | 73% | 0% |
| 18 | 30 | 100% | 100% | 67% | 0% |
| 24 | 30 | 100% | 100% | 58% | 0% |
| 30 | 34 | 100% | 100% | 44% | 0% |

Tiga bintang didapat pemain tiruan jago sekitar 50-65% di hampir semua level, dan pemain biasa sekitar 20-50%. Kocokan yang rute idealnya kepanjangan dibuang, jadi 3 bintang selalu mungkin dengan ingatan sempurna.

**Yang belum terbukti:**

- Pemain tiruan menguji aturan, bukan rasa seru. Seru atau tidak, cuma orang sungguhan yang bisa menjawab.
- Pemain tiruan tidak bisa tertukar antara dua warna. Bab "Beda warna" mungkin lebih sulit untuk manusia daripada angkanya.
- Kalau ternyata terlalu mudah atau sulit, cukup ubah `target` di `tools/kalibrasi.js` lalu jalankan `npm run kalibrasi`.

## Langkah berikutnya

1. Minta 5 orang main tanpa dijelaskan. Catat level tempat mereka berhenti dan apakah mereka menekan "Coba lagi" sendiri.
2. Kalau mereka lanjut sendiri sampai bab 2, tambah papan harian yang sama untuk semua orang dan tantangan teman.
3. Kalau berhenti sebelum level 4, yang perlu dibenahi rasa menariknya, bukan jumlah levelnya.
