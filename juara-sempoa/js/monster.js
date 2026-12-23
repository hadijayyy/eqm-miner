// Bahan dasar (manik, angka 3D, sempoa) dan semua monster. Semua tubuh disusun dari manik sempoa.
(function (root) {
  const T = THREE, { sin, cos, PI, abs, max, min } = Math, TAU = PI * 2;
  const V = (x, y, z) => new T.Vector3(x, y, z), ATAS = V(0, 1, 0);

  // ---------- bentuk bersama ----------
  const titikManik = [[.13, -.28], [.17, -.33], [.27, -.33], [.34, -.29], [.56, -.055], [.595, 0], [.56, .055], [.34, .29], [.27, .33], [.17, .33], [.13, .28]];
  const lathe = (p, n) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), n);
  const G = {
    manik: lathe(titikManik, 36), manikKecil: lathe(titikManik, 14), bola: new T.SphereGeometry(1, 28, 20), bolaKecil: new T.SphereGeometry(1, 12, 8), kelopak: new T.SphereGeometry(1, 24, 12, 0, TAU, 0, PI / 2),
    kerucut: new T.ConeGeometry(1, 1, 18), tabung: new T.CylinderGeometry(1, 1, 1, 18), kotak: new T.RoundedBoxGeometry(1, 1, 1, 3, .12), capit: lathe([[0, -.33], [.27, -.33], [.56, -.05], [.595, 0], [0, 0]], 28),
  };
  const lak = (warna, x = {}) => new T.MeshPhysicalMaterial({ color: warna, roughness: .3, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: .9, ...x });
  const doff = (warna, x = {}) => new T.MeshStandardMaterial({ color: warna, roughness: .62, ...x });
  const logam = (warna, x = {}) => new T.MeshStandardMaterial({ color: warna, roughness: .24, metalness: 1, ...x });
  function jala(geo, bahan, s = 1, p) { const m = new T.Mesh(geo, bahan); if (Array.isArray(s)) m.scale.set(...s); else m.scale.setScalar(s); if (p) m.position.set(...p); m.castShadow = m.receiveShadow = true; return m; }

  // ---------- angka 3D ----------
  const geoAngka = {};
  function hurufGeo(h) {
    if (geoAngka[h]) return geoAngka[h]; const [lebar, cmd] = ANGKA3D[h], p = new T.ShapePath();
    for (const [c, ...a] of cmd) { if (c === 'M') p.moveTo(a[0], a[1]); else if (c === 'L') p.lineTo(a[0], a[1]); else if (c === 'Q') p.quadraticCurveTo(a[0], a[1], a[2], a[3]); else if (c === 'C') p.bezierCurveTo(...a); }
    const g = new T.ExtrudeGeometry(p.toShapes(false), { depth: .2, bevelEnabled: true, bevelThickness: .035, bevelSize: .022, bevelSegments: 2, curveSegments: 5 }); g.translate(-lebar / 2, -.345, -.1); return geoAngka[h] = { g, lebar };
  }
  function tulisan(teks, bahan) { const k = new T.Group(); let x = 0; for (const h of teks) { const { g, lebar } = hurufGeo(h), m = new T.Mesh(g, bahan); m.position.x = x + lebar / 2; x += lebar; k.add(m); } k.children.forEach(m => { m.position.x -= x / 2; }); k.userData.lebar = x; return k; }

  // ---------- sempoa: 1 manik atas, 4 manik bawah per batang ----------
  function sempoa({ batang = 9, warna = '#c9271a', kayu = '#3b1a0d', kecil = false } = {}) {
    const g = new T.Group(), JR = 1.16, H = .67, bKayu = doff(kayu, { roughness: .4 }), bManik = lak(warna), bLogam = logam('#e0b04c');
    const lebar = batang * JR + .5, yAtas = 2.62, yPalang = 1.02, yBawah = -2.62; // ruang atas 2 manik, bawah 5 manik
    const bingkai = (w, h, d, x, y) => { const m = jala(new T.RoundedBoxGeometry(w, h, d, 3, .1), bKayu, 1, [x, y, 0]); g.add(m); return m; };
    bingkai(lebar + .5, .42, .85, 0, yAtas + .2); bingkai(lebar + .5, .42, .85, 0, yBawah - .2); bingkai(.42, yAtas - yBawah + .7, .85, -lebar / 2 - .05, 0); bingkai(.42, yAtas - yBawah + .7, .85, lebar / 2 + .05, 0); bingkai(lebar, .2, .74, 0, yPalang);
    for (let i = 0; i < batang; i++) { const x = (i - (batang - 1) / 2) * JR; g.add(jala(G.tabung, bLogam, [.07, yAtas - yBawah, .07], [x, 0, 0])); if ((batang - 1 - i) % 3 === 0) g.add(jala(G.bolaKecil, bLogam, .075, [x, yPalang, .37])); }
    const M = new T.InstancedMesh(kecil ? G.manikKecil : G.manik, bManik, batang * 5); M.castShadow = M.receiveShadow = true; M.instanceMatrix.setUsage(T.DynamicDrawUsage); g.add(M);
    const pos = new Float32Array(batang * 5), kec = new Float32Array(batang * 5), tuju = new Float32Array(batang * 5), nilai = new Array(batang).fill(0), O = new T.Object3D(), putih = new T.Color(1, 1, 1), nyala = new Float32Array(batang * 5), C = new T.Color();
    const letak = i => { const d = nilai[i], b = i * 5; tuju[b] = d >= 5 ? yPalang + .1 + H / 2 : yAtas - H / 2; for (let k = 0; k < 4; k++) tuju[b + 1 + k] = k < d % 5 ? yPalang - .1 - H / 2 - k * H : yBawah + H / 2 + (3 - k) * H; };
    for (let i = 0; i < batang; i++) { letak(i); for (let k = 0; k < 5; k++) { pos[i * 5 + k] = tuju[i * 5 + k]; M.setColorAt(i * 5 + k, putih); } }
    const S = { g, M, batang, lebar: lebar + .5, tinggi: yAtas - yBawah + .8, nilai, onKlik: null,
      digit(i, d) { if (nilai[i] === d) return; nilai[i] = d; letak(i); for (let k = 0; k < 5; k++) if (abs(tuju[i * 5 + k] - pos[i * 5 + k]) > .1) nyala[i * 5 + k] = 1; },
      angka(n) { const t = String(Math.floor(abs(n))).slice(-batang).padStart(batang, '0'); [...t].forEach((c, i) => S.digit(i, +c)); },
      baca: () => Number(nilai.join('')),
      ketuk(id) { const i = Math.floor(id / 5), k = id % 5, d = nilai[i]; S.digit(i, k === 0 ? (d >= 5 ? d - 5 : d + 5) : (d >= 5 ? 5 : 0) + (k - 1 < d % 5 ? k - 1 : k)); return S.baca(); },
      gerak(dt) { let bunyi = 0; for (let j = 0; j < pos.length; j++) {
          const jarak = tuju[j] - pos[j]; if (abs(jarak) > .002 || abs(kec[j]) > .01) { kec[j] += (jarak * 620 - kec[j] * 30) * dt; const lama = pos[j]; pos[j] += kec[j] * dt; if ((tuju[j] - lama) * (tuju[j] - pos[j]) < 0) { pos[j] = tuju[j]; if (abs(kec[j]) > 3) bunyi++; kec[j] *= -.12; } }
          nyala[j] = max(0, nyala[j] - dt * 2.4); O.position.set((Math.floor(j / 5) - (batang - 1) / 2) * JR, pos[j], 0); O.scale.set(.9, 1, .9); O.updateMatrix(); M.setMatrixAt(j, O.matrix); M.setColorAt(j, C.setRGB(1 + nyala[j] * 1.6, 1 + nyala[j] * 1.1, 1 + nyala[j] * .5)); }
        M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true; if (bunyi && S.onKlik) S.onKlik(bunyi); },
    };
    S.gerak(.001); return S;
  }

  // ---------- wajah ----------
  const bPutih = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .12, clearcoat: 1 }), bHitam = new T.MeshPhysicalMaterial({ color: '#120a08', roughness: .08, clearcoat: 1 }), bMulut = doff('#2a0709'), bGigi = lak('#fff6e2');
  function mata(r, bahanLid, marah = .5, warna) {
    const g = new T.Group(), putih = jala(G.bola, bPutih, [r, r, r * .75]), biji = new T.Group(), lid = jala(G.kelopak, bahanLid, [r * 1.09, r * 1.09, r * .9]);
    biji.add(jala(G.bola, warna ? new T.MeshStandardMaterial({ color: warna, emissive: warna, emissiveIntensity: 1.6 }) : bHitam, [r * .5, r * .5, r * .22], [0, 0, r * .62])); if (warna) biji.add(jala(G.bola, bHitam, [r * .2, r * .36, r * .1], [0, 0, r * .82]));
    biji.add(jala(G.bolaKecil, new T.MeshBasicMaterial({ color: '#fff' }), r * .12, [r * .18, r * .2, r * .84])); g.add(putih, biji, lid); lid.rotation.set(-.42, 0, marah); g.userData = { biji, lid, marah, kedip: 0 }; return g;
  }
  function wajah(k, { r = .3, jarak = .36, y = .1, z = .5, marah = .42, lid, warna, n = 2 }) { const M = []; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, m = mata(r * (i < 2 ? 1 : .6), lid, s * marah, warna); m.position.set(s * jarak * (i < 2 ? 1 : 1.75), y + (i < 2 ? 0 : r * .9), z - (i < 2 ? 0 : .16)); k.add(m); M.push(m); } return M; }
  function mulut(k, { w = .5, h = .26, y = -.3, z = .5, gigi = 5 }) { const g = new T.Group(); g.position.set(0, y, z); g.add(jala(G.bola, bMulut, [w, h, .16])); for (let i = 0; i < gigi; i++) { const x = (i / (gigi - 1) - .5) * w * 1.5; const a = jala(G.kerucut, bGigi, [w * .15, h * .85, .07], [x, h * .55 * Math.sqrt(1 - (x / w) ** 2), .11]); a.rotation.x = PI; g.add(a); } k.add(g); return g; }
  const tanduk = (b, s, p, rz) => { const m = jala(G.kerucut, b, [s * .28, s, s * .28], p); m.rotation.z = rz; return m; };
  const arah = new T.Quaternion(), vA = V(), vB = V();
  const hadap = (m, a, b) => { vB.copy(b).sub(a).normalize(); m.quaternion.copy(arah.setFromUnitVectors(ATAS, vB)); };

  const PALET = [
    { a: '#e2341d', b: '#ffe9c4', c: '#1f9d58', logam: '#e8b545' }, { a: '#2467ff', b: '#ff3f86', c: '#ffd21f', logam: '#cfd8e6' }, { a: '#f2a516', b: '#c81a20', c: '#fff4dc', logam: '#ffd36b' },
    { a: '#0f9f78', b: '#e0285c', c: '#ffc93c', logam: '#f0c25a' }, { a: '#6a3df0', b: '#1fd0e6', c: '#ff8a1f', logam: '#e7e2ff' },
  ];

  // ---------- tubuh ----------
  // Tiap fungsi mengembalikan { bagian, gerak(t, s) }. s = { marah 0..1, serang 0..1 }.
  const TUBUH = {
    ular(g, B, k) {
      const n = 31, bagian = [], P = Array.from({ length: n + 1 }, () => V());
      for (let i = 0; i < n; i++) { const m = jala(G.manik, i % 3 === 2 ? B.b : i % 3 === 1 ? B.a2 : B.a, 1); const r = i < 4 ? .5 + i * .16 : 1.12 - max(0, i - 18) * .022; m.userData.r = r; m.scale.set(r, r * 1.15, r); g.add(m); bagian.push(m); }
      const kep = new T.Group(); kep.add(jala(G.manik, B.a, [1.75, 1.75, 1.6])); const muka = wajah(kep, { r: .36, jarak: .4, y: .2, z: .72, lid: B.a2 }); const m = mulut(kep, { w: .56, h: .25, y: -.32, z: .66 });
      if (k >= 2) { kep.add(tanduk(B.logam, .95, [-.55, .85, -.1], .45), tanduk(B.logam, .95, [.55, .85, -.1], -.45)); for (const s of [-1, 1]) { const j = jala(G.kerucut, B.b, [.09, 1.1, .09], [s * 1.15, -.2, .5]); j.rotation.z = s * 1.9; kep.add(j); } } else kep.add(tanduk(B.b, .55, [0, .8, .1], 0));
      const lidah = jala(G.kotak, B.b, [.12, .05, .8], [0, -.42, 1]); kep.add(lidah); g.add(kep); bagian.push(kep);
      return { bagian, muka, mulut: m, tinggi: 4.6, gerak(t, s) {
        for (let i = 0; i <= n; i++) { const u = i / n, L = max(0, (u - .52) / .48); if (u < .52) { const a = u / .52 * TAU * 1.35 + t * .5, R = 1.72 - u * .55; P[i].set(cos(a) * R, .5 + u * .95, sin(a) * R * .85 - .2); } else { const a = .52 / .52 * TAU * 1.35 + t * .5, R = (1 - L) ** 1.6 * 1.434; P[i].set(cos(a + L * 1.4) * R + sin(t * 1.7 + L * 3) * .32 * L, .994 + L * 2.5, sin(a + L * 1.4) * R * .85 - .2 + L * .5 + sin(L * PI) * -.35); } }
        for (let i = 0; i < n; i++) { bagian[i].position.copy(P[i]).lerp(P[i + 1], .5); hadap(bagian[i], P[i], P[i + 1]); }
        kep.position.copy(P[n]).add(vA.set(0, .42, .12)); kep.rotation.set(.1 + sin(t * 2.1) * .06 - s.marah * .12, sin(t * .9) * .22, sin(t * 1.7 + 3) * .1); lidah.scale.z = .35 + max(0, sin(t * 7)) * .75 * (sin(t * .8) > .2 ? 1 : 0); lidah.position.z = .62 + lidah.scale.z * .5;
      } };
    },
    hantu(g, B, k) {
      const bagian = [], kep = new T.Group(), dada = jala(G.manik, B.a2, [2.5, 1.9, 2.3]); kep.add(jala(G.manik, B.a, [2.15, 2.9, 2.05])); const muka = wajah(kep, { r: .43, jarak: .47, y: .18, z: .82, marah: -.28, lid: B.a2, warna: k === 4 ? '#ffb020' : null }), m = mulut(kep, { w: .36, h: .42, y: -.55, z: .92, gigi: 3 });
      const topi = jala(G.manik, B.logam, [1.05, .6, 1.05], [0, 1.02, 0]); kep.add(topi, jala(G.bola, B.b, .2, [0, 1.32, 0])); g.add(dada, kep); bagian.push(dada, kep);
      const J = []; for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, r = []; for (let i = 0; i < 5; i++) { const x = jala(G.manik, i % 2 ? B.b : B.a, .72 - i * .11); g.add(x); r.push(x); bagian.push(x); } J.push([a, r]); }
      const tangan = [-1, 1].map(s => { const r = []; for (let i = 0; i < 4; i++) { const x = jala(G.manik, i === 3 ? B.logam : B.a2, i === 3 ? .82 : .5); g.add(x); r.push(x); bagian.push(x); } return [s, r]; });
      return { bagian, muka, mulut: m, tinggi: 4.5, gerak(t, s) { const y = 2.35 + sin(t * 1.8) * .2; dada.position.set(0, y - .15, 0); kep.position.set(0, y + .95, .05); kep.rotation.set(sin(t * 1.4) * .07, sin(t * .8) * .2, sin(t * 1.1) * .09);
        for (const [a, r] of J) r.forEach((x, i) => { const g2 = sin(t * 2.6 - i * .75 + a * 2) * .16 * (i + 1) * .6; x.position.set(cos(a + g2 * .3) * (1.05 - i * .06) + g2 * .4, y - .62 - i * .4, sin(a) * (.9 - i * .05)); x.rotation.set(g2 * .8, 0, g2); });
        for (const [q, r] of tangan) r.forEach((x, i) => { const u = (i + 1) / 4; x.position.set(q * (1.2 + u * .85), y - .1 + sin(t * 2.2 + i * .6 + q) * .22 * u + u * (.75 + s.marah * .9), .35 + u * .5 + s.marah * .3); x.rotation.z = q * -.8; }); } };
    },
    laba(g, B, k) {
      const bagian = [], perut = jala(G.manik, B.b, [2.5, 2.9, 2.5]), kep = new T.Group(); perut.rotation.x = PI / 2; kep.add(jala(G.manik, B.a, [2, 1.9, 1.8])); const muka = wajah(kep, { r: .3, jarak: .33, y: .16, z: .78, lid: B.a2, n: 4, warna: k >= 3 ? '#ff4a2a' : null });
      for (const s of [-1, 1]) { const c = tanduk(bGigi, .55, [s * .26, -.55, .8], s * .25 + PI); kep.add(c); } g.add(perut, kep); bagian.push(perut, kep);
      const silang = tulisan('×', B.logam); silang.scale.setScalar(2); g.add(silang); bagian.push(silang);
      const K = []; for (const q of [-1, 1]) for (let j = 0; j < 4; j++) { const r = []; for (let i = 0; i < 6; i++) { const x = jala(G.manik, i === 2 ? B.logam : i % 2 ? B.a2 : B.a, .62 - i * .045); g.add(x); r.push(x); bagian.push(x); } K.push([q, j, r]); }
      const A = V(), C = V(), D = V(), p = V(), p2 = V(), garis = (u, o) => { u < .45 ? o.lerpVectors(A, C, u / .45) : o.lerpVectors(C, D, (u - .45) / .55); return o; };
      return { bagian, muka, mulut: null, tinggi: 3.7, gerak(t, s) { const y = 1.75 + sin(t * 3) * .1; kep.position.set(0, y, .95); kep.rotation.set(-.05 + s.marah * -.15, sin(t * 1.3) * .16, sin(t * 2) * .05); perut.position.set(0, y + 1.05, -.8); silang.position.set(0, y + 1.42, .18); silang.rotation.set(-.12, sin(t) * .2, 0);
        for (const [q, j, r] of K) { const a = -.85 + j * .56, ayun = sin(t * 5 + j * 1.7 + (q > 0 ? PI : 0)), angkat = max(0, ayun) * .3 + (j === 3 ? s.marah * 1.3 : 0); A.set(q * .55, y, .45 + a * .35); C.set(q * 1.75, y + 1.35 + angkat * .4, a * 1.1 + .4); D.set(q * 2.75, .25 + angkat, a * 2 + .4 + ayun * .12); r.forEach((x, i) => { garis((i + .55) / 6, p); garis((i + 1.1) / 6, p2); x.position.copy(p); hadap(x, p, p2); }); } } };
    },
    kepiting(g, B, k) {
      const bagian = [], badan = new T.Group(); badan.add(jala(G.manik, B.a, [3.4, 2.5, 2.5]), jala(G.manik, B.b, [1.7, 3, 1.35])); const m = mulut(badan, { w: .62, h: .26, y: -.28, z: 1.18, gigi: 6 }); g.add(badan); bagian.push(badan); const muka = [];
      const tangkai = [-1, 1].map(s => { const t = new T.Group(); t.add(jala(G.tabung, B.a2, [.1, .8, .1], [0, .3, 0])); const e = mata(.4, B.a2, s * .4, k >= 2 ? '#27e0a0' : null); e.position.y = .85; t.add(e); muka.push(e); g.add(t); bagian.push(t); return [s, t]; });
      const capit = [-1, 1].map(s => { const c = new T.Group(), a = new T.Group(), b = new T.Group(); a.add(jala(G.capit, B.a, 2.1)); a.children[0].rotation.x = PI; b.add(jala(G.capit, B.a2, 2.1)); a.position.y = b.position.y = 0; for (let i = 0; i < 3; i++) { a.add(jala(G.kerucut, bGigi, [.13, .26, .13], [s * (.35 + i * .28), .05, .4])); }
        const poros = new T.Group(); poros.add(a, b); poros.position.x = s * .8; c.add(jala(G.manik, B.logam, .62), poros); c.userData = { a, b }; g.add(c); bagian.push(c); const lengan = [0, 1].map(() => { const x = jala(G.manik, B.b, .62); g.add(x); bagian.push(x); return x; }); return [s, c, lengan]; });
      const kaki = []; for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const r = [0, 1, 2].map(i => { const x = jala(G.manik, i % 2 ? B.b : B.a2, .5 - i * .08); g.add(x); bagian.push(x); return x; }); kaki.push([s, j, r]); }
      return { bagian, muka, mulut: m, tinggi: 3.9, gerak(t, s) { const x = sin(t * 1.5) * .35, y = 1.45 + abs(sin(t * 3)) * .12; badan.position.set(x, y, 0); badan.rotation.z = cos(t * 1.5) * .05; for (const [q, e] of tangkai) { e.position.set(x + q * .5, y + .72, .55); e.rotation.set(sin(t * 2 + q) * .1, 0, q * -.18 + sin(t * 1.7) * .08); }
        for (const [q, c, l] of capit) { const naik = .5 + s.marah * 1.1 + sin(t * 2.4 + q) * .18; c.position.set(x + q * (2.25 + s.marah * .1), y + naik, 1); c.rotation.set(0, q * -.35, q * (.35 + s.marah * .4)); const buka = .22 + max(0, sin(t * 4 + q * 1.2)) * .35 + s.marah * .25; c.userData.a.rotation.z = q * buka; c.userData.b.rotation.z = -q * buka; l.forEach((m2, i) => m2.position.set(x + q * (1.45 + i * .42), y - .1 + naik * (i + 1) * .33, .45 + i * .28)); }
        for (const [q, j, r] of kaki) r.forEach((m2, i) => m2.position.set(x * .6 + q * (1.35 + i * .45), max(.18, y - .25 - i * .52 + max(0, sin(t * 6 + j * 2 + q)) * .16), -.7 + j * .65)); } };
    },
    kembar(g, B, k) {
      const bagian = [], muka = [], D = [-1, 1].map(s => { const a = s < 0 ? B.a : B.b, b = s < 0 ? B.a2 : B.b2, tumpuk = [1.9, 1.6, 1.45].map((r, i) => { const m = jala(G.manik, i % 2 ? b : a, [r, r * 1.05, r]); g.add(m); bagian.push(m); return m; }), kep = new T.Group(); kep.add(jala(G.manik, a, [1.85, 2.2, 1.7])); muka.push(...wajah(kep, { r: .34, jarak: .36, y: .15, z: .72, marah: s < 0 ? .45 : -.3, lid: b })); const m = mulut(kep, { w: .4, h: s < 0 ? .2 : .3, y: -.42, z: .74, gigi: 4 });
        kep.add(tanduk(B.logam, .75, [s * .5, .95, 0], s * -.35)); if (k >= 2) kep.add(tanduk(B.logam, .75, [s * -.4, .95, 0], s * .35)); g.add(kep); bagian.push(kep); const tangan = [0, 1, 2].map(i => { const x = jala(G.manik, i === 2 ? B.logam : b, i === 2 ? .8 : .45); g.add(x); bagian.push(x); return x; }); return { s, tumpuk, kep, tangan, m }; });
      return { bagian, muka, mulut: D[0].m, tinggi: 4.4, gerak(t, s) { for (const d of D) { const q = d.s, f = t * 2.2 + (q > 0 ? PI : 0), loncat = max(0, sin(f)) * .35, miring = sin(t * 1.1 + q) * .1 + q * .05; let y = .55 + loncat; d.tumpuk.forEach((m, i) => { m.position.set(q * 1.35 + miring * i * .6, y, 0); m.rotation.z = -miring * .6; y += .82 - i * .06 + loncat * .12; }); d.kep.position.set(q * 1.35 + miring * 2.2, y + .3, .1); d.kep.rotation.set(sin(f) * .06, q * -.16 + sin(t * .9) * .12, -miring);
          d.tangan.forEach((m, i) => m.position.set(q * (2.25 + i * .38), 1.75 + loncat + i * (.18 + s.marah * .5) + sin(t * 3 + i + q) * .12, .35 + i * .22)); } } };
    },
    bos(g, B, k) {
      const bagian = [], skala = 1 + k * .05, perut = sempoa({ batang: 3, warna: '#' + B.b.color.getHexString(), kayu: ['#5a2410', '#1c2350', '#6d1014', '#0b4b3c', '#24124f'][k], kecil: true }); perut.g.scale.setScalar(.56); g.add(perut.g); bagian.push(perut.g);
      const kep = new T.Group(); kep.add(jala(G.manik, B.a, [2.5, 2.5, 2.2])); const muka = wajah(kep, { r: .4, jarak: .48, y: .16, z: .92, marah: .5, lid: B.a2, warna: ['#ffb21f', '#ff3f86', '#ff3a1f', '#ffd23c', '#29e4ff'][k] }), m = mulut(kep, { w: .72, h: .27, y: -.44, z: .94, gigi: 7 });
      const mah = new T.Group(); mah.position.y = .72; mah.add(jala(G.tabung, B.logam, [.86, .3, .86])); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mah.add(jala(G.kerucut, B.logam, [.2, .62 + (i % 2) * .25 + k * .05, .2], [cos(a) * .74, .4, sin(a) * .74]), jala(G.bolaKecil, B.b, .1, [cos(a) * .86, .02, sin(a) * .86])); } kep.add(mah);
      for (const s of [-1, 1]) kep.add(tanduk(B.logam, 1.05, [s * 1.35, .5, 0], s * -.9)); g.add(kep); bagian.push(kep);
      const L = [-1, 1].map(s => { const r = Array.from({ length: 5 }, (_, i) => { const x = jala(G.manik, i === 4 ? B.a : i % 2 ? B.logam : B.a2, i === 4 ? 1.7 : i === 0 ? .95 : .62); g.add(x); bagian.push(x); return x; }); return [s, r]; }), F = [-1, 1].map(s => { const x = jala(G.manik, B.a2, [1.25, 1.1, 1.4]); g.add(x); bagian.push(x); return [s, x]; });
      const orbit = k >= 3 ? Array.from({ length: 10 }, (_, i) => { const x = jala(G.manik, i % 2 ? B.b : B.logam, .4); g.add(x); bagian.push(x); return x; }) : [];
      return { bagian, muka, mulut: m, tinggi: 5.6 * skala, perut, gerak(t, s, dt) { const y = 2.05 + sin(t * 1.6) * .08; g.scale.setScalar(skala); perut.g.position.set(0, y, 0); perut.g.rotation.set(0, sin(t * .7) * .12, sin(t * 1.6) * .03); perut.gerak(dt); kep.position.set(sin(t * 1.6) * .08, y + 2.35, .15); kep.rotation.set(.06 - s.marah * .12, sin(t * .7) * .24, sin(t * 1.1) * .06);
        for (const [q, r] of L) r.forEach((x, i) => { const u = i / 4, a = s.marah; x.position.set(q * (1.5 + sin(u * PI * .8) * .95 + a * .25), y + 1.1 - u * 1.9 * (1 - a * 1.35) + sin(t * 1.6 + i * .5 + q) * .1 * u, .15 + u * (1.1 + a * .4)); x.rotation.set(sin(t * 2 + i) * .1, 0, q * .2); }); for (const [q, x] of F) x.position.set(q * .75, .36 + max(0, sin(t * 1.6 + (q > 0 ? PI : 0))) * .1, .2);
        orbit.forEach((x, i) => { const a = i / 10 * TAU + t * .8; x.position.set(cos(a) * 3, y + .4 + sin(a * 2 + t) * .45, sin(a) * 2.6); x.rotation.set(a, t, 0); }); } };
    },
    // makhluk kecil untuk Endless
    kecil(g, B, k, r) {
      const bagian = [], kep = new T.Group(), tinggi = 1 + (r % 3) * .35; for (let i = 0; i < r % 3; i++) { const m = jala(G.manik, i % 2 ? B.a2 : B.b, 1.35); m.position.y = .6 + i * .75; g.add(m); bagian.push(m); } const y0 = .75 + (r % 3) * .78;
      kep.add(jala(G.manik, B.a, [1.9, 2, 1.75])); const muka = wajah(kep, { r: .34, jarak: .37, y: .14, z: .74, lid: B.a2, marah: r % 2 ? .45 : -.2 }), m = mulut(kep, { w: .42, h: .2, y: -.38, z: .76, gigi: 4 }); if (r % 4 === 0) kep.add(tanduk(B.logam, .7, [-.45, .85, 0], .4), tanduk(B.logam, .7, [.45, .85, 0], -.4)); else if (r % 4 === 1) kep.add(jala(G.kerucut, B.c, [.4, .8, .4], [0, .95, 0])); else kep.add(jala(G.bola, B.c, .2, [0, .85, 0]));
      g.add(kep); bagian.push(kep); const kaki = [-1, 1].map(s => { const x = jala(G.manik, B.a2, .55); g.add(x); bagian.push(x); return [s, x]; });
      return { bagian, muka, mulut: m, tinggi: tinggi + 1.3, gerak(t) { const h = abs(sin(t * 7)) * .22; kep.position.set(0, y0 + h, 0); kep.rotation.z = sin(t * 7) * .1; bagian.slice(0, r % 3).forEach((x, i) => { x.position.y = .6 + i * .75 + h * .7; }); for (const [s, x] of kaki) x.position.set(s * .5, .22 + max(0, sin(t * 7 + (s > 0 ? PI : 0))) * .25, .25); } };
    },
  };

  function buat(badan, k, r = 0) {
    const p = PALET[k], g = new T.Group(), tua = (h, f) => new T.Color(h).multiplyScalar(f), B = { a: lak(p.a), a2: lak(tua(p.a, .55)), b: lak(p.b), b2: lak(tua(p.b, .6)), c: lak(p.c), logam: logam(p.logam) }, x = TUBUH[badan](g, B, k, r), bahan = Object.values(B);
    const st = { marah: 0 }; x.gerak(0, st, .016); x.bagian.forEach(m => { m.userData.p0 = m.position.clone(); m.userData.dari = V((Math.random() - .5) * 16, 4 + Math.random() * 9, (Math.random() - .5) * 10); });
    let kedip = 2, kilat = 0; const M = { g, badan, bahan, bagian: x.bagian, tinggi: x.tinggi, perut: x.perut, rakit: 0, t: Math.random() * 9, st, warna: p,
      kilat() { kilat = 1; }, sakit: 0,
      gerak(dt, lihat) {
        M.t += dt; const baru = M.rakit < 1; if (baru) { M.rakit = min(1, M.rakit + dt / .75); x.bagian.forEach(m => m.position.copy(m.userData.p0)); } x.gerak(M.t, st, dt);
        if (baru) x.bagian.forEach((m, i) => { const u = min(1, max(0, M.rakit * 1.6 - i / x.bagian.length * .6)), e = (1 - u) ** 3; m.position.addScaledVector(m.userData.dari, e); m.visible = u > 0; });
        kedip -= dt; if (kedip < -.14) kedip = 1.5 + Math.random() * 3; M.sakit = max(0, M.sakit - dt * 3.2); const tutup = kedip < 0 || M.sakit > .25 ? 1.35 : 0;
        for (const m of x.muka || []) { const { biji, lid, marah } = m.userData; lid.rotation.x += (-.42 + tutup + st.marah * .3 - lid.rotation.x) * min(1, dt * 26); lid.rotation.z = marah * (.7 + st.marah * .6); if (lihat) { biji.rotation.y = lihat.x * .35 + sin(M.t * .9) * .12; biji.rotation.x = -lihat.y * .3 + .08; } }
        if (x.mulut) x.mulut.scale.y = 1 + st.marah * .5 + M.sakit * .8 + sin(M.t * 4) * .06; if (kilat > 0) { kilat = max(0, kilat - dt * 7); for (const b of bahan) { b.emissive.setRGB(1, .86, .6); b.emissiveIntensity = kilat * .85; } }
      }, buang() { bahan.forEach(b => b.dispose()); if (x.perut) { const milik = new Set(Object.values(G)); x.perut.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !milik.has(o.geometry)) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } } };
    return M;
  }

  root.MONSTER = { G, V, lak, doff, logam, jala, tulisan, sempoa, buat, PALET };
})(self);
