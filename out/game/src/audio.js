// audio.js — synthesized WebAudio sounds and a soft garden pad. No audio files.
// One job: every sound the game makes, all generated in code.
(function () {
  'use strict';

  var ctx = null;
  var muted = false;
  var padNodes = null;

  function ensureCtx() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, when) {
    if (muted) return;
    var c = ensureCtx();
    if (!c) return;
    var t = c.currentTime + (when || 0);
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noiseBurst(dur, vol, freq) {
    if (muted) return;
    var c = ensureCtx();
    if (!c) return;
    var len = Math.floor(c.sampleRate * dur);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource();
    src.buffer = buf;
    var f = c.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = freq || 1800; f.Q.value = 0.8;
    var g = c.createGain();
    g.gain.value = vol || 0.1;
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start();
  }

  var sounds = {
    plant: function () { tone(520, 0.12, 'triangle', 0.12); tone(780, 0.14, 'triangle', 0.08, 0.06); },
    water: function () { noiseBurst(0.35, 0.12, 2400); tone(300, 0.2, 'sine', 0.05); },
    harvest: function () { tone(660, 0.1, 'triangle', 0.12); tone(880, 0.12, 'triangle', 0.12, 0.07); tone(1320, 0.16, 'sine', 0.08, 0.14); },
    coins: function () { tone(988, 0.09, 'square', 0.06); tone(1319, 0.14, 'square', 0.06, 0.08); },
    till: function () { noiseBurst(0.12, 0.14, 500); },
    levelup: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0.12, i * 0.09); }); },
    error: function () { tone(180, 0.15, 'sawtooth', 0.06); },
    click: function () { tone(700, 0.06, 'triangle', 0.08); },
    bloom: function () { tone(587, 0.12, 'sine', 0.09); tone(880, 0.2, 'sine', 0.07, 0.1); },
    dayEnd: function () { tone(392, 0.2, 'triangle', 0.1); tone(523, 0.25, 'triangle', 0.1, 0.15); }
  };

  function play(name) { if (sounds[name]) sounds[name](); }
  function toggleMute() { muted = !muted; if (muted) stopPad(); return muted; }
  function isMuted() { return muted; }

  // Gentle two-note pad for the garden; starts on first user gesture.
  function startPad() {
    if (muted || padNodes) return;
    var c = ensureCtx();
    if (!c) return;
    try {
      var g = c.createGain(); g.gain.value = 0.03; g.connect(c.destination);
      var o1 = c.createOscillator(); o1.type = 'sine'; o1.frequency.value = 261.6;
      var o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = 329.6;
      o1.connect(g); o2.connect(g); o1.start(); o2.start();
      padNodes = { g: g, o1: o1, o2: o2 };
    } catch (e) { padNodes = null; }
  }
  function stopPad() {
    if (!padNodes) return;
    try { padNodes.o1.stop(); padNodes.o2.stop(); } catch (e) {}
    padNodes = null;
  }

  window.PK = window.PK || {};
  window.PK.audio = { play: play, toggleMute: toggleMute, isMuted: isMuted, startPad: startPad, ensureCtx: ensureCtx };
})();
