import type { AudioManager } from './AudioManager';

export class GameSounds {
  private audio: AudioManager;
  
  constructor(audioManager: AudioManager) {
    this.audio = audioManager;
  }
  
  async init(): Promise<void> {
    const ctx = this.audio.getContext();
    if (!ctx) return;
    
    this.audio.registerBuffer('block_break', this.createBlockBreakSound());
    this.audio.registerBuffer('block_place', this.createBlockPlaceSound());
    this.audio.registerBuffer('step_grass', this.createStepSound('grass'));
    this.audio.registerBuffer('step_stone', this.createStepSound('stone'));
    this.audio.registerBuffer('step_wood', this.createStepSound('wood'));
    this.audio.registerBuffer('step_sand', this.createStepSound('sand'));
    this.audio.registerBuffer('hurt', this.createHurtSound());
    this.audio.registerBuffer('pop', this.createPopSound());
    this.audio.registerBuffer('click', this.createClickSound());
    this.audio.registerBuffer('splash', this.createSplashSound());
    this.audio.registerBuffer('explode', this.createExplosionSound());
    this.audio.registerBuffer('zombie_groan', this.createZombieGroan());
    this.audio.registerBuffer('skeleton_rattle', this.createSkeletonRattle());
  }
  
  private createBlockBreakSound(): AudioBuffer {
    return this.audio.createProceduralBuffer(0.15, (t, sr) => {
      const noise = Math.random() * 2 - 1;
      const env = Math.exp(-t * 20);
      const crunch = Math.sin(t * 800 * Math.PI) * Math.sin(t * 1200 * Math.PI);
      return (noise * 0.6 + crunch * 0.4) * env;
    });
  }
  
  private createBlockPlaceSound(): AudioBuffer {
    return this.audio.createProceduralBuffer(0.1, (t, sr) => {
      const noise = Math.random() * 2 - 1;
      const env = Math.exp(-t * 30);
      const thump = Math.sin(t * 200 * Math.PI * 2);
      return (noise * 0.3 + thump * 0.7) * env;
    });
  }
  
  private createStepSound(type: 'grass' | 'stone' | 'wood' | 'sand'): AudioBuffer {
    const params = {
      grass: { freq: 300, noise: 0.8, decay: 25 },
      stone: { freq: 600, noise: 0.3, decay: 40 },
      wood: { freq: 400, noise: 0.4, decay: 30 },
      sand: { freq: 150, noise: 0.9, decay: 20 },
    };
    
    const p = params[type];
    return this.audio.createProceduralBuffer(0.08, (t, sr) => {
      const noise = Math.random() * 2 - 1;
      const env = Math.exp(-t * p.decay);
      const tone = Math.sin(t * p.freq * Math.PI * 2);
      return (noise * p.noise + tone * (1 - p.noise)) * env * 0.5;
    });
  }
  
  private createHurtSound(): AudioBuffer {
    return this.audio.createProceduralBuffer(0.2, (t, sr) => {
      const env = Math.exp(-t * 10);
      const freq = 400 - t * 600;
      return Math.sin(t * freq * Math.PI * 2) * env * 0.7;
    });
  }
  
  private createPopSound(): AudioBuffer {
    return this.audio.createProceduralBuffer(0.05, (t, sr) => {
      const env = Math.exp(-t * 60);
      return Math.sin(t * 800 * Math.PI * 2) * env;
    });
  }
  
  private createClickSound(): AudioBuffer {
    return this.audio.createProceduralBuffer(0.03, (t, sr) => {
      const env = Math.exp(-t * 100);
      return Math.sin(t * 1200 * Math.PI * 2) * env;
    });
  }
  
  private createSplashSound(): AudioBuffer {
    return this.audio.createProceduralBuffer(0.4, (t, sr) => {
      const noise = Math.random() * 2 - 1;
      const env = Math.exp(-t * 8);
      const bubble = Math.sin(t * 200 * Math.PI * 2) * Math.sin(t * 50);
      return (noise * 0.7 + bubble * 0.3) * env * 0.8;
    });
  }
  
  private createExplosionSound(): AudioBuffer {
    return this.audio.createProceduralBuffer(0.8, (t, sr) => {
      const noise = Math.random() * 2 - 1;
      const env = Math.exp(-t * 4);
      const boom = Math.sin(t * 60 * Math.PI * 2) * Math.exp(-t * 10);
      return (noise * 0.6 + boom * 0.4) * env;
    });
  }
  
  private createZombieGroan(): AudioBuffer {
    return this.audio.createProceduralBuffer(0.6, (t, sr) => {
      const env = Math.sin(t * Math.PI / 0.6) * Math.exp(-t * 2);
      const freq = 100 + Math.sin(t * 3) * 30;
      const groan = Math.sin(t * freq * Math.PI * 2);
      const noise = (Math.random() * 2 - 1) * 0.2;
      return (groan + noise) * env * 0.5;
    });
  }
  
  private createSkeletonRattle(): AudioBuffer {
    return this.audio.createProceduralBuffer(0.3, (t, sr) => {
      const click = t % 0.05 < 0.01 ? 1 : 0;
      const env = Math.exp(-t * 5);
      const rattle = Math.sin(t * 2000 * Math.PI) * click;
      return rattle * env * 0.6;
    });
  }
  
  playBlockBreak(x: number, y: number, z: number): void {
    this.audio.play('block_break', {
      category: 'blocks',
      position: { x, y, z },
      pitch: 0.9 + Math.random() * 0.2,
    });
  }
  
  playBlockPlace(x: number, y: number, z: number): void {
    this.audio.play('block_place', {
      category: 'blocks',
      position: { x, y, z },
      pitch: 0.9 + Math.random() * 0.2,
    });
  }
  
  playStep(type: 'grass' | 'stone' | 'wood' | 'sand', x: number, y: number, z: number): void {
    this.audio.play(`step_${type}`, {
      category: 'players',
      position: { x, y, z },
      volume: 0.5,
      pitch: 0.9 + Math.random() * 0.2,
    });
  }
  
  playHurt(): void {
    this.audio.play('hurt', { category: 'players' });
  }
  
  playPop(x: number, y: number, z: number): void {
    this.audio.play('pop', {
      category: 'neutral',
      position: { x, y, z },
    });
  }
  
  playClick(): void {
    this.audio.play('click', { category: 'master', volume: 0.5 });
  }
  
  playSplash(x: number, y: number, z: number): void {
    this.audio.play('splash', {
      category: 'players',
      position: { x, y, z },
    });
  }
  
  playExplosion(x: number, y: number, z: number): void {
    this.audio.play('explode', {
      category: 'blocks',
      position: { x, y, z },
      maxDistance: 48,
    });
  }
  
  playZombieGroan(x: number, y: number, z: number): void {
    this.audio.play('zombie_groan', {
      category: 'hostile',
      position: { x, y, z },
      pitch: 0.8 + Math.random() * 0.4,
    });
  }
  
  playSkeletonRattle(x: number, y: number, z: number): void {
    this.audio.play('skeleton_rattle', {
      category: 'hostile',
      position: { x, y, z },
    });
  }
}
