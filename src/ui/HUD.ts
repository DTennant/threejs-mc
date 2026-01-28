export interface HotbarItem {
  id: string;
  count: number;
}

export class HUD {
  private container: HTMLDivElement | null = null;
  private healthBar: HTMLDivElement | null = null;
  private hungerBar: HTMLDivElement | null = null;
  private hotbar: HTMLDivElement | null = null;
  private selectedSlot: number = 0;

  private readonly SLOT_SIZE = 40;
  private readonly HEART_SIZE = 18;
  private readonly HUNGER_SIZE = 18;

  init(parent: HTMLElement): void {
    this.container = document.createElement('div');
    this.container.id = 'mc-hud';
    this.applyContainerStyles(this.container);

    this.healthBar = this.createHeartRow();
    this.container.appendChild(this.healthBar);

    this.hungerBar = this.createHungerRow();
    this.container.appendChild(this.hungerBar);

    this.hotbar = this.createHotbar();
    this.container.appendChild(this.hotbar);

    parent.appendChild(this.container);
  }

  update(
    health: number,
    maxHealth: number,
    hunger: number,
    maxHunger: number,
    selectedSlot: number,
    hotbarItems: HotbarItem[]
  ): void {
    this.setHealth(health, maxHealth);
    this.setHunger(hunger, maxHunger);
    this.setHotbar(hotbarItems, selectedSlot);
  }

  setHealth(current: number, max: number): void {
    if (!this.healthBar) return;
    const hearts = this.healthBar.querySelectorAll('.mc-hud-heart');

    hearts.forEach((heart, i) => {
      const heartEl = heart as HTMLDivElement;
      const heartValue = (i + 1) * 2;

      if (current >= heartValue) {
        heartEl.dataset.state = 'full';
        heartEl.style.background = '#e02020';
        heartEl.style.boxShadow = 'inset 2px 2px 0 #ff6060, inset -2px -2px 0 #8b0000';
      } else if (current >= heartValue - 1) {
        heartEl.dataset.state = 'half';
        heartEl.style.background = 'linear-gradient(90deg, #e02020 50%, #2a2a2a 50%)';
        heartEl.style.boxShadow =
          'inset 2px 2px 0 rgba(255,96,96,0.5), inset -2px -2px 0 rgba(0,0,0,0.5)';
      } else {
        heartEl.dataset.state = 'empty';
        heartEl.style.background = '#2a2a2a';
        heartEl.style.boxShadow = 'inset 2px 2px 0 #1a1a1a, inset -2px -2px 0 #3a3a3a';
      }
    });
  }

  setHunger(current: number, max: number): void {
    if (!this.hungerBar) return;
    const drumsticks = this.hungerBar.querySelectorAll('.mc-hud-hunger');

    drumsticks.forEach((drumstick, i) => {
      const drumEl = drumstick as HTMLDivElement;
      const hungerValue = (i + 1) * 2;

      if (current >= hungerValue) {
        drumEl.dataset.state = 'full';
        drumEl.style.background = '#c4a020';
        drumEl.style.boxShadow = 'inset 2px 2px 0 #e8c840, inset -2px -2px 0 #8b7010';
      } else if (current >= hungerValue - 1) {
        drumEl.dataset.state = 'half';
        drumEl.style.background = 'linear-gradient(90deg, #c4a020 50%, #2a2a2a 50%)';
        drumEl.style.boxShadow =
          'inset 2px 2px 0 rgba(232,200,64,0.5), inset -2px -2px 0 rgba(0,0,0,0.5)';
      } else {
        drumEl.dataset.state = 'empty';
        drumEl.style.background = '#2a2a2a';
        drumEl.style.boxShadow = 'inset 2px 2px 0 #1a1a1a, inset -2px -2px 0 #3a3a3a';
      }
    });
  }

