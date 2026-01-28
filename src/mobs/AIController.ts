import * as THREE from 'three';

export enum AIState {
  IDLE = 'IDLE',
  WANDERING = 'WANDERING',
  CHASING = 'CHASING',
  FLEEING = 'FLEEING',
  ATTACKING = 'ATTACKING',
}

export interface AIConfig {
  detectionRange: number;
  attackRange: number;
  wanderRadius: number;
  isHostile: boolean;
  idleTimeMin: number;
  idleTimeMax: number;
  attackCooldown: number;
  wanderSpeedMultiplier: number;
  chaseSpeedMultiplier: number;
  fleeSpeedMultiplier: number;
}

const DEFAULT_CONFIG: AIConfig = {
  detectionRange: 16,
  attackRange: 2,
  wanderRadius: 8,
  isHostile: true,
  idleTimeMin: 2,
  idleTimeMax: 5,
  attackCooldown: 1,
  wanderSpeedMultiplier: 0.5,
  chaseSpeedMultiplier: 1.0,
  fleeSpeedMultiplier: 1.2,
};

export class AIController {
  private currentState: AIState = AIState.IDLE;
  private target: THREE.Vector3 | null = null;
  private targetEntity: unknown | null = null;
  private stateTimer: number = 0;
  private actionCooldown: number = 0;
  private idleDuration: number = 0;
  private config: AIConfig;
  private movementDirection: THREE.Vector3 = new THREE.Vector3();
  private threatPosition: THREE.Vector3 | null = null;
  private recentlyDamaged: boolean = false;

  constructor(config: Partial<AIConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.resetIdleTimer();
  }

  update(
    deltaTime: number,
    mobPosition: THREE.Vector3,
    playerPosition: THREE.Vector3
  ): AIState {
    this.stateTimer += deltaTime;
    if (this.actionCooldown > 0) {
      this.actionCooldown -= deltaTime;
    }

    const distanceToPlayer = mobPosition.distanceTo(playerPosition);

    switch (this.currentState) {
      case AIState.IDLE:
        this.handleIdleState(distanceToPlayer, playerPosition);
        break;
      case AIState.WANDERING:
        this.handleWanderingState(mobPosition, distanceToPlayer, playerPosition);
        break;
      case AIState.CHASING:
        this.handleChasingState(mobPosition, distanceToPlayer, playerPosition);
        break;
      case AIState.ATTACKING:
        this.handleAttackingState(distanceToPlayer);
        break;
      case AIState.FLEEING:
        this.handleFleeingState(mobPosition, distanceToPlayer);
        break;
    }

    this.updateMovementDirection(mobPosition);

    return this.currentState;
  }

  private handleIdleState(
    distanceToPlayer: number,
    playerPosition: THREE.Vector3
  ): void {
    if (this.config.isHostile && distanceToPlayer <= this.config.detectionRange) {
      this.transitionTo(AIState.CHASING);
      this.setTarget(playerPosition.clone());
      return;
    }

    if (!this.config.isHostile && this.recentlyDamaged && this.threatPosition) {
      this.transitionTo(AIState.FLEEING);
      return;
    }

    if (this.stateTimer >= this.idleDuration) {
      this.transitionTo(AIState.WANDERING);
    }
  }

  private handleWanderingState(
    mobPosition: THREE.Vector3,
    distanceToPlayer: number,
    playerPosition: THREE.Vector3
  ): void {
    if (this.config.isHostile && distanceToPlayer <= this.config.detectionRange) {
      this.transitionTo(AIState.CHASING);
      this.setTarget(playerPosition.clone());
      return;
    }

    if (!this.config.isHostile && this.recentlyDamaged && this.threatPosition) {
      this.transitionTo(AIState.FLEEING);
      return;
    }

    if (!this.target) {
      this.pickWanderTarget(mobPosition);
    }

    if (this.target) {
      const distanceToTarget = mobPosition.distanceTo(this.target);
      if (distanceToTarget < 1.0) {
        this.transitionTo(AIState.IDLE);
        this.clearTarget();
      }
    }

    if (this.stateTimer > 10) {
      this.transitionTo(AIState.IDLE);
      this.clearTarget();
    }
  }

