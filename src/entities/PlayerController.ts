import * as THREE from 'three';
import { Player } from './Player';
import { Physics } from './Physics';
import { InputManager } from '../core/InputManager';
import { BlockType } from '../world/BlockRegistry';

type BlockGetter = (x: number, y: number, z: number) => BlockType;

export class PlayerController {
  private player: Player;
  private camera: THREE.PerspectiveCamera;
  private input: InputManager;
  private getBlock: BlockGetter;
  
  private mouseSensitivity = 0.002;
  private pitchLimit = Math.PI / 2 - 0.01;
  
  private isFlying = false;
  private lastSpaceTime = 0;
  private flyToggleWindow = 300;
  private flySpeed = 10;
  
  constructor(
    player: Player,
    camera: THREE.PerspectiveCamera,
    input: InputManager,
    getBlock: BlockGetter
  ) {
    this.player = player;
    this.camera = camera;
    this.input = input;
    this.getBlock = getBlock;
  }
  
  update(deltaTime: number): void {
    this.handleMouseLook();
    this.handleFlyToggle();
    this.handleMovement(deltaTime);
    this.handleJump();
    this.applyPhysics(deltaTime);
    this.updateCamera();
  }
  
  private handleMouseLook(): void {
    if (!this.input.isLocked()) return;
    
    const delta = this.input.getMouseDelta();
    
    this.player.rotation.y -= delta.x * this.mouseSensitivity;
    this.player.rotation.x -= delta.y * this.mouseSensitivity;
    this.player.rotation.x = Math.max(-this.pitchLimit, Math.min(this.pitchLimit, this.player.rotation.x));
  }
  
  private handleFlyToggle(): void {
    if (this.input.isKeyJustPressed('Space')) {
      const now = performance.now();
      if (now - this.lastSpaceTime < this.flyToggleWindow) {
        this.isFlying = !this.isFlying;
        this.player.velocity.y = 0;
      }
      this.lastSpaceTime = now;
    }
  }
  
  private handleMovement(deltaTime: number): void {
    if (!this.input.isLocked()) return;
    
    const forward = new THREE.Vector3(0, 0, -1);
    const right = new THREE.Vector3(1, 0, 0);
    
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.player.rotation.y);
    forward.applyQuaternion(yawQuat);
    right.applyQuaternion(yawQuat);
    
    const moveDir = new THREE.Vector3();
    
    if (this.input.isKeyDown('KeyW')) moveDir.add(forward);
    if (this.input.isKeyDown('KeyS')) moveDir.sub(forward);
    if (this.input.isKeyDown('KeyD')) moveDir.add(right);
    if (this.input.isKeyDown('KeyA')) moveDir.sub(right);
    
    if (this.isFlying) {
      if (this.input.isKeyDown('Space')) moveDir.y += 1;
      if (this.input.isKeyDown('ShiftLeft')) moveDir.y -= 1;
      
      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        this.player.velocity.x = moveDir.x * this.flySpeed;
        this.player.velocity.y = moveDir.y * this.flySpeed;
        this.player.velocity.z = moveDir.z * this.flySpeed;
      } else {
        this.player.velocity.set(0, 0, 0);
      }
    } else {
      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        
        this.player.isSprinting = this.input.isKeyDown('ShiftLeft');
        const speed = this.player.isSprinting ? this.player.sprintSpeed : this.player.walkSpeed;
        
        this.player.velocity.x = moveDir.x * speed;
        this.player.velocity.z = moveDir.z * speed;
      } else {
        this.player.velocity.x = 0;
        this.player.velocity.z = 0;
      }
    }
  }
  
  private handleJump(): void {
    if (this.isFlying) return;
    
    if (this.input.isKeyJustPressed('Space') && this.player.isGrounded) {
      this.player.velocity.y = this.player.jumpVelocity;
      this.player.isGrounded = false;
    }
  }
  
  private applyPhysics(deltaTime: number): void {
    if (!this.isFlying) {
      Physics.applyGravity(this.player.velocity, deltaTime);
    }
    
    const result = Physics.moveAndCollide(
      this.player.position,
      this.player.velocity,
      this.player.width,
      this.player.height,
      this.getBlock,
      deltaTime
    );
    
    this.player.isGrounded = result.grounded;
  }
  
  private updateCamera(): void {
    const eyePos = this.player.getEyePosition();
    this.camera.position.copy(eyePos);
    this.camera.rotation.copy(this.player.rotation);
  }
  
  isPlayerFlying(): boolean {
    return this.isFlying;
  }
}
