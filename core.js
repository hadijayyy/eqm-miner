// Aturan Tempat Aman. Murni logika, tanpa DOM, supaya bisa dites dan disimulasikan.
(function (root) {
  // umum = seberapa sering orang (dan maling) kepikiran tempat ini duluan.
  const SPOTS = [
    { id: 'lemari', nama: 'Lemari baju', umum: 3 },
    { id: 'koper', nama: 'Koper', umum: 1.8 },
    { id: 'lukisan', nama: 'Balik lukisan', umum: 1.8 },
    { id: 'jaket', nama: 'Saku jaket', umum: 1.4 },
    { id: 'bantal', nama: 'Sarung bantal', umum: 2.2 },
    { id: 'kasur', nama: 'Kolong kasur', umum: 3 },
    { id: 'cermin', nama: 'Balik cermin', umum: 0.8 },
    { id: 'p3k', nama: 'Kotak P3K', umum: 1 },
    { id: 'handuk', nama: 'Lipatan handuk', umum: 0.8 },
    { id: 'wastafel', nama: 'Lemari wastafel', umum: 1.2 },
    { id: 'kloset', nama: 'Tangki kloset', umum: 0.6 },
    { id: 'bak', nama: 'Bak mandi', umum: 0.5 },
    { id: 'jam', nama: 'Balik jam dinding', umum: 0.9 },
    { id: 'buku', nama: 'Sela buku', umum: 1.6 },
    { id: 'tv', nama: 'Belakang TV', umum: 1.2 },
    { id: 'pot', nama: 'Pot bunga', umum: 1.2 },
    { id: 'sofa', nama: 'Selipan sofa', umum: 1.6 },
    { id: 'kaleng', nama: 'Kaleng biskuit', umum: 2.2 },
    { id: 'toples', nama: 'Toples kerupuk', umum: 1.1 },
    { id: 'magicom', nama: 'Magic com', umum: 0.6 },
    { id: 'freezer', nama: 'Freezer', umum: 1.2 },
    { id: 'panci', nama: 'Panci', umum: 0.8 },
    { id: 'beras', nama: 'Karung beras', umum: 1.2 },
    { id: 'laci', nama: 'Laci dapur', umum: 2 },
  ];
  // nilai dalam ribu rupiah
  const ITEMS = [
    { id: 'amplop', nama: 'Amplop THR', nilai: 100 },
    { id: 'cincin', nama: 'Cincin emas', nilai: 250 },
    { id: 'kunci', nama: 'Kunci motor', nilai: 150 },
    { id: 'celengan', nama: 'Celengan ayam', nilai: 80 },
    { id: 'kalung', nama: 'Kalung mutiara', nilai: 200 },
    { id: 'arloji', nama: 'Jam tangan', nilai: 180 },
    { id: 'emas', nama: 'Emas batangan', nilai: 500 },
    { id: 'hp', nama: 'HP jadul', nilai: 90 },
    { id: 'nastar', nama: 'Nastar terakhir', nilai: 40 },
    { id: 'foto', nama: 'Foto mantan', nilai: 10 },
    { id: 'tabungan', nama: 'Buku tabungan', nilai: 160 },
    { id: 'remote', nama: 'Remote TV', nilai: 30 },
  ];
  const HARI = 864e5, NYAWA = 3;

  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function acak(arr, r) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const jumlahBarang = m => Math.min(7, 3 + Math.floor(m / 2));   // 3 4 4 5 5 6 6 7...
  const jumlahGeledah = m => Math.min(20, 2 + m);                 // 3 4 5 6...
  const waktuSembunyi = m => Math.max(3000, 7000 - m * 600);      // ms per barang

  // Rumah = yang bertahan antar permainan: ingatan maling, harta yang terlupa, album.
  function rumahBaru() {
    return { hafal: SPOTS.map(() => 0), pasang: {}, harta: [], album: {}, rekorMalam: 0, rekorUang: 0, main: 0, malamTotal: 0 };
  }

  const MATA = 1.6, MATA_PASANG = 6, LUPA_MALING = 0.93;
  // Tiga hal yang membuat maling curiga pada sebuah tempat: tempatnya umum, kamu sering memakainya,
  // atau barang yang kamu punya malam ini biasanya kamu taruh di situ.
  const bobotMaling = (rumah, barang = []) => SPOTS.map((s, i) =>
    s.umum + MATA * rumah.hafal[i] + barang.reduce((a, it) => a + MATA_PASANG * Math.max(0, ((rumah.pasang[it] || {})[i] || 0) - 0.5), 0));

  // Maling memilih k tempat berbeda, peluangnya sebanding dengan bobot.
  // Dia tahu barang apa saja yang ada di rumah, tapi tidak pernah diberi tahu posisinya.
  function rencanaMaling(rumah, k, r, barang) {
    const w = bobotMaling(rumah, barang), hasil = [];
    for (let n = 0; n < Math.min(k, SPOTS.length); n++) {
      let x = r() * w.reduce((a, b) => a + b, 0), i = 0;
      while (i < w.length - 1 && (x -= w[i]) >= 0) i++;
      while (w[i] === 0) i = (i + 1) % w.length;
      hasil.push(i); w[i] = 0;
    }
    return hasil;
  }
  // Tempat yang paling dicurigai karena kebiasaan pemain sendiri (bukan cuma karena umum).
  function palingHafal(rumah, n = 3) {
    return rumah.hafal.map((h, i) => [i, h]).filter(x => x[1] >= 0.8).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
  }

  // Pasangan barang-tempat yang sudah ketebak, mis. "cincin selalu di pot". Dua kali saja sudah kebaca.
  function pasanganHafal(rumah) {
    const out = [];
    for (const it in rumah.pasang) for (const s in rumah.pasang[it]) if (rumah.pasang[it][s] >= 1.5) out.push({ item: +it, spot: +s, n: rumah.pasang[it][s] });
    return out.sort((a, b) => b.n - a.n);
  }

  const nilaiHarta = (h, rumah, kini) => {
    const malam = Math.max(0, rumah.malamTotal - h.malam), hari = Math.max(0, Math.floor((kini - h.ts) / HARI));
    return Math.round(ITEMS[h.item].nilai * Math.min(4, 1.5 + 0.1 * malam + 0.25 * hari));
  };

  function mulai(rumah) {
    rumah.main++;
    return { malam: 0, nyawa: NYAWA, uang: 0, beruntun: 0, log: [], stat: { ingat: 0, lupa: 0, dicuri: 0, nemu: 0 }, selesai: false, sebab: '' };
  }
  function mulaiMalam(g, rumah, r) {
    g.malam++; rumah.malamTotal++;
    g.barang = acak(ITEMS.map((_, i) => i), r).slice(0, jumlahBarang(g.malam));
    g.taruh = {}; g.isi = {}; g.log.push('');
    return g.barang;
  }
  function gali(g, rumah, spot, kini) { // cek harta lama di tempat ini
    const i = rumah.harta.findIndex(h => h.spot === spot);
    if (i < 0) return null;
    const h = rumah.harta.splice(i, 1)[0], nilai = nilaiHarta(h, rumah, kini);
    const malam = Math.max(0, rumah.malamTotal - h.malam), hari = Math.max(0, Math.floor((kini - h.ts) / HARI));
    const id = ITEMS[h.item].id, lama = rumah.album[id] || { kali: 0, malam: 0, hari: 0 };
    rumah.album[id] = { kali: lama.kali + 1, malam: Math.max(lama.malam, malam), hari: Math.max(lama.hari, hari) };
    g.uang += nilai; g.stat.nemu++; g.log[g.log.length - 1] += 'n';
    return { item: h.item, nilai, malam, hari };
  }
  function sembunyikan(g, rumah, item, spot, kini) {
    if (g.isi[spot] !== undefined) return { ok: false };
    const nemu = gali(g, rumah, spot, kini);
    g.taruh[item] = spot; g.isi[spot] = item;
    return { ok: true, nemu };
  }
  function malamMaling(g, rumah, r) {
    const taruhan = Object.entries(g.taruh); // dicatat dulu, dipakai untuk belajar setelah menggeledah
    const rute = rencanaMaling(rumah, jumlahGeledah(g.malam), r, g.barang).map(spot => {
      const item = g.isi[spot];
      if (item === undefined) return { spot, item: null };
      delete g.isi[spot]; delete g.taruh[item];
      g.stat.dicuri++; g.log[g.log.length - 1] += 'x';
      return { spot, item };
    });
    // Maling belajar SETELAH menggeledah: yang dipelajari adalah kebiasaan malam ini.
    rumah.hafal = rumah.hafal.map(h => h * LUPA_MALING);
    for (const [item, spot] of taruhan) {
      rumah.hafal[spot] += 1;
      const p = rumah.pasang[item] || (rumah.pasang[item] = {});
      for (const k in p) if ((p[k] *= 0.85) < 0.1) delete p[k];
      p[spot] = (p[spot] || 0) + 1;
    }
    g.tanya = acak(Object.keys(g.taruh).map(Number), r);
    if (!g.tanya.length) { g.selesai = true; g.sebab = 'ludes'; }
    return rute;
  }
  function jawab(g, rumah, item, spot, kini) {
    const benar = g.taruh[item] === spot;
    const nemu = gali(g, rumah, spot, kini);
    const out = { benar, nemu, dapat: 0, isinya: null };
    g.tanya = g.tanya.filter(x => x !== item);
    if (benar) {
      g.beruntun++;
      out.dapat = Math.round(ITEMS[item].nilai * Math.min(3, 1 + 0.2 * (g.beruntun - 1)));
      g.uang += out.dapat; g.stat.ingat++; g.log[g.log.length - 1] += 'o';
      delete g.isi[spot];
    } else {
      if (g.isi[spot] !== undefined) out.isinya = g.isi[spot];
      g.beruntun = 0; g.nyawa--; g.stat.lupa++; g.log[g.log.length - 1] += '-';
      // Barangnya tidak hilang. Dia menunggu di tempat aslinya, entah sampai kapan.
      const asli = g.taruh[item];
      rumah.harta.push({ item, spot: asli, malam: rumah.malamTotal, ts: kini });
      delete g.isi[asli];
      if (g.nyawa <= 0) { g.selesai = true; g.sebab = 'lupa'; }
    }
    delete g.taruh[item];
    return out;
  }
  function tutupMalam(g, rumah) {
    const baris = g.log[g.log.length - 1];
    const sempurna = !g.selesai && !/[x-]/.test(baris);
    let bonusNyawa = false;
    if (sempurna && g.nyawa < NYAWA) { g.nyawa++; bonusNyawa = true; }
    return { sempurna, bonusNyawa };
  }
  // Nyawa habis saat masih ada barang yang belum ditanya: ikut terkubur jadi harta lupa.
  function akhiri(g, rumah, kini) {
    for (const item of Object.keys(g.taruh || {}).map(Number)) {
      rumah.harta.push({ item, spot: g.taruh[item], malam: rumah.malamTotal, ts: kini });
      delete g.taruh[item];
    }
    const rekor = g.uang > rumah.rekorUang || g.malam > rumah.rekorMalam;
    rumah.rekorUang = Math.max(rumah.rekorUang, g.uang);
    rumah.rekorMalam = Math.max(rumah.rekorMalam, g.malam);
    return { rekor };
  }

  // Kode rampok: NAMA-xxxxxxxx. Diacak ringan supaya tidak terbaca sekilas, bukan enkripsi.
  const RAMPOK_ITEM = [0, 1, 2, 6, 8], RAMPOK_COBA = 8, P = 7962637, KALI = 3571429;
  const cek = (nama, x) => { let c = 17; for (const ch of nama + x) c = (c * 31 + ch.charCodeAt(0)) % 1296; return c; };
  const bersih = n => String(n || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'TEMAN';
  function modInv(a, m) { let [r0, r1, s0, s1] = [a, m, 1, 0]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1]; } return ((s0 % m) + m) % m; }
  const mul = (a, b) => Number((BigInt(a) * BigInt(b)) % BigInt(P));
  function buatKode(nama, spots) {
    const n = bersih(nama); let x = 0;
    for (const s of spots) x = x * 24 + s;
    const y = mul(x + 1, KALI).toString(36).padStart(5, '0');
    return `${n}-${y}${cek(n, y).toString(36).padStart(2, '0')}`.toLowerCase();
  }
  function bacaKode(kode) {
    const m = String(kode || '').trim().toLowerCase().match(/([a-z0-9]{1,10})-([0-9a-z]{5})([0-9a-z]{2})\b/);
    if (!m) return null;
    const nama = m[1].toUpperCase();
    if (cek(nama, m[2]) !== parseInt(m[3], 36)) return null;
    let x = mul(parseInt(m[2], 36) % P, modInv(KALI, P)) - 1;
    const spots = [];
    for (let i = 0; i < 5; i++) { spots.unshift(x % 24); x = Math.floor(x / 24); }
    return x === 0 && new Set(spots).size === 5 ? { nama, spots } : null;
  }

  const api = { SPOTS, ITEMS, NYAWA, rng, acak, jumlahBarang, jumlahGeledah, waktuSembunyi, rumahBaru, bobotMaling, rencanaMaling, palingHafal, pasanganHafal, nilaiHarta, mulai, mulaiMalam, sembunyikan, malamMaling, jawab, tutupMalam, akhiri, RAMPOK_ITEM, RAMPOK_COBA, buatKode, bacaKode, bersih };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TA = api;
})(typeof self !== 'undefined' ? self : this);
