import * as THREE from 'three';
import { Chunk } from './Chunk';
import { TerrainGenerator } from './TerrainGenerator';
import { BiomeGenerator } from './BiomeGenerator';
import { BlockType } from './BlockRegistry';
import { CHUNK_SIZE, CHUNK_HEIGHT, SEA_LEVEL } from '../types';

type ChunkMeshBuilder = {
  buildMesh(chunk: Chunk, getNeighborBlock: (x: number, y: number, z: number) => BlockType): THREE.Object3D;
};

export class World {
  private chunks: Map<string, Chunk> = new Map();
  private terrain: TerrainGenerator;
  private biomes: BiomeGenerator;
  private scene: THREE.Scene;
  private chunkMaterial: THREE.Material;
  private meshBuilder: ChunkMeshBuilder | null = null;

  public renderDistance = 4;
  public seed: string;

  constructor(scene: THREE.Scene, material: THREE.Material, seed: string = 'minecraft') {
    this.scene = scene;
    this.chunkMaterial = material;
    this.seed = seed;
    this.terrain = new TerrainGenerator(seed);
    this.biomes = new BiomeGenerator(seed);
  }

  setMeshBuilder(builder: ChunkMeshBuilder): void {
    this.meshBuilder = builder;
  }

  private getChunkKey(chunkX: number, chunkZ: number): string {
    return `${chunkX},${chunkZ}`;
  }

  getChunk(chunkX: number, chunkZ: number): Chunk | undefined {
    return this.chunks.get(this.getChunkKey(chunkX, chunkZ));
  }

  generateChunk(chunkX: number, chunkZ: number): Chunk {
    const chunk = new Chunk(chunkX, chunkZ);

    for (let localX = 0; localX < CHUNK_SIZE; localX++) {
      for (let localZ = 0; localZ < CHUNK_SIZE; localZ++) {
        const worldX = chunk.getWorldX(localX);
        const worldZ = chunk.getWorldZ(localZ);

        const height = this.terrain.getHeight(worldX, worldZ);
        const biome = this.biomes.getBiome(worldX, worldZ);
        const props = BiomeGenerator.getBiomeProperties(biome);

        for (let y = 0; y < CHUNK_HEIGHT; y++) {
          let blockType: BlockType;

          if (y > height) {
            blockType = y <= SEA_LEVEL ? BlockType.WATER : BlockType.AIR;
          } else if (y === height) {
            if (height < SEA_LEVEL) {
              blockType = BlockType.SAND;
            } else {
              blockType = props.surfaceBlock;
            }
          } else if (y >= height - 3) {
            if (height < SEA_LEVEL) {
              blockType = BlockType.SAND;
            } else {
              blockType = props.subsurfaceBlock;
            }
          } else if (y < 5) {
            const bedrockChance = (5 - y) / 5;
            blockType = y === 0 || Math.random() < bedrockChance 
              ? BlockType.BEDROCK 
              : BlockType.STONE;
          } else {
            blockType = BlockType.STONE;
          }

          chunk.setBlock(localX, y, localZ, blockType);
        }
      }
    }

    chunk.generated = true;
    chunk.dirty = true;
    this.chunks.set(this.getChunkKey(chunkX, chunkZ), chunk);
    return chunk;
  }

  getBlock(worldX: number, worldY: number, worldZ: number): BlockType {
    if (worldY < 0 || worldY >= CHUNK_HEIGHT) return BlockType.AIR;

    const chunkX = Chunk.worldToChunkCoord(worldX);
    const chunkZ = Chunk.worldToChunkCoord(worldZ);
    const chunk = this.chunks.get(this.getChunkKey(chunkX, chunkZ));

    if (!chunk) return BlockType.AIR;

    const localX = Chunk.worldToLocalCoord(worldX);
    const localZ = Chunk.worldToLocalCoord(worldZ);

    return chunk.getBlock(localX, worldY, localZ);
  }

