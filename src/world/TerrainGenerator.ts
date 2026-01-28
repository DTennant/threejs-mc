import { createNoise2D, type NoiseFunction2D } from 'simplex-noise';
import alea from 'alea';
import { BlockType } from './BlockRegistry';
import { SEA_LEVEL } from '../types';

export class TerrainGenerator {
  private seed: string;
  private noise2D: NoiseFunction2D;
  
  // FBM parameters for natural terrain
  private octaves = 6;
  private persistence = 0.5;  // Amplitude multiplier per octave
  private lacunarity = 2.0;   // Frequency multiplier per octave
  private scale = 100;        // Base scale (larger = smoother terrain)
  
  // Height range
  private minHeight = 32;
  private maxHeight = 96;
  
  constructor(seed: string) {
    this.seed = seed;
    const prng = alea(seed);
    this.noise2D = createNoise2D(prng);
  }
  
  /**
   * Get terrain height at world coordinates
   * Returns value in range [minHeight, maxHeight]
   */
  getHeight(worldX: number, worldZ: number): number {
    const normalized = this.fbm(worldX, worldZ);
    const redistributed = this.redistribute(normalized);
    return Math.floor(this.minHeight + redistributed * (this.maxHeight - this.minHeight));
  }
  
  /**
   * Get the block type at a specific world position
   */
  getBlockAt(
    worldX: number,
    worldY: number,
    worldZ: number,
    surfaceHeight: number,
    biome?: string
  ): BlockType {
    // Above surface
    if (worldY > surfaceHeight) {
      // Water fills below sea level
      if (worldY <= SEA_LEVEL) {
        return BlockType.WATER;
      }
      return BlockType.AIR;
    }
    
    // Surface block
    if (worldY === surfaceHeight) {
      // Underwater surfaces are sand
      if (surfaceHeight < SEA_LEVEL) {
        return BlockType.SAND;
      }
      return BlockType.GRASS;
    }
    
    // Subsurface (3 blocks of dirt/sand)
    if (worldY >= surfaceHeight - 3) {
      if (surfaceHeight < SEA_LEVEL) {
        return BlockType.SAND;
      }
      return BlockType.DIRT;
    }
    
    // Bedrock layer (y = 0-4, with randomness)
    if (worldY < 5) {
      // Guaranteed bedrock at y=0
      if (worldY === 0) {
        return BlockType.BEDROCK;
      }
      // Decreasing chance of bedrock as y increases
      const bedrockChance = (5 - worldY) / 5;
      if (this.deterministicRandom(worldX, worldY, worldZ) < bedrockChance) {
        return BlockType.BEDROCK;
      }
    }
    
    // Everything else is stone
    return BlockType.STONE;
  }
  
  /**
   * Fractal Brownian Motion for natural-looking terrain
   */
  private fbm(x: number, z: number): number {
    let amplitude = 1;
    let frequency = 1;
    let total = 0;
    let maxValue = 0;
    
    for (let i = 0; i < this.octaves; i++) {
      const sampleX = (x / this.scale) * frequency;
      const sampleZ = (z / this.scale) * frequency;
      
      total += this.noise2D(sampleX, sampleZ) * amplitude;
      maxValue += amplitude;
      
      amplitude *= this.persistence;
      frequency *= this.lacunarity;
    }
    
    // Normalize to 0-1 range
    return (total / maxValue + 1) / 2;
  }
  
  /**
   * Redistribute height values for more interesting terrain
   * Using power function creates more dramatic mountains and valleys
   */
  private redistribute(value: number): number {
    return Math.pow(value, 1.5);
  }
  
  /**
   * Deterministic random based on position (for bedrock placement)
   */
  private deterministicRandom(x: number, y: number, z: number): number {
    const n = Math.sin(x * 12.9898 + y * 78.233 + z * 45.164) * 43758.5453;
    return n - Math.floor(n);
  }
  
  /**
   * Get the seed used for this generator
   */
  getSeed(): string {
    return this.seed;
  }
}
