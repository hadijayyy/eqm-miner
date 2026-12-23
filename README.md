# Kartu Kembar

Game memory untuk HP dan laptop: buka dua kartu, cari yang gambarnya sama. 30 level, tanpa server dan tanpa proses build.

**Main:** buka `index.html` di browser.

| Isi | File |
|---|---|
| Aturan, level, batas bintang | [docs/02-konsep-kartu-kembar.md](docs/02-konsep-kartu-kembar.md) |
| Riset awal 10 ide dan skoring | [docs/01-riset-10-ide.md](docs/01-riset-10-ide.md) |
| Aturan game (tanpa tampilan) | `core.js` |
| 30 level | `levels.js` |
| 18 gambar origami | `art.js` |
| Layar, sentuhan, suara | `ui.js`, `style.css` |

```bash
npm test              # tes aturan
npm run test:layar    # bot menyelesaikan 30 level di browser (butuh Playwright)
npm run kalibrasi     # hitung ulang batas bintang
npm run peluang       # hasil pemain tiruan per ukuran papan
npm run skoring       # hitung ulang skor 10 ide awal
```
