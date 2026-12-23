// 30 level memory biasa. Yang bertambah cuma jumlah kartunya.
(function (root) {
  const BAB = [
    { nama: 'Pemanasan', kartu: [4, 6, 8, 10, 12, 16] },
    { nama: 'Santai', kartu: [12, 16, 18, 16, 20, 24] },
    { nama: 'Menantang', kartu: [16, 18, 20, 24, 20, 28] },
    { nama: 'Sulit', kartu: [18, 20, 24, 28, 24, 30] },
    { nama: 'Ahli', kartu: [24, 28, 30, 28, 30, 36] },
  ];
  // langkah terbanyak untuk [3 bintang, 2 bintang] per jumlah kartu, dari tools/kalibrasi.js
  // kalibrasi:mulai
  const BATAS = {"4":[3,5],"6":[5,7],"8":[7,9],"10":[8,10],"12":[10,12],"16":[13,17],"18":[15,20],"20":[17,22],"24":[20,28],"28":[23,34],"30":[25,37],"36":[30,46]};
  // kalibrasi:selesai
  const LEVEL = BAB.flatMap((B, bab) => B.kartu.map((kartu, j) => { const [b3, b2] = BATAS[kartu] || [0, 0]; return { no: bab * 6 + j + 1, bab, kartu, b3, b2 }; }));
  const api = { BAB, LEVEL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LV = api;
})(typeof self !== 'undefined' ? self : this);
