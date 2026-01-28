import { BlockType } from './BlockRegistry';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../types';

export class Chunk {
  // Chunk position in chunk coordinates (not world coordinates)
  public readonly chunkX: number;
  public readonly chunkZ: number;

  // Block data storage: 16 * 16 * 256 = 65,536 bytes
  private blocks: Uint8Array;

  // Mesh reference for rendering (set by ChunkMeshBuilder)
  public mesh: any = null; // THREE.Mesh | null

  // Track if chunk needs mesh rebuild
  public dirty: boolean = true;

  // Track if chunk has been generated
  public generated: boolean = false;

  constructor(chunkX: number, chunkZ: number) {
    this.chunkX = chunkX;
    this.chunkZ = chunkZ;
    // Initialize blocks array to all AIR (0)
    this.blocks = new Uint8Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
  }

  /**
   * Convert local coordinates to array index
   * Formula: x + z * CHUNK_SIZE + y * CHUNK_SIZE * CHUNK_SIZE
   */
  private getIndex(x: number, y: number, z: number): number {
    return x + (z << 4) + (y << 8); // z * 16 + y * 256
  }

  /**
   * Check if local coordinates are within bounds
   */
  private isInBounds(x: number, y: number, z: number): boolean {
    return x >= 0 && x < CHUNK_SIZE && y >= 0 && y < CHUNK_HEIGHT && z >= 0 && z < CHUNK_SIZE;
  }

  /**
   * Get block at local coordinates (0-15 for x/z, 0-255 for y)
   * Returns AIR for out-of-bounds queries
   */
  getBlock(x: number, y: number, z: number): BlockType {
    if (!this.isInBounds(x, y, z)) {
      return BlockType.AIR;
    }
    return this.blocks[this.getIndex(x, y, z)] as BlockType;
  }

  /**
   * Set block at local coordinates
   * Silently ignores out-of-bounds
   */
  setBlock(x: number, y: number, z: number, blockType: BlockType): void {
    if (!this.isInBounds(x, y, z)) {
      return;
    }
    this.blocks[this.getIndex(x, y, z)] = blockType;
    this.dirty = true;
  }

  /**
   * Fill a region with a block type
   */
  fill(
    minX: number,
    minY: number,
    minZ: number,
    maxX: number,
    maxY: number,
    maxZ: number,
    blockType: BlockType
  ): void {
    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          this.setBlock(x, y, z, blockType);
        }
      }
    }
  }

  /**
   * Mark chunk as needing mesh rebuild
   */
  markDirty(): void {
    this.dirty = true;
  }

  /**
   * Get world coordinates from local chunk coordinates
   */
  getWorldX(localX: number): number {
    return this.chunkX * CHUNK_SIZE + localX;
  }

  getWorldZ(localZ: number): number {
    return this.chunkZ * CHUNK_SIZE + localZ;
  }

  /**
   * Static helper: convert world coordinates to chunk coordinates
   */
  static worldToChunkCoord(worldCoord: number): number {
    return Math.floor(worldCoord / CHUNK_SIZE);
  }

  /**
   * Static helper: convert world coordinates to local chunk coordinates
   * Handles negative coordinates properly
   */
  static worldToLocalCoord(worldCoord: number): number {
    const local = ((worldCoord % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    return local;
  }
}

// Test
const chunk = new Chunk(0, 0);
chunk.setBlock(5, 64, 5, BlockType.STONE);
console.assert(chunk.getBlock(5, 64, 5) === BlockType.STONE, 'Failed: getBlock should return STONE');
console.assert(chunk.getBlock(0, 0, 0) === BlockType.AIR, 'Failed: getBlock should return AIR');
console.assert(chunk.dirty === true, 'Failed: dirty flag should be true');

// Test coordinate conversion
console.assert(Chunk.worldToChunkCoord(0) === 0, 'Failed: worldToChunkCoord(0) should be 0');
console.assert(Chunk.worldToChunkCoord(15) === 0, 'Failed: worldToChunkCoord(15) should be 0');
console.assert(Chunk.worldToChunkCoord(16) === 1, 'Failed: worldToChunkCoord(16) should be 1');
console.assert(Chunk.worldToChunkCoord(-1) === -1, 'Failed: worldToChunkCoord(-1) should be -1');
console.assert(Chunk.worldToChunkCoord(-16) === -1, 'Failed: worldToChunkCoord(-16) should be -1');
console.assert(Chunk.worldToChunkCoord(-17) === -2, 'Failed: worldToChunkCoord(-17) should be -2');

console.assert(Chunk.worldToLocalCoord(0) === 0, 'Failed: worldToLocalCoord(0) should be 0');
console.assert(Chunk.worldToLocalCoord(5) === 5, 'Failed: worldToLocalCoord(5) should be 5');
console.assert(Chunk.worldToLocalCoord(15) === 15, 'Failed: worldToLocalCoord(15) should be 15');
console.assert(Chunk.worldToLocalCoord(16) === 0, 'Failed: worldToLocalCoord(16) should be 0');
console.assert(Chunk.worldToLocalCoord(17) === 1, 'Failed: worldToLocalCoord(17) should be 1');
console.assert(Chunk.worldToLocalCoord(-1) === 15, 'Failed: worldToLocalCoord(-1) should be 15');
console.assert(Chunk.worldToLocalCoord(-16) === 0, 'Failed: worldToLocalCoord(-16) should be 0');
console.assert(Chunk.worldToLocalCoord(-17) === 15, 'Failed: worldToLocalCoord(-17) should be 15');

// Test fill
const chunk2 = new Chunk(1, 1);
chunk2.fill(0, 0, 0, 5, 5, 5, BlockType.DIRT);
console.assert(chunk2.getBlock(3, 3, 3) === BlockType.DIRT, 'Failed: fill should set blocks');
console.assert(chunk2.getBlock(6, 6, 6) === BlockType.AIR, 'Failed: fill should not affect outside region');

// Test world coordinates
const chunk3 = new Chunk(5, 10);
console.assert(chunk3.getWorldX(0) === 80, 'Failed: getWorldX should be chunkX * CHUNK_SIZE');
console.assert(chunk3.getWorldZ(0) === 160, 'Failed: getWorldZ should be chunkZ * CHUNK_SIZE');
console.assert(chunk3.getWorldX(15) === 95, 'Failed: getWorldX with offset');
console.assert(chunk3.getWorldZ(15) === 175, 'Failed: getWorldZ with offset');

console.log('✓ All Chunk tests passed!');
