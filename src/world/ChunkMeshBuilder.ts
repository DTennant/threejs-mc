import * as THREE from 'three';
import { Chunk } from './Chunk';
import { BlockType, isTransparent } from './BlockRegistry';
import { getBlockFaceUV } from '../utils/TextureGenerator';
import { CHUNK_SIZE, CHUNK_HEIGHT, type BlockFace } from '../types';

type NeighborGetter = (worldX: number, worldY: number, worldZ: number) => BlockType;

interface FaceData {
  dir: [number, number, number];
  corners: [number, number, number][];
  uvs: [number, number][];
}

const FACES: Record<BlockFace, FaceData> = {
  top: {
    dir: [0, 1, 0],
    corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
    uvs: [[0, 1], [1, 1], [1, 0], [0, 0]],
  },
  bottom: {
    dir: [0, -1, 0],
    corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
    uvs: [[0, 0], [1, 0], [1, 1], [0, 1]],
  },
  north: {
    dir: [0, 0, -1],
    corners: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]],
    uvs: [[0, 0], [0, 1], [1, 1], [1, 0]],
  },
  south: {
    dir: [0, 0, 1],
    corners: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]],
    uvs: [[0, 0], [0, 1], [1, 1], [1, 0]],
  },
  east: {
    dir: [1, 0, 0],
    corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]],
    uvs: [[0, 0], [0, 1], [1, 1], [1, 0]],
  },
  west: {
    dir: [-1, 0, 0],
    corners: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]],
    uvs: [[0, 0], [0, 1], [1, 1], [1, 0]],
  },
};

function addFace(
  positions: number[],
  normals: number[],
  uvs: number[],
  indices: number[],
  worldX: number,
  worldY: number,
  worldZ: number,
  blockType: BlockType,
  faceName: BlockFace,
  face: FaceData
): void {
  const baseIndex = positions.length / 3;
  const [nx, ny, nz] = face.dir;
  const [u1, v1, u2, v2] = getBlockFaceUV(blockType, faceName);
  
  for (let i = 0; i < 4; i++) {
    const corner = face.corners[i];
    const uv = face.uvs[i];
    if (!corner || !uv) continue;
    
    const [cx, cy, cz] = corner;
    positions.push(worldX + cx, worldY + cy, worldZ + cz);
    normals.push(nx, ny, nz);
    
    const u = u1 + uv[0] * (u2 - u1);
    const v = v1 + uv[1] * (v2 - v1);
    uvs.push(u, v);
  }
  
  indices.push(baseIndex, baseIndex + 1, baseIndex + 2, baseIndex, baseIndex + 2, baseIndex + 3);
}

export class ChunkMeshBuilder {
  private solidMaterial: THREE.Material;
  private waterMaterial: THREE.Material;
  
  constructor(solidMaterial: THREE.Material, waterMaterial?: THREE.Material) {
    this.solidMaterial = solidMaterial;
    this.waterMaterial = waterMaterial || this.createWaterMaterial();
  }
  
  private createWaterMaterial(): THREE.Material {
    return new THREE.MeshLambertMaterial({
      color: 0x3a7ac9,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
  }
  
  buildMesh(chunk: Chunk, getNeighborBlock: NeighborGetter): THREE.Group {
    const solidPositions: number[] = [];
    const solidNormals: number[] = [];
    const solidUvs: number[] = [];
    const solidIndices: number[] = [];
    
    const waterPositions: number[] = [];
    const waterNormals: number[] = [];
    const waterUvs: number[] = [];
    const waterIndices: number[] = [];
    
    for (let y = 0; y < CHUNK_HEIGHT; y++) {
      for (let z = 0; z < CHUNK_SIZE; z++) {
        for (let x = 0; x < CHUNK_SIZE; x++) {
          const blockType = chunk.getBlock(x, y, z);
          if (blockType === BlockType.AIR) continue;
          
          const worldX = chunk.getWorldX(x);
          const worldZ = chunk.getWorldZ(z);
          
          const isWater = blockType === BlockType.WATER;
          const positions = isWater ? waterPositions : solidPositions;
          const normals = isWater ? waterNormals : solidNormals;
          const uvs = isWater ? waterUvs : solidUvs;
          const indices = isWater ? waterIndices : solidIndices;
          
          for (const [faceName, face] of Object.entries(FACES) as [BlockFace, typeof FACES[BlockFace]][]) {
            const [dx, dy, dz] = face.dir;
            const nx = x + dx;
            const ny = y + dy;
            const nz = z + dz;
            
            let neighborType: BlockType;
            if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE || ny < 0 || ny >= CHUNK_HEIGHT) {
              neighborType = getNeighborBlock(worldX + dx, y + dy, worldZ + dz);
            } else {
              neighborType = chunk.getBlock(nx, ny, nz);
            }
            
            const shouldRender = isWater
              ? neighborType !== BlockType.WATER
              : isTransparent(neighborType);
            
            if (shouldRender) {
              addFace(positions, normals, uvs, indices, worldX, y, worldZ, blockType, faceName, face);
            }
          }
        }
      }
    }
    
    const group = new THREE.Group();
    
    if (solidPositions.length > 0) {
      const solidGeometry = new THREE.BufferGeometry();
      solidGeometry.setAttribute('position', new THREE.Float32BufferAttribute(solidPositions, 3));
      solidGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(solidNormals, 3));
      solidGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(solidUvs, 2));
      solidGeometry.setIndex(solidIndices);
      
      const solidMesh = new THREE.Mesh(solidGeometry, this.solidMaterial);
      group.add(solidMesh);
    }
    
    if (waterPositions.length > 0) {
      const waterGeometry = new THREE.BufferGeometry();
      waterGeometry.setAttribute('position', new THREE.Float32BufferAttribute(waterPositions, 3));
      waterGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(waterNormals, 3));
      waterGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(waterUvs, 2));
      waterGeometry.setIndex(waterIndices);
      
      const waterMesh = new THREE.Mesh(waterGeometry, this.waterMaterial);
      waterMesh.renderOrder = 1;
      group.add(waterMesh);
    }
    
    return group;
  }
}