  private handleChasingState(
    _mobPosition: THREE.Vector3,
    distanceToPlayer: number,
    playerPosition: THREE.Vector3
  ): void {
    this.setTarget(playerPosition.clone());

    if (distanceToPlayer <= this.config.attackRange) {
      this.transitionTo(AIState.ATTACKING);
      return;
    }

    if (distanceToPlayer > this.config.detectionRange * 1.5) {
      this.transitionTo(AIState.IDLE);
      this.clearTarget();
    }
  }

  private handleAttackingState(distanceToPlayer: number): void {
    if (distanceToPlayer > this.config.attackRange * 1.5) {
      this.transitionTo(AIState.CHASING);
      return;
    }

    if (distanceToPlayer > this.config.detectionRange * 1.5) {
      this.transitionTo(AIState.IDLE);
      this.clearTarget();
    }
  }

  private handleFleeingState(
    mobPosition: THREE.Vector3,
    distanceToPlayer: number
  ): void {
    if (this.stateTimer > 5 || distanceToPlayer > this.config.detectionRange * 2) {
      this.transitionTo(AIState.IDLE);
      this.recentlyDamaged = false;
      this.threatPosition = null;
      return;
    }

    if (this.threatPosition) {
      const fleeDirection = new THREE.Vector3()
        .subVectors(mobPosition, this.threatPosition)
        .normalize();
      
      this.target = mobPosition.clone().add(fleeDirection.multiplyScalar(20));
    }
  }

  private transitionTo(newState: AIState): void {
    this.currentState = newState;
    this.stateTimer = 0;

    switch (newState) {
      case AIState.IDLE:
        this.resetIdleTimer();
        break;
      case AIState.ATTACKING:
        this.actionCooldown = this.config.attackCooldown;
        break;
    }
  }

  private resetIdleTimer(): void {
    this.idleDuration =
      this.config.idleTimeMin +
      Math.random() * (this.config.idleTimeMax - this.config.idleTimeMin);
  }

  private pickWanderTarget(currentPosition: THREE.Vector3): void {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * this.config.wanderRadius;

    this.target = new THREE.Vector3(
      currentPosition.x + Math.cos(angle) * distance,
      currentPosition.y,
      currentPosition.z + Math.sin(angle) * distance
    );
  }

  private updateMovementDirection(mobPosition: THREE.Vector3): void {
    if (!this.target) {
      this.movementDirection.set(0, 0, 0);
      return;
    }

    this.movementDirection
      .subVectors(this.target, mobPosition)
      .setY(0)
      .normalize();

    switch (this.currentState) {
      case AIState.WANDERING:
        this.movementDirection.multiplyScalar(this.config.wanderSpeedMultiplier);
        break;
      case AIState.CHASING:
        this.movementDirection.multiplyScalar(this.config.chaseSpeedMultiplier);
        break;
      case AIState.FLEEING:
        this.movementDirection.multiplyScalar(this.config.fleeSpeedMultiplier);
        break;
      case AIState.IDLE:
      case AIState.ATTACKING:
        this.movementDirection.set(0, 0, 0);
        break;
    }
  }

  getMovementDirection(): THREE.Vector3 {
    return this.movementDirection.clone();
  }

  shouldAttack(): boolean {
    return this.currentState === AIState.ATTACKING && this.actionCooldown <= 0;
  }

  onAttackPerformed(): void {
    this.actionCooldown = this.config.attackCooldown;
  }

  setTarget(position: THREE.Vector3): void {
    this.target = position.clone();
  }

  clearTarget(): void {
    this.target = null;
    this.targetEntity = null;
  }

  setTargetEntity(entity: unknown): void {
    this.targetEntity = entity;
  }

  getTargetEntity(): unknown | null {
    return this.targetEntity;
  }

  onDamaged(damageSourcePosition: THREE.Vector3): void {
    this.recentlyDamaged = true;
    this.threatPosition = damageSourcePosition.clone();

    if (!this.config.isHostile) {
      this.transitionTo(AIState.FLEEING);
    }
  }

  getState(): AIState {
    return this.currentState;
  }

  forceState(state: AIState): void {
    this.transitionTo(state);
  }

  getTarget(): THREE.Vector3 | null {
    return this.target ? this.target.clone() : null;
  }

  isAggressive(): boolean {
    return (
      this.currentState === AIState.CHASING ||
      this.currentState === AIState.ATTACKING
    );
  }

  getConfig(): AIConfig {
    return { ...this.config };
  }

  updateConfig(config: Partial<AIConfig>): void {
    this.config = { ...this.config, ...config };
  }
}
