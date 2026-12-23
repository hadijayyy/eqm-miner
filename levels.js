// 30 level. '#' kartu, '.' lubang sobek. benang, b3, b2 (sisa benang untuk bintang 3 dan 2) dan wajar (batas rute ideal sebuah kocokan) dihitung oleh tools/kalibrasi.js.
(function (root) {
  const penuh = (r, c) => Array(r).fill('#'.repeat(c));
  const cincin = ['#####', '#...#', '#####', '#####', '#...#', '#####'], hati = ['##.##', '#####', '#####', '.###.', '..#..'];
  const BAB = [
    { nama: 'Lembar baru', baru: 'Tarik benang dari satu kartu ke kembarannya.' },
    { nama: 'Kertas sobek', baru: 'Papan berlubang. Benang harus memutar.' },
    { nama: 'Penjepit', baru: 'Kartu dijepit menghentikan benang. Bisa dibuka, tidak bisa dilewati.' },
    { nama: 'Angin', baru: 'Angin menukar dua kartu. Ikuti dengan matamu.' },
    { nama: 'Beda warna', baru: 'Bentuk sama, warna beda, bukan kembaran.' },
  ];
  const LEVEL = [
    { peta: penuh(2, 3) }, { peta: penuh(4, 3) }, { peta: penuh(4, 4) }, { peta: penuh(4, 4), tembok: 1 }, { peta: penuh(5, 4), tembok: 1 }, { peta: penuh(5, 4), tembok: 2 },
    { peta: ['.##.', '####', '####', '.##.'], tembok: 2 }, { peta: ['##.##', '#####', '#####', '##.##'], tembok: 2 }, { peta: ['#####', '#...#', '#...#', '#####'], tembok: 1 }, { peta: hati, tembok: 2 },
    { peta: ['.##.', '.##.', '####', '####', '.##.', '.##.'], tembok: 2 }, { peta: ['#####', '#.#.#', '#####', '#####', '#.#.#', '#####'], tembok: 2 },
    { peta: penuh(4, 4), tembok: 1, jepit: 2 }, { peta: penuh(5, 4), tembok: 2, jepit: 4 }, { peta: ['.###.', '#####', '#####', '#####'], tembok: 2, jepit: 4 }, { peta: penuh(4, 5), tembok: 2, jepit: 5 },
    { peta: ['##.##', '#####', '#####', '#####', '#####', '##.##'], tembok: 2, jepit: 5 }, { peta: penuh(6, 5), tembok: 2, jepit: 6 },
    { peta: penuh(4, 4), tembok: 1, angin: 3 }, { peta: penuh(5, 4), tembok: 2, angin: 3 }, { peta: cincin, tembok: 2, angin: 3 }, { peta: penuh(4, 5), tembok: 2, angin: 2 },
    { peta: ['.###.', '#####', '#####', '#####', '.###.', '..#..'], tembok: 2, angin: 2 }, { peta: penuh(6, 5), tembok: 2, angin: 2, jepit: 4 },
    { peta: penuh(4, 4), tembok: 1, mirip: 1 }, { peta: penuh(5, 4), tembok: 2, mirip: 1 }, { peta: hati, tembok: 2, mirip: 1, angin: 3 }, { peta: penuh(6, 5), tembok: 3, mirip: 1 },
    { peta: cincin, tembok: 2, mirip: 1, angin: 2 }, { peta: [...penuh(6, 5), '##.##'], tembok: 3, mirip: 1, angin: 3, jepit: 4 },
  ];
  // kalibrasi:mulai
  const HITUNG = [[15,6,6,5],[37,19,16,11],[53,27,22,17],[54,27,22,17],[76,38,32,25],[78,39,32,25],[34,15,12,11],[80,42,33,25],[61,31,26,23],[71,34,28,24],[54,24,19,19],[136,71,55,43],[49,22,17,17],[75,35,27,25],[61,27,20,22],[75,35,28,25],[141,68,53,43],[147,72,57,45],[47,20,14,17],[70,31,24,25],[116,53,39,43],[69,31,21,25],[77,34,25,27],[140,67,49,45],[41,14,9,17],[62,23,17,25],[56,20,14,22],[133,61,45,47],[108,44,31,45],[166,70,51,57]];
  // kalibrasi:selesai
  LEVEL.forEach((l, i) => { l.no = i + 1; l.bab = Math.floor(i / 6); [l.benang, l.b3, l.b2, l.wajar] = HITUNG[i] || [999, 0, 0, 0]; });
  const api = { BAB, LEVEL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LV = api;
})(typeof self !== 'undefined' ? self : this);
