class SynthEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.droneNodes = [];
        this.isMuted = false;
        this.droneBaseFreq = 110; // A2
    }

    init() {
        if (this.ctx) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.4;
        this.masterGain.connect(this.ctx.destination);
        this.startDrone();
    }

    startDrone() {
        if (this.droneNodes.length > 0) return;

        // Binaural Drone: 2 Oscillators slightly detuned
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        // Base Frequency (Theta/Alpha range difference ~6Hz)
        osc1.type = 'sine';
        osc1.frequency.value = this.droneBaseFreq;

        osc2.type = 'sine';
        osc2.frequency.value = this.droneBaseFreq + 6; // +6Hz for Theta waves

        filter.type = 'lowpass';
        filter.frequency.value = 200; // Muffled, underwater feel
        filter.Q.value = 1;

        gain.gain.value = 0.2; // Background level

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc1.start();
        osc2.start();

        this.droneNodes = [osc1, osc2, gain, filter];
    }

    updateDroneState(intensity) {
        // Intensity 0-1 (based on habit health/activity)
        if (!this.ctx || this.droneNodes.length === 0) return;

        const [osc1, osc2, gain, filter] = this.droneNodes;
        const now = this.ctx.currentTime;

        // Shift frequency up for higher energy (Alpha/Beta)
        const targetFreq = this.droneBaseFreq + (intensity * 50);
        osc1.frequency.exponentialRampToValueAtTime(targetFreq, now + 2);
        osc2.frequency.exponentialRampToValueAtTime(targetFreq + (6 + intensity * 4), now + 2);

        // Open filter
        filter.frequency.exponentialRampToValueAtTime(200 + (intensity * 600), now + 2);
    }

    playOrganicClick() {
        // "Water Drop" sound
        if (!this.ctx || this.isMuted) return;
        this.resume();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.1);

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.3, this.ctx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }

    playDragNoise() {
        // White noise burst (VERY subtle paper texture)
        if (!this.ctx || this.isMuted) return;
        // Rate limit
        if (this.lastDrag && Date.now() - this.lastDrag < 80) return;
        this.lastDrag = Date.now();
        this.resume();

        const bufferSize = this.ctx.sampleRate * 0.05; // 50ms
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 800;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        noise.start();
    }

    playChargeUp(progress) {
        // Rising synth
        if (!this.ctx || this.isMuted) return;
        this.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        const baseFreq = 220;
        osc.frequency.setValueAtTime(baseFreq + (progress * 440), this.ctx.currentTime);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    playLevelUp() {
        if (!this.ctx || this.isMuted) return;
        this.resume();
        // Ethereal Chord Swell
        const freqs = [220, 330, 440, 554, 660, 880]; // A Major 9
        freqs.forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = f;

            gain.gain.setValueAtTime(0, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.1 / (i + 1), this.ctx.currentTime + 0.5 + (i * 0.1));
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 4);

            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start();
            osc.stop(this.ctx.currentTime + 5);
        });
    }

    playComplete() {
        // Success Chime
        if (!this.ctx || this.isMuted) return;
        this.resume();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, this.ctx.currentTime + 0.1); // Quick octave jump

        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 1.5); // Long tail

        // Add reverb shimmer effect (simulated with delay)
        // ... (Omitting complex reverb for simplicity/performance in this snippet)

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 2);
    }

    toggleMute() {
        if (!this.ctx) this.init();
        this.isMuted = !this.isMuted;
        const now = this.ctx.currentTime;
        // Crossfade mute
        const target = this.isMuted ? 0.0001 : 0.4;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.exponentialRampToValueAtTime(target, now + 0.5);
        return this.isMuted;
    }

    handleResume() { this.resume(); } // Alias
    resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }

    playHover() {
        // Replaced with Organic Click for most cases, but keeping for compatibility
        this.playOrganicClick();
    }
}

export const audio = new SynthEngine();
