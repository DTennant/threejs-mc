import * as THREE from 'three';

export enum DamageType {
  MELEE = 'melee',
  PROJECTILE = 'projectile',
  EXPLOSION = 'explosion',
  FALL = 'fall',
  FIRE = 'fire',
  VOID = 'void'
}

export interface AttackResult {
  hit: boolean;
  damage: number;
  knockback: THREE.Vector3;
  critical: boolean;
}

interface CombatEntity {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  takeDamage(amount: number): boolean | void;
  health: number;
}

export class CombatSystem {
  static readonly WEAPON_DAMAGE = {
    FIST: 1,
    WOOD_SWORD: 4,
    STONE_SWORD: 5,
    IRON_SWORD: 6,
    DIAMOND_SWORD: 7,
    WOOD_AXE: 3,
    STONE_AXE: 4,
    IRON_AXE: 5,
    DIAMOND_AXE: 6
  } as const;

  static readonly MOB_DAMAGE = {
    ZOMBIE: 3,
    SKELETON: 2,
    SPIDER: 2,
    CREEPER: 49
  } as const;

  static readonly DEFAULT_REACH = 3;
  static readonly BASE_CRITICAL_CHANCE = 0.1;
  static readonly FALLING_CRITICAL_BONUS = 0.25;
  static readonly CRITICAL_DAMAGE_MULTIPLIER = 1.5;
  static readonly ATTACK_COOLDOWN = 0.5;
  static readonly BASE_KNOCKBACK_STRENGTH = 0.4;

  private static attackCooldowns: Map<CombatEntity | string, number> = new Map();

  static calculateMeleeDamage(
    baseDamage: number,
    weaponBonus: number,
    criticalHit: boolean
  ): number {
    const totalDamage = baseDamage + weaponBonus;
    return criticalHit
      ? Math.floor(totalDamage * CombatSystem.CRITICAL_DAMAGE_MULTIPLIER)
      : totalDamage;
  }

  static calculateKnockback(
    attackerPos: THREE.Vector3,
    targetPos: THREE.Vector3,
    strength: number
  ): THREE.Vector3 {
    const direction = new THREE.Vector3(
      targetPos.x - attackerPos.x,
      0,
      targetPos.z - attackerPos.z
    );

    if (direction.lengthSq() > 0.0001) {
      direction.normalize();
    } else {
      direction.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
    }

    direction.multiplyScalar(strength * CombatSystem.BASE_KNOCKBACK_STRENGTH);
    direction.y = strength * 0.3;

    return direction;
  }

  static isInAttackRange(
    attackerPos: THREE.Vector3,
    targetPos: THREE.Vector3,
    reach: number = CombatSystem.DEFAULT_REACH
  ): boolean {
    return attackerPos.distanceTo(targetPos) <= reach;
  }

  static performAttack(
    attacker: CombatEntity,
    target: CombatEntity,
    baseDamage: number,
    reach: number = CombatSystem.DEFAULT_REACH
  ): AttackResult {
    const noHitResult: AttackResult = {
      hit: false,
      damage: 0,
      knockback: new THREE.Vector3(),
      critical: false
    };

    if (CombatSystem.isOnCooldown(attacker)) {
      return noHitResult;
    }

    if (!CombatSystem.isInAttackRange(attacker.position, target.position, reach)) {
      return noHitResult;
    }

    const isFalling = attacker.velocity.y < -0.1;
    const criticalChance = CombatSystem.BASE_CRITICAL_CHANCE +
      (isFalling ? CombatSystem.FALLING_CRITICAL_BONUS : 0);
    const isCritical = Math.random() < criticalChance;

    const damage = CombatSystem.calculateMeleeDamage(baseDamage, 0, isCritical);

    const knockback = CombatSystem.calculateKnockback(
      attacker.position,
      target.position,
      isCritical ? 1.5 : 1.0
    );

    CombatSystem.setAttackCooldown(attacker);

    return {
      hit: true,
      damage,
      knockback,
      critical: isCritical
    };
  }

  static applyDamage(
    entity: CombatEntity,
    damage: number,
    damageType: DamageType,
    knockback?: THREE.Vector3
  ): void {
    entity.takeDamage(damage);

    if (knockback && knockback.lengthSq() > 0) {
      entity.velocity.add(knockback);
    }
  }

  static calculateExplosionDamage(
    distance: number,
    maxDamage: number,
    radius: number
  ): number {
    if (distance >= radius) return 0;
    const falloff = 1 - (distance / radius);
    return Math.floor(maxDamage * falloff);
  }

  static calculateFallDamage(fallDistance: number): number {
    const safeFallDistance = 3;
    if (fallDistance <= safeFallDistance) return 0;
    return Math.floor(fallDistance - safeFallDistance);
  }

  static isOnCooldown(entity: CombatEntity | string): boolean {
    const cooldownEnd = CombatSystem.attackCooldowns.get(entity);
    if (cooldownEnd === undefined) return false;
    return Date.now() < cooldownEnd;
  }

  static setAttackCooldown(entity: CombatEntity | string): void {
    const cooldownEnd = Date.now() + CombatSystem.ATTACK_COOLDOWN * 1000;
    CombatSystem.attackCooldowns.set(entity, cooldownEnd);
  }

  static getRemainingCooldown(entity: CombatEntity | string): number {
    const cooldownEnd = CombatSystem.attackCooldowns.get(entity);
    if (cooldownEnd === undefined) return 0;
    const remaining = cooldownEnd - Date.now();
    return remaining > 0 ? remaining / 1000 : 0;
  }

  static clearCooldown(entity: CombatEntity | string): void {
    CombatSystem.attackCooldowns.delete(entity);
  }

  static clearAllCooldowns(): void {
    CombatSystem.attackCooldowns.clear();
  }
}
