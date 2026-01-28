/**
 * TextureGenerator - Procedural 16x16 Minecraft-style pixel art textures
 * Generates a 256x256 texture atlas at runtime using Canvas API
 */

import { BlockType } from '../world/BlockRegistry';
import type { BlockFace } from '../types';

// Atlas configuration
export const ATLAS_SIZE = 256;
export const TILE_SIZE = 16;
export const TILES_PER_ROW = ATLAS_SIZE / TILE_SIZE; // 16

// Texture atlas positions (column, row)
export const TEXTURE_COORDS: Record<string, [number, number]> = {
  // Row 0
  grass_top: [0, 0],
  grass_side: [1, 0],
  dirt: [2, 0],
  stone: [3, 0],
  cobblestone: [4, 0],
  sand: [5, 0],
  gravel: [6, 0],
  water: [7, 0],
  wood_oak_side: [8, 0],
  wood_oak_top: [9, 0],
  wood_birch_side: [10, 0],
  leaves_oak: [11, 0],
  bedrock: [12, 0],
  coal_ore: [13, 0],
  iron_ore: [14, 0],
  gold_ore: [15, 0],
  // Row 1
  diamond_ore: [0, 1],
  glass: [1, 1],
  planks_oak: [2, 1],
  crafting_table_top: [3, 1],
  crafting_table_side: [4, 1],
  furnace_front: [5, 1],
  furnace_side: [6, 1],
  snow: [7, 1],
  ice: [8, 1],
  clay: [9, 1],
  cactus_side: [10, 1],
  cactus_top: [11, 1],
  wood_spruce_side: [12, 1],
  leaves_birch: [13, 1],
  wood_birch_top: [14, 1],
  grass_side_snow: [15, 1],
};

