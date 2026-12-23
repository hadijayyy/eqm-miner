# Juara Sempoa

Game hitung cepat 3D dengan three.js. Ketik jawabannya, langsung menyerang. Tidak ada tombol OK, dan salah ketik boleh dibetulkan.

Main: buka `index.html` di browser, atau https://claude.ai/artifact/3hAT2TMByqbLGjNkPmLTQq (privat sampai pemiliknya membagikan).

## Mode

| Mode | Isi |
|---|---|
| Story | 5 babak dari Lomba RT sampai Final Dunia, 30 lawan. Makin cepat menjawab, makin sakit pukulannya. Diam terlalu lama, lawan menyerang. Ada ujian loncat babak. |
| Endless | Normal (3 nyawa) atau Hardcore (sekali salah atau terlambat, tamat). |
| Timer | 30 detik, 60 detik, atau 20 soal secepatnya. Pilih hitungan dan kesulitan. |
| Flash Anzan | 20 tingkat, dari 5 angka 1 digit sampai 15 angka 3 digit dalam 2,2 detik. Bisa atur sendiri. |
| Harian | 12 soal, sama untuk semua orang di hari itu. |
| Tingkatan | Ujian Kyu 10 sampai Dan 10. |
| Tantang teman | Kode 10 huruf dari hasil Timer. Teman dapat soal yang sama persis. |
| Statistik | Rata-rata detik per hitungan dan indeks kecepatan per hari. |

Rekor disimpan di perangkat masing-masing (localStorage).

## Isi folder

- `js/aturan.js`: soal, duel, endless, kode tantangan, ujian, statistik. Tanpa tampilan.
- `js/monster.js`, `js/arena.js`, `js/dunia.js`: dunia 3D.
- `js/main.js`: jalannya permainan. `js/layar.js`: menu. `js/suara.js`: musik dan bunyi. `js/simpan.js`: rekor.
- `vendor/three.js`: three.js 0.187.0 (MIT), dibuat dengan `tools/buat-vendor.mjs`.

## Tes

```
npm test            # aturan
npm run uji         # bot memainkan semua mode di browser (butuh Playwright)
npm run simulasi    # peluang menang pemain cepat dan lambat di tiap lawan
```

`npm run uji -- story tata` menjalankan bagian tertentu saja.

Waktu standar tiap soal (`par` di `aturan.js`) adalah perkiraan, belum diukur dari pemain sungguhan. Kalau terasa terlalu mudah atau terlalu susah, ubah `sanggup` di `LAWAN` atau `BEBAN`.
