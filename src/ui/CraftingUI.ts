import type { ItemStack } from '../inventory/ItemStack';

interface SlotData {
  element: HTMLElement;
  itemId: string | null;
  count: number;
}

export class CraftingUI {
  private container: HTMLElement | null = null;
  private craftingGrid: SlotData[][] = [];
  private resultSlot: SlotData | null = null;
  private inventorySlots: SlotData[] = [];
  private hotbarSlots: SlotData[] = [];
  private heldItem: { itemId: string; count: number } | null = null;
  private heldItemElement: HTMLElement | null = null;
  
  private onCraftCallback: (() => void) | null = null;
  private onSlotClickCallback: ((type: 'crafting' | 'inventory' | 'result', index: number, button: number) => void) | null = null;
  
  private styleElement: HTMLStyleElement | null = null;
  
  init(parent: HTMLElement): void {
    this.injectStyles();
    this.createContainer(parent);
    this.createCraftingArea();
    this.createInventoryArea();
    this.createHeldItemCursor();
    this.setupMouseTracking();
    this.hide();
  }
  
  private injectStyles(): void {
    this.styleElement = document.createElement('style');
    this.styleElement.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=VT323&display=swap');
      
      .crafting-container {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.75);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        font-family: 'VT323', monospace;
        image-rendering: pixelated;
      }
      
      .crafting-modal {
        background: linear-gradient(135deg, #8b8b8b 0%, #c6c6c6 50%, #8b8b8b 100%);
        border: 4px solid #373737;
        border-radius: 2px;
        padding: 16px;
        box-shadow: 
          inset 2px 2px 0 rgba(255, 255, 255, 0.3),
          inset -2px -2px 0 rgba(0, 0, 0, 0.3),
          0 8px 32px rgba(0, 0, 0, 0.5);
        position: relative;
      }
      
      .crafting-title {
        text-align: center;
        font-size: 24px;
        color: #404040;
        text-shadow: 1px 1px 0 rgba(255, 255, 255, 0.5);
        margin-bottom: 12px;
        letter-spacing: 2px;
      }
      
      .crafting-area {
        display: flex;
        align-items: center;
        gap: 24px;
        margin-bottom: 20px;
        padding: 12px;
        background: rgba(0, 0, 0, 0.1);
        border-radius: 4px;
      }
      
      .crafting-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 4px;
      }
      