// Block face texture mapping
export const BLOCK_TEXTURES: Record<BlockType, Record<BlockFace, string>> = {
  [BlockType.AIR]: {
    top: 'grass_top', bottom: 'grass_top', north: 'grass_top',
    south: 'grass_top', east: 'grass_top', west: 'grass_top',
  },
  [BlockType.GRASS]: {
    top: 'grass_top', bottom: 'dirt', north: 'grass_side',
    south: 'grass_side', east: 'grass_side', west: 'grass_side',
  },
  [BlockType.DIRT]: {
    top: 'dirt', bottom: 'dirt', north: 'dirt',
    south: 'dirt', east: 'dirt', west: 'dirt',
  },
  [BlockType.STONE]: {
    top: 'stone', bottom: 'stone', north: 'stone',
    south: 'stone', east: 'stone', west: 'stone',
  },
  [BlockType.COBBLESTONE]: {
    top: 'cobblestone', bottom: 'cobblestone', north: 'cobblestone',
    south: 'cobblestone', east: 'cobblestone', west: 'cobblestone',
  },
  [BlockType.SAND]: {
    top: 'sand', bottom: 'sand', north: 'sand',
    south: 'sand', east: 'sand', west: 'sand',
  },
  [BlockType.GRAVEL]: {
    top: 'gravel', bottom: 'gravel', north: 'gravel',
    south: 'gravel', east: 'gravel', west: 'gravel',
  },
  [BlockType.WATER]: {
    top: 'water', bottom: 'water', north: 'water',
    south: 'water', east: 'water', west: 'water',
  },
  [BlockType.WOOD_OAK]: {
    top: 'wood_oak_top', bottom: 'wood_oak_top', north: 'wood_oak_side',
    south: 'wood_oak_side', east: 'wood_oak_side', west: 'wood_oak_side',
  },
  [BlockType.WOOD_BIRCH]: {
    top: 'wood_birch_top', bottom: 'wood_birch_top', north: 'wood_birch_side',
    south: 'wood_birch_side', east: 'wood_birch_side', west: 'wood_birch_side',
  },
  [BlockType.WOOD_SPRUCE]: {
    top: 'wood_oak_top', bottom: 'wood_oak_top', north: 'wood_spruce_side',
    south: 'wood_spruce_side', east: 'wood_spruce_side', west: 'wood_spruce_side',
  },
  [BlockType.LEAVES_OAK]: {
    top: 'leaves_oak', bottom: 'leaves_oak', north: 'leaves_oak',
    south: 'leaves_oak', east: 'leaves_oak', west: 'leaves_oak',
  },
  [BlockType.LEAVES_BIRCH]: {
    top: 'leaves_birch', bottom: 'leaves_birch', north: 'leaves_birch',
    south: 'leaves_birch', east: 'leaves_birch', west: 'leaves_birch',
  },
  [BlockType.BEDROCK]: {
    top: 'bedrock', bottom: 'bedrock', north: 'bedrock',
    south: 'bedrock', east: 'bedrock', west: 'bedrock',
  },
  [BlockType.COAL_ORE]: {
    top: 'coal_ore', bottom: 'coal_ore', north: 'coal_ore',
    south: 'coal_ore', east: 'coal_ore', west: 'coal_ore',
  },
  [BlockType.IRON_ORE]: {
    top: 'iron_ore', bottom: 'iron_ore', north: 'iron_ore',
    south: 'iron_ore', east: 'iron_ore', west: 'iron_ore',
  },
  [BlockType.GOLD_ORE]: {
    top: 'gold_ore', bottom: 'gold_ore', north: 'gold_ore',
    south: 'gold_ore', east: 'gold_ore', west: 'gold_ore',
  },
  [BlockType.DIAMOND_ORE]: {
    top: 'diamond_ore', bottom: 'diamond_ore', north: 'diamond_ore',
    south: 'diamond_ore', east: 'diamond_ore', west: 'diamond_ore',
  },
  [BlockType.GLASS]: {
    top: 'glass', bottom: 'glass', north: 'glass',
    south: 'glass', east: 'glass', west: 'glass',
  },
  [BlockType.PLANKS_OAK]: {
    top: 'planks_oak', bottom: 'planks_oak', north: 'planks_oak',
    south: 'planks_oak', east: 'planks_oak', west: 'planks_oak',
  },
  [BlockType.CRAFTING_TABLE]: {
    top: 'crafting_table_top', bottom: 'planks_oak', north: 'crafting_table_side',
    south: 'crafting_table_side', east: 'crafting_table_side', west: 'crafting_table_side',
  },
  [BlockType.FURNACE]: {
    top: 'furnace_side', bottom: 'furnace_side', north: 'furnace_front',
    south: 'furnace_side', east: 'furnace_side', west: 'furnace_side',
  },
  [BlockType.SNOW]: {
    top: 'snow', bottom: 'snow', north: 'snow',
    south: 'snow', east: 'snow', west: 'snow',
  },
  [BlockType.ICE]: {
    top: 'ice', bottom: 'ice', north: 'ice',
    south: 'ice', east: 'ice', west: 'ice',
  },
  [BlockType.CLAY]: {
    top: 'clay', bottom: 'clay', north: 'clay',
    south: 'clay', east: 'clay', west: 'clay',
  },
  [BlockType.CACTUS]: {
    top: 'cactus_top', bottom: 'cactus_top', north: 'cactus_side',
    south: 'cactus_side', east: 'cactus_side', west: 'cactus_side',
  },
};

