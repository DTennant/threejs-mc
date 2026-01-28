// Block type enum - All Minecraft block types
export enum BlockType {
  AIR = 0,
  GRASS = 1,
  DIRT = 2,
  STONE = 3,
  COBBLESTONE = 4,
  SAND = 5,
  GRAVEL = 6,
  WATER = 7,
  WOOD_OAK = 8,
  WOOD_BIRCH = 9,
  WOOD_SPRUCE = 10,
  LEAVES_OAK = 11,
  LEAVES_BIRCH = 12,
  BEDROCK = 13,
  COAL_ORE = 14,
  IRON_ORE = 15,
  GOLD_ORE = 16,
  DIAMOND_ORE = 17,
  GLASS = 18,
  PLANKS_OAK = 19,
  CRAFTING_TABLE = 20,
  FURNACE = 21,
  SNOW = 22,
  ICE = 23,
  CLAY = 24,
  CACTUS = 25,
}

// Block properties interface
export interface BlockProperties {
  id: BlockType;
  name: string;
  hardness: number;        // Time to break in seconds (0 = instant, -1 = unbreakable)
  transparent: boolean;    // Light passes through
  solid: boolean;          // Has collision
  drops: BlockType | null; // What it drops (null = itself, AIR = nothing)
  toolRequired: 'none' | 'pickaxe' | 'shovel' | 'axe';
}

