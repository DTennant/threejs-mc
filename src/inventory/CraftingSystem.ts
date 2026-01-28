export interface Recipe {
  id: string;
  pattern: (string | null)[][];
  result: { itemId: string; count: number };
  shapeless?: boolean;
}

export class CraftingSystem {
  private recipes: Recipe[] = [];
  
  registerRecipe(recipe: Recipe): void {
    this.recipes.push(recipe);
  }
  
  matchRecipe(grid: (string | null)[][]): Recipe | null {
    for (const recipe of this.recipes) {
      if (recipe.shapeless) {
        if (this.matchShapeless(grid, recipe)) return recipe;
      } else {
        if (this.matchShaped(grid, recipe)) return recipe;
      }
    }
    return null;
  }
  
  private matchShaped(grid: (string | null)[][], recipe: Recipe): boolean {
    const pattern = recipe.pattern;
    const gridHeight = grid.length;
    const gridWidth = grid[0]?.length ?? 0;
    const patternHeight = pattern.length;
    const patternWidth = pattern[0]?.length ?? 0;
    
    for (let offsetY = 0; offsetY <= gridHeight - patternHeight; offsetY++) {
      for (let offsetX = 0; offsetX <= gridWidth - patternWidth; offsetX++) {
        if (this.matchAt(grid, pattern, offsetX, offsetY)) {
          if (this.isRestEmpty(grid, pattern, offsetX, offsetY)) {
            return true;
          }
        }
      }
    }
    return false;
  }
  
  private matchAt(grid: (string | null)[][], pattern: (string | null)[][], ox: number, oy: number): boolean {
    for (let y = 0; y < pattern.length; y++) {
      const patternRow = pattern[y];
      if (!patternRow) continue;
      for (let x = 0; x < patternRow.length; x++) {
        const gridItem = grid[oy + y]?.[ox + x] ?? null;
        const patternItem = patternRow[x] ?? null;
        if (gridItem !== patternItem) return false;
      }
    }
    return true;
  }
  
  private isRestEmpty(grid: (string | null)[][], pattern: (string | null)[][], ox: number, oy: number): boolean {
    const patternWidth = pattern[0]?.length ?? 0;
    for (let y = 0; y < grid.length; y++) {
      const gridRow = grid[y];
      if (!gridRow) continue;
      for (let x = 0; x < gridRow.length; x++) {
        const inPattern = x >= ox && x < ox + patternWidth && y >= oy && y < oy + pattern.length;
        if (!inPattern && gridRow[x] !== null) return false;
      }
    }
    return true;
  }
  
  private matchShapeless(grid: (string | null)[][], recipe: Recipe): boolean {
    const gridItems: string[] = [];
    const patternItems: string[] = [];
    
    for (const row of grid) {
      for (const item of row) {
        if (item) gridItems.push(item);
      }
    }
    
    for (const row of recipe.pattern) {
      for (const item of row) {
        if (item) patternItems.push(item);
      }
    }
    
    if (gridItems.length !== patternItems.length) return false;
    
    gridItems.sort();
    patternItems.sort();
    
    return gridItems.every((item, i) => item === patternItems[i]);
  }
  
  craft(recipe: Recipe): { itemId: string; count: number } {
    return { ...recipe.result };
  }
}
