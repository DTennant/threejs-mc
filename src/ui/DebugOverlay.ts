export interface DebugData {
  fps: number;
  position: {
    x: number;
    y: number;
    z: number;
  };
  chunk: {
    x: number;
    z: number;
  };
  facing: string;
  biome: string;
  light: number;
  loadedChunks: number;
  entities: number;
  memory?: number;
}

export class DebugOverlay {
  private container: HTMLDivElement | null = null;
  private lines: Map<string, HTMLDivElement> = new Map();
  private visible: boolean = false;

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'debug-overlay';
    this.applyContainerStyles(this.container);
  }

  init(parent: HTMLElement): void {
    if (!this.container) return;
    parent.appendChild(this.container);
  }

  show(): void {
    if (!this.container) return;
    this.visible = true;
    this.container.classList.remove('ui-hidden');
    this.container.classList.add('ui-visible');
  }

  hide(): void {
    if (!this.container) return;
    this.visible = false;
    this.container.classList.add('ui-hidden');
    this.container.classList.remove('ui-visible');
  }

  toggle(): void {
    if (this.visible) {
      this.hide();
    } else {
      this.show();
    }
  }

  isVisible(): boolean {
    return this.visible;
  }

  setLine(key: string, value: string): void {
    if (!this.container) return;

    let lineElement = this.lines.get(key);
    if (!lineElement) {
      lineElement = document.createElement('div');
      lineElement.style.cssText = `
        margin: 0;
        padding: 0;
        line-height: 1.2;
        white-space: pre;
      `;
      this.container.appendChild(lineElement);
      this.lines.set(key, lineElement);
    }

    lineElement.textContent = value;
  }

  update(data: DebugData): void {
    this.setLine('title', `Minecraft Clone (fps: ${data.fps})`);
    this.setLine(
      'position',
      `XYZ: ${data.position.x.toFixed(2)} / ${data.position.y.toFixed(2)} / ${data.position.z.toFixed(2)}`
    );
    this.setLine('chunk', `Chunk: ${data.chunk.x}, ${data.chunk.z}`);
    this.setLine('facing', `Facing: ${data.facing}`);
    this.setLine('biome', `Biome: ${data.biome}`);
    this.setLine('light', `Light: ${data.light}`);
    this.setLine('loadedChunks', `Loaded Chunks: ${data.loadedChunks}`);
    this.setLine('entities', `Entities: ${data.entities}`);

    if (data.memory !== undefined) {
      this.setLine('memory', `Memory: ${(data.memory / 1024 / 1024).toFixed(2)} MB`);
    }
  }

  destroy(): void {
    this.lines.forEach((line) => {
      if (line.parentNode) {
        line.parentNode.removeChild(line);
      }
    });
    this.lines.clear();

    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    this.container = null;
    this.visible = false;
  }

  private applyContainerStyles(element: HTMLDivElement): void {
    element.style.cssText = `
      position: absolute;
      top: 8px;
      left: 8px;
      font-family: 'Courier New', Courier, monospace;
      font-size: 13px;
      color: #fff;
      text-shadow: 
        1px 1px 0 #000,
        -1px -1px 0 #000,
        1px -1px 0 #000,
        -1px 1px 0 #000;
      pointer-events: none;
      z-index: 1000;
      white-space: nowrap;
    `;
    element.classList.add('ui-hidden');
  }
}
