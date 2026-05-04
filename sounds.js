// Sangue Herói — Sound Engine (Web Audio API, no external files needed)
const sfx = (() => {
  let ctx = null;

  function getCtx() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
    }
    // Resume if suspended (browser autoplay policy)
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, { type = 'sine', dur = 0.1, gain = 0.22, attack = 0.006, delay = 0 } = {}) {
    const c = getCtx();
    if (!c) return;
    const t   = c.currentTime + delay;
    const osc = c.createOscillator();
    const g   = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.linearRampToValueAtTime(0,    t + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    // Generic UI tap — short, soft
    click() {
      tone(900, { dur: 0.055, gain: 0.09, attack: 0.003 });
    },

    // Option selected in quiz — slightly warmer than plain click
    select() {
      tone(660, { dur: 0.08, gain: 0.12, attack: 0.005 });
    },

    // Correct answer — C major arpeggio up
    correct() {
      [[523, 0], [659, 0.08], [784, 0.16], [1047, 0.26]].forEach(([f, d]) =>
        tone(f, { dur: 0.22, gain: 0.2, attack: 0.01, delay: d })
      );
    },

    // Wrong answer — descending sawtooth buzz
    wrong() {
      [[300, 0], [220, 0.13]].forEach(([f, d]) =>
        tone(f, { type: 'sawtooth', dur: 0.22, gain: 0.11, attack: 0.008, delay: d })
      );
    },

    // Quiz result: good score (≥60%)
    win() {
      [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32], [1319, 0.44]].forEach(([f, d]) =>
        tone(f, { dur: 0.28, gain: 0.17, attack: 0.01, delay: d })
      );
    },

    // Quiz result: perfect score (100%)
    perfect() {
      [[523,0],[659,.09],[784,.18],[1047,.28],[1319,.40],[1047,.54],[1319,.66],[1568,.80]]
        .forEach(([f, d]) => tone(f, { dur: 0.32, gain: 0.19, attack: 0.01, delay: d }));
    },

    // Quiz result: low score (<40%)
    lose() {
      [[330, 0], [294, 0.15], [262, 0.32]].forEach(([f, d]) =>
        tone(f, { type: 'triangle', dur: 0.28, gain: 0.14, attack: 0.01, delay: d })
      );
    },

    // Start quiz / screen transition
    start() {
      [[440, 0], [660, 0.11], [880, 0.22]].forEach(([f, d]) =>
        tone(f, { dur: 0.16, gain: 0.15, attack: 0.01, delay: d })
      );
    },

    // Save / confirm action
    save() {
      [[660, 0], [880, 0.13]].forEach(([f, d]) =>
        tone(f, { dur: 0.18, gain: 0.15, attack: 0.008, delay: d })
      );
    },

    // Toast / notification pop
    notify() {
      [[880, 0], [1100, 0.09]].forEach(([f, d]) =>
        tone(f, { dur: 0.13, gain: 0.11, attack: 0.005, delay: d })
      );
    },
  };
})();
