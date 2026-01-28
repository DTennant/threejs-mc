export type SoundCategory = 'master' | 'music' | 'blocks' | 'hostile' | 'neutral' | 'players' | 'ambient' | 'weather';

interface PlayOptions {
  volume?: number;
  pitch?: number;
  loop?: boolean;
  category?: SoundCategory;
  position?: { x: number; y: number; z: number };
  maxDistance?: number;
}

interface ActiveSound {
  source: AudioBufferSourceNode;
  gainNode: GainNode;
  category: SoundCategory;
}

export class AudioManager {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private categoryGains: Map<SoundCategory, GainNode> = new Map();
  private bufferCache: Map<string, AudioBuffer> = new Map();
  private activeSounds: Map<string, ActiveSound> = new Map();
  private soundIdCounter = 0;
  
  private listenerPosition = { x: 0, y: 0, z: 0 };
  private volumes: Map<SoundCategory, number> = new Map([
    ['master', 1.0],
    ['music', 0.5],
    ['blocks', 1.0],
    ['hostile', 1.0],
    ['neutral', 1.0],
    ['players', 1.0],
    ['ambient', 0.8],
    ['weather', 1.0],
  ]);
  
  async init(): Promise<void> {
    this.context = new AudioContext();
    this.masterGain = this.context.createGain();
    this.masterGain.connect(this.context.destination);
    
    const categories: SoundCategory[] = ['master', 'music', 'blocks', 'hostile', 'neutral', 'players', 'ambient', 'weather'];
    for (const cat of categories) {
      const gain = this.context.createGain();
      gain.gain.value = this.volumes.get(cat) ?? 1.0;
      gain.connect(this.masterGain);
      this.categoryGains.set(cat, gain);
    }
  }
  
  private ensureContext(): AudioContext {
    if (!this.context) {
      throw new Error('AudioManager not initialized');
    }
    return this.context;
  }
  
  async loadSound(name: string, data: ArrayBuffer): Promise<void> {
    const ctx = this.ensureContext();
    const buffer = await ctx.decodeAudioData(data);
    this.bufferCache.set(name, buffer);
  }
  
  registerBuffer(name: string, buffer: AudioBuffer): void {
    this.bufferCache.set(name, buffer);
  }
  
  play(soundName: string, options: PlayOptions = {}): string | null {
    const ctx = this.ensureContext();
    const buffer = this.bufferCache.get(soundName);
    if (!buffer) return null;
    
    const {
      volume = 1.0,
      pitch = 1.0,
      loop = false,
      category = 'blocks',
      position,
      maxDistance = 16,
    } = options;
    
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.playbackRate.value = pitch;
    
    const gainNode = ctx.createGain();
    let finalVolume = volume;
    
    if (position) {
      const dx = position.x - this.listenerPosition.x;
      const dy = position.y - this.listenerPosition.y;
      const dz = position.z - this.listenerPosition.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      
      if (distance > maxDistance) {
        return null;
      }
      
      const attenuation = 1 - Math.min(distance / maxDistance, 1);
      finalVolume *= attenuation * attenuation;
    }
    
    gainNode.gain.value = finalVolume;
    
    const categoryGain = this.categoryGains.get(category);
    if (categoryGain) {
      source.connect(gainNode);
      gainNode.connect(categoryGain);
    }
    
    const soundId = `sound_${this.soundIdCounter++}`;
    this.activeSounds.set(soundId, { source, gainNode, category });
    
    source.onended = () => {
      this.activeSounds.delete(soundId);
    };
    
    source.start();
    return soundId;
  }
  
  stop(soundId: string): void {
    const sound = this.activeSounds.get(soundId);
    if (sound) {
      sound.source.stop();
      this.activeSounds.delete(soundId);
    }
  }
  
  stopCategory(category: SoundCategory): void {
    for (const [id, sound] of this.activeSounds) {
      if (sound.category === category) {
        sound.source.stop();
        this.activeSounds.delete(id);
      }
    }
  }
  
  stopAll(): void {
    for (const [id, sound] of this.activeSounds) {
      sound.source.stop();
      this.activeSounds.delete(id);
    }
  }
  
  setVolume(category: SoundCategory, volume: number): void {
    this.volumes.set(category, Math.max(0, Math.min(1, volume)));
    const gain = this.categoryGains.get(category);
    if (gain) {
      gain.gain.value = volume;
    }
  }
  
  getVolume(category: SoundCategory): number {
    return this.volumes.get(category) ?? 1.0;
  }
  
  setMasterVolume(volume: number): void {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
    this.volumes.set('master', volume);
  }
  
  updateListenerPosition(x: number, y: number, z: number): void {
    this.listenerPosition = { x, y, z };
  }
  
  resume(): void {
    if (this.context?.state === 'suspended') {
      this.context.resume();
    }
  }
  
  suspend(): void {
    if (this.context?.state === 'running') {
      this.context.suspend();
    }
  }
  
  createProceduralBuffer(
    duration: number,
    generator: (t: number, sampleRate: number) => number
  ): AudioBuffer {
    const ctx = this.ensureContext();
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(duration * sampleRate);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      data[i] = generator(i / sampleRate, sampleRate);
    }
    
    return buffer;
  }
  
  getContext(): AudioContext | null {
    return this.context;
  }
  
  dispose(): void {
    this.stopAll();
    this.context?.close();
    this.context = null;
    this.bufferCache.clear();
    this.categoryGains.clear();
  }
}
