export type ScreenName = 'hud' | 'inventory' | 'crafting' | 'pause' | 'debug';

export class UIManager {
  private container: HTMLDivElement | null = null;
  private screens: Map<string, HTMLDivElement> = new Map();
  private activeScreen: string | null = null;
  private stylesInjected = false;

  init(containerSelector: string): void {
    let existingContainer = document.querySelector(containerSelector);
    
    if (existingContainer instanceof HTMLDivElement) {
      this.container = existingContainer;
    } else {
      this.container = document.createElement('div');
      this.container.id = containerSelector.replace('#', '').replace('.', '');
      this.container.className = 'minecraft-ui-container';
      document.body.appendChild(this.container);
    }

    this.container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1000;
    `;

    this.injectStyles();
  }

  createScreen(name: string): HTMLDivElement {
    if (this.screens.has(name)) {
      return this.screens.get(name)!;
    }

    const screen = document.createElement('div');
    screen.id = `ui-screen-${name}`;
    screen.className = `ui-screen ui-screen-${name} ui-hidden`;
    screen.dataset.screenName = name;

    if (name !== 'hud' && name !== 'debug') {
      screen.style.pointerEvents = 'auto';
    }

    this.screens.set(name, screen);

    if (this.container) {
      this.container.appendChild(screen);
    }

    return screen;
  }

  showScreen(name: string): void {
    const screen = this.screens.get(name);
    if (!screen) return;

    const modalScreens: ScreenName[] = ['inventory', 'crafting', 'pause'];
    if (modalScreens.includes(name as ScreenName)) {
      modalScreens.forEach((modalName) => {
        if (modalName !== name) {
          this.hideScreen(modalName);
        }
      });
      this.activeScreen = name;
    }

    screen.classList.remove('ui-hidden');
    screen.classList.add('ui-visible');
  }

  hideScreen(name: string): void {
    const screen = this.screens.get(name);
    if (!screen) return;

    screen.classList.add('ui-hidden');
    screen.classList.remove('ui-visible');

    if (this.activeScreen === name) {
      this.activeScreen = null;
    }
  }

  hideAll(): void {
    this.screens.forEach((_, name) => {
      this.hideScreen(name);
    });
    this.activeScreen = null;
  }

  isScreenVisible(name: string): boolean {
    const screen = this.screens.get(name);
    if (!screen) return false;
    return !screen.classList.contains('ui-hidden');
  }

  getScreen(name: string): HTMLDivElement | null {
    return this.screens.get(name) || null;
  }

  getActiveScreen(): string | null {
    return this.activeScreen;
  }

  createElement<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className?: string,
    innerHTML?: string
  ): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (innerHTML) {
      element.innerHTML = innerHTML;
    }
    return element;
  }

  update(): void {
  }

  private injectStyles(): void {
    if (this.stylesInjected) return;
    if (document.getElementById('minecraft-ui-styles')) {
      this.stylesInjected = true;
      return;
    }

    const style = document.createElement('style');
    style.id = 'minecraft-ui-styles';
    style.textContent = `
      @font-face {
        font-family: 'Minecraft';
        src: local('Minecraft'), local('MinecraftRegular');
        font-display: swap;
      }

      .minecraft-ui {
        font-family: 'Minecraft', 'VT323', 'Press Start 2P', 'Courier New', monospace;
        image-rendering: pixelated;
        image-rendering: crisp-edges;
        -webkit-font-smoothing: none;
        -moz-osx-font-smoothing: unset;
      }

      .minecraft-ui-container {
        font-family: 'Minecraft', 'VT323', 'Press Start 2P', 'Courier New', monospace;
        image-rendering: pixelated;
        image-rendering: crisp-edges;
      }

      .ui-screen {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        box-sizing: border-box;
      }

      .ui-hidden {
        display: none !important;
      }

      .ui-visible {
        display: block;
      }

      .ui-screen-hud {
        pointer-events: none;
        z-index: 100;
      }

      .ui-screen-hud.ui-visible {
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: center;
        padding-bottom: 8px;
      }

      .ui-screen-debug {
        pointer-events: none;
        z-index: 150;
        padding: 8px;
        font-size: 12px;
        color: #fff;
        text-shadow: 1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000;
      }

      .ui-screen-debug.ui-visible {
        display: block;
      }

      .ui-screen-inventory,
      .ui-screen-crafting,
      .ui-screen-pause {
        z-index: 500;
        background: rgba(0, 0, 0, 0.65);
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .mc-panel {
        background: #c6c6c6;
        border: 4px solid;
        border-color: #fff #555 #555 #fff;
        box-shadow: 
          inset 2px 2px 0 rgba(255, 255, 255, 0.3),
          inset -2px -2px 0 rgba(0, 0, 0, 0.3);
        padding: 8px;
      }

      .mc-slot {
        width: 40px;
        height: 40px;
        background: #8b8b8b;
        border: 2px solid;
        border-color: #373737 #fff #fff #373737;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        cursor: pointer;
        box-sizing: border-box;
      }

      .mc-slot:hover {
        background: #a0a0a0;
        border-color: #ffd700 #b8860b #b8860b #ffd700;
      }

      .mc-button {
        min-width: 150px;
        height: 40px;
        padding: 0 16px;
        font-family: inherit;
        font-size: 14px;
        font-weight: bold;
        color: #fff;
        text-shadow: 2px 2px 0 #3f3f3f;
        background: linear-gradient(180deg, #8b8b8b 0%, #737373 50%, #5a5a5a 51%, #6b6b6b 100%);
        border: 2px solid;
        border-color: #aaa #555 #555 #aaa;
        cursor: pointer;
        transition: transform 0.1s ease, filter 0.1s ease;
      }

      .mc-button:hover {
        filter: brightness(1.2);
        transform: scale(1.02);
      }

      .mc-button:active {
        border-color: #555 #aaa #aaa #555;
        transform: scale(0.98);
      }

      .mc-text {
        color: #fff;
        text-shadow: 2px 2px 0 #3f3f3f;
      }

      .mc-text-dark {
        color: #404040;
        text-shadow: 1px 1px 0 rgba(255, 255, 255, 0.5);
      }

      @keyframes mc-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      @keyframes mc-slide-up {
        from { 
          opacity: 0;
          transform: translateY(20px);
        }
        to { 
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes mc-pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
      }

      .mc-animate-fade-in {
        animation: mc-fade-in 0.2s ease-out;
      }

      .mc-animate-slide-up {
        animation: mc-slide-up 0.3s ease-out;
      }

      .mc-animate-pulse {
        animation: mc-pulse 1.5s ease-in-out infinite;
      }
    `;

    document.head.appendChild(style);
    this.stylesInjected = true;
  }

  destroy(): void {
    this.screens.forEach((screen) => {
      if (screen.parentNode) {
        screen.parentNode.removeChild(screen);
      }
    });
    this.screens.clear();

    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    this.container = null;

    const styleEl = document.getElementById('minecraft-ui-styles');
    if (styleEl) {
      styleEl.remove();
    }
    this.stylesInjected = false;

    this.activeScreen = null;
  }
}

export const uiManager = new UIManager();