// Color palettes for each texture (classic Minecraft colors)
const COLORS = {
  // Greens
  grass_bright: '#7cbd6b',
  grass_mid: '#5a9c4a',
  grass_dark: '#4a8c3a',
  grass_shadow: '#3a7c2a',
  
  // Browns (dirt/wood)
  dirt_light: '#9b7653',
  dirt_mid: '#866043',
  dirt_dark: '#6b4423',
  dirt_shadow: '#553318',
  
  // Stone grays
  stone_light: '#9a9a9a',
  stone_mid: '#7a7a7a',
  stone_dark: '#5a5a5a',
  stone_shadow: '#4a4a4a',
  
  // Sand/tan
  sand_light: '#e3dba0',
  sand_mid: '#d4c98a',
  sand_dark: '#c4b97a',
  
  // Water blues
  water_light: '#4a90d9',
  water_mid: '#3a7ac9',
  water_dark: '#2a6ab9',
  
  // Wood browns
  oak_light: '#b8945f',
  oak_mid: '#9a7a4f',
  oak_dark: '#7a5a3f',
  oak_ring: '#6a4a2f',
  
  birch_light: '#d5cdb6',
  birch_mid: '#c5bda6',
  birch_dark: '#2a2a2a',
  
  spruce_dark: '#4a3a2a',
  spruce_mid: '#5a4a3a',
  spruce_light: '#6a5a4a',
  
  // Leaves
  leaves_light: '#5a9c4a',
  leaves_mid: '#4a8c3a',
  leaves_dark: '#3a7c2a',
  leaves_birch: '#6aac5a',
  
  // Ores
  coal_black: '#2a2a2a',
  iron_tan: '#d4a574',
  gold_yellow: '#fcee4b',
  diamond_cyan: '#4aedd9',
  
  // Bedrock
  bedrock_dark: '#2a2a2a',
  bedrock_mid: '#3a3a3a',
  bedrock_light: '#4a4a4a',
  
  // Glass
  glass_tint: '#c8e4f8',
  glass_frame: '#a8c4d8',
  
  // Snow/Ice
  snow_white: '#fafafa',
  snow_shadow: '#e8e8e8',
  ice_light: '#a8d8f8',
  ice_mid: '#98c8e8',
  
  // Clay
  clay_light: '#9aa4b4',
  clay_mid: '#8a94a4',
  clay_dark: '#7a8494',
  
  // Cactus
  cactus_light: '#5a9c4a',
  cactus_mid: '#4a8c3a',
  cactus_dark: '#3a7c2a',
  cactus_spine: '#2a5c1a',
  
  // Furnace
  furnace_light: '#8a8a8a',
  furnace_mid: '#6a6a6a',
  furnace_dark: '#3a3a3a',
  furnace_fire: '#ff6a00',
};

// Simple seeded random for consistent textures
function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
}

// Parse hex color to RGB
function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [parseInt(result[1] ?? '0', 16), parseInt(result[2] ?? '0', 16), parseInt(result[3] ?? '0', 16)]
    : [0, 0, 0];
}

// Set pixel in ImageData
function setPixel(
  data: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  color: string,
  alpha = 255
): void {
  const [r, g, b] = hexToRgb(color);
  const idx = (y * width + x) * 4;
  data[idx] = r;
  data[idx + 1] = g;
  data[idx + 2] = b;
  data[idx + 3] = alpha;
}

// Fill rectangle
function fillRect(
  data: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  alpha = 255
): void {
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      setPixel(data, width, px, py, color, alpha);
    }
  }
}

// Texture drawing functions
type TextureDrawer = (data: Uint8ClampedArray, width: number, ox: number, oy: number) => void;

