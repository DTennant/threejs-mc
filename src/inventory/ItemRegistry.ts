import { BlockType } from '../world/BlockRegistry';

export enum ItemType {
  BLOCK = 'block',
  TOOL = 'tool',
  FOOD = 'food',
  MATERIAL = 'material',
}

export interface ItemProperties {
  id: string;
  name: string;
  type: ItemType;
  maxStack: number;
  blockId?: BlockType;
  toolType?: 'pickaxe' | 'axe' | 'shovel' | 'sword';
  toolMaterial?: 'wood' | 'stone' | 'iron' | 'diamond';
  damage?: number;
  foodValue?: number;
  saturation?: number;
}

const ITEMS: Map<string, ItemProperties> = new Map();

function registerItem(props: ItemProperties): void {
  ITEMS.set(props.id, props);
}

// Register block items
Object.values(BlockType).filter(v => typeof v === 'number' && v > 0).forEach(blockId => {
  const blockName = BlockType[blockId as number];
  if (!blockName) return;
  const id = blockName.toLowerCase();
  registerItem({
    id,
    name: id.replace(/_/g, ' '),
    type: ItemType.BLOCK,
    maxStack: 64,
    blockId: blockId as BlockType,
  });
});

// Tools
const toolMaterials: Array<{ mat: 'wood' | 'stone' | 'iron' | 'diamond'; dmg: number }> = [
  { mat: 'wood', dmg: 4 },
  { mat: 'stone', dmg: 5 },
  { mat: 'iron', dmg: 6 },
  { mat: 'diamond', dmg: 7 },
];

toolMaterials.forEach(({ mat, dmg }) => {
  registerItem({ id: `${mat}_pickaxe`, name: `${mat} Pickaxe`, type: ItemType.TOOL, maxStack: 1, toolType: 'pickaxe', toolMaterial: mat, damage: dmg });
  registerItem({ id: `${mat}_axe`, name: `${mat} Axe`, type: ItemType.TOOL, maxStack: 1, toolType: 'axe', toolMaterial: mat, damage: dmg });
  registerItem({ id: `${mat}_shovel`, name: `${mat} Shovel`, type: ItemType.TOOL, maxStack: 1, toolType: 'shovel', toolMaterial: mat, damage: dmg - 1 });
  registerItem({ id: `${mat}_sword`, name: `${mat} Sword`, type: ItemType.TOOL, maxStack: 1, toolType: 'sword', toolMaterial: mat, damage: dmg + 1 });
});

// Food
registerItem({ id: 'raw_beef', name: 'Raw Beef', type: ItemType.FOOD, maxStack: 64, foodValue: 3, saturation: 1.8 });
registerItem({ id: 'cooked_beef', name: 'Steak', type: ItemType.FOOD, maxStack: 64, foodValue: 8, saturation: 12.8 });
registerItem({ id: 'raw_porkchop', name: 'Raw Porkchop', type: ItemType.FOOD, maxStack: 64, foodValue: 3, saturation: 1.8 });
registerItem({ id: 'cooked_porkchop', name: 'Cooked Porkchop', type: ItemType.FOOD, maxStack: 64, foodValue: 8, saturation: 12.8 });
registerItem({ id: 'bread', name: 'Bread', type: ItemType.FOOD, maxStack: 64, foodValue: 5, saturation: 6 });
registerItem({ id: 'apple', name: 'Apple', type: ItemType.FOOD, maxStack: 64, foodValue: 4, saturation: 2.4 });

// Materials
registerItem({ id: 'stick', name: 'Stick', type: ItemType.MATERIAL, maxStack: 64 });
registerItem({ id: 'coal', name: 'Coal', type: ItemType.MATERIAL, maxStack: 64 });
registerItem({ id: 'iron_ingot', name: 'Iron Ingot', type: ItemType.MATERIAL, maxStack: 64 });
registerItem({ id: 'gold_ingot', name: 'Gold Ingot', type: ItemType.MATERIAL, maxStack: 64 });
registerItem({ id: 'diamond', name: 'Diamond', type: ItemType.MATERIAL, maxStack: 64 });

export function getItem(id: string): ItemProperties | undefined {
  return ITEMS.get(id);
}

export function getAllItems(): ItemProperties[] {
  return Array.from(ITEMS.values());
}
