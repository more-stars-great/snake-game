// 音效：用 Web Audio API 合成，零依赖
const Audio = {
    ctx: null,
    enabled: true,
    bgmPlaying: false,
    bgmTimer: null,

    _init() {
        if (this.ctx) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
    },

    setEnabled(v) {
        this.enabled = !!v;
        if (!this.enabled) this.stopBGM();
    },

    playEat() {
        if (!this.enabled) return;
        this._init();
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain).connect(this.ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.exponentialRampToValueAtTime(880, t + 0.08);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.start(t);
        osc.stop(t + 0.15);
    },

    playGoldenEat() {
        if (!this.enabled) return;
        this._init();
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        // 双音上扬
        [660, 990].forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain).connect(this.ctx.destination);
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t + i * 0.05);
            gain.gain.setValueAtTime(0.18, t + i * 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3 + i * 0.05);
            osc.start(t + i * 0.05);
            osc.stop(t + 0.3 + i * 0.05);
        });
    },

    playPowerup() {
        if (!this.enabled) return;
        this._init();
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        // C-E-G 和弦
        [523, 659, 784].forEach(f => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain).connect(this.ctx.destination);
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.12, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
            osc.start(t);
            osc.stop(t + 0.4);
        });
    },

    playDie() {
        if (!this.enabled) return;
        this._init();
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain).connect(this.ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(280, t);
        osc.frequency.exponentialRampToValueAtTime(55, t + 0.6);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
        osc.start(t);
        osc.stop(t + 0.6);
    },

    startBGM() {
        if (this.bgmPlaying || !this.enabled) return;
        this._init();
        if (!this.ctx) return;
        this.bgmPlaying = true;
        // 简单的循环琶音：C E G E C E G C
        const notes = [262, 330, 392, 330, 262, 330, 392, 523];
        let i = 0;
        const play = () => {
            if (!this.bgmPlaying) return;
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain).connect(this.ctx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(notes[i % notes.length], t);
            gain.gain.setValueAtTime(0.04, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
            osc.start(t);
            osc.stop(t + 0.35);
            i++;
            this.bgmTimer = setTimeout(play, 420);
        };
        play();
    },

    stopBGM() {
        this.bgmPlaying = false;
        if (this.bgmTimer) { clearTimeout(this.bgmTimer); this.bgmTimer = null; }
    },
};