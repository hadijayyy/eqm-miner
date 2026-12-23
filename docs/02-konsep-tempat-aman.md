# Tempat Aman

> Disimpan di tempat aman. Saking amannya, kamu sendiri lupa.

Musuhmu ada dua dan mereka bertolak belakang. Tempat yang gampang diingat gampang ditebak maling. Tempat yang susah ditebak maling gampang kamu lupakan.

## Satu ronde (1-2 menit)

1. **Sore, sembunyikan.** 3 sampai 7 barang muncul satu per satu. Tiap barang dapat beberapa detik untuk dimasukkan ke salah satu dari 24 tempat. Kelamaan, barangnya dilempar ke tempat acak.
2. **Malam, tonton.** Maling menggeledah beberapa tempat dengan senter. Kamu cuma bisa melihat.
3. **Pagi, ingat.** "Di mana cincin emas?" Satu kesempatan per barang. Salah berarti kehilangan satu dari tiga nyawa.
4. **Malam berikutnya** barangnya lebih banyak, malingnya lebih rajin, waktunya lebih sedikit.

## Tiga aturan yang membuatnya beda

**Barang yang terlupa tidak hilang.** Dia tetap di tempat aslinya, dan game tidak pernah memberi tahu di mana. Berhari-hari kemudian kamu membuka toples kerupuk dan menemukan amplop THR minggu lalu, nilainya sudah naik. Rasanya seperti nemu duit di saku celana lama, dan kejutan itu kamu sendiri yang membuatnya.

**Maling mempelajari kamu.** Dia ingat tempat favoritmu dan pasangan barang-tempat ("cincin selalu di pot"). Dia tahu barang apa yang kamu punya, tapi tidak pernah melihat posisinya, jadi permainannya jujur.

**Teman bisa merampokmu.** Sembunyikan 5 barang, kirim kodenya, temanmu punya 8 tebakan. Pertanyaannya bukan siapa yang jago main, tapi siapa yang paling kenal kamu.

## Kenapa nagih

| Pemicu | Di game | Dasarnya |
|---|---|---|
| Sekali lagi | Kalahnya selalu salahmu sendiri: "padahal tadi ingat!" | Nyaris berhasil menaikkan keinginan mencoba lagi saat orang merasa memegang kendali ([Clark dkk., 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737)) |
| Penasaran | "4 barangmu masih hilang di rumah ini" | Orang cenderung kembali ke urusan yang belum selesai ([Ghibellini & Meier, 2025](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html)). Studi yang sama tidak menemukan bukti bahwa urusan itu lebih *diingat* |
| Kejutan | Nemu barang lama | Orang meremehkan betapa senangnya menemukan lagi hal lama ([Zhang dkk., 2014](https://journals.sagepub.com/doi/abs/10.1177/0956797614542274)) |
| Makin susah tanpa level baru | Barang yang sama pindah tempat tiap malam | Ingatan lokasi benda yang sama turun dari 94% ke 64% setelah susunannya berganti beberapa kali ([Bufe & Aslan, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6141732)) |
| Dilema inti | Tempat aneh terasa aman | Tempat tak lazim dikira lebih gampang diingat, padahal lebih sering dilupakan (Winograd & Soloway, 1986, dibaca dari ringkasan) |
| Gengsi | Kode rampok, hasil bisa disalin ke chat | Pola berbagi ala Wordle, yang awalnya [dibuat oleh pemainnya sendiri](https://www.buzzfeednews.com/article/stefficao/how-wordle-went-viral-strategy) |

Studi di atas dilakukan di lab atau konteks lain. Mereka alasan untuk mencoba, bukan bukti bahwa game ini nagih.

## Nagih tanpa bikin menyesal

Pemain yang merasa dijebak akan pergi dan menjelek-jelekkan gamenya. Karena itu:

- **Pergi itu untung.** Harta terlupa naik nilainya tiap hari. Tidak ada streak yang hangus.
- **Ada titik berhenti** di tiap akhir malam, dan permainan bisa dilanjut nanti.
- **Tidak ada undian berbayar, dan nyaris menang tidak dipalsukan.** Maling memilih tempat sebelum isinya dicek.

## Keseimbangan yang sudah diuji

Pemain tiruan, 300 orang x 12 permainan per strategi (`npm run simulasi`), ingatan tingkat "biasa":

| Strategi | Bertahan | Uang rata-rata |
|---|--:|--:|
| Selalu tempat yang sama | 3,3 malam | Rp641 rb |
| Tiap barang punya tempat tetap | 4,9 malam | Rp1,52 jt |
| Acak | 3,5 malam | Rp2,67 jt |
| Menghindari yang dihafal maling | 3,4 malam | Rp2,84 jt |

- Versi pertama punya celah: memberi tiap barang tempat tetap membuat pemain bertahan 10,8 malam tanpa mengingat apa pun. Celah itu ditutup dengan membuat maling mempelajari pasangan barang-tempat.
- Mencatat di kertas masih bisa menembus sekitar 20 malam. Untuk main sendiri tidak masalah, tapi papan peringkat global nanti butuh aturan tambahan.
- Kode rampok diacak ringan, bukan dienkripsi. Orang yang niat bisa membongkarnya.
- Simulasi ini menguji aturan, bukan keseruan. Model ingatannya asumsi.

## Langkah berikutnya

**Tes ke 10 orang dulu, sebelum menambah fitur.** Kasih HP, jangan jelaskan apa-apa, lalu catat:

| Yang dilihat | Lanjut kalau | Kalau tidak |
|---|---|---|
| Main ronde kedua tanpa disuruh | 7 dari 10 | Perbaiki rasa kalah dan kecepatan ronde |
| Bereaksi spontan saat nemu barang lama | 6 dari 10 | Harta harus lebih jarang dan lebih meriah |
| Buka lagi besoknya tanpa diingatkan | 4 dari 10 | Alasan kembali belum cukup kuat |
| Mengirim kode rampok ke teman | 3 dari 10 | Ubah ajakan atau pindahkan tombolnya |

Ambang itu patokan awal, bukan standar industri.

Kalau lolos: Rumah Hari Ini (satu rumah sama untuk semua orang, sekali sehari), rumah baru seperti kos, warung, dan rumah nenek, lalu papan peringkat keluarga. Pemasukan yang cocok adalah menjual rumah dan kulit maling, bukan nyawa.
