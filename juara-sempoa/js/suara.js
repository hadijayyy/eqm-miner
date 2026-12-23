// Semua bunyi dibuat dengan WebAudio, tanpa berkas suara. Musik: pola gamelan yang makin cepat kalau beruntun naik.
(function (root) {
  let C = null, busM, busE, derau, jam = 0, langkah = 0, tenaga = 0, target = 0, gaya = 'rumah', nadaDasar = 0; const S = { musik: true, suara: true };
  const NADA = [[0, 2, 5, 7, 9], [0, 3, 5, 7, 10], [0, 2, 4, 7, 9], [0, 1, 5, 7, 8], [0, 2, 3, 7, 10]], hz = n => 220 * 2 ** (n / 12);
  const nada = (i, k = nadaDasar) => { const s = NADA[k]; return s[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5) + [0, -3, 2, -2, -5][k]; };
  function buka() {
    if (!C) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { C = new A({ latencyHint: 'interactive' }); } catch { return; }
      const k = C.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.connect(C.destination); busM = C.createGain(); busE = C.createGain(); busM.gain.value = S.musik ? .34 : 0; busE.gain.value = S.suara ? .8 : 0; busM.connect(k); busE.connect(k);
      derau = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; jam = C.currentTime + .1; setInterval(jadwal, 30); }
    if (C.state !== 'running' && !document.hidden) C.resume().catch(() => {});
  }
  function bunyi(f, t, lama, vol, { tipe = 'sine', ke, bus = busE, serang = .003 } = {}) { const o = C.createOscillator(), g = C.createGain(); o.type = tipe; o.frequency.setValueAtTime(f, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + lama); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + serang); g.gain.exponentialRampToValueAtTime(.0001, t + lama); o.connect(g).connect(bus); o.start(t); o.stop(t + lama + .02); }
  function desis(t, lama, vol, f, { q = 1, tipe = 'bandpass', bus = busE } = {}) { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = derau; b.type = tipe; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + lama); s.connect(b).connect(g).connect(bus); s.start(t, Math.random() * .7, lama + .05); }
  // logam gamelan: nada dasar plus dua nada atas yang tidak bulat
  function logam(f, t, vol, lama = .9, bus = busE) { bunyi(f, t, lama, vol, { bus }); bunyi(f * 2.76, t, lama * .45, vol * .42, { bus }); bunyi(f * 5.4, t, lama * .16, vol * .22, { bus }); }
  const POLA = [[0, 2, 4, 2, 5, 4, 2, 1], [0, 4, 3, 4, 5, 3, 4, 2], [2, 4, 5, 7, 5, 4, 2, 1], [4, 3, 2, 0, 1, 2, 4, 5]];
  function jadwal() {
    if (!C || C.state !== 'running') return; if (jam < C.currentTime - .3) jam = C.currentTime + .05;
    while (jam < C.currentTime + .14) { tenaga += (target - tenaga) * .04; const bos = gaya === 'bos', main = gaya !== 'rumah', bpm = (main ? 104 : 80) + tenaga * 44 + (bos ? 10 : 0), d = 60 / bpm / 4, t = jam, s = langkah % 16, bar = Math.floor(langkah / 16), p = POLA[(bar >> 1) % 4], geser = [0, 0, 3, 1][bar % 4], b = { bus: busM };
      if (S.musik) {
        if (s % 2 === 0) logam(hz(nada(p[s / 2] + geser) + 12), t, main ? .16 : .12, main ? .5 : 1.1, busM); if (main && s % 2 && tenaga > .25) logam(hz(nada(p[(s - 1) / 2] + geser + 5) + 12), t, .05 + tenaga * .05, .22, busM);
        if (s === 0) { bunyi(hz(nada(geser) - 24), t, 2.2, .5, b); bunyi(hz(nada(geser) - 23.9), t, 2.4, .3, b); if (bar % 4 === 0) bunyi(hz(nada(0) - 36), t, 4, .5, b); }
        if (main) { if (s % 8 === 0 || (tenaga > .4 && s % 8 === 6)) bunyi(130, t, .16, .75, { ke: 48, bus: busM }); if (s % 8 === 4) { bunyi(320, t, .09, .34, { ke: 190, bus: busM }); desis(t, .09, .16, 1900, b); } if (s % 4 === 2 || (tenaga > .55 && s % 2)) desis(t, .035, .1, 7800, b); if (s % 4 === 0 || bos) bunyi(hz(nada(geser + (s % 8 === 4 ? 2 : 0)) - 12), t, d * 1.7, bos ? .16 : .13, { tipe: 'triangle', bus: busM }); }
      }
      jam += d; langkah++; }
  }
  const E = {
    ketik: t => { desis(t, .03, .5, 2600, { q: 2 }); bunyi(1150, t, .04, .14, { ke: 700 }); }, hapus: t => desis(t, .04, .35, 1200, { q: 2 }), manik: t => { desis(t, .025, .28, 3300, { q: 3 }); bunyi(1600, t, .03, .07); },
    tekan: t => { bunyi(520, t, .07, .2, { ke: 380, tipe: 'triangle' }); desis(t, .03, .25, 2000); },
    benar: (t, n = 0) => { const i = Math.min(14, n); logam(hz(nada(i % 10) + 12), t, .3, .5); logam(hz(nada((i % 10) + 2) + 12), t + .05, .2, .4); },
    salah: t => { bunyi(170, t, .16, .4, { ke: 105, tipe: 'triangle' }); bunyi(180, t + .02, .16, .2, { ke: 100, tipe: 'square' }); },
    pukul: t => { bunyi(150, t + .2, .22, .9, { ke: 42 }); desis(t + .2, .14, .7, 900); desis(t, .22, .14, 1800, { q: .6 }); }, kritis: t => { bunyi(210, t + .2, .34, 1, { ke: 36 }); desis(t + .2, .28, .8, 1500, { q: .5 }); logam(hz(nada(9) + 12), t + .2, .32, .9); },
    jurus: t => { bunyi(700, t, .4, .3, { ke: 90, tipe: 'sawtooth' }); bunyi(110, t + .42, .6, 1, { ke: 28 }); desis(t + .42, .5, .9, 500, { q: .4 }); logam(hz(nada(0) - 12), t + .42, .5, 1.6); },
    kena: t => { bunyi(95, t + .1, .4, 1, { ke: 30, tipe: 'triangle' }); desis(t + .1, .3, .9, 380, { q: .5 }); bunyi(300, t + .1, .25, .25, { ke: 80, tipe: 'sawtooth' }); }, awas: t => bunyi(880, t, .07, .12, { tipe: 'square' }),
    hitung: t => logam(hz(nada(5)), t, .4, .3), mulai: t => { logam(hz(nada(10)), t, .5, .9); logam(hz(nada(5)), t, .4, .9); }, kilat: t => { bunyi(1500, t, .045, .25, { tipe: 'triangle' }); desis(t, .02, .3, 4000); }, muncul: t => { bunyi(60, t, .7, .7, { ke: 130, tipe: 'triangle' }); desis(t + .5, .3, .5, 700); },
    menang: t => [0, 2, 4, 5, 7, 9, 10].forEach((n, i) => { logam(hz(nada(n) + 12), t + i * .09, .34, i === 6 ? 1.8 : .6); if (i % 3 === 0) bunyi(hz(nada(n) - 12), t + i * .09, .5, .4, { tipe: 'triangle' }); }), kalah: t => [7, 5, 4, 2, 0].forEach((n, i) => bunyi(hz(nada(n)), t + i * .15, .4, .3, { tipe: 'triangle' })),
    bintang: (t, n = 0) => logam(hz(nada(5 + n * 2) + 12), t, .4, 1.1),
  };
  root.SUARA = {
    buka, main(nama, x) { if (C && S.suara && C.state === 'running') E[nama](C.currentTime + .001, x); }, setel(b) { Object.assign(S, b); if (C) { busM.gain.setTargetAtTime(S.musik ? .34 : 0, C.currentTime, .05); busE.gain.setTargetAtTime(S.suara ? .8 : 0, C.currentTime, .02); } },
    musik(g, k = 0) { gaya = g; nadaDasar = k; target = 0; }, tenaga(x) { target = Math.max(0, Math.min(1, x)); }, redam(x) { if (C && S.musik) busM.gain.setTargetAtTime(x ? .1 : .34, C.currentTime, .08); }, status: () => (C ? C.state : 'belum'),
  };
  document.addEventListener('visibilitychange', () => { if (C) document.hidden ? C.suspend().catch(() => {}) : C.resume().catch(() => {}); });
  for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, buka, { passive: true, capture: true });
})(self);
