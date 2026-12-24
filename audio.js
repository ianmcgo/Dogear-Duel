const Sound = (() => {
  const LOOPS = { battle: [6.3158, 56.8421], boss: [6, 54], title: [0, 53.3333] };
  let ctx, music, sfx, noise, now = null, want = null, vol = { music: .55, sfx: .8 };
  const buf = {};
  function wake() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      ctx = new A();
      music = ctx.createGain(); sfx = ctx.createGain();
      const comp = ctx.createDynamicsCompressor();
      music.connect(comp); sfx.connect(comp); comp.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      volume(vol);
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
    if (want && (!now || now.name !== want)) play(want);
  }
  function volume(v) {
    vol = { ...vol, ...v };
    if (!ctx) return;
    music.gain.setTargetAtTime(vol.music * .8, ctx.currentTime, .05);
    sfx.gain.setTargetAtTime(vol.sfx, ctx.currentTime, .05);
  }
  const get = n => buf[n] || (buf[n] = fetch(`audio/${n}.mp3`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)));
  async function play(name) {
    want = name;
    if (!ctx) return;
    if (now && now.name === name && LOOPS[name]) return;
    const old = now;
    now = { name };
    const me = now;
    if (old && old.gain) { old.gain.gain.setTargetAtTime(0, ctx.currentTime, .18); old.src.stop(ctx.currentTime + 1.2); }
    if (!name) return;
    try {
      const b = await get(name);
      if (now !== me) return;
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = b;
      if (LOOPS[name]) { src.loop = true; src.loopStart = LOOPS[name][0] + .4; src.loopEnd = LOOPS[name][1] + .4; }
      src.connect(gain).connect(music);
      src.start();
      me.src = src; me.gain = gain;
    } catch (e) { delete buf[name]; }
  }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

  function hiss({ t = 0, d = .1, f = 2000, to = f, q = 1, g = .3, type = 'bandpass', a = .004 }) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), v = ctx.createGain(), T = ctx.currentTime + t;
    s.buffer = noise; s.loop = true;
    fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, T); fl.frequency.exponentialRampToValueAtTime(Math.max(30, to), T + d);
    v.gain.setValueAtTime(.0001, T); v.gain.linearRampToValueAtTime(g, T + a); v.gain.exponentialRampToValueAtTime(.0001, T + d);
    s.connect(fl).connect(v).connect(sfx); s.start(T, Math.random() * .8); s.stop(T + d + .02);
  }
  function tone({ t = 0, d = .2, f = 440, to = f, g = .2, type = 'sine', a = .004 }) {
    const o = ctx.createOscillator(), v = ctx.createGain(), T = ctx.currentTime + t;
    o.type = type;
    o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), T + d);
    v.gain.setValueAtTime(.0001, T); v.gain.linearRampToValueAtTime(g, T + a); v.gain.exponentialRampToValueAtTime(.0001, T + d);
    o.connect(v).connect(sfx); o.start(T); o.stop(T + d + .02);
  }
  const vary = () => .94 + Math.random() * .12;
  const FX = {
    tick: () => { hiss({ d: .035, f: 3800, q: 2, g: .16 }); },
    pick: () => { const p = vary(); hiss({ d: .09, f: 1800, to: 4200, g: .22 }); tone({ d: .07, f: 520 * p, to: 700 * p, g: .06, type: 'triangle' }); },
    flip: () => { hiss({ d: .14, f: 900, to: 5200, g: .32, q: .8 }); hiss({ t: .11, d: .05, f: 2600, g: .34 }); },
    pop: () => { const p = vary(); for (let i = 0; i < 5; i++) hiss({ t: i * .035, d: .05, f: 1400 + i * 500, g: .22, q: 1.5 }); tone({ t: .12, d: .16, f: 170 * p, to: 340 * p, g: .26, type: 'triangle' }); hiss({ t: .2, d: .1, f: 700, g: .28 }); },
    fold: () => { hiss({ d: .26, f: 4200, to: 500, g: .22, q: .7 }); },
    clean: () => { const p = vary(); hiss({ d: .06, f: 3200, g: .5, q: .7 }); hiss({ t: .025, d: .16, f: 900, to: 260, g: .6, q: .8 }); tone({ d: .2, f: 210 * p, to: 58, g: .55, type: 'triangle' }); hiss({ t: .07, d: .12, f: 5200, to: 1800, g: .16 }); },
    clash: () => { const p = vary(); hiss({ d: .05, f: 5000, g: .4 }); tone({ d: .18, f: 640 * p, to: 420, g: .14, type: 'square' }); tone({ d: .14, f: 150, to: 70, g: .36, type: 'triangle' }); },
    guard: () => { const p = vary(); tone({ d: .3, f: 392 * p, g: .2, type: 'triangle' }); tone({ d: .22, f: 1063 * p, g: .1 }); hiss({ d: .07, f: 1200, g: .42, q: 1.4 }); tone({ d: .09, f: 120, to: 80, g: .4 }); },
    big: () => { FX.clean(); tone({ t: .02, d: .5, f: 95, to: 32, g: .7 }); hiss({ t: .04, d: .4, f: 1600, to: 200, g: .35, q: .5 }); },
    heal: () => { [659, 784, 1047].forEach((f, i) => tone({ t: i * .07, d: .3, f, g: .13, type: 'triangle' })); },
    ink: () => { const p = vary(); tone({ d: .11, f: 900 * p, to: 380 * p, g: .18 }); tone({ t: .07, d: .1, f: 520 * p, to: 780 * p, g: .1 }); },
    burst: () => { hiss({ d: .5, f: 300, to: 6500, g: .3, q: .9, a: .3 }); [262, 330, 392, 523].forEach((f, i) => tone({ t: .06 * i, d: .5, f, to: f * 1.01, g: .1, type: 'sawtooth' })); tone({ t: .42, d: .4, f: 120, to: 50, g: .5, type: 'triangle' }); },
    bad: () => { tone({ d: .22, f: 330, to: 220, g: .16, type: 'triangle' }); tone({ t: .12, d: .26, f: 247, to: 165, g: .16, type: 'triangle' }); },
    good: () => { tone({ d: .14, f: 523, g: .13, type: 'triangle' }); tone({ t: .08, d: .2, f: 784, g: .13, type: 'triangle' }); },
    coin: () => { const p = vary(); [1568, 2093].forEach((f, i) => tone({ t: i * .07, d: .28, f: f * p, g: .1, type: 'triangle' })); tone({ d: .05, f: 3400 * p, g: .06 }); },
    drop: () => { tone({ d: .16, f: 150, to: 60, g: .5, type: 'triangle' }); hiss({ d: .1, f: 700, to: 300, g: .45 }); hiss({ t: .13, d: .06, f: 1100, g: .2 }); },
    shred: () => { hiss({ d: .5, f: 1800, to: 3200, g: .2, q: 3, a: .06 }); for (let i = 0; i < 9; i++) hiss({ t: i * .05, d: .03, f: 3000 + Math.random() * 1800, g: .2, q: 2 }); [1568, 2093].forEach((f, i) => tone({ t: .45 + i * .07, d: .24, f, g: .09, type: 'triangle' })); },
    grind: () => { tone({ d: 1.1, f: 92, to: 84, g: .16, type: 'sawtooth', a: .05 }); hiss({ d: 1.1, f: 1500, to: 2600, g: .24, q: 2, a: .05 }); for (let i = 0; i < 16; i++) hiss({ t: .05 + i * .062, d: .035, f: 2600 + Math.random() * 2400, g: .24, q: 2 }); tone({ t: 1.08, d: .3, f: 90, to: 38, g: .2, type: 'sawtooth' }); },
    dice: () => { for (let i = 0; i < 6; i++) hiss({ t: i * .085, d: .04, f: 1800 + (i % 3) * 700, to: 900, g: .16, q: 3 }); },
    shiny: () => { [1047, 1319, 1568, 2093].forEach((f, i) => tone({ t: i * .06, d: .4, f, g: .09, type: 'triangle' })); hiss({ t: .05, d: .5, f: 7000, to: 11000, g: .05, q: 2, a: .15 }); },
    god: () => { [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone({ t: i * .09, d: .9, f, g: .1, type: 'triangle' })); [523, 659, 784].forEach(f => tone({ t: .8, d: 1.3, f, g: .08, type: 'triangle' })); hiss({ t: .1, d: 1.6, f: 3000, to: 10000, g: .07, q: 1.5, a: .5 }); },
    rare: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ t: i * .075, d: .55, f, g: .12, type: 'triangle' })); hiss({ t: .1, d: .6, f: 5000, to: 9000, g: .07, q: 2, a: .2 }); },
    tear: () => { for (let i = 0; i < 7; i++) hiss({ t: i * .03 + Math.random() * .01, d: .04, f: 2400 + Math.random() * 2600, g: .3, q: 1.8 }); },
    no: () => { tone({ d: .12, f: 180, to: 150, g: .2, type: 'square' }); }
  };
  const fx = n => { if (ctx && ctx.state === 'running' && vol.sfx > 0 && FX[n]) FX[n](); };
  return { wake, play, fx, volume, state: () => ({ ctx: ctx && ctx.state, now: now && now.name, playing: !!(now && now.src) }) };
})();
