import { type ItemStack, createItemStack } from './ItemStack';

export class Inventory {
  private slots: (ItemStack | null)[];
  public readonly hotbarSize = 9;
  public readonly mainSize = 27;
  
  constructor() {
    this.slots = new Array(this.hotbarSize + this.mainSize).fill(null);
  }
  
  getSlot(index: number): ItemStack | null {
    return this.slots[index] ?? null;
  }
  
  setSlot(index: number, stack: ItemStack | null): void {
    this.slots[index] = stack;
  }
  
  addItem(itemId: string, count: number, maxStack = 64): number {
    let remaining = count;
    
    // First try to stack with existing items
    for (let i = 0; i < this.slots.length && remaining > 0; i++) {
      const slot = this.slots[i];
      if (slot && slot.itemId === itemId && slot.count < slot.maxStack) {
        const space = slot.maxStack - slot.count;
        const toAdd = Math.min(space, remaining);
        slot.count += toAdd;
        remaining -= toAdd;
      }
    }
    
    // Then fill empty slots
    for (let i = 0; i < this.slots.length && remaining > 0; i++) {
      if (!this.slots[i]) {
        const toAdd = Math.min(maxStack, remaining);
        this.slots[i] = createItemStack(itemId, toAdd, maxStack);
        remaining -= toAdd;
      }
    }
    
    return remaining; // Return items that couldn't fit
  }
  
  removeItem(index: number, count: number): ItemStack | null {
    const slot = this.slots[index];
    if (!slot) return null;
    
    const removed = Math.min(slot.count, count);
    slot.count -= removed;
    
    if (slot.count <= 0) {
      this.slots[index] = null;
    }
    
    return createItemStack(slot.itemId, removed, slot.maxStack);
  }
  
  swapSlots(indexA: number, indexB: number): void {
    const a = this.slots[indexA] ?? null;
    const b = this.slots[indexB] ?? null;
    this.slots[indexA] = b;
    this.slots[indexB] = a;
  }
  
  getHotbarSlot(index: number): ItemStack | null {
    return this.getSlot(index);
  }
  
  isEmpty(): boolean {
    return this.slots.every(s => s === null);
  }
}
