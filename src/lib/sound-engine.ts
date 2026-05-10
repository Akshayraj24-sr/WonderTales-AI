'use client';

/**
 * Programmatic sound engine using Web Audio API.
 * Generates all sound effects using oscillators and gain nodes.
 */
class SoundEngineClass {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('soundEnabled');
      this.enabled = saved !== 'false';
    }
  }

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('soundEnabled', enabled.toString());
    }
  }

  public play(type: 'tap' | 'success' | 'xp' | 'badge' | 'streak' | 'error' | 'pageFlip' | 'levelUp') {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    // Resuming AudioContext if it was suspended (browser security policy)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const sounds = {
      tap: () => this.tone(800, 0.05, 'sine', 0.08),
      success: () => { 
        this.tone(523, 0.1, 'sine', 0.15); 
        setTimeout(() => this.tone(659, 0.1, 'sine', 0.15), 150); 
        setTimeout(() => this.tone(784, 0.1, 'sine', 0.2), 300); 
      },
      xp: () => { 
        this.tone(600, 0.08, 'sine', 0.1); 
        setTimeout(() => this.tone(900, 0.08, 'sine', 0.15), 100); 
      },
      badge: () => { 
        [523, 659, 784, 1047].forEach((f, i) => 
          setTimeout(() => this.tone(f, 0.1, 'sine', 0.18), i * 120)
        ); 
      },
      streak: () => { 
        this.tone(300, 0.15, 'sine', 0.1); 
        setTimeout(() => this.tone(600, 0.15, 'sine', 0.2), 150); 
      },
      error: () => this.tone(200, 0.2, 'sine', 0.15),
      pageFlip: () => this.tone(400, 0.03, 'triangle', 0.06),
      levelUp: () => { 
        [392, 494, 587, 784].forEach((f, i) => 
          setTimeout(() => this.tone(f, 0.12, 'sine', 0.25), i * 100)
        ); 
      }
    };

    if (sounds[type]) sounds[type]();
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.connect(g);
    g.connect(this.ctx.destination);
    o.frequency.value = freq;
    o.type = type;
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.start();
    o.stop(this.ctx.currentTime + dur);
  }
}

export const SoundEngine = new SoundEngineClass();
