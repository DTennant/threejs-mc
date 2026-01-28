export type Vec3 = {
  x: number;
  y: number;
  z: number;
};

export type ChunkCoord = {
  x: number;
  z: number;
};

export type BlockPos = {
  x: number;
  y: number;
  z: number;
};

export type BlockFace = 'top' | 'bottom' | 'north' | 'south' | 'east' | 'west';

export const CHUNK_SIZE = 16;
export const CHUNK_HEIGHT = 256;
export const SEA_LEVEL = 64;