  setHotbar(items: HotbarItem[], selectedSlot: number): void {
    if (!this.hotbar) return;
    this.selectedSlot = selectedSlot;

    const slots = this.hotbar.querySelectorAll('.mc-hud-slot');
    slots.forEach((slot, i) => {
      const slotEl = slot as HTMLDivElement;
      const item = items[i] || null;

      if (i === selectedSlot) {
        slotEl.style.borderColor = '#fff #888 #888 #fff';
        slotEl.style.boxShadow = '0 0 8px rgba(255,255,255,0.6)';
      } else {
        slotEl.style.borderColor = '#555 #222 #222 #555';
        slotEl.style.boxShadow = 'none';
      }

      slotEl.innerHTML = '';

      if (item && item.count > 0) {
        const icon = document.createElement('div');
        icon.className = 'mc-hud-item-icon';
        icon.style.cssText = `
          width: 32px;
          height: 32px;
          background: ${this.getItemColor(item.id)};
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 14px;
          font-weight: bold;
          text-shadow: 2px 2px 0 rgba(0,0,0,0.6);
          border-radius: 2px;
          box-shadow: inset 2px 2px 0 rgba(255,255,255,0.3), inset -2px -2px 0 rgba(0,0,0,0.3);
        `;
        icon.textContent = item.id.charAt(0).toUpperCase();
        slotEl.appendChild(icon);

        if (item.count > 1) {
          const count = document.createElement('span');
          count.className = 'mc-hud-item-count';
          count.style.cssText = `
            position: absolute;
            bottom: 2px;
            right: 4px;
            color: #fff;
            font-size: 12px;
            font-weight: bold;
            font-family: 'Courier New', monospace;
            text-shadow: 1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000;
            pointer-events: none;
          `;
          count.textContent = item.count.toString();
          slotEl.appendChild(count);
        }
      }
    });
  }

  createHeartRow(): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'mc-hud-health-row';
    row.style.cssText = `
      position: absolute;
      bottom: 60px;
      left: 50%;
      transform: translateX(-50%) translateX(-180px);
      display: flex;
      gap: 2px;
    `;

    for (let i = 0; i < 10; i++) {
      const heart = document.createElement('div');
      heart.className = 'mc-hud-heart';
      heart.style.cssText = `
        width: ${this.HEART_SIZE}px;
        height: ${this.HEART_SIZE}px;
        background: #e02020;
        clip-path: path('M9 2 C6 -1 0 0 0 5 C0 10 9 16 9 16 C9 16 18 10 18 5 C18 0 12 -1 9 2');
        box-shadow: inset 2px 2px 0 #ff6060, inset -2px -2px 0 #8b0000;
      `;
      heart.dataset.state = 'full';
      row.appendChild(heart);
    }

    return row;
  }

  createHungerRow(): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'mc-hud-hunger-row';
    row.style.cssText = `
      position: absolute;
      bottom: 60px;
      left: 50%;
      transform: translateX(-50%) translateX(180px);
      display: flex;
      flex-direction: row-reverse;
      gap: 2px;
    `;

    for (let i = 0; i < 10; i++) {
      const drumstick = document.createElement('div');
      drumstick.className = 'mc-hud-hunger';
      drumstick.style.cssText = `
        width: ${this.HUNGER_SIZE}px;
        height: ${this.HUNGER_SIZE}px;
        background: #c4a020;
        border-radius: 50% 50% 20% 50%;
        transform: rotate(-45deg);
        box-shadow: inset 2px 2px 0 #e8c840, inset -2px -2px 0 #8b7010;
      `;
      drumstick.dataset.state = 'full';
      row.appendChild(drumstick);
    }

    return row;
  }

  createHotbar(): HTMLDivElement {
    const hotbar = document.createElement('div');
    hotbar.className = 'mc-hud-hotbar';
    hotbar.style.cssText = `
      position: absolute;
      bottom: 8px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 2px;
      background: rgba(0, 0, 0, 0.5);
      padding: 4px;
      border: 2px solid #555;
      border-color: #555 #222 #222 #555;
    `;

    for (let i = 0; i < 9; i++) {
      const slot = document.createElement('div');
      slot.className = 'mc-hud-slot';
      slot.dataset.slotIndex = i.toString();
      slot.style.cssText = `
        width: ${this.SLOT_SIZE}px;
        height: ${this.SLOT_SIZE}px;
        background: #8b8b8b;
        border: 2px solid;
        border-color: #555 #222 #222 #555;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
      `;
      hotbar.appendChild(slot);
    }

    return hotbar;
  }

  destroy(): void {
    if (this.container && this.container.parentElement) {
      this.container.parentElement.removeChild(this.container);
    }
    this.container = null;
    this.healthBar = null;
    this.hungerBar = null;
    this.hotbar = null;
  }

  private applyContainerStyles(element: HTMLDivElement): void {
    element.style.cssText = `
      position: fixed;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 100px;
      pointer-events: none;
      z-index: 1000;
      font-family: 'Courier New', monospace;
      image-rendering: pixelated;
    `;
  }

  private getItemColor(itemId: string): string {
    let hash = 0;
    for (let i = 0; i < itemId.length; i++) {
      hash = itemId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    return `hsl(${hue}, 55%, 45%)`;
  }
}
