import * as THREE from 'three';
import { type AABB } from '../entities/Physics';

export enum MobType {
  ZOMBIE = 'zombie',
  SKELETON = 'skeleton',
  CREEPER = 'creeper',
  SPIDER = 'spider',
  PIG = 'pig',
  COW = 'cow',
  SHEEP = 'sheep',
  CHICKEN = 'chicken'
}

export interface ItemDrop {
  itemId: string;
  quantity: number;
  chance: number;
}

const MOB_DIMENSIONS: Record<MobType, { width: number; height: number }> = {
  [MobType.ZOMBIE]: { width: 0.6, height: 1.95 },
  [MobType.SKELETON]: { width: 0.6, height: 1.99 },
  [MobType.CREEPER]: { width: 0.6, height: 1.7 },
  [MobType.SPIDER]: { width: 1.4, height: 0.9 },
  [MobType.PIG]: { width: 0.9, height: 0.9 },
  [MobType.COW]: { width: 0.9, height: 1.4 },
  [MobType.SHEEP]: { width: 0.9, height: 1.3 },
  [MobType.CHICKEN]: { width: 0.4, height: 0.7 }
};

const MOB_HEALTH: Record<MobType, number> = {
  [MobType.ZOMBIE]: 20,
  [MobType.SKELETON]: 20,
  [MobType.CREEPER]: 20,
  [MobType.SPIDER]: 16,
  [MobType.PIG]: 10,
  [MobType.COW]: 10,
  [MobType.SHEEP]: 8,
  [MobType.CHICKEN]: 4
};

const HOSTILE_MOBS = new Set([
  MobType.ZOMBIE,
  MobType.SKELETON,
  MobType.CREEPER,
  MobType.SPIDER
]);

export class Mob {
  public readonly id: string;
  public readonly type: MobType;

  public position: THREE.Vector3;
  public velocity: THREE.Vector3;
  public rotation: THREE.Euler;

  public readonly width: number;
  public readonly height: number;

  public health: number;
  public readonly maxHealth: number;

  public isGrounded = false;
  public isDead = false;
  public readonly isHostile: boolean;

  public moveSpeed: number;
  public jumpVelocity = 8;

  private damageImmunityTime = 0;
  private static readonly DAMAGE_IMMUNITY_DURATION = 0.5;

  constructor(type: MobType, spawnPosition?: THREE.Vector3) {
    this.id = crypto.randomUUID();
    this.type = type;

    const dimensions = MOB_DIMENSIONS[type];
    this.width = dimensions.width;
    this.height = dimensions.height;

    this.maxHealth = MOB_HEALTH[type];
    this.health = this.maxHealth;

    this.isHostile = HOSTILE_MOBS.has(type);
    this.moveSpeed = this.isHostile ? 4.0 : 2.5;

    this.position = spawnPosition?.clone() ?? new THREE.Vector3(0, 70, 0);
    this.velocity = new THREE.Vector3();
    this.rotation = new THREE.Euler(0, 0, 0, 'YXZ');
  }

  update(deltaTime: number): void {
    if (this.isDead) return;

    if (this.damageImmunityTime > 0) {
      this.damageImmunityTime -= deltaTime;
    }
  }

  takeDamage(amount: number): boolean {
    if (this.isDead || this.damageImmunityTime > 0) {
      return false;
    }

    this.health = Math.max(0, this.health - amount);
    this.damageImmunityTime = Mob.DAMAGE_IMMUNITY_DURATION;

    if (this.health <= 0) {
      this.die();
    }

    return true;
  }

  heal(amount: number): void {
    if (this.isDead) return;
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  die(): void {
    this.isDead = true;
    this.velocity.set(0, 0, 0);
  }

  getAABB(): AABB {
    const halfWidth = this.width / 2;
    return {
      min: new THREE.Vector3(
        this.position.x - halfWidth,
        this.position.y,
        this.position.z - halfWidth
      ),
      max: new THREE.Vector3(
        this.position.x + halfWidth,
        this.position.y + this.height,
        this.position.z + halfWidth
      )
    };
  }

  getDrops(): ItemDrop[] {
    switch (this.type) {
      case MobType.ZOMBIE:
        return [
          { itemId: 'rotten_flesh', quantity: Math.floor(Math.random() * 3), chance: 1.0 }
        ];
      case MobType.SKELETON:
        return [
          { itemId: 'bone', quantity: Math.floor(Math.random() * 3), chance: 1.0 },
          { itemId: 'arrow', quantity: Math.floor(Math.random() * 3), chance: 1.0 }
        ];
      case MobType.CREEPER:
        return [
          { itemId: 'gunpowder', quantity: Math.floor(Math.random() * 3), chance: 1.0 }
        ];
      case MobType.SPIDER:
        return [
          { itemId: 'string', quantity: Math.floor(Math.random() * 3), chance: 1.0 },
          { itemId: 'spider_eye', quantity: 1, chance: 0.33 }
        ];
      case MobType.PIG:
        return [
          { itemId: 'raw_porkchop', quantity: 1 + Math.floor(Math.random() * 3), chance: 1.0 }
        ];
      case MobType.COW:
        return [
          { itemId: 'raw_beef', quantity: 1 + Math.floor(Math.random() * 3), chance: 1.0 },
          { itemId: 'leather', quantity: Math.floor(Math.random() * 3), chance: 1.0 }
        ];
      case MobType.SHEEP:
        return [
          { itemId: 'wool', quantity: 1, chance: 1.0 },
          { itemId: 'raw_mutton', quantity: 1 + Math.floor(Math.random() * 2), chance: 1.0 }
        ];
      case MobType.CHICKEN:
        return [
          { itemId: 'raw_chicken', quantity: 1, chance: 1.0 },
          { itemId: 'feather', quantity: Math.floor(Math.random() * 3), chance: 1.0 }
        ];
      default:
        return [];
    }
  }

  getEyePosition(): THREE.Vector3 {
    return new THREE.Vector3(
      this.position.x,
      this.position.y + this.height * 0.85,
      this.position.z
    );
  }

  getLookDirection(): THREE.Vector3 {
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyEuler(this.rotation);
    return direction;
  }

  distanceTo(target: THREE.Vector3): number {
    return this.position.distanceTo(target);
  }

  horizontalDistanceTo(target: THREE.Vector3): number {
    const dx = target.x - this.position.x;
    const dz = target.z - this.position.z;
    return Math.sqrt(dx * dx + dz * dz);
  }
}
