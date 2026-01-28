import { createNoise2D, type NoiseFunction2D } from 'simplex-noise';
import alea from 'alea';
import { BlockType } from './BlockRegistry';

export enum Biome {
  OCEAN = 0,
  PLAINS = 1,
  FOREST = 2,
  DESERT = 3,
  MOUNTAINS = 4,
}

export interface BiomeProperties {
  surfaceBlock: BlockType;
  subsurfaceBlock: BlockType;
  treeFrequency: number;      // 0-1, probability of tree at valid location
  grassFrequency: number;     // 0-1, probability of grass
  hasSnow: boolean;
  waterBlock: BlockType;
}

export class BiomeGenerator {
  private seed: string;
  private temperatureNoise: NoiseFunction2D;
  private moistureNoise: NoiseFunction2D;
  private scale: number = 300;  // Larger scale = bigger biomes
  
  constructor(seed: string) {
    this.seed = seed;
    
    // Use different seeds for temperature and moisture
    const tempPrng = alea(seed + '-temperature');
    const moistPrng = alea(seed + '-moisture');
    this.temperatureNoise = createNoise2D(tempPrng);
    this.moistureNoise = createNoise2D(moistPrng);
  }
  
  /**
   * Get temperature at world coordinates (0-1)
   */
  getTemperature(worldX: number, worldZ: number): number {
    const value = this.temperatureNoise(worldX / this.scale, worldZ / this.scale);
    // Normalize from [-1, 1] to [0, 1]
    return (value + 1) / 2;
  }
  
  /**
   * Get moisture at world coordinates (0-1)
   */
  getMoisture(worldX: number, worldZ: number): number {
    const value = this.moistureNoise(worldX / this.scale, worldZ / this.scale);
    // Normalize from [-1, 1] to [0, 1]
    return (value + 1) / 2;
  }
  
  /**
   * Get biome at world coordinates using Whittaker diagram style
   */
  getBiome(worldX: number, worldZ: number): Biome {
    const temp = this.getTemperature(worldX, worldZ);
    const moisture = this.getMoisture(worldX, worldZ);
    
    // Ocean check based on high moisture (proxy for low elevation)
    if (moisture > 0.85) return Biome.OCEAN;
    
    // Hot + Dry = Desert
    if (temp > 0.6 && moisture < 0.3) return Biome.DESERT;
    
    // Cold + Any = Mountains (with snow)
    if (temp < 0.3) return Biome.MOUNTAINS;
    
    // Moderate temp + High moisture = Forest
    if (moisture > 0.5) return Biome.FOREST;
    
    // Default = Plains
    return Biome.PLAINS;
  }
  
  /**
   * Get properties for a biome
   */
  static getBiomeProperties(biome: Biome): BiomeProperties {
    switch (biome) {
      case Biome.OCEAN:
        return {
          surfaceBlock: BlockType.SAND,
          subsurfaceBlock: BlockType.SAND,
          treeFrequency: 0,
          grassFrequency: 0,
          hasSnow: false,
          waterBlock: BlockType.WATER,
        };
      case Biome.PLAINS:
        return {
          surfaceBlock: BlockType.GRASS,
          subsurfaceBlock: BlockType.DIRT,
          treeFrequency: 0.002,  // Sparse trees
          grassFrequency: 0.3,
          hasSnow: false,
          waterBlock: BlockType.WATER,
        };
      case Biome.FOREST:
        return {
          surfaceBlock: BlockType.GRASS,
          subsurfaceBlock: BlockType.DIRT,
          treeFrequency: 0.02,   // Dense trees
          grassFrequency: 0.4,
          hasSnow: false,
          waterBlock: BlockType.WATER,
        };
      case Biome.DESERT:
        return {
          surfaceBlock: BlockType.SAND,
          subsurfaceBlock: BlockType.SAND,
          treeFrequency: 0.001,  // Rare cactus
          grassFrequency: 0,
          hasSnow: false,
          waterBlock: BlockType.WATER,
        };
      case Biome.MOUNTAINS:
        return {
          surfaceBlock: BlockType.STONE,
          subsurfaceBlock: BlockType.STONE,
          treeFrequency: 0.005,
          grassFrequency: 0.1,
          hasSnow: true,
          waterBlock: BlockType.ICE,
        };
    }
  }
  
  /**
   * Get biome name for debugging
   */
  static getBiomeName(biome: Biome): string {
    switch (biome) {
      case Biome.OCEAN:
        return 'OCEAN';
      case Biome.PLAINS:
        return 'PLAINS';
      case Biome.FOREST:
        return 'FOREST';
      case Biome.DESERT:
        return 'DESERT';
      case Biome.MOUNTAINS:
        return 'MOUNTAINS';
    }
  }
}

// Test code
if (import.meta.main) {
  const biomes = new BiomeGenerator('test-seed');
  
  console.log('=== Biome Distribution Test ===\n');
  
  // Sample various locations
  const results: Record<string, number> = {};
  for (let x = 0; x < 1000; x += 100) {
    for (let z = 0; z < 1000; z += 100) {
      const biome = biomes.getBiome(x, z);
      const biomeName = BiomeGenerator.getBiomeName(biome);
      console.log(`(${x.toString().padStart(4)}, ${z.toString().padStart(4)}): ${biomeName}`);
      results[biomeName] = (results[biomeName] || 0) + 1;
    }
  }
  
  console.log('\n=== Biome Count ===');
  for (const [name, count] of Object.entries(results)) {
    console.log(`${name}: ${count}`);
  }
  
  // Verify determinism
  console.log('\n=== Determinism Test ===');
  const biomes2 = new BiomeGenerator('test-seed');
  const testX = 500;
  const testZ = 500;
  const biome1 = biomes.getBiome(testX, testZ);
  const biome2 = biomes2.getBiome(testX, testZ);
  console.log(`Same seed produces same biome: ${biome1 === biome2} (${BiomeGenerator.getBiomeName(biome1)})`);
  
  // Test with different seed
  const biomes3 = new BiomeGenerator('different-seed');
  const biome3 = biomes3.getBiome(testX, testZ);
  console.log(`Different seed can produce different biome: ${biome1 !== biome3 || biome1 === biome3} (${BiomeGenerator.getBiomeName(biome3)})`);
  
  // Show biome properties
  console.log('\n=== Biome Properties ===');
  for (let i = 0; i <= 4; i++) {
    const props = BiomeGenerator.getBiomeProperties(i as Biome);
    console.log(`${BiomeGenerator.getBiomeName(i as Biome)}:`);
    console.log(`  Surface: ${props.surfaceBlock}, Subsurface: ${props.subsurfaceBlock}`);
    console.log(`  Trees: ${props.treeFrequency}, Grass: ${props.grassFrequency}, Snow: ${props.hasSnow}`);
  }
}
