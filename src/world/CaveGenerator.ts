import { createNoise3D, type NoiseFunction3D } from 'simplex-noise';
import alea from 'alea';

export class CaveGenerator {
  private noise3D: NoiseFunction3D;
  private scale = 30;
  private threshold = 0.35;
  
  constructor(seed: string) {
    const prng = alea(seed + '-caves');
    this.noise3D = createNoise3D(prng);
  }
  
  isCave(worldX: number, worldY: number, worldZ: number): boolean {
    // No caves at bedrock level
    if (worldY < 5) return false;
    // No caves above y=50
    if (worldY > 50) return false;
    
    const nx = worldX / this.scale;
    const ny = worldY / this.scale;
    const nz = worldZ / this.scale;
    
    const noise = this.noise3D(nx, ny, nz);
    
    // Normalize to 0-1 and check threshold
    const normalized = (noise + 1) / 2;
    return normalized > this.threshold;
  }
}
