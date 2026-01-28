import { test, expect } from 'bun:test';
import * as THREE from 'three';
import { ChunkMeshBuilder } from './ChunkMeshBuilder';
import { Chunk } from './Chunk';
import { BlockType } from './BlockRegistry';

function getSolidMesh(group: THREE.Group): THREE.Mesh | null {
  for (const child of group.children) {
    if (child instanceof THREE.Mesh && child.renderOrder === 0) {
      return child;
    }
  }
  return group.children[0] as THREE.Mesh | null;
}

test('ChunkMeshBuilder creates empty group for empty chunk', () => {
  const material = new THREE.MeshBasicMaterial();
  const builder = new ChunkMeshBuilder(material);
  const chunk = new Chunk(0, 0);
  
  const group = builder.buildMesh(chunk, () => BlockType.AIR);
  
  expect(group).toBeInstanceOf(THREE.Group);
  expect(group.children.length).toBe(0);
});

test('ChunkMeshBuilder creates geometry for single block', () => {
  const material = new THREE.MeshBasicMaterial();
  const builder = new ChunkMeshBuilder(material);
  const chunk = new Chunk(0, 0);
  chunk.setBlock(8, 64, 8, BlockType.STONE);
  
  const group = builder.buildMesh(chunk, () => BlockType.AIR);
  
  expect(group).toBeInstanceOf(THREE.Group);
  expect(group.children.length).toBe(1);
  
  const mesh = getSolidMesh(group);
  expect(mesh).toBeInstanceOf(THREE.Mesh);
  
  const positions = mesh!.geometry.getAttribute('position');
  expect(positions).toBeDefined();
  expect(positions.count).toBe(24); // 6 faces * 4 vertices
  
  const indices = mesh!.geometry.getIndex();
  expect(indices).toBeDefined();
  expect(indices!.count).toBe(36); // 6 faces * 2 triangles * 3 indices
});

test('ChunkMeshBuilder culls faces between adjacent solid blocks', () => {
  const material = new THREE.MeshBasicMaterial();
  const builder = new ChunkMeshBuilder(material);
  const chunk = new Chunk(0, 0);
  
  chunk.setBlock(8, 64, 8, BlockType.STONE);
  chunk.setBlock(9, 64, 8, BlockType.STONE);
  
  const group = builder.buildMesh(chunk, () => BlockType.AIR);
  const mesh = getSolidMesh(group);
  
  const positions = mesh!.geometry.getAttribute('position');
  expect(positions.count).toBe(40); // 2 blocks * 6 faces - 2 shared faces = 10 faces * 4 vertices
  
  const indices = mesh!.geometry.getIndex();
  expect(indices!.count).toBe(60); // 10 faces * 6 indices
});

test('ChunkMeshBuilder uses neighbor callback for chunk boundaries', () => {
  const material = new THREE.MeshBasicMaterial();
  const builder = new ChunkMeshBuilder(material);
  const chunk = new Chunk(0, 0);
  chunk.setBlock(0, 64, 0, BlockType.STONE);
  
  let callbackCalled = false;
  const neighborGetter = (x: number, y: number, z: number) => {
    if (x < 0 || z < 0) callbackCalled = true;
    return BlockType.AIR;
  };
  
  builder.buildMesh(chunk, neighborGetter);
  
  expect(callbackCalled).toBe(true);
});

test('ChunkMeshBuilder generates correct UVs and normals', () => {
  const material = new THREE.MeshBasicMaterial();
  const builder = new ChunkMeshBuilder(material);
  const chunk = new Chunk(0, 0);
  chunk.setBlock(8, 64, 8, BlockType.GRASS);
  
  const group = builder.buildMesh(chunk, () => BlockType.AIR);
  const mesh = getSolidMesh(group);
  
  const uvs = mesh!.geometry.getAttribute('uv');
  expect(uvs).toBeDefined();
  expect(uvs.count).toBe(24);
  
  const normals = mesh!.geometry.getAttribute('normal');
  expect(normals).toBeDefined();
  expect(normals.count).toBe(24);
});

test('ChunkMeshBuilder separates water into its own mesh', () => {
  const material = new THREE.MeshBasicMaterial();
  const builder = new ChunkMeshBuilder(material);
  const chunk = new Chunk(0, 0);
  chunk.setBlock(8, 64, 8, BlockType.STONE);
  chunk.setBlock(9, 64, 8, BlockType.WATER);
  
  const group = builder.buildMesh(chunk, () => BlockType.AIR);
  
  expect(group.children.length).toBe(2); // solid mesh + water mesh
  
  const waterMesh = group.children.find(c => (c as THREE.Mesh).renderOrder === 1) as THREE.Mesh;
  expect(waterMesh).toBeDefined();
  expect((waterMesh.material as THREE.MeshLambertMaterial).transparent).toBe(true);
});

console.log('ChunkMeshBuilder tests defined');
