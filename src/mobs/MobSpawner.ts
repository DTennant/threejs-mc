import * as THREE from 'three';

const MOB_ZOMBIE = 0;
const MOB_SKELETON = 1;
const MOB_CREEPER = 2;
const MOB_SPIDER = 3;
const MOB_PIG = 4;
const MOB_COW = 5;
const MOB_SHEEP = 6;
const MOB_CHICKEN = 7;

const BLOCK_AIR = 0;
const BLOCK_GRASS = 1;

export interface SpawnRule {
  mobType: number;
  minY: number;
  maxY: number;
  lightLevel: number;
  biomes: string[];
  hostile: boolean;
}

export interface SpawnRequest {
  mobType: number;
  position: THREE.Vector3;
}

export class MobSpawner {
  public spawnRules: SpawnRule[];
  public spawnCooldown: number;
  public maxMobsPerChunk: number;
  public maxTotalMobs: number;

  private timeSinceLastSpawn: number = 0;
  private readonly MIN_SPAWN_DISTANCE = 24;
  private readonly MAX_SPAWN_DISTANCE = 128;

  constructor() {
    this.spawnCooldown = 1.5;
    this.maxMobsPerChunk = 4;
    this.maxTotalMobs = 70;

    this.spawnRules = this.initializeSpawnRules();
  }

  private initializeSpawnRules(): SpawnRule[] {
    const hostileSpawnRules: SpawnRule[] = [
      {
        mobType: MOB_ZOMBIE,
        minY: 0,
        maxY: 256,
        lightLevel: 7,
        biomes: ['plains', 'forest', 'desert', 'mountains', 'swamp'],
        hostile: true
      },
      {
        mobType: MOB_SKELETON,
        minY: 0,
        maxY: 256,
        lightLevel: 7,
        biomes: ['plains', 'forest', 'desert', 'mountains', 'taiga'],
        hostile: true
      },
      {
        mobType: MOB_CREEPER,
        minY: 0,
        maxY: 256,
        lightLevel: 7,
        biomes: ['plains', 'forest', 'desert', 'mountains', 'swamp'],
        hostile: true
      },
      {
        mobType: MOB_SPIDER,
        minY: 0,
        maxY: 256,
        lightLevel: 7,
        biomes: ['plains', 'forest', 'desert', 'mountains', 'caves'],
        hostile: true
      }
    ];

    const passiveSpawnRules: SpawnRule[] = [
      {
        mobType: MOB_PIG,
        minY: 0,
        maxY: 256,
        lightLevel: 9,
        biomes: ['plains', 'forest', 'savanna'],
        hostile: false
      },
      {
        mobType: MOB_COW,
        minY: 0,
        maxY: 256,
        lightLevel: 9,
        biomes: ['plains', 'forest', 'savanna'],
        hostile: false
      },
      {
        mobType: MOB_SHEEP,
        minY: 0,
        maxY: 256,
        lightLevel: 9,
        biomes: ['plains', 'forest', 'mountains'],
        hostile: false
      },
      {
        mobType: MOB_CHICKEN,
        minY: 0,
        maxY: 256,
        lightLevel: 9,
        biomes: ['plains', 'forest', 'jungle'],
        hostile: false
      }
    ];

    return [...hostileSpawnRules, ...passiveSpawnRules];
  }

  update(
    deltaTime: number,
    playerPosition: THREE.Vector3,
    getBlock: (x: number, y: number, z: number) => number,
    isDay: boolean
  ): SpawnRequest[] {
    this.timeSinceLastSpawn += deltaTime;

    if (this.timeSinceLastSpawn < this.spawnCooldown) {
      return [];
    }

    this.timeSinceLastSpawn = 0;
    this.spawnCooldown = 1 + Math.random();

    const spawnRequests: SpawnRequest[] = [];

    const spawnPos = this.findSpawnPosition(playerPosition, getBlock);
    if (!spawnPos) {
      return [];
    }

    const lightLevel = this.calculateLightLevel(spawnPos.y, isDay, getBlock, spawnPos.x, spawnPos.z);
    const spawnableTypes = this.getSpawnableTypes(spawnPos.y, lightLevel, isDay, 'plains');

    if (spawnableTypes.length === 0) {
      return [];
    }

    const mobType = spawnableTypes[Math.floor(Math.random() * spawnableTypes.length)];
    if (mobType === undefined) return [];

    if (this.canSpawnAt(spawnPos.x, spawnPos.y, spawnPos.z, mobType, getBlock, lightLevel)) {
      spawnRequests.push({
        mobType,
        position: new THREE.Vector3(spawnPos.x, spawnPos.y, spawnPos.z)
      });
    }

    return spawnRequests;
  }

