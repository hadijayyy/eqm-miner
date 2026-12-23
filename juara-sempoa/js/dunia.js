// Mesin 3D: kamera, cahaya, efek, dan adegan. Layar (ui.js) cuma memanggil fungsi di bagian paling bawah.
(function (root) {
  const T = THREE, { V, G, lak, logam, jala, tulisan, sempoa, buat } = MONSTER, { sin, cos, PI, abs, max, min, exp } = Math;
  const acak = (a, b) => a + Math.random() * (b - a), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MUTU = { hemat: { dpr: 1, bayang: 0, pos: false }, sedang: { dpr: 1.4, bayang: 1024, pos: true }, tinggi: { dpr: 2, bayang: 2048, pos: true } }, URUT = ['tinggi', 'sedang', 'hemat'];
  let R, S, K, surya, isi, tepi, komposer, bloom, lensa, siap = false, mutu = 'tinggi', otomatis = true, arena = null, noArena = -1, sem, adegan = '', beku = false, jam = 0, laju = 1, goncang = 0, kilatLayar = 0, monster = null, tamu = [], lari = null, W = 1, H = 1;
  const tepiLayar = { atas: 60, bawah: 300, kanan: 0 }, kamIngin = { p: V(0, 3.4, 13), l: V(0, 2.4, 0) }, kam = { p: V(0, 7, 24), l: V(0, 2.4, 0), dolly: 0 }, tunjuk = { x: 0, y: 0 }, tugas = [];
  const nanti = (d, f) => tugas.push({ d, f });

  // ---------- percikan, serpihan manik, puing, cincin, kertas ----------
  const NP = 520, percik = { i: 0, p: new Float32Array(NP * 3), v: new Float32Array(NP * 3), w: new Float32Array(NP * 3), u: new Float32Array(NP), s: new Float32Array(NP), m: null };
  const NS = 150, serpih = { i: 0, d: Array.from({ length: NS }, () => ({ p: V(), v: V(), r: V(), w: V(), s: 0, u: 0 })), m: null }, NK = 170, kertas = { d: [], m: null };
  const puing = [], cincin = [], peluru = [], O = new T.Object3D(), C = new T.Color(), vA = V(), vB = V();
  function siapkanEfek() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(percik.p, 3)); g.setAttribute('warna', new T.BufferAttribute(percik.w, 3)); g.setAttribute('umur', new T.BufferAttribute(percik.u, 1)); g.setAttribute('besar', new T.BufferAttribute(percik.s, 1));
    percik.m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 900 } }, vertexShader: 'attribute vec3 warna;attribute float umur,besar;varying vec4 c;uniform float k;void main(){vec4 q=modelViewMatrix*vec4(position,1.);c=vec4(warna,clamp(umur*2.2,0.,1.));gl_PointSize=umur<=0.?0.:besar*k*(.35+umur*.65)/-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec4 c;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,r);gl_FragColor=vec4(c.rgb*(1.+a),a*c.a);}' })); percik.m.frustumCulled = false; S.add(percik.m);
    serpih.m = new T.InstancedMesh(G.manikKecil, lak('#ffffff'), NS); serpih.m.frustumCulled = false; serpih.m.castShadow = true; for (let i = 0; i < NS; i++) { O.scale.setScalar(0); O.updateMatrix(); serpih.m.setMatrixAt(i, O.matrix); serpih.m.setColorAt(i, C.set('#fff')); } S.add(serpih.m);
    kertas.m = new T.InstancedMesh(new T.PlaneGeometry(.2, .3), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .6 }), NK); kertas.m.frustumCulled = false; for (let i = 0; i < NK; i++) { kertas.d.push({ p: V(0, -50, 0), v: V(), r: V(), w: V(), u: 0 }); O.updateMatrix(); kertas.m.setMatrixAt(i, O.matrix); kertas.m.setColorAt(i, C.set(['#e2341d', '#ffd23c', '#fff6e2', '#2b78e4', '#27a35a', '#ff3f86'][i % 6])); } kertas.m.visible = false; S.add(kertas.m);
  }
  function semburPercik(p, n, warna, kuat = 6, besar = .2) { C.set(warna); for (let k = 0; k < n; k++) { const i = percik.i = (percik.i + 1) % NP; percik.p.set([p.x, p.y, p.z], i * 3); vA.set(acak(-1, 1), acak(-.7, 1), acak(-.6, 1)).normalize().multiplyScalar(acak(.35, 1) * kuat); percik.v.set([vA.x, vA.y, vA.z], i * 3); const t = acak(1, 2.6); percik.w.set([C.r * t, C.g * t, C.b * t], i * 3); percik.u[i] = acak(.5, 1); percik.s[i] = besar * acak(.5, 1.3); } }
  function semburManik(p, n, warna, kuat = 6) { for (let k = 0; k < n; k++) { const i = serpih.i = (serpih.i + 1) % NS, d = serpih.d[i]; d.p.copy(p); d.v.set(acak(-1, 1) * kuat, acak(.4, 1.3) * kuat, acak(-.3, 1) * kuat); d.w.set(acak(-9, 9), acak(-9, 9), acak(-9, 9)); d.s = acak(.16, .36); d.u = acak(1, 1.7); serpih.m.setColorAt(i, C.set(warna[k % warna.length])); } serpih.m.instanceColor.needsUpdate = true; }
  const bahanCincin = warna => new T.MeshBasicMaterial({ color: new T.Color(warna).multiplyScalar(1.1), transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), geoCincin = new T.RingGeometry(.93, 1, 56);
  function buatCincin(p, warna, besar = 4) { const m = new T.Mesh(geoCincin, bahanCincin(warna)); m.position.copy(p); m.lookAt(K.position); S.add(m); cincin.push({ m, u: 0, besar }); }
  function lepasPuing(o, v, umur = 1.6) { S.attach(o); puing.push({ o, v, w: V(acak(-7, 7), acak(-7, 7), acak(-7, 7)), u: umur, s: o.scale.clone(), umur }); }
  const lantai = p => (Math.hypot(p.x, p.z) < 5.6 || (lari && abs(p.x) < 2.8) ? .14 : -.85);
  function gerakEfek(dt) {
    for (let i = 0; i < NP; i++) if (percik.u[i] > 0) { percik.u[i] -= dt * 1.7; const j = i * 3; percik.v[j + 1] -= 9 * dt; for (let k = 0; k < 3; k++) { percik.v[j + k] *= 1 - 1.8 * dt; percik.p[j + k] += percik.v[j + k] * dt; } } for (const a of ['position', 'warna', 'umur', 'besar']) percik.m.geometry.attributes[a].needsUpdate = true;
    serpih.d.forEach((d, i) => { if (d.u <= 0 && d.s === 0) return; d.u -= dt; d.v.y -= 20 * dt; d.p.addScaledVector(d.v, dt); const y = lantai(d.p); if (d.p.y < y && d.v.y < 0) { d.p.y = y; d.v.y *= -.45; d.v.x *= .72; d.v.z *= .72; d.w.multiplyScalar(.6); } d.r.addScaledVector(d.w, dt); O.position.copy(d.p); O.rotation.set(d.r.x, d.r.y, d.r.z); O.scale.setScalar(d.s * min(1, max(0, d.u) * 3)); if (d.u <= 0) d.s = 0; O.updateMatrix(); serpih.m.setMatrixAt(i, O.matrix); }); serpih.m.instanceMatrix.needsUpdate = true;
    if (kertas.m.visible) { let ada = false; kertas.d.forEach((d, i) => { if (d.u <= 0) return; ada = true; d.u -= dt; d.v.y = max(-2.4, d.v.y - 9 * dt); d.v.x *= 1 - 1.4 * dt; d.v.z *= 1 - 1.4 * dt; d.p.addScaledVector(d.v, dt); d.p.x += sin(jam * 3 + i) * dt * .8; d.r.addScaledVector(d.w, dt); O.position.copy(d.p); O.rotation.set(d.r.x, d.r.y, d.r.z); O.scale.setScalar(min(1, d.u * 2)); O.updateMatrix(); kertas.m.setMatrixAt(i, O.matrix); }); kertas.m.instanceMatrix.needsUpdate = true; kertas.m.visible = ada; }
    for (let i = puing.length; i--;) { const q = puing[i]; q.u -= dt; q.v.y -= 19 * dt; q.o.position.addScaledVector(q.v, dt); const y = lantai(q.o.position) + .25; if (q.o.position.y < y && q.v.y < 0) { q.o.position.y = y; q.v.y *= -.42; q.v.x *= .74; q.v.z *= .74; q.w.multiplyScalar(.65); } q.o.rotation.x += q.w.x * dt; q.o.rotation.z += q.w.z * dt; q.o.scale.copy(q.s).multiplyScalar(min(1, max(.001, q.u) * 2.6)); if (q.u <= 0) { q.o.removeFromParent(); puing.splice(i, 1); } }
    for (let i = cincin.length; i--;) { const c = cincin[i]; c.u += dt * 2.9; c.m.scale.setScalar(.3 + c.besar * (1 - (1 - min(1, c.u)) ** 3)); c.m.material.opacity = max(0, 1 - c.u) ** 2 * .7; if (c.u >= 1) { c.m.removeFromParent(); c.m.material.dispose(); cincin.splice(i, 1); } }
    for (let i = peluru.length; i--;) { const q = peluru[i]; q.u += dt / q.lama; const u = min(1, q.u), e = u * u * (1.6 - .6 * u), t = q.sasaran(); q.g.position.lerpVectors(q.asal, t, e); q.g.position.y += sin(u * PI) * q.lengkung; q.g.rotation.set(sin(u * PI) * -.5, q.putar * u * PI * 2, 0); q.g.scale.setScalar(q.besar * (.55 + u * .45)); if (!tenang && Math.random() < .9) semburPercik(q.g.position, 2, q.warna, 1.1, .16); if (q.u >= 1) { peluru.splice(i, 1); q.kena(q.g.position.clone(), q.g); } }
  }
  function hujanKertas(asal = V(0, 5, 1), n = NK) { kertas.m.visible = true; for (let i = 0; i < n; i++) { const d = kertas.d[i]; d.p.set(asal.x + acak(-3, 3), asal.y + acak(-1, 1.5), asal.z + acak(-2, 2)); d.v.set(acak(-6, 6), acak(3, 11), acak(-4, 5)); d.r.set(acak(0, 6), acak(0, 6), 0); d.w.set(acak(-7, 7), acak(-7, 7), acak(-4, 4)); d.u = acak(2.2, 4.2); } }

  // ---------- arena dan kamera ----------
  let pantul = null, sinar = null;
  function pasangArena(k) {
    if (noArena === k) return; const lama = arena; noArena = k; arena = ARENA.buat(k); S.add(arena.g); if (lama) { lama.g.removeFromParent(); lama.buang(); }
    const [w, a, b] = arena.kabut; S.fog = new T.Fog(w, a, b); const [sw, si, sp] = arena.surya; surya.color.set(sw); surya.intensity = si; surya.position.set(...sp); isi.color.set(arena.isi[0]); isi.groundColor.set(arena.isi[1]); isi.intensity = arena.isi[2]; tepi.color.set(arena.tepi[0]); tepi.intensity = arena.tepi[1] * .55; R.toneMappingExposure = arena.paparan;
    // pantulan: ruang kecil berisi warna arena dan tiga lampu kotak
    const p = pantul || (pantul = new T.PMREMGenerator(R)), e = new T.Scene(), kotak = (c, s, x, r) => { const m = new T.Mesh(new T.PlaneGeometry(...s), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(...x); m.lookAt(0, 0, 0); e.add(m); };
    const bola = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: new T.Color(arena.isi[0]) }, b: { value: new T.Color(w) }, c: { value: new T.Color(arena.isi[1]) } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 a,b,c;void main(){gl_FragColor=vec4((d.y>0.?mix(b,a,d.y):mix(b,c,-d.y*1.4))*.34,1.);}' })); e.add(bola);
    kotak(new T.Color(sw).multiplyScalar(6), [5, 3], [6, 10, 6]); kotak(new T.Color('#fff').multiplyScalar(3), [2.2, 9], [-10, 4, 5]); kotak(new T.Color(arena.tepi[0]).multiplyScalar(4), [7, 3], [0, 5, -11]); const baru = p.fromScene(e, .035); S.environment = baru.texture; if (sinar) sinar.dispose(); sinar = baru; e.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
  }
  // Kamera dimundurkan sampai bidang (lebar x tinggi) muat di bagian layar yang tidak tertutup tombol.
  function bingkai({ l, sudut = .1, putar = 0, lebar, tinggi }) {
    const vf = max(.2, (H - tepiLayar.atas - tepiLayar.bawah) / H), t = Math.tan(K.fov * PI / 360), d = max(tinggi / (2 * t * vf), lebar / (2 * t * max(.2, (W - tepiLayar.kanan) / H))); kamIngin.l.set(...l); kamIngin.p.set(l[0] + sin(putar) * cos(sudut) * d, l[1] + sin(sudut) * d, l[2] + cos(putar) * cos(sudut) * d);
    K.setViewOffset(W, H, tepiLayar.kanan / 2, H / 2 - (tepiLayar.atas + H - tepiLayar.bawah) / 2, W, H);
  }
  const BINGKAI = { rumah: () => ({ l: [0, 2.6, 0], sudut: .12, putar: sin(jam * .22) * .22, lebar: 9.4, tinggi: 6.4 }), duel: () => ({ l: [0, monster && monster.badan === 'bos' ? monster.tinggi * .5 : 2.5, 0], sudut: .1, putar: sin(jam * .3) * .07, lebar: monster ? { kepiting: 9.2, laba: 7.6, kembar: 7.8, bos: 7.8 }[monster.badan] || 7 : 7, tinggi: monster && monster.badan === 'bos' ? monster.tinggi + 1.1 : 5.9 }), lari: () => ({ l: [0, 1.7, -1], sudut: .3, putar: 0, lebar: 6.4, tinggi: 7 }), latih: () => ({ l: [0, 2.75, 0], sudut: .06, putar: sin(jam * .4) * .1, lebar: 9.2, tinggi: 6.2 }) };
  function ukur() { const c = R.domElement.parentElement; W = max(1, c.clientWidth); H = max(1, c.clientHeight); const m = MUTU[mutu], d = min(devicePixelRatio || 1, m.dpr); R.setPixelRatio(d); R.setSize(W, H, false); if (komposer) { komposer.setPixelRatio(d); komposer.setSize(W, H); } K.aspect = W / H; K.updateProjectionMatrix(); percik.m.material.uniforms.k.value = H * d * .9; }
  function pasangMutu(m) { mutu = m; const q = MUTU[m], ganti = surya.castShadow !== !!q.bayang; R.shadowMap.enabled = !!q.bayang; surya.castShadow = !!q.bayang; if (q.bayang) { surya.shadow.mapSize.set(q.bayang, q.bayang); if (surya.shadow.map) { surya.shadow.map.dispose(); surya.shadow.map = null; } } if (ganti) S.traverse(o => { for (const b of [].concat(o.material || [])) b.needsUpdate = true; });
    if (q.pos && !komposer) { komposer = new T.EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })); komposer.addPass(new T.RenderPass(S, K)); bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), .26, .5, 1.25); komposer.addPass(bloom); lensa = new T.ShaderPass({ uniforms: { tDiffuse: { value: null }, pukul: { value: 0 }, merah: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D tDiffuse;uniform float pukul,merah;void main(){vec2 d=u-.5;float r=dot(d,d);vec2 o=d*r*pukul*.09;vec3 c=vec3(texture2D(tDiffuse,u-o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u+o).b);c*=1.-r*.62;c=mix(c,vec3(1.1,.06,.03),merah*smoothstep(.06,.55,r)*.85);gl_FragColor=vec4(c,1.);}' }); komposer.addPass(lensa); komposer.addPass(new T.OutputPass()); } ukur(); }

  // ---------- putaran utama ----------
  let akhir = 0, jumlah = 0, total = 0;
  function bingkaiBaru(t) {
    requestAnimationFrame(bingkaiBaru); if (beku || document.hidden) { akhir = t; return; } const nyata = min(.05, (t - akhir) / 1000 || .016); if (otomatis && akhir && t - akhir < 400) { total += t - akhir; if (++jumlah >= 80) { const r = total / jumlah, i = URUT.indexOf(mutu); if (r > 27 && i < 2) pasangMutu(URUT[i + 1]); jumlah = total = 0; } } akhir = t; langkah(nyata); gambar();
  }
  function gambar() { if (MUTU[mutu].pos) komposer.render(); else R.render(S, K); }
  function langkah(nyata) {
    laju += (1 - laju) * min(1, nyata * 3.2); const dt = nyata * laju; jam += nyata; for (let i = tugas.length; i--;) if ((tugas[i].d -= nyata) <= 0) tugas.splice(i, 1)[0].f();
    if (arena) arena.tick(jam, dt); if (sem) sem.gerak(min(dt, .033)); gerakEfek(dt); if (monster) gerakMonster(monster, dt); for (const m of tamu) m.gerak(dt, tunjuk); if (lari) gerakLari(dt);
    bingkai((BINGKAI[adegan] || BINGKAI.rumah)()); const q = 1 - exp(-nyata * 4.2); kam.p.lerp(kamIngin.p, q); kam.l.lerp(kamIngin.l, q); goncang = max(0, goncang - nyata * 2.1); const g = tenang ? 0 : goncang * goncang; kam.dolly *= 1 - min(1, nyata * 6);
    K.position.copy(kam.p).addScaledVector(vA.copy(kam.l).sub(kam.p).normalize(), kam.dolly); K.position.x += sin(jam * 61) * g * .5; K.position.y += sin(jam * 53 + 1) * g * .42; K.lookAt(kam.l); K.rotation.z += sin(jam * 47) * g * .035;
    kilatLayar = max(0, kilatLayar - nyata * 2.2); if (lensa) { lensa.uniforms.pukul.value = g * 5 + abs(kam.dolly) * .5; lensa.uniforms.merah.value = kilatLayar; }
  }
  function gerakMonster(m, dt) { m.gerak(dt, tunjuk); const p = m.pegas; p.v += (-p.x * 260 - p.v * 15) * dt; p.x += p.v * dt; p.zv += (-p.z * 120 - p.zv * 13) * dt; p.z += p.zv * dt; if (p.maju > 0) { p.maju -= dt / .5; const u = 1 - max(0, p.maju); m.poros.position.z = sin(min(1, u * 1.15) * PI) * 3.4; m.poros.rotation.x = sin(u * PI) * .3; } else m.poros.rotation.x *= .85; m.poros.position.z += (p.z - (p.maju > 0 ? 0 : m.poros.position.z)) * (p.maju > 0 ? 0 : 1); m.poros.scale.set(1 + p.x * .5, 1 - p.x * .7, 1 + p.x * .5); }
  const beriPegas = m => { m.poros = new T.Group(); m.poros.add(m.g); m.pegas = { x: 0, v: 0, z: 0, zv: 0, maju: 0 }; S.add(m.poros); return m; };
  function hapusMonster(m) { if (!m) return; m.poros.removeFromParent(); m.buang(); }
  const kepala = m => V(m.poros.position.x, m.tinggi * .62 * m.poros.scale.x, m.poros.position.z + .7);
  function hancurkan(m, kuat = 7) { const p = m.warna, c = kepala(m); for (const b of m.bagian) { if (!b.visible) continue; b.getWorldPosition(vB); const a = vB.clone().sub(vA.set(m.poros.position.x, 1.4, m.poros.position.z)).normalize(); lepasPuing(b, V(a.x * kuat * acak(.5, 1.2) + acak(-2, 2), abs(a.y) * kuat * .8 + acak(3, 8), a.z * kuat * .8 + acak(-1, 4)), acak(1.2, 2.1)); } semburPercik(c, 90, p.logam, 13, .3); semburManik(c, 26, [p.a, p.b, p.c], 8); m.poros.removeFromParent(); nanti(2.6, () => m.buang()); }
  const emas = () => new T.MeshStandardMaterial({ color: '#ffd36b', emissive: '#ff8a1a', emissiveIntensity: .75, metalness: .55, roughness: .25 });
  function tembak(teks, sasaran, { besar = 1.5, warna = '#ffb648', kena }) { const b = emas(), g = tulisan(teks, b); g.children.forEach(m => { m.castShadow = true; }); const asal = V(acak(-.5, .5), -.2, 0).add(kam.l).addScaledVector(vA.copy(kam.p).sub(kam.l).normalize(), min(7, kam.p.distanceTo(kam.l) * .55)); asal.y -= 2.4; g.position.copy(asal); S.add(g); peluru.push({ g, asal, sasaran, u: 0, lama: .24, lengkung: .9, putar: Math.random() < .5 ? 1 : -1, besar, warna, kena: (p, x) => { [...x.children].forEach(m => lepasPuing(m, V(acak(-6, 6), acak(4, 9), acak(1, 6)), .8)); x.removeFromParent(); nanti(1.6, () => b.dispose()); kena(p); } }); }

  function gerakLari(dt) { for (const [i, m] of lari.antre.entries()) { const z = i === 0 ? lari.z : min(m.z, lari.z - i * 4.2); m.z += ((i === 0 ? lari.z : max(-23, lari.z - i * 4.2)) - m.z) * min(1, dt * (i === 0 ? 14 : 7)); m.poros.position.set(m.x * (i === 0 ? .4 : 1), 0, m.z); m.gerak(dt, null); m.st.marah = i === 0 ? lari.dekat : 0; m.poros.scale.setScalar(1.12); } }
  function tambahPelari() { const m = beriPegas(buat('kecil', lari.k, Math.floor(Math.random() * 12))); m.rakit = 1; m.x = acak(-1, 1); m.z = lari.antre.length ? min(-19, lari.antre[lari.antre.length - 1].z - 4.2) : -13; m.bagian.forEach(b => b.position.copy(b.userData.p0)); lari.antre.push(m); }

  const aman = f => (...a) => (siap ? f(...a) : undefined);
  root.DUNIA = {
    mulai(kanvas, pilihan = 'auto') {
      try { R = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' }); } catch { return false; }
      R.toneMapping = T.NeutralToneMapping; R.shadowMap.type = T.PCFShadowMap; S = new T.Scene(); K = new T.PerspectiveCamera(34, 1, .1, 260); surya = new T.DirectionalLight('#fff', 3); Object.assign(surya.shadow.camera, { left: -8, right: 8, top: 9, bottom: -7, near: 1, far: 34 }); surya.shadow.bias = -.0006; surya.shadow.normalBias = .03; surya.shadow.radius = 4; isi = new T.HemisphereLight('#fff', '#444', 1); tepi = new T.DirectionalLight('#fff', 2); tepi.position.set(-3, 5, -9); S.add(surya, isi, tepi);
      siapkanEfek(); otomatis = pilihan === 'auto'; // bahan yang sering dibuat dan dibuang: satu contoh selalu ada di adegan supaya shadernya tidak disusun ulang di tengah permainan
      for (const b of [emas(), bahanCincin('#fff'), new T.MeshBasicMaterial({ color: '#fff' })]) { const m = new T.Mesh(G.bolaKecil, b); m.scale.setScalar(.001); m.position.y = -3; m.frustumCulled = false; m.castShadow = true; S.add(m); } sem = sempoa({ batang: 7, warna: '#f0cf96', kayu: '#4a2112' }); S.add(sem.g); siap = true; pasangMutu(otomatis ? (matchMedia('(pointer: coarse)').matches ? 'sedang' : 'tinggi') : pilihan); addEventListener('resize', ukur); new ResizeObserver(ukur).observe(kanvas.parentElement);
      addEventListener('pointermove', e => { tunjuk.x = e.clientX / W * 2 - 1; tunjuk.y = 1 - e.clientY / H * 2; }); requestAnimationFrame(bingkaiBaru); return true;
    },
    mutu: aman(m => { otomatis = m === 'auto'; pasangMutu(otomatis ? 'tinggi' : m); }), mutuSekarang: () => mutu, beku: x => { beku = x; }, arena: aman(pasangArena),
    tepi: aman((atas, bawah, kanan = 0) => { Object.assign(tepiLayar, { atas, bawah, kanan }); }), sempoaBunyi: f => { if (sem) sem.onKlik = f; },
    // Adegan: rumah (menu), duel (story), lari (endless), latih (timer, ujian, harian)
    adegan: aman((nama, k = 0) => {
      adegan = nama; hapusMonster(monster); monster = null; tamu.forEach(hapusMonster); tamu = []; if (lari) { lari.antre.forEach(hapusMonster); lari.jalan.removeFromParent(); lari = null; } tugas.length = 0; laju = 1; pasangArena(k); sem.g.visible = nama !== 'lari';
      if (nama === 'rumah') { sem.g.position.set(0, 3.05, 0); sem.g.scale.setScalar(.92); [['ular', -3.5, 2.3, .45, .52], ['hantu', 3.6, 2.2, -.4, .47]].forEach(([b, x, z, r, s]) => { const m = beriPegas(buat(b, k)); m.poros.position.set(x, 0, z); m.poros.rotation.y = r; m.poros.scale.setScalar(s); tamu.push(m); }); }
      if (nama === 'duel') { sem.g.position.set(0, 3.7, -4.3); sem.g.scale.setScalar(1.06); }
      if (nama === 'latih') { sem.g.position.set(0, 2.95, 0); sem.g.scale.setScalar(.98); }
      if (nama === 'lari') { const j = new T.Group(), n = 26; for (let i = 0; i < n; i++) j.add(jala(G.kotak, MONSTER.doff(i % 2 ? '#c98a4b' : '#b87639'), [5.4, .34, 1.08], [0, -.11, 3 - i * 1.12])); for (const s of [-1, 1]) for (let i = 0; i < 13; i++) j.add(jala(G.manik, lak(MONSTER.PALET[k].a), .7, [s * 2.9, .1, 3 - i * 2.24])); S.add(j); lari = { k, antre: [], z: -13, awal: -13, dekat: 0, jalan: j }; for (let i = 0; i < 5; i++) tambahPelari(); }
    }),
    angka: aman(n => sem.angka(n)), digit: aman((i, d) => sem.digit(i, d)), baca: aman(() => sem.baca()), batang: 7,
    ketukSempoa: aman((x, y) => { const r = new T.Raycaster(); r.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), K); const h = r.intersectObject(sem.M)[0]; return h ? sem.ketuk(h.instanceId) : null; }),
    // ---- duel
    lawan: aman((badan, k) => { hapusMonster(monster); monster = beriPegas(buat(badan, k)); goncang = max(goncang, .35); nanti(.62, () => { goncang = max(goncang, .5); buatCincin(V(0, .3, 1.5), monster.warna.logam, 5); }); }),
    marah: aman(x => { if (monster) monster.st.marah += (max(0, (x - .45) / .55) - monster.st.marah) * .12; }),
    darah: aman(n => { if (monster && monster.perut) monster.perut.angka(n); }),
    pukul: aman((teks, { kritis, jurus, mati, luka = 10 }) => {
      const m = monster; if (!m) return; const p = m.warna;
      tembak(teks, () => kepala(m), { besar: 1.25 + min(.9, luka / 28), warna: kritis ? '#ffe08a' : '#ff9a3c', kena: x => {
        m.kilat(); m.sakit = 1; m.pegas.v += 5 + luka * .16; m.pegas.zv -= 7 + luka * .2; semburPercik(x, kritis ? 60 : 28, kritis ? '#ffe9a8' : '#ff9a3c', kritis ? 11 : 7, .24); semburManik(x, kritis ? 9 : 4, [p.a, p.b, p.logam], 6); buatCincin(x, kritis ? '#ffe08a' : '#ff8a4a', kritis ? 4.4 : 2.7); goncang = min(1, goncang + (kritis ? .5 : .32)); kam.dolly = kritis ? .9 : .45; if (kritis) laju = .3;
        if (mati) { hancurkan(m); if (monster === m) monster = null; laju = .16; goncang = 1; kam.dolly = 2; hujanKertas(); buatCincin(x, '#fff0c0', 9); }
      } });
      if (jurus && !mati) { const b = lak(p.logam === '#e8b545' ? '#e2341d' : '#ffcf4a'), o = jala(G.manik, b, 4.4, [0, 15, .2]); S.add(o); let u = 0; const jatuh = () => { u += .016; o.position.y = 15 - 15 * min(1, u / .3) ** 2 + m.tinggi * .8; if (u < .3) nanti(0, jatuh); else { goncang = 1; m.kilat(); m.sakit = 1; m.pegas.v += 14; semburPercik(o.position, 80, '#ffd36b', 12, .3); buatCincin(V(0, .4, 1), '#ffd36b', 8); lepasPuing(o, V(acak(-4, 4), 9, 5), 1.3); nanti(2, () => b.dispose()); } }; nanti(.2, jatuh); }
    }),
    serang: aman(() => { if (monster) monster.pegas.maju = 1; nanti(tenang ? 0 : .2, () => { goncang = 1; kilatLayar = .95; kam.dolly = -1.4; }); }),
    menang: aman(() => { hujanKertas(); }),
    // ---- endless
    lariMaju: aman(f => { if (!lari) return; lari.dekat = max(0, (f - .5) * 2); lari.z = lari.awal + (3.4 - lari.awal) * f; }),
    lariHancur: aman((teks, cepat) => { if (!lari) return; const m = lari.antre.shift(); lari.awal = lari.z = min(-9, lari.antre[0].z); tambahPelari(); const z = m.z; S.add(m.poros); const t = () => V(m.poros.position.x, m.tinggi * .6, m.poros.position.z); tembak(teks, t, { besar: 1.1, warna: cepat ? '#ffe08a' : '#ff9a3c', kena: x => { m.poros.position.z = z; hancurkan(m, 5); buatCincin(x, '#ffb05a', 3); goncang = min(1, goncang + .34); if (cepat) kam.dolly = .6; } }); }),
    lariKena: aman(() => { if (!lari) return; const m = lari.antre.shift(); lari.awal = lari.z = min(-9, lari.antre[0].z); tambahPelari(); hancurkan(m, 9); goncang = 1; kilatLayar = 1; kam.dolly = -1; }),
    lariArena: aman(k => { if (lari && k !== noArena) { pasangArena(k); lari.k = k; kilatLayar = 0; hujanKertas(V(0, 5, -4)); } }),
    // ---- latihan
    benar: aman((teks, n, cepat) => { const x = 3 - min(6, String(n).length - 1), p = V(x * 1.16 * .98, 2.6, .5); tembak(teks, () => p, { besar: 1, warna: cepat ? '#ffe08a' : '#ff9a3c', kena: y => { sem.angka(n); semburPercik(y, cepat ? 34 : 18, '#ffc35a', 6, .2); buatCincin(y, '#ffb05a', 2); goncang = min(.6, goncang + .16); if (n % 10 === 0) { hujanKertas(V(0, 5, 1), 80); goncang = .7; } } }); }),
    maju: aman(d => { for (let i = 0; i < d * 60; i++) langkah(1 / 60); }), // untuk uji: majukan adegan tanpa menggambar
    info: aman(() => ({ program: R.info.programs.length, geometri: R.info.memory.geometries, tekstur: R.info.memory.textures, gambar: R.info.render.calls, segitiga: R.info.render.triangles })), gambar: aman(gambar),
    goyang: aman(x => { goncang = max(goncang, x); }), siap: () => siap,
  };
})(self);