// Block registry with all block definitions
const BLOCK_DEFINITIONS: Record<BlockType, BlockProperties> = {
  [BlockType.AIR]: {
    id: BlockType.AIR,
    name: 'Air',
    hardness: 0,
    transparent: true,
    solid: false,
    drops: BlockType.AIR,
    toolRequired: 'none',
  },
  [BlockType.GRASS]: {
    id: BlockType.GRASS,
    name: 'Grass Block',
    hardness: 0.6,
    transparent: false,
    solid: true,
    drops: BlockType.DIRT,
    toolRequired: 'shovel',
  },
  [BlockType.DIRT]: {
    id: BlockType.DIRT,
    name: 'Dirt',
    hardness: 0.5,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'shovel',
  },
  [BlockType.STONE]: {
    id: BlockType.STONE,
    name: 'Stone',
    hardness: 1.5,
    transparent: false,
    solid: true,
    drops: BlockType.COBBLESTONE,
    toolRequired: 'pickaxe',
  },
  [BlockType.COBBLESTONE]: {
    id: BlockType.COBBLESTONE,
    name: 'Cobblestone',
    hardness: 2.0,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'pickaxe',
  },
  [BlockType.SAND]: {
    id: BlockType.SAND,
    name: 'Sand',
    hardness: 0.5,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'shovel',
  },
  [BlockType.GRAVEL]: {
    id: BlockType.GRAVEL,
    name: 'Gravel',
    hardness: 0.6,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'shovel',
  },
  [BlockType.WATER]: {
    id: BlockType.WATER,
    name: 'Water',
    hardness: 100.0,
    transparent: true,
    solid: false,
    drops: BlockType.AIR,
    toolRequired: 'none',
  },
  [BlockType.WOOD_OAK]: {
    id: BlockType.WOOD_OAK,
    name: 'Oak Wood',
    hardness: 2.0,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'axe',
  },
  [BlockType.WOOD_BIRCH]: {
    id: BlockType.WOOD_BIRCH,
    name: 'Birch Wood',
    hardness: 2.0,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'axe',
  },
  [BlockType.WOOD_SPRUCE]: {
    id: BlockType.WOOD_SPRUCE,
    name: 'Spruce Wood',
    hardness: 2.0,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'axe',
  },
  [BlockType.LEAVES_OAK]: {
    id: BlockType.LEAVES_OAK,
    name: 'Oak Leaves',
    hardness: 0.2,
    transparent: true,
    solid: true,
    drops: BlockType.AIR,
    toolRequired: 'none',
  },
  [BlockType.LEAVES_BIRCH]: {
    id: BlockType.LEAVES_BIRCH,
    name: 'Birch Leaves',
    hardness: 0.2,
    transparent: true,
    solid: true,
    drops: BlockType.AIR,
    toolRequired: 'none',
  },
  [BlockType.BEDROCK]: {
    id: BlockType.BEDROCK,
    name: 'Bedrock',
    hardness: -1,
    transparent: false,
    solid: true,
    drops: BlockType.AIR,
    toolRequired: 'none',
  },
  [BlockType.COAL_ORE]: {
    id: BlockType.COAL_ORE,
    name: 'Coal Ore',
    hardness: 3.0,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'pickaxe',
  },
  [BlockType.IRON_ORE]: {
    id: BlockType.IRON_ORE,
    name: 'Iron Ore',
    hardness: 3.0,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'pickaxe',
  },
  [BlockType.GOLD_ORE]: {
    id: BlockType.GOLD_ORE,
    name: 'Gold Ore',
    hardness: 3.0,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'pickaxe',
  },
  [BlockType.DIAMOND_ORE]: {
    id: BlockType.DIAMOND_ORE,
    name: 'Diamond Ore',
    hardness: 3.0,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'pickaxe',
  },
  [BlockType.GLASS]: {
    id: BlockType.GLASS,
    name: 'Glass',
    hardness: 0.3,
    transparent: true,
    solid: true,
    drops: BlockType.AIR,
    toolRequired: 'none',
  },
  [BlockType.PLANKS_OAK]: {
    id: BlockType.PLANKS_OAK,
    name: 'Oak Planks',
    hardness: 2.0,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'axe',
  },
  [BlockType.CRAFTING_TABLE]: {
    id: BlockType.CRAFTING_TABLE,
    name: 'Crafting Table',
    hardness: 2.5,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'axe',
  },
  [BlockType.FURNACE]: {
    id: BlockType.FURNACE,
    name: 'Furnace',
    hardness: 3.5,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'pickaxe',
  },
  [BlockType.SNOW]: {
    id: BlockType.SNOW,
    name: 'Snow',
    hardness: 0.2,
    transparent: true,
    solid: true,
    drops: BlockType.AIR,
    toolRequired: 'shovel',
  },
  [BlockType.ICE]: {
    id: BlockType.ICE,
    name: 'Ice',
    hardness: 0.5,
    transparent: true,
    solid: true,
    drops: BlockType.AIR,
    toolRequired: 'pickaxe',
  },
  [BlockType.CLAY]: {
    id: BlockType.CLAY,
    name: 'Clay',
    hardness: 0.6,
    transparent: false,
    solid: true,
    drops: null,
    toolRequired: 'shovel',
  },
  [BlockType.CACTUS]: {
    id: BlockType.CACTUS,
    name: 'Cactus',
    hardness: 0.4,
    transparent: true,
    solid: true,
    drops: null,
    toolRequired: 'axe',
  },
};

// Export BLOCKS map for easy access
export const BLOCKS = new Map<BlockType, BlockProperties>(
  Object.entries(BLOCK_DEFINITIONS).map(([key, value]) => [
    parseInt(key) as BlockType,
    value,
  ])
);

/**
 * Check if a block type is transparent (light passes through)
 */
export function isTransparent(blockType: BlockType): boolean {
  const props = BLOCKS.get(blockType);
  return props?.transparent ?? false;
}

/**
 * Check if a block type is solid (has collision)
 */
export function isSolid(blockType: BlockType): boolean {
  const props = BLOCKS.get(blockType);
  return props?.solid ?? false;
}

/**
 * Get the hardness of a block type
 */
export function getHardness(blockType: BlockType): number {
  const props = BLOCKS.get(blockType);
  return props?.hardness ?? 0;
}

/**
 * Get what a block drops when broken
 */
export function getDrops(blockType: BlockType): BlockType {
  const props = BLOCKS.get(blockType);
  if (props?.drops === null) {
    return blockType; // Returns itself
  }
  return props?.drops ?? BlockType.AIR;
}

/**
 * Get all properties of a block type
 */
export function getBlockProperties(blockType: BlockType): BlockProperties | undefined {
  return BLOCKS.get(blockType);
}