  setBlock(worldX: number, worldY: number, worldZ: number, blockType: BlockType): void {
    if (worldY < 0 || worldY >= CHUNK_HEIGHT) return;

    const chunkX = Chunk.worldToChunkCoord(worldX);
    const chunkZ = Chunk.worldToChunkCoord(worldZ);
    const chunk = this.chunks.get(this.getChunkKey(chunkX, chunkZ));

    if (!chunk) return;

    const localX = Chunk.worldToLocalCoord(worldX);
    const localZ = Chunk.worldToLocalCoord(worldZ);

    chunk.setBlock(localX, worldY, localZ, blockType);
    chunk.markDirty();

    // Mark neighboring chunks dirty if block is at edge
    if (localX === 0) {
      const neighbor = this.getChunk(chunkX - 1, chunkZ);
      if (neighbor) neighbor.markDirty();
    }
    if (localX === CHUNK_SIZE - 1) {
      const neighbor = this.getChunk(chunkX + 1, chunkZ);
      if (neighbor) neighbor.markDirty();
    }
    if (localZ === 0) {
      const neighbor = this.getChunk(chunkX, chunkZ - 1);
      if (neighbor) neighbor.markDirty();
    }
    if (localZ === CHUNK_SIZE - 1) {
      const neighbor = this.getChunk(chunkX, chunkZ + 1);
      if (neighbor) neighbor.markDirty();
    }
  }

  update(playerX: number, playerZ: number): void {
    const playerChunkX = Chunk.worldToChunkCoord(playerX);
    const playerChunkZ = Chunk.worldToChunkCoord(playerZ);

    // Load chunks within render distance
    for (let dx = -this.renderDistance; dx <= this.renderDistance; dx++) {
      for (let dz = -this.renderDistance; dz <= this.renderDistance; dz++) {
        const cx = playerChunkX + dx;
        const cz = playerChunkZ + dz;
        const key = this.getChunkKey(cx, cz);

        if (!this.chunks.has(key)) {
          this.generateChunk(cx, cz);
        }
      }
    }

    // Unload distant chunks
    const unloadDistance = this.renderDistance + 2;
    const chunksToRemove: string[] = [];
    
    for (const [key, chunk] of this.chunks) {
      const dist = Math.max(
        Math.abs(chunk.chunkX - playerChunkX),
        Math.abs(chunk.chunkZ - playerChunkZ)
      );
      if (dist > unloadDistance) {
        if (chunk.mesh) {
          this.scene.remove(chunk.mesh);
          this.disposeObject(chunk.mesh);
        }
        chunksToRemove.push(key);
      }
    }

    for (const key of chunksToRemove) {
      this.chunks.delete(key);
    }

    this.rebuildDirtyChunks();
  }

  private disposeObject(obj: THREE.Object3D): void {
    while (obj.children.length > 0) {
      const child = obj.children[0];
      if (child) {
        this.disposeObject(child);
        obj.remove(child);
      }
    }
    
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
    }
  }

  rebuildDirtyChunks(): void {
    if (!this.meshBuilder) return;

    const getNeighborBlock = (x: number, y: number, z: number): BlockType => {
      return this.getBlock(x, y, z);
    };

    for (const chunk of this.chunks.values()) {
      if (chunk.dirty && chunk.generated) {
        if (chunk.mesh) {
          this.scene.remove(chunk.mesh);
          this.disposeObject(chunk.mesh);
        }

        chunk.mesh = this.meshBuilder.buildMesh(chunk, getNeighborBlock);
        this.scene.add(chunk.mesh);
        chunk.dirty = false;
      }
    }
  }

  getChunkCount(): number {
    return this.chunks.size;
  }

  dispose(): void {
    for (const chunk of this.chunks.values()) {
      if (chunk.mesh) {
        this.scene.remove(chunk.mesh);
        this.disposeObject(chunk.mesh);
      }
    }
    this.chunks.clear();
  }
}
