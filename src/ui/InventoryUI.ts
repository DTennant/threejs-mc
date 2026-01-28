export interface InventoryItem {
  id: string;
  count: number;
}

export class InventoryUI {
  private container: HTMLDivElement | null = null;
  private slots: HTMLDivElement[] = [];
  private heldItem: InventoryItem | null = null;
  private heldItemElement: HTMLDivElement | null = null;
  private onSlotClick: ((slotIndex: number, button: number) => void) | null = null;
  private boundMouseMove: ((e: MouseEvent) => void) | null = null;
  private boundContextMenu: ((e: Event) => void) | null = null;

  private readonly SLOT_SIZE = 40;
  private readonly SLOT_GAP = 4;
  private readonly MAIN_ROWS = 3;
  private readonly MAIN_COLS = 9;
  private readonly HOTBAR_SLOTS = 9;
  private readonly TOTAL_SLOTS = 36;

  private readonly COLORS = {
    modalBg: '#C6C6C6',
    modalBorder: '#555555',
    modalBorderLight: '#FFFFFF',
    slotBg: '#8B8B8B',
    slotBorderDark: '#373737',
    slotBorderLight: '#FFFFFF',
    slotHover: '#A0A0A0',
    overlay: 'rgba(0, 0, 0, 0.65)',
    textShadow: '#3F3F3F',
  };

  init(parent: HTMLElement): void {
    this.injectStyles();
    this.createContainer();
    this.createModal();
    
    if (this.container) {
      parent.appendChild(this.container);
    }

    this.boundMouseMove = this.handleMouseMove.bind(this);
    this.boundContextMenu = (e: Event) => e.preventDefault();
    document.addEventListener('mousemove', this.boundMouseMove);
    document.addEventListener('contextmenu', this.boundContextMenu);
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

  update(items: InventoryItem[]): void {
    for (let i = 0; i < this.TOTAL_SLOTS; i++) {
      const item = items[i] || null;
      this.setSlotContent(i, item);
    }
  }

  setSlotContent(slotIndex: number, item: InventoryItem | null): void {
    const slot = this.slots[slotIndex];
    if (!slot) return;

    slot.innerHTML = '';

    if (item && item.count > 0) {
      const icon = document.createElement('div');
      icon.className = 'mc-inv-item-icon';
      icon.style.backgroundColor = this.getItemColor(item.id);
      icon.textContent = item.id.charAt(0).toUpperCase();
      slot.appendChild(icon);

      if (item.count > 1) {
        const count = document.createElement('span');
        count.className = 'mc-inv-item-count';
        count.textContent = item.count.toString();
        slot.appendChild(count);
      }
    }
  }

  createSlot(index: number): HTMLDivElement {
    const slot = document.createElement('div');
    slot.className = 'mc-inv-slot';
    slot.dataset.slotIndex = index.toString();

    slot.addEventListener('mousedown', (e: MouseEvent) => {
      e.preventDefault();
      if (this.onSlotClick) {
        this.onSlotClick(index, e.button);
      }
    });

    this.slots[index] = slot;
    return slot;
  }

  createGrid(rows: number, cols: number, startIndex: number): HTMLDivElement {
    const grid = document.createElement('div');
    grid.className = 'mc-inv-grid';
    grid.style.gridTemplateColumns = `repeat(${cols}, ${this.SLOT_SIZE}px)`;
    grid.style.gridTemplateRows = `repeat(${rows}, ${this.SLOT_SIZE}px)`;
    grid.style.gap = `${this.SLOT_GAP}px`;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const slotIndex = startIndex + row * cols + col;
        const slot = this.createSlot(slotIndex);
        grid.appendChild(slot);
      }
    }

