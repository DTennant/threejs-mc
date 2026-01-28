import * as THREE from 'three';
import { Renderer } from './core/Renderer';
import { AssetLoader } from './core/AssetLoader';
import { InputManager } from './core/InputManager';
import { World } from './world/World';
import { ChunkMeshBuilder } from './world/ChunkMeshBuilder';
import { Player } from './entities/Player';
import { PlayerController } from './entities/PlayerController';
import { RaycastPicker } from './interaction/RaycastPicker';
import { BlockBreaker } from './interaction/BlockBreaker';
import { BlockPlacer } from './interaction/BlockPlacer';
import { BlockType } from './world/BlockRegistry';
import { Inventory } from './inventory/Inventory';
import { HUD, type HotbarItem } from './ui/HUD';
import { DebugOverlay } from './ui/DebugOverlay';
import { DayNightCycle } from './systems/DayNightCycle';
import { AudioManager } from './audio/AudioManager';
import { GameSounds } from './audio/GameSounds';

class MinecraftGame {
  private renderer: Renderer;
  private assetLoader: AssetLoader;
  private inputManager: InputManager;
  private world!: World;
  private player: Player;
  private playerController!: PlayerController;
  private raycaster!: RaycastPicker;
  private blockBreaker: BlockBreaker;
  private blockPlacer: BlockPlacer;
  private inventory: Inventory;
  private hud: HUD;
  private debugOverlay: DebugOverlay;
  private dayNightCycle: DayNightCycle;
  private audioManager: AudioManager;
  private gameSounds!: GameSounds;
  
  private lastTime = 0;
  private isPaused = false;
  private selectedSlot = 0;
  
  private hotbarBlocks: BlockType[] = [
    BlockType.GRASS,
    BlockType.DIRT,
    BlockType.STONE,
    BlockType.COBBLESTONE,
    BlockType.PLANKS_OAK,
    BlockType.WOOD_OAK,
    BlockType.GLASS,
    BlockType.SAND,
    BlockType.GRAVEL,
  ];
  
  constructor() {
    this.renderer = new Renderer();
    this.assetLoader = new AssetLoader();
    this.inputManager = new InputManager(this.renderer.getDomElement());
    this.player = new Player(new THREE.Vector3(0, 80, 0));
    this.inventory = new Inventory();
    this.hud = new HUD();
    this.debugOverlay = new DebugOverlay();
    this.dayNightCycle = new DayNightCycle();
    this.audioManager = new AudioManager();
    this.blockBreaker = new BlockBreaker();
    this.blockPlacer = new BlockPlacer();
    
    document.body.appendChild(this.renderer.getDomElement());
    
    this.setupInventory();
  }
  
  private setupInventory(): void {
    for (let i = 0; i < this.hotbarBlocks.length; i++) {
      const blockId = BlockType[this.hotbarBlocks[i] ?? 0] ?? 'STONE';
      this.inventory.addItem(blockId, 64);
    }
  }
  
  async init(): Promise<void> {
    await this.assetLoader.preload();
    await this.audioManager.init();
    this.gameSounds = new GameSounds(this.audioManager);
    await this.gameSounds.init();
    
    const blockAtlas = this.assetLoader.getBlockAtlas();
    const material = new THREE.MeshLambertMaterial({
      map: blockAtlas,
    });
    
    this.world = new World(this.renderer.scene, material, 'minecraft-clone-2024');
    this.world.setMeshBuilder(new ChunkMeshBuilder(material));
    
    const getBlock = (x: number, y: number, z: number) => this.world.getBlock(x, y, z);
    
    this.playerController = new PlayerController(
      this.player,
      this.renderer.camera,
      this.inputManager,
      getBlock
    );
    
    this.raycaster = new RaycastPicker(this.renderer.scene);
    
    this.hud.init(document.body);
    this.debugOverlay.init(document.body);
    
    this.setupUI();
    this.setupEventListeners();
    
    this.world.update(this.player.position.x, this.player.position.z);
    this.findSpawnPosition();
    this.world.update(this.player.position.x, this.player.position.z);
    
    const eyePos = this.player.getEyePosition();
    this.renderer.camera.position.copy(eyePos);
    this.renderer.camera.rotation.copy(this.player.rotation);
    
    this.lastTime = performance.now();
    this.gameLoop();
  }
  