      .crafting-arrow {
        font-size: 48px;
        color: #555;
        text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.2);
        user-select: none;
        animation: pulse-arrow 2s ease-in-out infinite;
      }
      
      @keyframes pulse-arrow {
        0%, 100% { opacity: 0.6; transform: translateX(0); }
        50% { opacity: 1; transform: translateX(4px); }
      }
      
      .result-area {
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .slot {
        width: 40px;
        height: 40px;
        background: linear-gradient(145deg, #8b8b8b 0%, #555 100%);
        border: 2px solid #373737;
        border-radius: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        cursor: pointer;
        transition: all 0.1s ease;
        box-shadow: 
          inset 1px 1px 0 rgba(0, 0, 0, 0.4),
          inset -1px -1px 0 rgba(255, 255, 255, 0.1);
      }
      
      .slot:hover {
        background: linear-gradient(145deg, #9a9a9a 0%, #666 100%);
        border-color: #fff;
        transform: scale(1.05);
      }
      
      .slot.result-slot {
        width: 52px;
        height: 52px;
        background: linear-gradient(145deg, #6a5a3a 0%, #4a3a2a 100%);
        border: 3px solid #8b7355;
      }
      
      .slot.result-slot.has-result {
        animation: glow-result 1.5s ease-in-out infinite;
        border-color: #ffd700;
      }
      
      @keyframes glow-result {
        0%, 100% { 
          box-shadow: 
            inset 1px 1px 0 rgba(0, 0, 0, 0.4),
            0 0 8px rgba(255, 215, 0, 0.4);
        }
        50% { 
          box-shadow: 
            inset 1px 1px 0 rgba(0, 0, 0, 0.4),
            0 0 20px rgba(255, 215, 0, 0.8);
        }
      }
      
      .slot-item {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: bold;
        color: #fff;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
        background-size: contain;
        background-repeat: no-repeat;
        background-position: center;
        position: relative;
      }
      
      .slot-item::before {
        content: attr(data-icon);
        font-size: 24px;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }
      
      .slot-count {
        position: absolute;
        bottom: 2px;
        right: 4px;
        font-size: 14px;
        font-weight: bold;
        color: #fff;
        text-shadow: 
          1px 1px 0 #000,
          -1px -1px 0 #000,
          1px -1px 0 #000,
          -1px 1px 0 #000;
      }
      
      .inventory-section {
        border-top: 2px solid rgba(0, 0, 0, 0.2);
        padding-top: 12px;
      }
      
      .inventory-label {
        font-size: 16px;
        color: #505050;
        margin-bottom: 8px;
        text-shadow: 1px 1px 0 rgba(255, 255, 255, 0.3);
      }
      
      .inventory-grid {
        display: grid;
        grid-template-columns: repeat(9, 1fr);
        gap: 4px;
        margin-bottom: 8px;
      }
      
      .hotbar-separator {
        height: 8px;
        border-top: 2px dashed rgba(0, 0, 0, 0.2);
        margin: 4px 0;
      }
      
      .held-item-cursor {
        position: fixed;
        pointer-events: none;
        z-index: 2000;
        width: 32px;
        height: 32px;
        display: none;
        transform: translate(-50%, -50%);
      }
      
      .held-item-cursor .slot-item {
        width: 100%;
        height: 100%;
      }
      
      .held-item-cursor .slot-count {
        bottom: -2px;
        right: 0;
      }
    `;
    document.head.appendChild(this.styleElement);
  }
  
  private createContainer(parent: HTMLElement): void {
    this.container = document.createElement('div');
    this.container.className = 'crafting-container';
    this.container.addEventListener('click', (e) => {
      if (e.target === this.container) {
        this.hide();
      }
    });
    parent.appendChild(this.container);
  }
  
  private createCraftingArea(): void {
    if (!this.container) return;
    
    const modal = document.createElement('div');
    modal.className = 'crafting-modal';
    
    const title = document.createElement('div');
    title.className = 'crafting-title';
    title.textContent = 'CRAFTING';
    modal.appendChild(title);
    
    const craftingArea = document.createElement('div');
    craftingArea.className = 'crafting-area';
    
    const grid = document.createElement('div');
    grid.className = 'crafting-grid';
    
    this.craftingGrid = [];
    for (let row = 0; row < 3; row++) {
      const gridRow: SlotData[] = [];
      this.craftingGrid[row] = gridRow;
      for (let col = 0; col < 3; col++) {
        const slot = this.createSlot('crafting', row * 3 + col);
        grid.appendChild(slot.element);
        gridRow[col] = slot;
      }
    }
    craftingArea.appendChild(grid);
    
    const arrow = document.createElement('div');
    arrow.className = 'crafting-arrow';
    arrow.textContent = '➜';
    craftingArea.appendChild(arrow);
    
    const resultArea = document.createElement('div');
    resultArea.className = 'result-area';
    this.resultSlot = this.createSlot('result', 0);
    this.resultSlot.element.classList.add('result-slot');
    resultArea.appendChild(this.resultSlot.element);
    craftingArea.appendChild(resultArea);
    
    modal.appendChild(craftingArea);
    this.container.appendChild(modal);
  }
  
  private createInventoryArea(): void {
    const modal = this.container?.querySelector('.crafting-modal');
    if (!modal) return;
    
    const inventorySection = document.createElement('div');
    inventorySection.className = 'inventory-section';
    
    const label = document.createElement('div');
    label.className = 'inventory-label';
    label.textContent = 'Inventory';
    inventorySection.appendChild(label);
    
    const mainGrid = document.createElement('div');
    mainGrid.className = 'inventory-grid';
    
    this.inventorySlots = [];
    for (let i = 0; i < 27; i++) {
      const slot = this.createSlot('inventory', i + 9);
      mainGrid.appendChild(slot.element);
      this.inventorySlots.push(slot);
    }
    inventorySection.appendChild(mainGrid);
    
    const separator = document.createElement('div');
    separator.className = 'hotbar-separator';
    inventorySection.appendChild(separator);
    
    const hotbarGrid = document.createElement('div');
    hotbarGrid.className = 'inventory-grid';
    
    this.hotbarSlots = [];
    for (let i = 0; i < 9; i++) {
      const slot = this.createSlot('inventory', i);
      hotbarGrid.appendChild(slot.element);
      this.hotbarSlots.push(slot);
    }
    inventorySection.appendChild(hotbarGrid);
    
    modal.appendChild(inventorySection);
  }
  
  private createSlot(type: 'crafting' | 'inventory' | 'result', index: number): SlotData {
    const element = document.createElement('div');
    element.className = 'slot';
    element.dataset.type = type;
    element.dataset.index = String(index);
    
    element.addEventListener('mousedown', (e) => {
      e.preventDefault();
      if (type === 'result' && this.resultSlot?.itemId) {
        this.onCraftCallback?.();
      }
      this.onSlotClickCallback?.(type, index, e.button);
    });
    
    element.addEventListener('contextmenu', (e) => e.preventDefault());
    
    return {
      element,
      itemId: null,
      count: 0,
    };
  }
  
  private createHeldItemCursor(): void {
    this.heldItemElement = document.createElement('div');
    this.heldItemElement.className = 'held-item-cursor';
    document.body.appendChild(this.heldItemElement);
  }
  
  private setupMouseTracking(): void {
    document.addEventListener('mousemove', (e) => {
      if (this.heldItemElement && this.heldItem) {
        this.heldItemElement.style.left = `${e.clientX}px`;
        this.heldItemElement.style.top = `${e.clientY}px`;
      }
    });
  }
  
  private getItemIcon(itemId: string): string {
    const icons: Record<string, string> = {
      dirt: '🟫', grass: '🌿', stone: '⬜', cobblestone: '🪨',
      oak_log: '🪵', oak_planks: '🟨', oak_leaves: '🍃',
      sand: '🟡', gravel: '⚫', coal_ore: '⬛', iron_ore: '🔘',
      gold_ore: '🟡', diamond_ore: '💎', bedrock: '⬛',
      water: '💧', glass: '🔲', brick: '🧱',
      wood_pickaxe: '⛏️', stone_pickaxe: '⛏️', iron_pickaxe: '⛏️', diamond_pickaxe: '⛏️',
      wood_axe: '🪓', stone_axe: '🪓', iron_axe: '🪓', diamond_axe: '🪓',
      wood_shovel: '🔧', stone_shovel: '🔧', iron_shovel: '🔧', diamond_shovel: '🔧',
      wood_sword: '🗡️', stone_sword: '🗡️', iron_sword: '🗡️', diamond_sword: '🗡️',
      stick: '🥢', coal: '⬛', iron_ingot: '🔩', gold_ingot: '🥇', diamond: '💎',
      raw_beef: '🥩', cooked_beef: '🍖', raw_porkchop: '🥓', cooked_porkchop: '🍖',
      bread: '🍞', apple: '🍎',
    };
    return icons[itemId] || '📦';
  }
  
  private updateSlotDisplay(slot: SlotData): void {
    slot.element.innerHTML = '';
    
    if (slot.itemId && slot.count > 0) {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'slot-item';
      itemDiv.dataset.icon = this.getItemIcon(slot.itemId);
      
      if (slot.count > 1) {
        const countDiv = document.createElement('div');
        countDiv.className = 'slot-count';
        countDiv.textContent = String(slot.count);
        slot.element.appendChild(countDiv);
      }
      
      slot.element.appendChild(itemDiv);
    }
  }
  
  private updateHeldItemDisplay(): void {
    if (!this.heldItemElement) return;
    
    if (this.heldItem && this.heldItem.count > 0) {
      this.heldItemElement.style.display = 'block';
      this.heldItemElement.innerHTML = '';
      
      const itemDiv = document.createElement('div');
      itemDiv.className = 'slot-item';
      itemDiv.dataset.icon = this.getItemIcon(this.heldItem.itemId);
      this.heldItemElement.appendChild(itemDiv);
      
      if (this.heldItem.count > 1) {
        const countDiv = document.createElement('div');
        countDiv.className = 'slot-count';
        countDiv.textContent = String(this.heldItem.count);
        this.heldItemElement.appendChild(countDiv);
      }
    } else {
      this.heldItemElement.style.display = 'none';
      this.heldItemElement.innerHTML = '';
    }
  }
  
  show(): void {
    if (this.container) {
      this.container.style.display = 'flex';
    }
  }
  
  hide(): void {
    if (this.container) {
      this.container.style.display = 'none';
    }
  }
  
  isVisible(): boolean {
    return this.container?.style.display !== 'none';
  }
  
  getCraftingGrid(): (string | null)[][] {
    return this.craftingGrid.map(row => 
      row.map(slot => slot.itemId)
    );
  }
  
  setCraftingSlot(row: number, col: number, item: { itemId: string; count: number } | null): void {
    if (row < 0 || row >= 3 || col < 0 || col >= 3) return;
    
    const gridRow = this.craftingGrid[row];
    if (!gridRow) return;
    const slot = gridRow[col];
    if (!slot) return;
    
    if (item) {
      slot.itemId = item.itemId;
      slot.count = item.count;
    } else {
      slot.itemId = null;
      slot.count = 0;
    }
    this.updateSlotDisplay(slot);
  }
  
  setResultSlot(item: { itemId: string; count: number } | null): void {
    if (!this.resultSlot) return;
    
    if (item) {
      this.resultSlot.itemId = item.itemId;
      this.resultSlot.count = item.count;
      this.resultSlot.element.classList.add('has-result');
    } else {
      this.resultSlot.itemId = null;
      this.resultSlot.count = 0;
      this.resultSlot.element.classList.remove('has-result');
    }
    this.updateSlotDisplay(this.resultSlot);
  }
  
  clearCraftingGrid(): void {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        this.setCraftingSlot(row, col, null);
      }
    }
    this.setResultSlot(null);
  }
  
  update(inventoryItems: (ItemStack | null)[], craftingResult: { itemId: string; count: number } | null): void {
    this.updateSlotRange(this.hotbarSlots, inventoryItems, 0, 9);
    this.updateSlotRange(this.inventorySlots, inventoryItems, 9, 27);
    this.setResultSlot(craftingResult);
  }
  
  private updateSlotRange(slots: SlotData[], items: (ItemStack | null)[], offset: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const item = items[i + offset];
      const slot = slots[i];
      if (!slot) continue;
      
      if (item) {
        slot.itemId = item.itemId;
        slot.count = item.count;
      } else {
        slot.itemId = null;
        slot.count = 0;
      }
      this.updateSlotDisplay(slot);
    }
  }
  
  setHeldItem(item: { itemId: string; count: number } | null): void {
    this.heldItem = item;
    this.updateHeldItemDisplay();
  }
  
  getHeldItem(): { itemId: string; count: number } | null {
    return this.heldItem;
  }
  
  setOnCraft(callback: () => void): void {
    this.onCraftCallback = callback;
  }
  
  setOnSlotClick(callback: (type: 'crafting' | 'inventory' | 'result', index: number, button: number) => void): void {
    this.onSlotClickCallback = callback;
  }
  
  destroy(): void {
    if (this.container) {
      this.container.remove();
      this.container = null;
    }
    
    if (this.styleElement) {
      this.styleElement.remove();
      this.styleElement = null;
    }
    
    if (this.heldItemElement) {
      this.heldItemElement.remove();
      this.heldItemElement = null;
    }
    
    this.craftingGrid = [];
    this.inventorySlots = [];
    this.hotbarSlots = [];
    this.resultSlot = null;
    this.heldItem = null;
    this.onCraftCallback = null;
    this.onSlotClickCallback = null;
  }
}
