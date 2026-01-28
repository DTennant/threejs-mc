import * as THREE from 'three';

export const PIG = 4;
export const COW = 5;
export const SHEEP = 6;
export const CHICKEN = 7;

export interface DropConfig {
  item: string;
  min: number;
  max: number;
}

export interface PassiveMobConfig {
  type: number;
  width: number;
  height: number;
  health: number;
  moveSpeed: number;
  drops: DropConfig[];
}

export function createPig(): PassiveMobConfig {
  return {
    type: PIG,
    width: 0.9,
    height: 0.9,
    health: 10,
    moveSpeed: 1.5,
    drops: [{ item: 'RAW_PORKCHOP', min: 1, max: 3 }]
  };
}

export function createCow(): PassiveMobConfig {
  return {
    type: COW,
    width: 0.9,
    height: 1.4,
    health: 10,
    moveSpeed: 1.5,
    drops: [
      { item: 'RAW_BEEF', min: 1, max: 3 },
      { item: 'LEATHER', min: 0, max: 2 }
    ]
  };
}

export function createSheep(): PassiveMobConfig {
  return {
    type: SHEEP,
    width: 0.9,
    height: 1.3,
    health: 8,
    moveSpeed: 1.5,
    drops: [{ item: 'WOOL', min: 1, max: 1 }]
  };
}

export function createChicken(): PassiveMobConfig {
  return {
    type: CHICKEN,
    width: 0.4,
    height: 0.7,
    health: 4,
    moveSpeed: 1.2,
    drops: [
      { item: 'RAW_CHICKEN', min: 1, max: 1 },
      { item: 'FEATHER', min: 0, max: 2 }
    ]
  };
}

export class PassiveMobBehavior {
  public fleeTimer: number = 0;
  public fleeTarget: THREE.Vector3 | null = null;

  private static readonly MIN_FLEE_DURATION = 3.0;
  private static readonly MAX_FLEE_DURATION = 5.0;

  update(
    deltaTime: number,
    position: THREE.Vector3,
    nearbyThreats: THREE.Vector3[]
  ): { flee: boolean; fleeDirection: THREE.Vector3 | null } {
    if (this.fleeTimer > 0) {
      this.fleeTimer -= deltaTime;

      if (this.fleeTimer <= 0) {
        this.fleeTimer = 0;
        this.fleeTarget = null;
      }
    }

    if (this.fleeTimer > 0 && this.fleeTarget !== null) {
      const fleeDirection = new THREE.Vector3()
        .subVectors(position, this.fleeTarget)
        .normalize();
      
      fleeDirection.y = 0;
      
      if (fleeDirection.lengthSq() > 0) {
        fleeDirection.normalize();
      }

      return { flee: true, fleeDirection };
    }

    if (nearbyThreats.length > 0 && this.fleeTimer <= 0) {
      let closestThreat: THREE.Vector3 | null = null;
      let closestDistance = Infinity;

      for (const threat of nearbyThreats) {
        const distance = position.distanceTo(threat);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestThreat = threat;
        }
      }

      if (closestThreat !== null) {
        this.onDamaged(closestThreat);
        
        const fleeDirection = new THREE.Vector3()
          .subVectors(position, closestThreat)
          .normalize();
        fleeDirection.y = 0;
        
        if (fleeDirection.lengthSq() > 0) {
          fleeDirection.normalize();
        }

        return { flee: true, fleeDirection };
      }
    }

    return { flee: false, fleeDirection: null };
  }

  onDamaged(damageSourcePosition: THREE.Vector3): void {
    this.fleeTarget = damageSourcePosition.clone();

    this.fleeTimer =
      PassiveMobBehavior.MIN_FLEE_DURATION +
      Math.random() *
        (PassiveMobBehavior.MAX_FLEE_DURATION -
          PassiveMobBehavior.MIN_FLEE_DURATION);
  }

  isFleeing(): boolean {
    return this.fleeTimer > 0;
  }

  reset(): void {
    this.fleeTimer = 0;
    this.fleeTarget = null;
  }
}

export const PASSIVE_MOB_CONFIGS: Record<number, PassiveMobConfig> = {
  [PIG]: createPig(),
  [COW]: createCow(),
  [SHEEP]: createSheep(),
  [CHICKEN]: createChicken()
};

export function getPassiveMobConfig(type: number): PassiveMobConfig | undefined {
  return PASSIVE_MOB_CONFIGS[type];
}

export function isPassiveMobType(type: number): boolean {
  return type >= PIG && type <= CHICKEN;
}

export function calculateDrops(config: PassiveMobConfig): { item: string; quantity: number }[] {
  return config.drops.map((drop) => ({
    item: drop.item,
    quantity: drop.min + Math.floor(Math.random() * (drop.max - drop.min + 1))
  }));
}
