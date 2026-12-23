# Tempat Aman

Game web kasual: sembunyikan barangmu dari maling, lalu ingat sendiri di mana. Prototipe yang bisa dimainkan, tanpa server dan tanpa proses build.

**Main:** buka `index.html` di browser.

| Isi | File |
|---|---|
| Riset 10 ide dan skoring | [docs/01-riset-10-ide.md](docs/01-riset-10-ide.md) |
| Konsep, psikologi, keseimbangan, langkah berikutnya | [docs/02-konsep-tempat-aman.md](docs/02-konsep-tempat-aman.md) |
| Aturan game (tanpa tampilan) | `core.js` |
| Gambar rumah, barang, maling | `art.js` |
| Layar dan alur main | `ui.js`, `style.css` |

```bash
npm test              # tes aturan
npm run test:layar    # bot memainkan game di browser (butuh Playwright)
npm run simulasi      # cek keseimbangan strategi
npm run skoring       # hitung ulang skor 10 ide
```