    return grid;
  }

  setOnSlotClick(callback: (slotIndex: number, button: number) => void): void {
    this.onSlotClick = callback;
  }

  getHeldItem(): InventoryItem | null {
    return this.heldItem;
  }

  setHeldItem(item: InventoryItem | null): void {
    this.heldItem = item;
    this.updateHeldItemDisplay();
  }

  destroy(): void {
    if (this.boundMouseMove) {
      document.removeEventListener('mousemove', this.boundMouseMove);
    }
    if (this.boundContextMenu) {
      document.removeEventListener('contextmenu', this.boundContextMenu);
    }
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    if (this.heldItemElement && this.heldItemElement.parentNode) {
      this.heldItemElement.parentNode.removeChild(this.heldItemElement);
    }
    
    const styleEl = document.getElementById('mc-inventory-styles');
    if (styleEl) {
      styleEl.remove();
    }

    this.container = null;
    this.slots = [];
    this.heldItem = null;
    this.heldItemElement = null;
    this.onSlotClick = null;
  }

  private createContainer(): void {
    this.container = document.createElement('div');
    this.container.className = 'mc-inv-overlay';
    this.container.style.display = 'none';

    this.container.addEventListener('mousedown', (e: MouseEvent) => {
      if (e.target === this.container) {
        this.hide();
      }
    });
  }

  private createModal(): void {
    if (!this.container) return;

    const modal = document.createElement('div');
    modal.className = 'mc-inv-modal';

    const title = document.createElement('div');
    title.className = 'mc-inv-title';
    title.textContent = 'Inventory';
    modal.appendChild(title);

    const content = document.createElement('div');
    content.className = 'mc-inv-content';

    const leftPanel = this.createArmorPanel();
    content.appendChild(leftPanel);

    const centerPanel = document.createElement('div');
    centerPanel.className = 'mc-inv-center';

    const mainGrid = this.createGrid(this.MAIN_ROWS, this.MAIN_COLS, this.HOTBAR_SLOTS);
    mainGrid.classList.add('mc-inv-main-grid');
    centerPanel.appendChild(mainGrid);

    const separator = document.createElement('div');
    separator.className = 'mc-inv-separator';
    centerPanel.appendChild(separator);

    const hotbarGrid = this.createGrid(1, this.HOTBAR_SLOTS, 0);
    hotbarGrid.classList.add('mc-inv-hotbar-grid');
    centerPanel.appendChild(hotbarGrid);

    content.appendChild(centerPanel);

    const rightPanel = this.createCraftingPanel();
    content.appendChild(rightPanel);

    modal.appendChild(content);
    this.container.appendChild(modal);

    this.createHeldItemElement();
  }

  private createArmorPanel(): HTMLDivElement {
    const panel = document.createElement('div');
    panel.className = 'mc-inv-armor-panel';

    const armorLabels = ['H', 'C', 'L', 'B'];
    for (let i = 0; i < 4; i++) {
      const slot = document.createElement('div');
      slot.className = 'mc-inv-slot mc-inv-armor-slot';
      
      const placeholder = document.createElement('span');
      placeholder.className = 'mc-inv-armor-placeholder';
      placeholder.textContent = armorLabels[i] ?? '';
      slot.appendChild(placeholder);
      
      panel.appendChild(slot);
    }

    return panel;
  }

  private createCraftingPanel(): HTMLDivElement {
    const panel = document.createElement('div');
    panel.className = 'mc-inv-crafting-panel';

    const craftingGrid = document.createElement('div');
    craftingGrid.className = 'mc-inv-crafting-grid';

    for (let i = 0; i < 4; i++) {
      const slot = document.createElement('div');
      slot.className = 'mc-inv-slot mc-inv-crafting-slot';
      craftingGrid.appendChild(slot);
    }

    panel.appendChild(craftingGrid);

    const arrow = document.createElement('div');
    arrow.className = 'mc-inv-crafting-arrow';
    arrow.textContent = '→';
    panel.appendChild(arrow);

    const outputSlot = document.createElement('div');
    outputSlot.className = 'mc-inv-slot mc-inv-crafting-output';
    panel.appendChild(outputSlot);

    return panel;
  }

  private createHeldItemElement(): void {
    this.heldItemElement = document.createElement('div');
    this.heldItemElement.className = 'mc-inv-held-item';
    this.heldItemElement.style.display = 'none';
    document.body.appendChild(this.heldItemElement);
  }

  private updateHeldItemDisplay(): void {
    if (!this.heldItemElement) return;

    if (this.heldItem && this.heldItem.count > 0) {
      this.heldItemElement.style.display = 'block';
      this.heldItemElement.innerHTML = '';

      const icon = document.createElement('div');
      icon.className = 'mc-inv-item-icon';
      icon.style.backgroundColor = this.getItemColor(this.heldItem.id);
      icon.textContent = this.heldItem.id.charAt(0).toUpperCase();
      this.heldItemElement.appendChild(icon);

      if (this.heldItem.count > 1) {
        const count = document.createElement('span');
        count.className = 'mc-inv-item-count';
        count.textContent = this.heldItem.count.toString();
        this.heldItemElement.appendChild(count);
      }
    } else {
      this.heldItemElement.style.display = 'none';
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.heldItemElement && this.heldItem) {
      this.heldItemElement.style.left = `${e.clientX + 8}px`;
      this.heldItemElement.style.top = `${e.clientY + 8}px`;
    }
  }

  private getItemColor(itemId: string): string {
    let hash = 0;
    for (let i = 0; i < itemId.length; i++) {
      hash = itemId.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const hue = Math.abs(hash % 360);
    return `hsl(${hue}, 55%, 45%)`;
  }

  private injectStyles(): void {
    if (document.getElementById('mc-inventory-styles')) return;

    const style = document.createElement('style');
    style.id = 'mc-inventory-styles';
    style.textContent = `
      /* Overlay */
      .mc-inv-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: ${this.COLORS.overlay};
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        font-family: 'Minecraft', 'Press Start 2P', monospace;
        image-rendering: pixelated;
      }

      /* Modal */
      .mc-inv-modal {
        background: ${this.COLORS.modalBg};
        border: 4px solid;
        border-color: ${this.COLORS.modalBorderLight} ${this.COLORS.modalBorder} ${this.COLORS.modalBorder} ${this.COLORS.modalBorderLight};
        padding: 12px;
        box-shadow: 
          inset 2px 2px 0 rgba(255,255,255,0.3),
          inset -2px -2px 0 rgba(0,0,0,0.3),
          4px 4px 12px rgba(0,0,0,0.5);
      }

      /* Title */
      .mc-inv-title {
        color: #404040;
        font-size: 14px;
        font-weight: bold;
        text-align: center;
        margin-bottom: 12px;
        text-shadow: 1px 1px 0 rgba(255,255,255,0.5);
        letter-spacing: 1px;
      }

      /* Content layout */
      .mc-inv-content {
        display: flex;
        gap: 16px;
        align-items: flex-start;
      }

      .mc-inv-center {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      /* Grids */
      .mc-inv-grid {
        display: grid;
      }

      /* Separator between main and hotbar */
      .mc-inv-separator {
        height: 8px;
      }

      /* Slot styling */
      .mc-inv-slot {
        width: ${this.SLOT_SIZE}px;
        height: ${this.SLOT_SIZE}px;
        background: ${this.COLORS.slotBg};
        border: 2px solid;
        border-color: ${this.COLORS.slotBorderDark} ${this.COLORS.slotBorderLight} ${this.COLORS.slotBorderLight} ${this.COLORS.slotBorderDark};
        position: relative;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        transition: background-color 0.1s;
      }

      .mc-inv-slot:hover {
        background: ${this.COLORS.slotHover};
        border-color: #FFD700 #B8860B #B8860B #FFD700;
      }

      /* Item icon */
      .mc-inv-item-icon {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 16px;
        font-weight: bold;
        text-shadow: 2px 2px 0 rgba(0,0,0,0.5);
        border-radius: 2px;
        box-shadow: 
          inset 2px 2px 0 rgba(255,255,255,0.3),
          inset -2px -2px 0 rgba(0,0,0,0.3);
      }

      /* Item count */
      .mc-inv-item-count {
        position: absolute;
        bottom: 2px;
        right: 4px;
        color: white;
        font-size: 12px;
        font-weight: bold;
        text-shadow: 
          1px 1px 0 ${this.COLORS.textShadow},
          -1px -1px 0 ${this.COLORS.textShadow},
          1px -1px 0 ${this.COLORS.textShadow},
          -1px 1px 0 ${this.COLORS.textShadow};
        pointer-events: none;
      }

      /* Armor panel */
      .mc-inv-armor-panel {
        display: flex;
        flex-direction: column;
        gap: ${this.SLOT_GAP}px;
      }

      .mc-inv-armor-placeholder {
        color: #555;
        font-size: 18px;
        opacity: 0.4;
      }

      /* Crafting panel */
      .mc-inv-crafting-panel {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }

      .mc-inv-crafting-grid {
        display: grid;
        grid-template-columns: repeat(2, ${this.SLOT_SIZE}px);
        grid-template-rows: repeat(2, ${this.SLOT_SIZE}px);
        gap: ${this.SLOT_GAP}px;
      }

      .mc-inv-crafting-arrow {
        color: #555;
        font-size: 24px;
        margin: 4px 0;
      }

      .mc-inv-crafting-output {
        width: ${this.SLOT_SIZE + 8}px;
        height: ${this.SLOT_SIZE + 8}px;
      }

      /* Held item (follows cursor) */
      .mc-inv-held-item {
        position: fixed;
        pointer-events: none;
        z-index: 10000;
        width: ${this.SLOT_SIZE}px;
        height: ${this.SLOT_SIZE}px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .mc-inv-held-item .mc-inv-item-icon {
        animation: mc-inv-float 0.3s ease-out;
      }

      @keyframes mc-inv-float {
        from {
          transform: scale(1.2);
          opacity: 0.7;
        }
        to {
          transform: scale(1);
          opacity: 1;
        }
      }
    `;

    document.head.appendChild(style);
  }
}
