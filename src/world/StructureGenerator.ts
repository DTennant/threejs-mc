import { createNoise2D, type NoiseFunction2D } from 'simplex-noise';
import alea from 'alea';
import { BlockType } from './BlockRegistry';
import { Biome, BiomeGenerator } from './BiomeGenerator';
import { CHUNK_SIZE } from '../types';

export interface TreePlacement {
  x: number;
  z: number;
  height: number;
}

export class StructureGenerator {
  private treeNoise: NoiseFunction2D;
  private oreNoise: NoiseFunction2D;
  private prng: () => number;
  
  constructor(seed: string) {
    this.prng = alea(seed + '-structures');
    this.treeNoise = createNoise2D(alea(seed + '-trees'));
    this.oreNoise = createNoise2D(alea(seed + '-ores'));
  }
  
  shouldPlaceTree(worldX: number, worldZ: number, biome: Biome): boolean {
    const props = BiomeGenerator.getBiomeProperties(biome);
    if (props.treeFrequency === 0) return false;
    
    const noise = (this.treeNoise(worldX / 8, worldZ / 8) + 1) / 2;
    return noise < props.treeFrequency * 10;
  }
  
  getTreeHeight(): number {
    return 4 + Math.floor(this.prng() * 3); // 4-6 blocks
  }
  
  getOreType(worldY: number): BlockType | null {
    // Diamond: y < 16, very rare
    if (worldY < 16 && this.prng() < 0.001) return BlockType.DIAMOND_ORE;
    // Gold: y < 32, rare  
    if (worldY < 32 && this.prng() < 0.002) return BlockType.GOLD_ORE;
    // Iron: y < 64, uncommon
    if (worldY < 64 && this.prng() < 0.005) return BlockType.IRON_ORE;
    // Coal: y < 128, common
    if (worldY < 128 && this.prng() < 0.01) return BlockType.COAL_ORE;
    
    return null;
  }
  
  placeTree(setBlock: (x: number, y: number, z: number, type: BlockType) => void,
            baseX: number, baseY: number, baseZ: number, height: number): void {
    // Trunk
    for (let y = 0; y < height; y++) {
      setBlock(baseX, baseY + y, baseZ, BlockType.WOOD_OAK);
    }
    
    // Leaves (3x3x2 canopy + top)
    const leafY = baseY + height - 2;
    for (let dy = 0; dy < 3; dy++) {
      const radius = dy === 2 ? 1 : 2;
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (dx === 0 && dz === 0 && dy < 2) continue; // trunk space
          setBlock(baseX + dx, leafY + dy, baseZ + dz, BlockType.LEAVES_OAK);
        }
      }
    }
  }
}
