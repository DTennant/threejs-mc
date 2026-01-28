import * as THREE from 'three';

export class Player {
  public position: THREE.Vector3;
  public velocity: THREE.Vector3;
  public rotation: THREE.Euler;
  
  // Player dimensions (Minecraft standard)
  public readonly width = 0.6;
  public readonly height = 1.8;
  public readonly eyeHeight = 1.6;
  
  // Stats
  public health = 20;
  public maxHealth = 20;
  public hunger = 20;
  public maxHunger = 20;
  public saturation = 5;
  
  // State
  public isGrounded = false;
  public isSprinting = false;
  public selectedSlot = 0;
  
  // Movement speeds (blocks per second)
  public walkSpeed = 4.3;
  public sprintSpeed = 5.6;
  public jumpVelocity = 8;
  
  constructor(spawnPosition?: THREE.Vector3) {
    this.position = spawnPosition?.clone() ?? new THREE.Vector3(0, 70, 0);
    this.velocity = new THREE.Vector3();
    this.rotation = new THREE.Euler(0, 0, 0, 'YXZ');
  }
  
  getEyePosition(): THREE.Vector3 {
    return new THREE.Vector3(
      this.position.x,
      this.position.y + this.eyeHeight,
      this.position.z
    );
  }
  
  getLookDirection(): THREE.Vector3 {
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyEuler(this.rotation);
    return direction;
  }
  
  takeDamage(amount: number): void {
    this.health = Math.max(0, this.health - amount);
  }
  
  heal(amount: number): void {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }
  
  isDead(): boolean {
    return this.health <= 0;
  }
  
  respawn(position: THREE.Vector3): void {
    this.position.copy(position);
    this.velocity.set(0, 0, 0);
    this.health = this.maxHealth;
    this.hunger = this.maxHunger;
  }
}
