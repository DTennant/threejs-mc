export class PauseMenu {
  private container: HTMLDivElement | null = null;
  private buttons: Map<string, HTMLButtonElement> = new Map();
  
  private onResumeCallback: (() => void) | null = null;
  private onOptionsCallback: (() => void) | null = null;
  private onQuitCallback: (() => void) | null = null;

  init(parent: HTMLElement): void {
    this.container = document.createElement('div');
    this.container.id = 'pause-menu-overlay';
    this.applyOverlayStyles(this.container);

    const menuPanel = document.createElement('div');
    this.applyMenuPanelStyles(menuPanel);

    const title = document.createElement('h1');
    title.textContent = 'Game Menu';
    this.applyTitleStyles(title);
    menuPanel.appendChild(title);

    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = `
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 24px;
    `;

    const resumeBtn = this.createButton('Back to Game', () => {
      this.onResumeCallback?.();
    });
    this.buttons.set('resume', resumeBtn);
    buttonContainer.appendChild(resumeBtn);

    const optionsBtn = this.createButton('Options...', () => {
      this.onOptionsCallback?.();
    });
    this.buttons.set('options', optionsBtn);
    buttonContainer.appendChild(optionsBtn);

    const quitBtn = this.createButton('Save and Quit', () => {
      this.onQuitCallback?.();
    });
    this.buttons.set('quit', quitBtn);
    buttonContainer.appendChild(quitBtn);

    menuPanel.appendChild(buttonContainer);
    this.container.appendChild(menuPanel);
    parent.appendChild(this.container);

    this.hide();
    this.injectStyles();
  }

  show(): void {
    if (!this.container) return;
    this.container.style.display = 'flex';
    void this.container.offsetHeight;
    this.container.style.opacity = '1';
  }

  hide(): void {
    if (!this.container) return;
    this.container.style.opacity = '0';
    setTimeout(() => {
      if (this.container) {
        this.container.style.display = 'none';
      }
    }, 150);
  }

  isVisible(): boolean {
    if (!this.container) return false;
    return this.container.style.display !== 'none' && 
           this.container.style.opacity !== '0';
  }

  createButton(text: string, onClick: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.textContent = text;
    button.addEventListener('click', onClick);
    
    button.style.cssText = `
      width: 200px;
      height: 40px;
      padding: 0;
      margin: 0;
      cursor: pointer;
      font-family: 'Courier New', Courier, monospace;
      font-size: 14px;
      font-weight: bold;
      color: #fff;
      text-shadow: 2px 2px 0px #3f3f3f;
      background: linear-gradient(180deg, #8b8b8b 0%, #737373 50%, #5a5a5a 51%, #6b6b6b 100%);
      border: 2px solid;
      border-color: #aaa #555 #555 #aaa;
      outline: none;
      transition: transform 0.1s ease, filter 0.1s ease;
      position: relative;
      text-align: center;
      line-height: 36px;
    `;

    button.addEventListener('mouseenter', () => {
      button.style.transform = 'scale(1.02)';
      button.style.filter = 'brightness(1.2)';
      button.style.background = 'linear-gradient(180deg, #9b9b9b 0%, #838383 50%, #6a6a6a 51%, #7b7b7b 100%)';
    });

    button.addEventListener('mouseleave', () => {
      button.style.transform = 'scale(1)';
      button.style.filter = 'brightness(1)';
      button.style.background = 'linear-gradient(180deg, #8b8b8b 0%, #737373 50%, #5a5a5a 51%, #6b6b6b 100%)';
    });

    button.addEventListener('mousedown', () => {
      button.style.borderColor = '#555 #aaa #aaa #555';
      button.style.background = 'linear-gradient(180deg, #6b6b6b 0%, #5a5a5a 50%, #737373 51%, #8b8b8b 100%)';
      button.style.transform = 'scale(0.98)';
    });

    button.addEventListener('mouseup', () => {
      button.style.borderColor = '#aaa #555 #555 #aaa';
      button.style.background = 'linear-gradient(180deg, #9b9b9b 0%, #838383 50%, #6a6a6a 51%, #7b7b7b 100%)';
      button.style.transform = 'scale(1.02)';
    });

    return button;
  }

  setOnResume(callback: () => void): void {
    this.onResumeCallback = callback;
  }

  setOnOptions(callback: () => void): void {
    this.onOptionsCallback = callback;
  }

  setOnQuit(callback: () => void): void {
    this.onQuitCallback = callback;
  }

  destroy(): void {
    this.buttons.forEach((button) => {
      button.replaceWith(button.cloneNode(true));
    });
    this.buttons.clear();

    if (this.container && this.container.parentElement) {
      this.container.parentElement.removeChild(this.container);
    }
    this.container = null;

    const styleEl = document.getElementById('pause-menu-styles');
    if (styleEl) {
      styleEl.remove();
    }

    this.onResumeCallback = null;
    this.onOptionsCallback = null;
    this.onQuitCallback = null;
  }

  private applyOverlayStyles(element: HTMLDivElement): void {
    element.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.65);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 9999;
      opacity: 0;
      transition: opacity 0.15s ease-out;
    `;
  }

  private applyMenuPanelStyles(element: HTMLDivElement): void {
    element.style.cssText = `
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 32px 48px;
      background: rgba(30, 30, 30, 0.85);
      border: 3px solid;
      border-color: #555 #222 #222 #555;
      box-shadow: 
        inset 0 0 20px rgba(0, 0, 0, 0.5),
        0 8px 32px rgba(0, 0, 0, 0.6);
    `;
  }

  private applyTitleStyles(element: HTMLHeadingElement): void {
    element.style.cssText = `
      margin: 0;
      padding: 0;
      font-family: 'Courier New', Courier, monospace;
      font-size: 24px;
      font-weight: bold;
      color: #fff;
      text-shadow: 
        3px 3px 0px #3f3f3f,
        -1px -1px 0px #000;
      letter-spacing: 2px;
      text-transform: uppercase;
    `;
  }

  private injectStyles(): void {
    if (document.getElementById('pause-menu-styles')) return;

    const style = document.createElement('style');
    style.id = 'pause-menu-styles';
    style.textContent = `
      #pause-menu-overlay * {
        box-sizing: border-box;
      }
      
      #pause-menu-overlay button:focus {
        outline: 2px solid #fff;
        outline-offset: 2px;
      }
      
      @keyframes pauseMenuFadeIn {
        from {
          opacity: 0;
          transform: scale(0.95);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
    `;
    document.head.appendChild(style);
  }
}