const textureDrawers: Record<string, TextureDrawer> = {
  grass_top: (data, width, ox, oy) => {
    const rand = seededRandom(1);
    // Base green
    fillRect(data, width, ox, oy, 16, 16, COLORS.grass_mid);
    // Add variation
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.2) setPixel(data, width, ox + x, oy + y, COLORS.grass_bright);
        else if (r < 0.35) setPixel(data, width, ox + x, oy + y, COLORS.grass_dark);
        else if (r < 0.45) setPixel(data, width, ox + x, oy + y, COLORS.grass_shadow);
      }
    }
  },

  grass_side: (data, width, ox, oy) => {
    const rand = seededRandom(2);
    // Dirt base
    fillRect(data, width, ox, oy, 16, 16, COLORS.dirt_mid);
    // Add dirt variation
    for (let y = 3; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.15) setPixel(data, width, ox + x, oy + y, COLORS.dirt_light);
        else if (r < 0.3) setPixel(data, width, ox + x, oy + y, COLORS.dirt_dark);
        else if (r < 0.4) setPixel(data, width, ox + x, oy + y, COLORS.dirt_shadow);
      }
    }
    // Green grass top edge (irregular)
    for (let x = 0; x < 16; x++) {
      const height = 2 + Math.floor(rand() * 2);
      for (let y = 0; y < height; y++) {
        const r = rand();
        const color = r < 0.3 ? COLORS.grass_bright : r < 0.6 ? COLORS.grass_mid : COLORS.grass_dark;
        setPixel(data, width, ox + x, oy + y, color);
      }
    }
  },

  dirt: (data, width, ox, oy) => {
    const rand = seededRandom(3);
    fillRect(data, width, ox, oy, 16, 16, COLORS.dirt_mid);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.15) setPixel(data, width, ox + x, oy + y, COLORS.dirt_light);
        else if (r < 0.3) setPixel(data, width, ox + x, oy + y, COLORS.dirt_dark);
        else if (r < 0.4) setPixel(data, width, ox + x, oy + y, COLORS.dirt_shadow);
      }
    }
  },

  stone: (data, width, ox, oy) => {
    const rand = seededRandom(4);
    fillRect(data, width, ox, oy, 16, 16, COLORS.stone_mid);
    // Add cracks and variation
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.2) setPixel(data, width, ox + x, oy + y, COLORS.stone_light);
        else if (r < 0.35) setPixel(data, width, ox + x, oy + y, COLORS.stone_dark);
        else if (r < 0.42) setPixel(data, width, ox + x, oy + y, COLORS.stone_shadow);
      }
    }
    // Add some crack lines
    const cracks = [[2, 3, 5], [8, 7, 4], [12, 11, 3], [5, 14, 4]];
    for (const crack of cracks) {
      const [cx, cy, len] = crack;
      if (cx === undefined || cy === undefined || len === undefined) continue;
      for (let i = 0; i < len; i++) {
        setPixel(data, width, ox + cx + i, oy + cy, COLORS.stone_shadow);
      }
    }
  },

  cobblestone: (data, width, ox, oy) => {
    const rand = seededRandom(5);
    fillRect(data, width, ox, oy, 16, 16, COLORS.stone_dark);
    // Draw irregular stone shapes
    const stones = [
      [0, 0, 5, 4], [6, 0, 5, 5], [12, 0, 4, 4],
      [0, 5, 4, 5], [5, 5, 6, 5], [12, 4, 4, 5],
      [0, 11, 5, 5], [6, 11, 5, 5], [12, 10, 4, 6],
    ];
    for (const stone of stones) {
      const [sx, sy, sw, sh] = stone;
      if (sx === undefined || sy === undefined || sw === undefined || sh === undefined) continue;
      const shade = rand() < 0.5 ? COLORS.stone_mid : COLORS.stone_light;
      fillRect(data, width, ox + sx, oy + sy, sw - 1, sh - 1, shade);
    }
  },

  sand: (data, width, ox, oy) => {
    const rand = seededRandom(6);
    fillRect(data, width, ox, oy, 16, 16, COLORS.sand_mid);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.25) setPixel(data, width, ox + x, oy + y, COLORS.sand_light);
        else if (r < 0.4) setPixel(data, width, ox + x, oy + y, COLORS.sand_dark);
      }
    }
  },

  gravel: (data, width, ox, oy) => {
    const rand = seededRandom(7);
    fillRect(data, width, ox, oy, 16, 16, COLORS.stone_mid);
    // Draw pebbles
    for (let i = 0; i < 25; i++) {
      const px = Math.floor(rand() * 14);
      const py = Math.floor(rand() * 14);
      const r = rand();
      const color = r < 0.3 ? COLORS.stone_light : r < 0.6 ? COLORS.stone_dark : COLORS.dirt_mid;
      fillRect(data, width, ox + px, oy + py, 2, 2, color);
    }
  },

  water: (data, width, ox, oy) => {
    const rand = seededRandom(8);
    fillRect(data, width, ox, oy, 16, 16, COLORS.water_mid, 180);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.2) setPixel(data, width, ox + x, oy + y, COLORS.water_light, 180);
        else if (r < 0.35) setPixel(data, width, ox + x, oy + y, COLORS.water_dark, 180);
      }
    }
  },

  wood_oak_side: (data, width, ox, oy) => {
    const rand = seededRandom(9);
    fillRect(data, width, ox, oy, 16, 16, COLORS.oak_mid);
    // Vertical bark lines
    for (let x = 0; x < 16; x++) {
      if (x % 3 === 0 || x % 5 === 0) {
        for (let y = 0; y < 16; y++) {
          const r = rand();
          if (r < 0.7) setPixel(data, width, ox + x, oy + y, COLORS.oak_dark);
        }
      }
    }
    // Add some lighter spots
    for (let i = 0; i < 8; i++) {
      const px = Math.floor(rand() * 14);
      const py = Math.floor(rand() * 14);
      setPixel(data, width, ox + px, oy + py, COLORS.oak_light);
    }
  },

  wood_oak_top: (data, width, ox, oy) => {
    const rand = seededRandom(10);
    fillRect(data, width, ox, oy, 16, 16, COLORS.oak_mid);
    // Draw rings
    const cx = 7.5, cy = 7.5;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
        const ring = Math.floor(dist / 2);
        if (ring % 2 === 0) {
          setPixel(data, width, ox + x, oy + y, COLORS.oak_ring);
        }
      }
    }
    // Center
    fillRect(data, width, ox + 6, oy + 6, 4, 4, COLORS.oak_dark);
  },

  wood_birch_side: (data, width, ox, oy) => {
    const rand = seededRandom(11);
    fillRect(data, width, ox, oy, 16, 16, COLORS.birch_light);
    // Black horizontal marks
    const marks = [[0, 2, 4], [8, 5, 5], [2, 9, 3], [10, 12, 4], [4, 15, 3]];
    for (const mark of marks) {
      const [mx, my, mw] = mark;
      if (mx === undefined || my === undefined || mw === undefined) continue;
      fillRect(data, width, ox + mx, oy + my, mw, 1, COLORS.birch_dark);
    }
    // Add subtle variation
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (rand() < 0.1) setPixel(data, width, ox + x, oy + y, COLORS.birch_mid);
      }
    }
  },

  leaves_oak: (data, width, ox, oy) => {
    const rand = seededRandom(12);
    // Transparent base with leaf pattern
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.15) {
          setPixel(data, width, ox + x, oy + y, COLORS.leaves_light, 0); // Holes
        } else if (r < 0.4) {
          setPixel(data, width, ox + x, oy + y, COLORS.leaves_light, 255);
        } else if (r < 0.7) {
          setPixel(data, width, ox + x, oy + y, COLORS.leaves_mid, 255);
        } else {
          setPixel(data, width, ox + x, oy + y, COLORS.leaves_dark, 255);
        }
      }
    }
  },

  bedrock: (data, width, ox, oy) => {
    const rand = seededRandom(13);
    fillRect(data, width, ox, oy, 16, 16, COLORS.bedrock_dark);
    // Very rough, chaotic pattern
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.3) setPixel(data, width, ox + x, oy + y, COLORS.bedrock_mid);
        else if (r < 0.45) setPixel(data, width, ox + x, oy + y, COLORS.bedrock_light);
      }
    }
  },

  coal_ore: (data, width, ox, oy) => {
    // Draw stone base first
    textureDrawers.stone?.(data, width, ox, oy);
    // Add coal spots
    const spots = [[2, 2], [3, 3], [4, 2], [10, 5], [11, 6], [10, 6], [5, 10], [6, 11], [6, 10], [12, 12], [13, 13]];
    for (const spot of spots) {
      const [sx, sy] = spot;
      if (sx === undefined || sy === undefined) continue;
      setPixel(data, width, ox + sx, oy + sy, COLORS.coal_black);
    }
  },

  iron_ore: (data, width, ox, oy) => {
    textureDrawers.stone?.(data, width, ox, oy);
    const spots = [[2, 3], [3, 2], [3, 3], [10, 6], [11, 5], [11, 6], [4, 11], [5, 10], [5, 11], [12, 13], [13, 12]];
    for (const spot of spots) {
      const [sx, sy] = spot;
      if (sx === undefined || sy === undefined) continue;
      setPixel(data, width, ox + sx, oy + sy, COLORS.iron_tan);
    }
  },

  gold_ore: (data, width, ox, oy) => {
    textureDrawers.stone?.(data, width, ox, oy);
    const spots = [[2, 2], [3, 3], [2, 3], [11, 5], [10, 6], [11, 6], [5, 11], [6, 10], [5, 10], [13, 12], [12, 13]];
    for (const spot of spots) {
      const [sx, sy] = spot;
      if (sx === undefined || sy === undefined) continue;
      setPixel(data, width, ox + sx, oy + sy, COLORS.gold_yellow);
    }
  },

  diamond_ore: (data, width, ox, oy) => {
    textureDrawers.stone?.(data, width, ox, oy);
    const spots = [[2, 3], [3, 2], [3, 3], [2, 2], [10, 6], [11, 5], [11, 6], [10, 5], [5, 10], [6, 11], [5, 11], [6, 10]];
    for (const spot of spots) {
      const [sx, sy] = spot;
      if (sx === undefined || sy === undefined) continue;
      setPixel(data, width, ox + sx, oy + sy, COLORS.diamond_cyan);
    }
  },

  glass: (data, width, ox, oy) => {
    // Mostly transparent with frame
    fillRect(data, width, ox, oy, 16, 16, COLORS.glass_tint, 40);
    // Frame edges
    fillRect(data, width, ox, oy, 16, 1, COLORS.glass_frame, 200);
    fillRect(data, width, ox, oy + 15, 16, 1, COLORS.glass_frame, 200);
    fillRect(data, width, ox, oy, 1, 16, COLORS.glass_frame, 200);
    fillRect(data, width, ox + 15, oy, 1, 16, COLORS.glass_frame, 200);
    // Highlight
    setPixel(data, width, ox + 2, oy + 2, '#ffffff', 150);
    setPixel(data, width, ox + 3, oy + 2, '#ffffff', 100);
    setPixel(data, width, ox + 2, oy + 3, '#ffffff', 100);
  },

  planks_oak: (data, width, ox, oy) => {
    const rand = seededRandom(20);
    fillRect(data, width, ox, oy, 16, 16, COLORS.oak_mid);
    // Horizontal plank lines
    for (let y = 0; y < 16; y += 4) {
      fillRect(data, width, ox, oy + y, 16, 1, COLORS.oak_dark);
    }
    // Vertical grain
    for (let x = 0; x < 16; x++) {
      for (let y = 0; y < 16; y++) {
        if (rand() < 0.1) setPixel(data, width, ox + x, oy + y, COLORS.oak_light);
        else if (rand() < 0.15) setPixel(data, width, ox + x, oy + y, COLORS.oak_dark);
      }
    }
  },

  crafting_table_top: (data, width, ox, oy) => {
    fillRect(data, width, ox, oy, 16, 16, COLORS.oak_mid);
    // 3x3 grid
    for (let i = 0; i < 4; i++) {
      const pos = 1 + i * 4;
      fillRect(data, width, ox + pos, oy, 1, 16, COLORS.oak_dark);
      fillRect(data, width, ox, oy + pos, 16, 1, COLORS.oak_dark);
    }
    // Grid squares slightly different colors
    const colors = [COLORS.oak_light, COLORS.oak_mid, COLORS.oak_light];
    for (let gy = 0; gy < 3; gy++) {
      for (let gx = 0; gx < 3; gx++) {
        fillRect(data, width, ox + 2 + gx * 4, oy + 2 + gy * 4, 3, 3, colors[(gx + gy) % 3] ?? COLORS.oak_mid);
      }
    }
  },

  crafting_table_side: (data, width, ox, oy) => {
    fillRect(data, width, ox, oy, 16, 16, COLORS.oak_mid);
    // Tool shapes (simplified)
    // Saw teeth at top
    for (let x = 2; x < 14; x += 2) {
      fillRect(data, width, ox + x, oy + 2, 1, 3, COLORS.stone_mid);
    }
    // Hammer shape
    fillRect(data, width, ox + 3, oy + 8, 2, 6, COLORS.oak_dark);
    fillRect(data, width, ox + 2, oy + 7, 4, 2, COLORS.stone_mid);
    // Pliers shape
    fillRect(data, width, ox + 10, oy + 7, 1, 7, COLORS.stone_dark);
    fillRect(data, width, ox + 12, oy + 7, 1, 7, COLORS.stone_dark);
    fillRect(data, width, ox + 10, oy + 6, 3, 2, COLORS.stone_mid);
  },

  furnace_front: (data, width, ox, oy) => {
    fillRect(data, width, ox, oy, 16, 16, COLORS.furnace_mid);
    // Brick pattern
    for (let y = 0; y < 16; y += 4) {
      fillRect(data, width, ox, oy + y, 16, 1, COLORS.furnace_dark);
      const offset = (y / 4) % 2 === 0 ? 0 : 4;
      for (let x = offset; x < 16; x += 8) {
        fillRect(data, width, ox + x, oy + y, 1, 4, COLORS.furnace_dark);
      }
    }
    // Dark opening
    fillRect(data, width, ox + 4, oy + 5, 8, 8, COLORS.furnace_dark);
    fillRect(data, width, ox + 5, oy + 6, 6, 6, '#1a1a1a');
    // Fire glow hint
    fillRect(data, width, ox + 6, oy + 10, 4, 2, COLORS.furnace_fire, 150);
  },

  furnace_side: (data, width, ox, oy) => {
    fillRect(data, width, ox, oy, 16, 16, COLORS.furnace_mid);
    // Brick pattern
    for (let y = 0; y < 16; y += 4) {
      fillRect(data, width, ox, oy + y, 16, 1, COLORS.furnace_dark);
      const offset = (y / 4) % 2 === 0 ? 0 : 4;
      for (let x = offset; x < 16; x += 8) {
        fillRect(data, width, ox + x, oy + y, 1, 4, COLORS.furnace_dark);
      }
    }
  },

  snow: (data, width, ox, oy) => {
    const rand = seededRandom(25);
    fillRect(data, width, ox, oy, 16, 16, COLORS.snow_white);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (rand() < 0.15) setPixel(data, width, ox + x, oy + y, COLORS.snow_shadow);
      }
    }
  },

  ice: (data, width, ox, oy) => {
    const rand = seededRandom(26);
    fillRect(data, width, ox, oy, 16, 16, COLORS.ice_mid, 220);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (rand() < 0.2) setPixel(data, width, ox + x, oy + y, COLORS.ice_light, 220);
      }
    }
    // Crack lines
    const cracks = [[3, 2, 4, true], [10, 8, 5, false], [5, 12, 6, true]];
    for (const [cx, cy, len, horiz] of cracks) {
      for (let i = 0; i < (len as number); i++) {
        if (horiz) setPixel(data, width, ox + (cx as number) + i, oy + (cy as number), COLORS.snow_white, 200);
        else setPixel(data, width, ox + (cx as number), oy + (cy as number) + i, COLORS.snow_white, 200);
      }
    }
  },

  clay: (data, width, ox, oy) => {
    const rand = seededRandom(27);
    fillRect(data, width, ox, oy, 16, 16, COLORS.clay_mid);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.2) setPixel(data, width, ox + x, oy + y, COLORS.clay_light);
        else if (r < 0.35) setPixel(data, width, ox + x, oy + y, COLORS.clay_dark);
      }
    }
  },

  cactus_side: (data, width, ox, oy) => {
    const rand = seededRandom(28);
    fillRect(data, width, ox, oy, 16, 16, COLORS.cactus_mid);
    // Vertical ridges
    for (let x = 0; x < 16; x += 4) {
      fillRect(data, width, ox + x, oy, 2, 16, COLORS.cactus_dark);
    }
    // Spines
    const spines = [[1, 3], [5, 7], [9, 2], [13, 10], [3, 12], [7, 5], [11, 14]];
    for (const spine of spines) {
      const [sx, sy] = spine;
      if (sx === undefined || sy === undefined) continue;
      setPixel(data, width, ox + sx, oy + sy, COLORS.cactus_spine);
      setPixel(data, width, ox + sx + 1, oy + sy, COLORS.cactus_spine);
    }
  },

  cactus_top: (data, width, ox, oy) => {
    fillRect(data, width, ox, oy, 16, 16, COLORS.cactus_mid);
    // Concentric pattern
    fillRect(data, width, ox + 2, oy + 2, 12, 12, COLORS.cactus_light);
    fillRect(data, width, ox + 4, oy + 4, 8, 8, COLORS.cactus_mid);
    fillRect(data, width, ox + 6, oy + 6, 4, 4, COLORS.cactus_dark);
  },

  wood_spruce_side: (data, width, ox, oy) => {
    const rand = seededRandom(30);
    fillRect(data, width, ox, oy, 16, 16, COLORS.spruce_mid);
    // Dark vertical lines
    for (let x = 0; x < 16; x++) {
      if (x % 3 === 0 || x % 4 === 0) {
        for (let y = 0; y < 16; y++) {
          if (rand() < 0.8) setPixel(data, width, ox + x, oy + y, COLORS.spruce_dark);
        }
      }
    }
  },

  leaves_birch: (data, width, ox, oy) => {
    const rand = seededRandom(31);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.12) {
          setPixel(data, width, ox + x, oy + y, COLORS.leaves_birch, 0);
        } else if (r < 0.45) {
          setPixel(data, width, ox + x, oy + y, COLORS.leaves_birch, 255);
        } else if (r < 0.75) {
          setPixel(data, width, ox + x, oy + y, COLORS.leaves_light, 255);
        } else {
          setPixel(data, width, ox + x, oy + y, COLORS.leaves_mid, 255);
        }
      }
    }
  },

  wood_birch_top: (data, width, ox, oy) => {
    fillRect(data, width, ox, oy, 16, 16, COLORS.birch_light);
    // Rings
    const cx = 7.5, cy = 7.5;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
        const ring = Math.floor(dist / 2.5);
        if (ring % 2 === 0) {
          setPixel(data, width, ox + x, oy + y, COLORS.birch_mid);
        }
      }
    }
    fillRect(data, width, ox + 6, oy + 6, 4, 4, COLORS.oak_mid);
  },

  grass_side_snow: (data, width, ox, oy) => {
    const rand = seededRandom(33);
    // Dirt base
    fillRect(data, width, ox, oy, 16, 16, COLORS.dirt_mid);
    for (let y = 3; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = rand();
        if (r < 0.15) setPixel(data, width, ox + x, oy + y, COLORS.dirt_light);
        else if (r < 0.3) setPixel(data, width, ox + x, oy + y, COLORS.dirt_dark);
      }
    }
    // Snow top
    for (let x = 0; x < 16; x++) {
      const height = 2 + Math.floor(rand() * 2);
      for (let y = 0; y < height; y++) {
        const color = rand() < 0.2 ? COLORS.snow_shadow : COLORS.snow_white;
        setPixel(data, width, ox + x, oy + y, color);
      }
    }
  },
};

