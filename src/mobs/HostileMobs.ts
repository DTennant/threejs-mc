import * as THREE from 'three';

// Hostile mob type constants
export const ZOMBIE = 0;
export const SKELETON = 1;
export const CREEPER = 2;
export const SPIDER = 3;

// Drop configuration interface
export interface DropConfig {
  item: string;
  min: number;
  max: number;
}

// Special behavior types
export type SpecialBehavior = 'burns_in_sunlight' | 'ranged_attack' | 'explodes' | 'climb_walls';

// Base interface for hostile mob configuration
export interface HostileMobConfig {
  type: number;
  width: number;
  height: number;
  health: number;
  moveSpeed: number;
  attackDamage: number;
  attackRange: number;
  attackCooldown: number;
  detectionRange: number;
  drops: DropConfig[];
  specialBehavior?: SpecialBehavior;
}

// Factory function for Zombie
export function createZombie(): HostileMobConfig {
  return {
    type: ZOMBIE,
    width: 0.6,
    height: 1.95,
    health: 20,
    moveSpeed: 2.3,
    attackDamage: 3,
    attackRange: 1.5,
    attackCooldown: 1.0,
    detectionRange: 40,
    drops: [{ item: 'ROTTEN_FLESH', min: 0, max: 2 }],
    specialBehavior: 'burns_in_sunlight'
  };
}

// Factory function for Skeleton
export function createSkeleton(): HostileMobConfig {
  return {
    type: SKELETON,
    width: 0.6,
    height: 1.99,
    health: 20,
    moveSpeed: 2.5,
    attackDamage: 2,
    attackRange: 15,
    attackCooldown: 2.0,
    detectionRange: 16,
    drops: [
      { item: 'BONE', min: 0, max: 2 },
      { item: 'ARROW', min: 0, max: 2 }
    ],
    specialBehavior: 'ranged_attack'
  };
}

// Factory function for Creeper
export function createCreeper(): HostileMobConfig {
  return {
    type: CREEPER,
    width: 0.6,
    height: 1.7,
    health: 20,
    moveSpeed: 2.5,
    attackDamage: 0,
    attackRange: 3,
    attackCooldown: 1.5,
    detectionRange: 16,
    drops: [{ item: 'GUNPOWDER', min: 0, max: 2 }],
    specialBehavior: 'explodes'
  };
}

// Factory function for Spider
export function createSpider(): HostileMobConfig {
  return {
    type: SPIDER,
    width: 1.4,
    height: 0.9,
    health: 16,
    moveSpeed: 3.0,
    attackDamage: 2,
    attackRange: 1.5,
    attackCooldown: 0.8,
    detectionRange: 16,
    drops: [
      { item: 'STRING', min: 0, max: 2 },
      { item: 'SPIDER_EYE', min: 0, max: 1 }
    ],
    specialBehavior: 'climb_walls'
  };
}

// Update result interface
export interface BehaviorUpdateResult {
  shouldAttack: boolean;
  targetPosition: THREE.Vector3 | null;
  specialAction: string | null;
}

// Hostile mob behavior class for combat and special mechanics
export class HostileMobBehavior {
  private attackCooldownTimer: number = 0;
  private fuseTimer: number = 0;
  private isFusing: boolean = false;
  private isClimbing: boolean = false;

  private static readonly CREEPER_FUSE_TIME = 1.5;
  private static readonly SKELETON_PREFERRED_DISTANCE = 10;
  private static readonly SKELETON_MIN_DISTANCE = 4;

