// Os sons são feitos na hora, sem arquivo nenhum.
let ctx, mestre, mudo = false, carga;

export function ligar() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ctx = new C();
    mestre = ctx.createGain(); mestre.gain.value = mudo ? 0 : 0.5; mestre.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
}
export function calar(sim) { mudo = sim; if (mestre) mestre.gain.value = sim ? 0 : 0.5; }

function nota(freq, dur, { tipo = "sine", vol = 0.3, ate, quando = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + quando, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(mestre); o.start(t); o.stop(t + dur + 0.02);
}
function chiado(dur, { vol = 0.3, freq = 900, quando = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + quando, b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(mestre); s.start(t);
}

export const sons = {
  toque: () => nota(520, 0.09, { tipo: "triangle", ate: 780, vol: 0.2 }),
  entrar: () => { nota(900, 0.6, { ate: 120, vol: 0.22 }); chiado(0.6, { vol: 0.25, freq: 1600 }); },
  fogo: () => chiado(1.1, { vol: 0.45, freq: 700 }),
  pancada: () => { nota(150, 0.25, { tipo: "square", ate: 50, vol: 0.2 }); chiado(0.18, { vol: 0.5, freq: 500 }); },
  subiu: () => [523, 659, 784].forEach((f, i) => nota(f, 0.22, { tipo: "triangle", quando: i * 0.06 })),
  errou: () => nota(220, 0.3, { tipo: "sawtooth", ate: 110, vol: 0.12 }),
  luz: () => { [1046, 1318, 1568, 2093, 2637].forEach((f, i) => nota(f, 0.9 - i * 0.1, { quando: i * 0.05, vol: 0.16 })); chiado(0.5, { vol: 0.15, freq: 5000 }); },
  acertou: () => [523, 659, 784, 1046].forEach((f, i) => nota(f, 0.5, { tipo: "triangle", quando: i * 0.11, vol: 0.25 })),
  rojao: () => {
    nota(280, 0.7, { ate: 1500, vol: 0.07 });
    nota(90, 0.5, { quando: 0.7, ate: 40, vol: 0.5 }); chiado(0.9, { quando: 0.7, vol: 0.5, freq: 1300 });
    for (let i = 0; i < 14; i++) chiado(0.04, { quando: 1.2 + Math.random() * 0.9, vol: 0.2, freq: 6000 });
  },
  // o zumbido que sobe enquanto o dedo segura
  carregar(v) {
    if (!ctx) return;
    if (v === null) { carga?.o.stop(ctx.currentTime + 0.06); carga?.g.gain.setTargetAtTime(0, ctx.currentTime, 0.02); carga = null; return; }
    if (!carga) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; g.gain.value = 0.09; o.connect(g).connect(mestre); o.start(); carga = { o, g };
    }
    carga.o.frequency.setTargetAtTime(140 + v * 620, ctx.currentTime, 0.02);
  },
};
