# Benang Merah

Game memory untuk HP dan laptop: tarik benang dari satu kartu ke kembarannya, dan ingat yang sempat kelihatan. 30 level, tanpa server dan tanpa proses build.

**Main:** buka `index.html` di browser.

| Isi | File |
|---|---|
| Konsep, aturan, keseimbangan, langkah berikutnya | [docs/02-konsep-benang-merah.md](docs/02-konsep-benang-merah.md) |
| Riset awal 10 ide dan skoring | [docs/01-riset-10-ide.md](docs/01-riset-10-ide.md) |
| Aturan game (tanpa tampilan) | `core.js` |
| 30 level | `levels.js` |
| 18 gambar origami | `art.js` |
| Layar, sentuhan, suara | `ui.js`, `style.css` |

```bash
npm test              # tes aturan
npm run test:layar    # bot menyelesaikan 30 level di browser (butuh Playwright)
npm run kalibrasi     # hitung ulang jatah benang dan batas bintang
npm run peluang       # peluang menang tiap level
npm run skoring       # hitung ulang skor 10 ide awal
```
