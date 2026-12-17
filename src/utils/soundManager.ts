import { useGameStore } from '../store/useGameStore';

class SoundManager {
  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmMode: 'menu' | 'battle' | 'boss' | null = null;
  private bgmLocked = true;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        const unlock = () => {
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
        };
        window.addEventListener('pointerdown', unlock, { once: true });
        window.addEventListener('keydown', unlock, { once: true });
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  isAudioSuspended(): boolean {
    return this.bgmLocked || !this.bgmAudio || this.bgmAudio.paused;
  }

  async unlockAudio(): Promise<boolean> {
    const ctx = this.getContext();
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    this.bgmLocked = false;
    if (this.bgmAudio) {
      this.bgmAudio.volume = this.getBgmVolume();
      await this.bgmAudio.play().catch(() => {});
    }
    return true;
  }

  syncBgmVolume(): void {
    if (this.bgmAudio) {
      this.bgmAudio.volume = this.getBgmVolume();
    }
  }

  private getSfxVolume(): number {
    const { sfxEnabled, sfxVolume } = useGameStore.getState().settings;
    return sfxEnabled === false ? 0 : sfxVolume;
  }

  private getBgmVolume(): number {
    const { bgmEnabled, bgmVolume } = useGameStore.getState().settings;
    return bgmEnabled === false ? 0 : bgmVolume;
  }

  playShoot(): void {
    const vol = this.getSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(720, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.12 * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  }

  playExplosion(): void {
    const vol = this.getSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.2 * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }

  playCorrect(): void {
    const vol = this.getSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.18 * vol, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.18);
    });
  }

  playWrong(): void {
    const vol = this.getSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.22);

    gain.gain.setValueAtTime(0.18 * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.22);
  }

  playLoseLife(): void {
    const vol = this.getSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.22 * vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  }

  playBossSpawn(): void {
    const vol = this.getSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    [110, 146.83, 220].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.2 * vol, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.3);
    });
  }

  playVictory(): void {
    const vol = this.getSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.2 * vol, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.28);
    });
  }

  playGameOver(): void {
    const vol = this.getSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    [392.0, 349.23, 311.13, 261.63].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.18 * vol, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.3);
    });
  }

  startBgm(mode: 'menu' | 'battle' | 'boss'): void {
    if (this.bgmMode === mode && this.bgmAudio) {
      this.bgmAudio.volume = this.getBgmVolume();
      return;
    }
    this.stopBgm();
    this.bgmMode = mode;

    if (typeof window === 'undefined') return;
    const srcMap: Record<'menu' | 'battle' | 'boss', string> = {
      menu: '/assets/audio/bgm-menu.mp3',
      battle: '/assets/audio/bgm-game.mp3',
      boss: '/assets/audio/bgm-boss.mp3'
    };

    const audio = new Audio(srcMap[mode]);
    audio.loop = true;
    audio.volume = this.getBgmVolume();
    this.bgmAudio = audio;

    audio
      .play()
      .then(() => {
        this.bgmLocked = false;
      })
      .catch(() => {
        this.bgmLocked = true;
      });
  }

  stopBgm(): void {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.currentTime = 0;
      this.bgmAudio = null;
    }
    this.bgmMode = null;
  }
}

export const soundManager = new SoundManager();