  private setupUI(): void {
    const crosshair = document.createElement('div');
    crosshair.id = 'crosshair';
    crosshair.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 20px;
      height: 20px;
      pointer-events: none;
      z-index: 100;
    `;
    crosshair.innerHTML = `
      <div style="position:absolute;top:50%;left:0;right:0;height:2px;background:white;transform:translateY(-50%);mix-blend-mode:difference;"></div>
      <div style="position:absolute;left:50%;top:0;bottom:0;width:2px;background:white;transform:translateX(-50%);mix-blend-mode:difference;"></div>
    `;
    document.body.appendChild(crosshair);
    
    const instructions = document.createElement('div');
    instructions.id = 'instructions';
    instructions.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 40px;
      border-radius: 8px;
      text-align: center;
      font-family: sans-serif;
      z-index: 200;
    `;
    instructions.innerHTML = `
      <h1 style="margin:0 0 20px 0;font-size:32px;">Minecraft Clone</h1>
      <p style="margin:10px 0;">Click to start playing</p>
      <p style="margin:10px 0;color:#aaa;font-size:14px;">
        WASD - Move | Space - Jump | Shift - Sprint<br>
        Mouse - Look | LMB - Break | RMB - Place<br>
        1-9 - Select block | F3 - Debug
      </p>
    `;
    document.body.appendChild(instructions);
  }
  
  private setupEventListeners(): void {
    this.renderer.getDomElement().addEventListener('click', () => {
      if (!this.inputManager.isLocked()) {
        this.inputManager.requestPointerLock();
        const instructions = document.getElementById('instructions');
        if (instructions) instructions.style.display = 'none';
        this.audioManager.resume();
      }
    });
    
    document.addEventListener('pointerlockchange', () => {
      if (!document.pointerLockElement) {
        const instructions = document.getElementById('instructions');
        if (instructions) {
          instructions.innerHTML = `
            <h1 style="margin:0 0 20px 0;font-size:32px;">Paused</h1>
            <p style="margin:10px 0;">Click to resume</p>
          `;
          instructions.style.display = 'block';
        }
        this.isPaused = true;
      } else {
        this.isPaused = false;
      }
    });
    
    document.addEventListener('wheel', (e) => {
      if (this.inputManager.isLocked()) {
        if (e.deltaY > 0) {
          this.selectedSlot = (this.selectedSlot + 1) % 9;
        } else if (e.deltaY < 0) {
          this.selectedSlot = (this.selectedSlot + 8) % 9;
        }
      }
    });
  }
  
  private findSpawnPosition(): void {
    for (let y = 120; y >= 40; y--) {
      const block = this.world.getBlock(0, y, 0);
      const blockAbove = this.world.getBlock(0, y + 1, 0);
      const blockAbove2 = this.world.getBlock(0, y + 2, 0);
      
      if (block !== BlockType.AIR && block !== BlockType.WATER &&
          blockAbove === BlockType.AIR && blockAbove2 === BlockType.AIR) {
        this.player.position.set(0.5, y + 1.01, 0.5);
        return;
      }
    }
    this.player.position.set(0.5, 80, 0.5);
  }
  
  private gameLoop(): void {
    requestAnimationFrame(() => this.gameLoop());
    
    const now = performance.now();
    const deltaTime = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;
    
    this.handleInput();
    
    if (!this.isPaused) {
      this.update(deltaTime);
    }
    
    this.render();
    this.inputManager.update();
  }
  
  private handleInput(): void {
    if (this.inputManager.isKeyJustPressed('Escape')) {
      if (this.inputManager.isLocked()) {
        this.inputManager.exitPointerLock();
      }
    }
    
    if (this.inputManager.isKeyJustPressed('F3')) {
      this.debugOverlay.toggle();
    }
    
    for (let i = 1; i <= 9; i++) {
      if (this.inputManager.isKeyJustPressed(`Digit${i}`)) {
        this.selectedSlot = i - 1;
      }
    }
    
    if (!this.isPaused && this.inputManager.isLocked()) {
      this.handleBlockInteraction();
    }
  }
  
