export interface ItemStack {
  itemId: string;
  count: number;
  maxStack: number;
}

export function createItemStack(itemId: string, count: number, maxStack = 64): ItemStack {
  return { itemId, count, maxStack };
}