  findSpawnPosition(
    playerPos: THREE.Vector3,
    getBlock: (x: number, y: number, z: number) => number
  ): { x: number; y: number; z: number } | null {
    const maxAttempts = 10;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = this.MIN_SPAWN_DISTANCE + 
        Math.random() * (this.MAX_SPAWN_DISTANCE - this.MIN_SPAWN_DISTANCE);

      const x = Math.floor(playerPos.x + Math.cos(angle) * distance);
      const z = Math.floor(playerPos.z + Math.sin(angle) * distance);

      const groundY = this.findGroundLevel(x, z, playerPos.y, getBlock);
      if (groundY === null) {
        continue;
      }

      const spawnY = groundY + 1;
      const hasSpawnSpace = getBlock(x, spawnY, z) === BLOCK_AIR && 
                            getBlock(x, spawnY + 1, z) === BLOCK_AIR;
      if (hasSpawnSpace) {
        return { x: x + 0.5, y: spawnY, z: z + 0.5 };
      }
    }

    return null;
  }

  private findGroundLevel(
    x: number,
    z: number,
    playerY: number,
    getBlock: (x: number, y: number, z: number) => number
  ): number | null {
    const startY = Math.min(255, Math.floor(playerY) + 32);
    const minY = Math.max(0, Math.floor(playerY) - 32);

    for (let y = startY; y >= minY; y--) {
      const blockBelow = getBlock(x, y, z);
      const blockAt = getBlock(x, y + 1, z);

      const isSolidGroundWithAirAbove = blockBelow !== BLOCK_AIR && blockAt === BLOCK_AIR;
      if (isSolidGroundWithAirAbove) {
        return y;
      }
    }

    return null;
  }

  private calculateLightLevel(
    y: number,
    isDay: boolean,
    getBlock: (x: number, y: number, z: number) => number,
    x: number,
    z: number
  ): number {
    let hasSkyAccess = true;
    for (let checkY = y + 1; checkY <= Math.min(y + 16, 255); checkY++) {
      if (getBlock(Math.floor(x), checkY, Math.floor(z)) !== BLOCK_AIR) {
        hasSkyAccess = false;
        break;
      }
    }

    if (hasSkyAccess) {
      return isDay ? 15 : 4;
    }
    return 0;
  }

  canSpawnAt(
    x: number,
    y: number,
    z: number,
    mobType: number,
    getBlock: (x: number, y: number, z: number) => number,
    lightLevel: number
  ): boolean {
    const rule = this.spawnRules.find(r => r.mobType === mobType);
    if (!rule) {
      return false;
    }

    const isOutsideYBounds = y < rule.minY || y > rule.maxY;
    if (isOutsideYBounds) {
      return false;
    }

    const blockX = Math.floor(x);
    const blockY = Math.floor(y);
    const blockZ = Math.floor(z);

    const hasNoSolidGround = getBlock(blockX, blockY - 1, blockZ) === BLOCK_AIR;
    if (hasNoSolidGround) {
      return false;
    }

    const spawnSpaceBlocked = getBlock(blockX, blockY, blockZ) !== BLOCK_AIR ||
                              getBlock(blockX, blockY + 1, blockZ) !== BLOCK_AIR;
    if (spawnSpaceBlocked) {
      return false;
    }

    if (rule.hostile) {
      const tooMuchLight = lightLevel >= rule.lightLevel;
      if (tooMuchLight) {
        return false;
      }
    } else {
      const notEnoughLight = lightLevel < rule.lightLevel;
      if (notEnoughLight) {
        return false;
      }
      const notOnGrass = getBlock(blockX, blockY - 1, blockZ) !== BLOCK_GRASS;
      if (notOnGrass) {
        return false;
      }
    }

    return true;
  }

  getSpawnableTypes(
    y: number,
    lightLevel: number,
    isDay: boolean,
    biome: string
  ): number[] {
    const spawnableTypes: number[] = [];

    for (const rule of this.spawnRules) {
      const isOutsideYBounds = y < rule.minY || y > rule.maxY;
      if (isOutsideYBounds) {
        continue;
      }

      const biomeNotAllowed = rule.biomes.length > 0 && !rule.biomes.includes(biome);
      if (biomeNotAllowed) {
        continue;
      }

      if (rule.hostile) {
        const tooMuchLightForHostile = lightLevel >= rule.lightLevel;
        if (tooMuchLightForHostile) {
          continue;
        }
      } else {
        const cannotSpawnPassive = !isDay || lightLevel < rule.lightLevel;
        if (cannotSpawnPassive) {
          continue;
        }
      }

      spawnableTypes.push(rule.mobType);
    }

    return spawnableTypes;
  }
}
