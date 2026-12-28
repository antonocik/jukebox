// A small synth band. No files are fetched: every record here is played
// by oscillators and a handful of noise, arranged on a sixteenth-note grid.

import { chordNotes } from './tracks.js';

const SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
};

const mtof = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

export class Engine {
  constructor() {
    this.ctx = null;
    this.track = null;
    this.playing = false;
    this.timer = 0;
    this.pos = 0;
    this.base = 0;
    this.nextStep = 0;
    this.volume = 0.8;
    this.freq = null;
  }

  ensure() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error('no audio');
    const ctx = (this.ctx = new Ctx());

    this.master = ctx.createGain();
    this.master.gain.value = 0.85 * this.volume;
    this.gate = ctx.createGain();
    this.gate.gain.value = 1;

    const comp = (this.comp = ctx.createDynamicsCompressor());
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 3.4;
    comp.attack.value = 0.004;
    comp.release.value = 0.22;

    const analyser = (this.analyser = ctx.createAnalyser());
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.8;
    this.freq = new Uint8Array(analyser.frequencyBinCount);

    this.gate.connect(comp);
    comp.connect(analyser);
    analyser.connect(ctx.destination);

    this.dry = ctx.createGain();
    this.dry.gain.value = 1;
    this.dry.connect(this.gate);

    this.rev = ctx.createConvolver();
    this.rev.buffer = this.impulse(2.9, 2.4);
    this.revSend = ctx.createGain();
    this.revSend.gain.value = 0.9;
    this.rev.connect(this.revSend);
    this.revSend.connect(this.gate);

    this.dly = ctx.createDelay(1.2);
    this.dly.delayTime.value = 0.4;
    const fb = ctx.createGain();
    fb.gain.value = 0.34;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2600;
    this.dly.connect(tone);
    tone.connect(fb);
    fb.connect(this.dly);
    this.dlySend = ctx.createGain();
    this.dlySend.gain.value = 0.8;
    this.dly.connect(this.dlySend);
    this.dlySend.connect(this.gate);