  /**
   * Update the hostile mob behavior
   * @param deltaTime Time since last update in seconds
   * @param mobConfig Configuration of the mob
   * @param mobPosition Current position of the mob
   * @param playerPosition Position of the target player
   * @param isDay Whether it is currently daytime
   * @returns Behavior update result with attack state and special actions
   */
  update(
    deltaTime: number,
    mobConfig: HostileMobConfig,
    mobPosition: THREE.Vector3,
    playerPosition: THREE.Vector3,
    isDay: boolean
  ): BehaviorUpdateResult {
    // Update cooldown timer
    if (this.attackCooldownTimer > 0) {
      this.attackCooldownTimer -= deltaTime;
    }

    const distanceToPlayer = mobPosition.distanceTo(playerPosition);
    const inDetectionRange = distanceToPlayer <= mobConfig.detectionRange;
    const inAttackRange = distanceToPlayer <= mobConfig.attackRange;

    // Default result
    const result: BehaviorUpdateResult = {
      shouldAttack: false,
      targetPosition: null,
      specialAction: null
    };

    // If player not in detection range, no action needed
    if (!inDetectionRange) {
      // Reset fuse if player escapes
      if (this.isFusing) {
        this.isFusing = false;
        this.fuseTimer = 0;
      }
      return result;
    }

    // Handle special behaviors
    switch (mobConfig.specialBehavior) {
      case 'burns_in_sunlight':
        result.targetPosition = playerPosition.clone();
        if (isDay) {
          result.specialAction = 'burning';
        }
        if (inAttackRange && this.attackCooldownTimer <= 0) {
          result.shouldAttack = true;
          this.attackCooldownTimer = mobConfig.attackCooldown;
        }
        break;

      case 'ranged_attack':
        // Skeleton tries to maintain distance
        if (distanceToPlayer < HostileMobBehavior.SKELETON_MIN_DISTANCE) {
          // Too close, back away
          const retreatDirection = new THREE.Vector3()
            .subVectors(mobPosition, playerPosition)
            .normalize();
          result.targetPosition = mobPosition.clone().add(
            retreatDirection.multiplyScalar(HostileMobBehavior.SKELETON_PREFERRED_DISTANCE)
          );
        } else if (distanceToPlayer > mobConfig.attackRange) {
          // Too far, move closer
          result.targetPosition = playerPosition.clone();
        } else {
          // In good range, strafe or hold position
          result.targetPosition = null;
        }

        // Shoot if in range and cooldown ready
        if (distanceToPlayer <= mobConfig.attackRange && this.attackCooldownTimer <= 0) {
          result.shouldAttack = true;
          result.specialAction = 'shoot';
          this.attackCooldownTimer = mobConfig.attackCooldown;
        }
        break;

      case 'explodes':
        result.targetPosition = playerPosition.clone();
        
        if (inAttackRange) {
          if (!this.isFusing) {
            // Start fuse
            this.isFusing = true;
            this.fuseTimer = HostileMobBehavior.CREEPER_FUSE_TIME;
            result.specialAction = 'fuse';
          } else {
            // Continue fusing
            this.fuseTimer -= deltaTime;
            if (this.fuseTimer <= 0) {
              result.specialAction = 'explode';
              result.shouldAttack = true;
              // Reset after explosion
              this.isFusing = false;
              this.fuseTimer = 0;
            } else {
              result.specialAction = 'fuse';
            }
          }
        } else {
          // Player moved out of range, reset fuse
          if (this.isFusing) {
            this.isFusing = false;
            this.fuseTimer = 0;
          }
        }
        break;

      case 'climb_walls':
        result.targetPosition = playerPosition.clone();
        
        // Check if blocked (simplified - actual implementation would check collision)
        const directionToPlayer = new THREE.Vector3()
          .subVectors(playerPosition, mobPosition)
          .normalize();
        
        // If there's significant vertical difference and horizontal distance is small,
        // spider should climb
        const horizontalDistance = new THREE.Vector2(
          playerPosition.x - mobPosition.x,
          playerPosition.z - mobPosition.z
        ).length();
        const verticalDifference = playerPosition.y - mobPosition.y;
        
        if (verticalDifference > 1 && horizontalDistance < 3) {
          this.isClimbing = true;
          result.specialAction = 'climbing';
        } else {
          this.isClimbing = false;
        }

        if (inAttackRange && this.attackCooldownTimer <= 0) {
          result.shouldAttack = true;
          this.attackCooldownTimer = mobConfig.attackCooldown;
        }
        break;

      default:
        // Default melee behavior
        result.targetPosition = playerPosition.clone();
        if (inAttackRange && this.attackCooldownTimer <= 0) {
          result.shouldAttack = true;
          this.attackCooldownTimer = mobConfig.attackCooldown;
        }
        break;
    }

    return result;
  }

  /**
   * Check if the mob is currently fusing (creeper)
   */
  isCreeperFusing(): boolean {
    return this.isFusing;
  }

  /**
   * Get remaining fuse time
   */
  getFuseTimeRemaining(): number {
    return this.fuseTimer;
  }

  /**
   * Check if the mob is climbing (spider)
   */
  isSpiderClimbing(): boolean {
    return this.isClimbing;
  }

  /**
   * Reset all behavior state
   */
  reset(): void {
    this.attackCooldownTimer = 0;
    this.fuseTimer = 0;
    this.isFusing = false;
    this.isClimbing = false;
  }

  /**
   * Get current attack cooldown remaining
   */
  getAttackCooldown(): number {
    return this.attackCooldownTimer;
  }
}

// Mapping of hostile mob types to their configurations
export const HOSTILE_MOB_CONFIGS: Record<number, HostileMobConfig> = {
  [ZOMBIE]: createZombie(),
  [SKELETON]: createSkeleton(),
  [CREEPER]: createCreeper(),
  [SPIDER]: createSpider()
};

// Helper function to get config by type
export function getHostileMobConfig(type: number): HostileMobConfig | undefined {
  return HOSTILE_MOB_CONFIGS[type];
}

// Helper function to check if a type is a hostile mob
export function isHostileMobType(type: number): boolean {
  return type >= ZOMBIE && type <= SPIDER;
}

// Helper function to calculate drops with randomization
export function calculateDrops(config: HostileMobConfig): { item: string; quantity: number }[] {
  return config.drops.map((drop) => ({
    item: drop.item,
    quantity: drop.min + Math.floor(Math.random() * (drop.max - drop.min + 1))
  }));
}