/**
 * Generate the complete texture atlas
 */
export function generateTextureAtlas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_SIZE;
  canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext('2d')!;
  
  // Fill with magenta for debugging missing textures
  ctx.fillStyle = '#ff00ff';
  ctx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);
  
  const imageData = ctx.getImageData(0, 0, ATLAS_SIZE, ATLAS_SIZE);
  const data = imageData.data;
  
  // Draw each texture
  for (const [name, [col, row]] of Object.entries(TEXTURE_COORDS)) {
    const ox = col * TILE_SIZE;
    const oy = row * TILE_SIZE;
    const drawer = textureDrawers[name];
    if (drawer) {
      drawer(data, ATLAS_SIZE, ox, oy);
    }
  }
  
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Get UV coordinates for a texture
 * Returns [u1, v1, u2, v2] for the texture tile
 */
export function getTextureUV(textureName: string): [number, number, number, number] {
  const coords = TEXTURE_COORDS[textureName];
  if (!coords) {
    console.warn(`Unknown texture: ${textureName}`);
    return [0, 0, 1 / TILES_PER_ROW, 1 / TILES_PER_ROW];
  }
  
  const [col, row] = coords;
  const u1 = col / TILES_PER_ROW;
  const v1 = 1 - (row + 1) / TILES_PER_ROW;
  const u2 = (col + 1) / TILES_PER_ROW;
  const v2 = 1 - row / TILES_PER_ROW;
  
  return [u1, v1, u2, v2];
}

/**
 * Get texture name for a block face
 */
export function getBlockFaceTexture(blockType: BlockType, face: BlockFace): string {
  const textures = BLOCK_TEXTURES[blockType];
  if (!textures) {
    return 'stone'; // Fallback
  }
  return textures[face];
}

/**
 * Get UV coordinates for a block face
 */
export function getBlockFaceUV(blockType: BlockType, face: BlockFace): [number, number, number, number] {
  const textureName = getBlockFaceTexture(blockType, face);
  return getTextureUV(textureName);
}

/**
 * Download the atlas as PNG (for browser use)
 */
export function downloadAtlas(): void {
  const canvas = generateTextureAtlas();
  const link = document.createElement('a');
  link.download = 'blocks.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Create a THREE.CanvasTexture from the atlas
 * Note: Import THREE in your main code and pass it here
 */
export function createThreeTexture(THREE: any): any {
  const canvas = generateTextureAtlas();
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
