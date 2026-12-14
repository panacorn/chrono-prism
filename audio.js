// Procedural Web Audio API synthesizer (no external assets required)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('cp_muted') === '1';
    const savedVol = parseFloat(localStorage.getItem('cp_volume'));
    this.volume = Number.isFinite(savedVol) ? Math.max(0, Math.min(1, savedVol)) : 0.8;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('cp_muted', this.muted ? '1' : '0');
    return this.muted;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    localStorage.setItem('cp_volume', String(this.volume));
  }

  tone(freq, endFreq, dur, type = 'sine', vol = 0.12, delay = 0) {
    if (this.muted || this.volume <= 0.01) return;
    this.unlock();
    if (!this.ctx) return;

    const scaledVol = vol * this.volume;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(scaledVol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  jump()        { this.tone(240, 520, 0.12, 'triangle', 0.11); }
  phase(isCyan) { this.tone(isCyan ? 360 : 620, isCyan ? 720 : 310, 0.14, 'sine', 0.11); }
  anchorDrop()  { this.tone(520, 390, 0.16, 'triangle', 0.12); this.tone(780, 585, 0.16, 'sine', 0.07, 0.04); }
  anchorRecall(){ this.tone(320, 960, 0.18, 'sine', 0.13); this.tone(480, 1280, 0.15, 'triangle', 0.07, 0.03); }
  gravFlip(up)  { this.tone(up ? 220 : 660, up ? 660 : 220, 0.17, 'sawtooth', 0.07); }

  dash()        { this.tone(520, 180, 0.14, 'sawtooth', 0.09); }
  stasis()      { this.tone(880, 260, 0.24, 'sine', 0.12); this.tone(1320, 390, 0.22, 'triangle', 0.07, 0.03); }
  swap()        { this.tone(340, 880, 0.12, 'triangle', 0.11); this.tone(880, 440, 0.12, 'sine', 0.09, 0.06); }
  breakWall()   { this.tone(180, 75, 0.18, 'square', 0.11); }

  aero()        { this.tone(330, 660, 0.12, 'triangle', 0.11); }
  hook()        { this.tone(420, 980, 0.14, 'sine', 0.1); }
  shield()      { this.tone(280, 560, 0.2, 'triangle', 0.11); }
  receptor()    { this.tone(587, 1174, 0.18, 'sine', 0.12); }

  shard()       { this.tone(660, 880, 0.1, 'sine', 0.12); this.tone(880, 1320, 0.16, 'sine', 0.1, 0.07); }
  checkpoint()  { this.tone(523.25, 659.25, 0.12, 'sine', 0.12); this.tone(659.25, 1046.5, 0.18, 'triangle', 0.11, 0.08); }
  bounce()      { this.tone(240, 760, 0.16, 'triangle', 0.13); }
  boost()       { this.tone(360, 920, 0.14, 'sawtooth', 0.08); }
  teleport()    { this.tone(720, 320, 0.12, 'sine', 0.11); this.tone(320, 1080, 0.14, 'sine', 0.1, 0.06); }
  crumble()     { this.tone(220, 110, 0.14, 'square', 0.07); }
  plate()       { this.tone(440, 660, 0.1, 'square', 0.06); }
  death()       { this.tone(220, 65, 0.28, 'sawtooth', 0.12); }
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => this.tone(n, n, 0.18, 'triangle', 0.11, i * 0.08));
  }
}

window.soundEngine = new SoundEngine();