  private handleBlockInteraction(): void {
    const eyePos = this.player.getEyePosition();
    const lookDir = this.player.getLookDirection();
    const getBlock = (x: number, y: number, z: number) => this.world.getBlock(x, y, z);
    
    const hit = this.raycaster.pick(eyePos, lookDir, getBlock);
    
    if (this.inputManager.isMouseButtonDown(0) && hit.hit) {
      const blockType = this.world.getBlock(
        hit.blockPos.x, hit.blockPos.y, hit.blockPos.z
      );
      
      this.blockBreaker.startBreaking(hit.blockPos, blockType);
      
      const setBlock = (x: number, y: number, z: number, type: BlockType) => {
        this.world.setBlock(x, y, z, type);
      };
      
      const result = this.blockBreaker.update(1/60, setBlock);
      
      if (result.broken) {
        const pos = hit.blockPos;
        this.gameSounds.playBlockBreak(pos.x, pos.y, pos.z);
      }
    } else {
      this.blockBreaker.reset();
    }
    
    if (this.inputManager.isMouseButtonJustPressed(2) && hit.hit) {
      const selectedBlock = this.hotbarBlocks[this.selectedSlot];
      if (selectedBlock !== undefined) {
        const setBlock = (x: number, y: number, z: number, type: BlockType) => {
          this.world.setBlock(x, y, z, type);
        };
        
        const placed = this.blockPlacer.placeBlock(
          hit.blockPos,
          hit.faceNormal,
          selectedBlock,
          this.player.position,
          this.player.width,
          this.player.height,
          setBlock
        );
        
        if (placed) {
          const placePos = hit.blockPos.clone().add(hit.faceNormal);
          this.gameSounds.playBlockPlace(placePos.x, placePos.y, placePos.z);
        }
      }
    }
  }
  
  private update(deltaTime: number): void {
    this.playerController.update(deltaTime);
    this.world.update(this.player.position.x, this.player.position.z);
    this.dayNightCycle.update(deltaTime);
    
    const sunIntensity = this.dayNightCycle.getSunIntensity();
    const sunAngle = this.dayNightCycle.getSunAngle();
    
    const sunX = Math.cos(sunAngle) * 100;
    const sunY = Math.sin(sunAngle) * 100;
    this.renderer.setSunPosition(sunX, sunY, 0);
    this.renderer.sunLight.intensity = sunIntensity * 0.8;
    
    const skyColor = this.dayNightCycle.getSkyColor();
    this.renderer.scene.background = new THREE.Color(skyColor.r, skyColor.g, skyColor.b);
    
    const ambientIntensity = 0.3 + sunIntensity * 0.4;
    this.renderer.ambientLight.intensity = ambientIntensity;
    
    this.audioManager.updateListenerPosition(
      this.player.position.x,
      this.player.position.y,
      this.player.position.z
    );
  }
  
  private render(): void {
    const hotbarItems: HotbarItem[] = this.hotbarBlocks.map((block) => ({
      id: BlockType[block] ?? 'AIR',
      count: 64,
    }));
    
    this.hud.update(
      this.player.health,
      this.player.maxHealth,
      this.player.hunger,
      this.player.maxHunger,
      this.selectedSlot,
      hotbarItems
    );
    
    const pos = this.player.position;
    const chunkX = Math.floor(pos.x / 16);
    const chunkZ = Math.floor(pos.z / 16);
    const yaw = this.player.rotation.y * 180 / Math.PI;
    const facing = this.getDirection(yaw);
    
    this.debugOverlay.update({
      fps: Math.round(1000 / (performance.now() - this.lastTime + 1)),
      position: { x: pos.x, y: pos.y, z: pos.z },
      chunk: { x: chunkX, z: chunkZ },
      facing,
      biome: 'plains',
      light: 15,
      loadedChunks: this.world.getChunkCount(),
      entities: 0,
    });
    
    this.renderer.render();
  }
  
  private getDirection(yaw: number): string {
    const normalized = ((yaw % 360) + 360) % 360;
    if (normalized >= 315 || normalized < 45) return 'South';
    if (normalized >= 45 && normalized < 135) return 'West';
    if (normalized >= 135 && normalized < 225) return 'North';
    return 'East';
  }
}

const game = new MinecraftGame();
game.init().catch(console.error);
