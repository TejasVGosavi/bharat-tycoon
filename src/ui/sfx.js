/* src/ui/sfx.js — tiny WebAudio synth: no audio files needed */
(function (root) {
  const BT = (root.BT = root.BT || {});
  let ctx = null;
  const Sfx = (BT.Sfx = {
    on: true, vol: 0.5,
    ac() { if (!ctx) { try { ctx = new (root.AudioContext || root.webkitAudioContext)(); } catch (e) { return null; } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; },
    tone(f, d, type = 'sine', v = 0.12, slideTo, at = 0) {
      if (!Sfx.on) return; const c = Sfx.ac(); if (!c) return;
      const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + d);
      g.gain.setValueAtTime(v * Sfx.vol * 2, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .02);
    },
    noise(d, v = 0.1, hp = 1500, at = 0) {
      if (!Sfx.on) return; const c = Sfx.ac(); if (!c) return;
      const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
      for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'highpass'; f.frequency.value = hp;
      g.gain.value = v * Sfx.vol * 2; s.buffer = b; s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime + at);
    },
    play(name) {
      switch (name) {
        case 'dice': Sfx.noise(.05, .22, 900); break;
        case 'step': Sfx.tone(520 + Math.random() * 60, .06, 'triangle', .07); break;
        case 'coin': Sfx.tone(1318, .09, 'square', .05); Sfx.tone(1760, .16, 'square', .05, null, .08); break;
        case 'pay': Sfx.tone(300, .18, 'sawtooth', .06, 160); break;
        case 'buy': [523, 659, 784, 1046].forEach((f, i) => Sfx.tone(f, .22, 'triangle', .1, null, i * .08)); break;
        case 'card': Sfx.noise(.12, .15, 3000); Sfx.tone(880, .2, 'sine', .08, null, .08); break;
        case 'build': Sfx.tone(180, .08, 'square', .1); Sfx.tone(220, .08, 'square', .1, null, .1); Sfx.tone(330, .12, 'triangle', .1, null, .2); break;
        case 'jail': Sfx.tone(160, .5, 'sawtooth', .1, 70); Sfx.noise(.3, .12, 200, .05); break;
        case 'bid': Sfx.tone(700, .06, 'square', .06); Sfx.tone(700, .06, 'square', .06, null, .1); break;
        case 'chime': Sfx.tone(587, .35, 'sine', .1, 880); break;
        case 'err': Sfx.tone(180, .15, 'square', .08); Sfx.tone(140, .2, 'square', .08, null, .12); break;
        case 'raid': [440, 330, 440, 330].forEach((f, i) => Sfx.tone(f, .16, 'square', .07, null, i * .17)); break;
        case 'turn': Sfx.tone(392, .12, 'sine', .08); Sfx.tone(523, .18, 'sine', .08, null, .1); break;
        case 'win': [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => Sfx.tone(f, .5, 'triangle', .1, null, i * .12)); break;
        case 'fire': Sfx.noise(.35, .1, 800); Sfx.tone(900, .3, 'sine', .06, 200); break;
      }
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
