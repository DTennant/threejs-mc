export class InputManager {
  // Keyboard state
  private keysDown: Set<string>;
  private keysJustPressed: Set<string>;
  private keysJustReleased: Set<string>;

  // Mouse state
  private mousePosition: { x: number; y: number };
  private mouseDelta: { x: number; y: number };
  private mouseButtons: Set<number>; // 0=left, 1=middle, 2=right
  private buttonsJustPressed: Set<number>;
  private buttonsJustReleased: Set<number>;

  // Pointer lock
  private isPointerLocked: boolean;
  private targetElement: HTMLElement;

  constructor(targetElement: HTMLElement) {
    this.keysDown = new Set();
    this.keysJustPressed = new Set();
    this.keysJustReleased = new Set();

    this.mousePosition = { x: 0, y: 0 };
    this.mouseDelta = { x: 0, y: 0 };
    this.mouseButtons = new Set();
    this.buttonsJustPressed = new Set();
    this.buttonsJustReleased = new Set();

    this.isPointerLocked = false;
    this.targetElement = targetElement;

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    // Keyboard events
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    document.addEventListener('keyup', (e) => this.handleKeyUp(e));

    // Mouse events
    document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    document.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    document.addEventListener('mouseup', (e) => this.handleMouseUp(e));

    // Pointer lock events
    document.addEventListener('pointerlockchange', () => this.handlePointerLockChange());

    // Prevent context menu on right-click when pointer is locked
    this.targetElement.addEventListener('contextmenu', (e) => {
      if (this.isPointerLocked) {
        e.preventDefault();
      }
    });
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const code = event.code;
    if (!this.keysDown.has(code)) {
      this.keysJustPressed.add(code);
    }
    this.keysDown.add(code);
  }

  private handleKeyUp(event: KeyboardEvent): void {
    const code = event.code;
    this.keysDown.delete(code);
    this.keysJustReleased.add(code);
  }

  private handleMouseMove(event: MouseEvent): void {
    if (this.isPointerLocked) {
      this.mouseDelta.x += event.movementX;
      this.mouseDelta.y += event.movementY;
    } else {
      this.mousePosition.x = event.clientX;
      this.mousePosition.y = event.clientY;
    }
  }

  private handleMouseDown(event: MouseEvent): void {
    const button = event.button;
    if (!this.mouseButtons.has(button)) {
      this.buttonsJustPressed.add(button);
    }
    this.mouseButtons.add(button);
  }

  private handleMouseUp(event: MouseEvent): void {
    const button = event.button;
    this.mouseButtons.delete(button);
    this.buttonsJustReleased.add(button);
  }

  private handlePointerLockChange(): void {
    this.isPointerLocked = document.pointerLockElement === this.targetElement;
  }

  // Call at END of each frame to reset "just" states
  update(): void {
    this.keysJustPressed.clear();
    this.keysJustReleased.clear();
    this.buttonsJustPressed.clear();
    this.buttonsJustReleased.clear();
    this.mouseDelta.x = 0;
    this.mouseDelta.y = 0;
  }

  // Keyboard methods
  isKeyDown(code: string): boolean {
    return this.keysDown.has(code);
  }

  isKeyJustPressed(code: string): boolean {
    return this.keysJustPressed.has(code);
  }

  isKeyJustReleased(code: string): boolean {
    return this.keysJustReleased.has(code);
  }

  // Mouse methods
  getMousePosition(): { x: number; y: number } {
    return { ...this.mousePosition };
  }

  getMouseDelta(): { x: number; y: number } {
    return { ...this.mouseDelta };
  }

  isMouseButtonDown(button: number): boolean {
    return this.mouseButtons.has(button);
  }

  isMouseButtonJustPressed(button: number): boolean {
    return this.buttonsJustPressed.has(button);
  }

  isMouseButtonJustReleased(button: number): boolean {
    return this.buttonsJustReleased.has(button);
  }

  // Pointer lock
  requestPointerLock(): void {
    this.targetElement.requestPointerLock();
  }

  exitPointerLock(): void {
    document.exitPointerLock();
  }

  isLocked(): boolean {
    return this.isPointerLocked;
  }

  // Cleanup
  dispose(): void {
    document.removeEventListener('keydown', (e) => this.handleKeyDown(e));
    document.removeEventListener('keyup', (e) => this.handleKeyUp(e));
    document.removeEventListener('mousemove', (e) => this.handleMouseMove(e));
    document.removeEventListener('mousedown', (e) => this.handleMouseDown(e));
    document.removeEventListener('mouseup', (e) => this.handleMouseUp(e));
    document.removeEventListener('pointerlockchange', () => this.handlePointerLockChange());
  }
}
