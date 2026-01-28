import { CraftingSystem, type Recipe } from './CraftingSystem';

export function registerAllRecipes(crafting: CraftingSystem): void {
  // Planks from logs (shapeless)
  crafting.registerRecipe({
    id: 'planks_oak',
    pattern: [['wood_oak']],
    result: { itemId: 'planks_oak', count: 4 },
    shapeless: true,
  });
  
  // Sticks
  crafting.registerRecipe({
    id: 'stick',
    pattern: [['planks_oak'], ['planks_oak']],
    result: { itemId: 'stick', count: 4 },
  });
  
  // Crafting table
  crafting.registerRecipe({
    id: 'crafting_table',
    pattern: [
      ['planks_oak', 'planks_oak'],
      ['planks_oak', 'planks_oak'],
    ],
    result: { itemId: 'crafting_table', count: 1 },
  });
  
  // Furnace
  crafting.registerRecipe({
    id: 'furnace',
    pattern: [
      ['cobblestone', 'cobblestone', 'cobblestone'],
      ['cobblestone', null, 'cobblestone'],
      ['cobblestone', 'cobblestone', 'cobblestone'],
    ],
    result: { itemId: 'furnace', count: 1 },
  });
  
  // Wooden tools
  crafting.registerRecipe({
    id: 'wood_pickaxe',
    pattern: [['planks_oak', 'planks_oak', 'planks_oak'], [null, 'stick', null], [null, 'stick', null]],
    result: { itemId: 'wood_pickaxe', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'wood_axe',
    pattern: [['planks_oak', 'planks_oak', null], ['planks_oak', 'stick', null], [null, 'stick', null]],
    result: { itemId: 'wood_axe', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'wood_shovel',
    pattern: [[null, 'planks_oak', null], [null, 'stick', null], [null, 'stick', null]],
    result: { itemId: 'wood_shovel', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'wood_sword',
    pattern: [[null, 'planks_oak', null], [null, 'planks_oak', null], [null, 'stick', null]],
    result: { itemId: 'wood_sword', count: 1 },
  });
  
  // Stone tools
  crafting.registerRecipe({
    id: 'stone_pickaxe',
    pattern: [['cobblestone', 'cobblestone', 'cobblestone'], [null, 'stick', null], [null, 'stick', null]],
    result: { itemId: 'stone_pickaxe', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'stone_axe',
    pattern: [['cobblestone', 'cobblestone', null], ['cobblestone', 'stick', null], [null, 'stick', null]],
    result: { itemId: 'stone_axe', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'stone_shovel',
    pattern: [[null, 'cobblestone', null], [null, 'stick', null], [null, 'stick', null]],
    result: { itemId: 'stone_shovel', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'stone_sword',
    pattern: [[null, 'cobblestone', null], [null, 'cobblestone', null], [null, 'stick', null]],
    result: { itemId: 'stone_sword', count: 1 },
  });
  
  // Iron tools
  crafting.registerRecipe({
    id: 'iron_pickaxe',
    pattern: [['iron_ingot', 'iron_ingot', 'iron_ingot'], [null, 'stick', null], [null, 'stick', null]],
    result: { itemId: 'iron_pickaxe', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'iron_axe',
    pattern: [['iron_ingot', 'iron_ingot', null], ['iron_ingot', 'stick', null], [null, 'stick', null]],
    result: { itemId: 'iron_axe', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'iron_shovel',
    pattern: [[null, 'iron_ingot', null], [null, 'stick', null], [null, 'stick', null]],
    result: { itemId: 'iron_shovel', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'iron_sword',
    pattern: [[null, 'iron_ingot', null], [null, 'iron_ingot', null], [null, 'stick', null]],
    result: { itemId: 'iron_sword', count: 1 },
  });
  
  // Diamond tools
  crafting.registerRecipe({
    id: 'diamond_pickaxe',
    pattern: [['diamond', 'diamond', 'diamond'], [null, 'stick', null], [null, 'stick', null]],
    result: { itemId: 'diamond_pickaxe', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'diamond_axe',
    pattern: [['diamond', 'diamond', null], ['diamond', 'stick', null], [null, 'stick', null]],
    result: { itemId: 'diamond_axe', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'diamond_shovel',
    pattern: [[null, 'diamond', null], [null, 'stick', null], [null, 'stick', null]],
    result: { itemId: 'diamond_shovel', count: 1 },
  });
  
  crafting.registerRecipe({
    id: 'diamond_sword',
    pattern: [[null, 'diamond', null], [null, 'diamond', null], [null, 'stick', null]],
    result: { itemId: 'diamond_sword', count: 1 },
  });
  
  // Torch
  crafting.registerRecipe({
    id: 'torch',
    pattern: [['coal'], ['stick']],
    result: { itemId: 'torch', count: 4 },
  });
}