    this.noiseBuf = this.noise(2);
    return ctx;
  }

  noise(seconds) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  impulse(seconds, decay) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (i < 300 ? i / 300 : 1);
      }
    }
    return buf;
  }

  setVolume(v) {
    this.volume = v;
    if (this.master) this.master.gain.setTargetAtTime(0.85 * v, this.ctx.currentTime, 0.03);
  }

  load(track) {
    this.stop();
    this.track = track;
    this.pos = 0;
    this.nextStep = 0;
    if (this.ctx && this.dly) {
      const beat = 60 / track.bpm;
      this.dly.delayTime.setTargetAtTime(beat * 0.75, this.ctx.currentTime, 0.05);
    }
  }

  stepDur() {
    return 60 / this.track.bpm / 4;
  }

  duration() {
    return this.track ? (this.track.bars * 16 * 60) / this.track.bpm / 4 : 0;
  }

  play(offset = this.pos) {
    if (!this.track) return;
    const ctx = this.ensure();
    if (ctx.state === 'suspended') ctx.resume();
    clearInterval(this.timer);
    if (this.dly) {
      this.dly.delayTime.setTargetAtTime((60 / this.track.bpm) * 0.75, ctx.currentTime, 0.05);
    }
    this.base = ctx.currentTime - offset;
    this.nextStep = Math.ceil(offset / this.stepDur());
    this.playing = true;
    this.gate.gain.cancelScheduledValues(ctx.currentTime);
    this.gate.gain.setTargetAtTime(1, ctx.currentTime, 0.02);
    this.tick();
    this.timer = setInterval(() => this.tick(), 40);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = 0;
    if (this.playing) this.pos = this.position();
    this.playing = false;
  }

  pause() {
    if (!this.playing) return;
    const ctx = this.ctx;
    this.pos = this.position();
    clearInterval(this.timer);
    this.timer = 0;
    this.playing = false;
    this.gate.gain.setTargetAtTime(0, ctx.currentTime, 0.035);
  }

  seek(offset) {
    if (!this.track) return;
    const d = this.duration();
    const target = Math.max(0, Math.min(d - 0.01, offset));
    if (this.playing) this.play(target);
    else this.pos = target;
  }

  position() {
    if (!this.track) return 0;
    const d = this.duration();
    if (!this.playing) return this.pos % d;
    return (this.ctx.currentTime - this.base) % d;
  }

  level() {
    if (!this.analyser || !this.playing) return 0;
    this.analyser.getByteFrequencyData(this.freq);
    let sum = 0;
    for (let i = 1; i < 16; i++) sum += this.freq[i];
    return Math.min(1, sum / 15 / 190);
  }

  tick() {
    if (!this.playing) return;
    const now = this.ctx.currentTime;
    const horizon = now + 0.3;
    const spb = this.stepDur();
    for (;;) {
      const at = this.base + this.nextStep * spb;
      if (at > horizon) break;
      if (at >= now - 0.06) this._step(this.nextStep, at);
      this.nextStep++;
    }
  }

  _step(abs, t) {
    const tr = this.track;
    const spb = this.stepDur();
    const loop = tr.bars * 16;
    const step = ((abs % loop) + loop) % loop;
    const s = step % 16;
    const bar = Math.floor(step / 16);
    const chord = chordNotes(tr, Math.floor(bar / tr.chordBars));
    const swing = s % 2 ? tr.swing * spb : 0;
    const when = t + swing;
    const human = () => (Math.random() - 0.5) * 0.006;

    const d = tr.drums;
    if (d.kick[s] === 'x' || d.kick[s] === 'X') this.kick(when, d.kick[s] === 'X' ? 1 : 0.82);
    if (d.snare[s] === 'x' || d.snare[s] === 'X') this.snare(when, 0.5);
    if (d.clap[s] === 'x') this.clap(when, 0.4);
    if (d.hat[s] === 'x') this.hat(when, 0.13, false);
    if (d.hat[s] === 'o' || d.open[s] === 'x') this.hat(when, 0.1, true);

    if (s === 0 && bar % tr.chordBars === 0) {
      const padDur = tr.chordBars * 16 * spb * 0.98;
      this.pad(when, chord.notes, padDur, tr);
    }

    const b = tr.bass[s];
    if (b != null) this.bass(when + human(), chord.root + b, 0.16, tr);

    const a = tr.arp[s];
    if (a != null) {
      const note = chord.notes[a % chord.notes.length] + 12;
      this.pluck(when + human(), note, 0.075, tr);
    }

    if (tr.lead && bar >= 4) {
      const scale = SCALES[tr.mode] ?? SCALES.minor;
      if (s === 0 && bar % 2 === 1) {
        const deg = scale[(bar * 5 + 3) % scale.length];
        this.bell(when, tr.root + 24 + deg, 0.055, 1.6);
      } else if (s === 10 && bar % 4 === 2) {
        const deg = scale[(bar * 3 + 1) % scale.length];
        this.bell(when, tr.root + 36 + deg, 0.035, 1.1);
      }
    }
  }

  // ——— instruments ———

  route(node, revAmt = 0, dlyAmt = 0) {
    node.connect(this.dry);
    if (revAmt > 0) {
      const g = this.ctx.createGain();
      g.gain.value = revAmt;
      node.connect(g);
      g.connect(this.rev);
    }
    if (dlyAmt > 0) {
      const g = this.ctx.createGain();
      g.gain.value = dlyAmt;
      node.connect(g);
      g.connect(this.dly);
    }
  }

  kick(t, v = 1) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.11);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.75 * v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    o.connect(g);
    this.route(g);
    o.start(t);
    o.stop(t + 0.45);
  }

  snare(t, v = 0.5) {
    const ctx = this.ctx;
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    n.playbackRate.value = 1;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1750;
    f.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    n.connect(f);
    f.connect(g);
    this.route(g, 0.25);
    n.start(t, Math.random());
    n.stop(t + 0.22);

    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(v * 0.55, t + 0.004);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(og);
    this.route(og, 0.15);
    o.start(t);
    o.stop(t + 0.13);
  }

  clap(t, v = 0.4) {
    const ctx = this.ctx;
    for (let i = 0; i < 3; i++) {
      const at = t + i * 0.012;
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1300;
      f.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(v * (i === 0 ? 1 : 0.6), at + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05 + i * 0.035);
      n.connect(f);
      f.connect(g);
      this.route(g, 0.3);
      n.start(at, Math.random());
      n.stop(at + 0.14);
    }
  }

  hat(t, v = 0.12, open = false) {
    const ctx = this.ctx;
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 7600;
    const g = ctx.createGain();
    const len = open ? 0.26 : 0.045;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    n.connect(f);
    f.connect(g);
    this.route(g, open ? 0.2 : 0.05);
    n.start(t, Math.random());
    n.stop(t + len + 0.02);
  }

  bass(t, midi, v = 0.16, tr) {
    const ctx = this.ctx;
    const f = mtof(midi);
    const o = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const g = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    o.type = tr?.bassWave ?? 'triangle';
    o.frequency.value = f;
    sub.type = 'sine';
    sub.frequency.value = f / 2;
    filter.type = 'lowpass';
    filter.Q.value = 2;
    filter.frequency.setValueAtTime(820, t);
    filter.frequency.exponentialRampToValueAtTime(230, t + 0.22);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(v * 0.7, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    o.connect(filter);
    sub.connect(filter);
    filter.connect(g);
    this.route(g, 0.04);
    o.start(t);
    sub.start(t);
    o.stop(t + 0.4);
    sub.stop(t + 0.4);
  }

  pad(t, notes, dur, tr) {
    const ctx = this.ctx;
    notes.forEach((midi, i) => {
      const f = mtof(midi);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(700, t);
      filter.frequency.linearRampToValueAtTime(1500, t + dur * 0.4);
      filter.frequency.linearRampToValueAtTime(800, t + dur);
      filter.Q.value = 0.4;
      const g = ctx.createGain();
      const peak = 0.036;
      const attack = Math.min(1.2, dur * 0.25);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + attack);
      g.gain.setValueAtTime(peak, t + Math.max(attack, dur - 1.1));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.9);
      filter.connect(g);
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pan) {
        pan.pan.value = (i / Math.max(1, notes.length - 1) - 0.5) * 0.7;
        g.connect(pan);
        pan.connect(this.dry);
        const rg = ctx.createGain();
        rg.gain.value = 0.5;
        pan.connect(rg);
        rg.connect(this.rev);
      } else {
        this.route(g, 0.5);
      }
      const oscs = [];
      for (let k = 0; k < 2; k++) {
        const o = ctx.createOscillator();
        o.type = k === 0 ? 'sawtooth' : 'triangle';
        o.frequency.value = f;
        o.detune.value = k === 0 ? -5 : 5;
        o.connect(filter);
        o.start(t);
        o.stop(t + dur + 1);
        oscs.push(o);
      }
      void tr;
    });
  }

  pluck(t, midi, v = 0.075, tr) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    o.type = tr?.arpWave ?? 'triangle';
    o.frequency.value = mtof(midi);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3600, t);
    filter.frequency.exponentialRampToValueAtTime(900, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(filter);
    filter.connect(g);
    this.route(g, 0.35, 0.28);
    o.start(t);
    o.stop(t + 0.3);
  }

  bell(t, midi, v = 0.05, len = 1.4) {
    const ctx = this.ctx;
    const f = mtof(midi);
    [1, 2.005, 3.01].forEach((mult, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f * mult;
      o.detune.value = i * 4;
      const peak = v / (i * 1.8 + 1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len * (1 - i * 0.16));
      o.connect(g);
      this.route(g, 0.6, 0.2);
      o.start(t);
      o.stop(t + len + 0.1);
    });
  }
}
