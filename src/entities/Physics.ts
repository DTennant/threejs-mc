import * as THREE from 'three';
import { BlockType, isSolid } from '../world/BlockRegistry';

export interface AABB {
  min: THREE.Vector3;
  max: THREE.Vector3;
}

type BlockGetter = (x: number, y: number, z: number) => BlockType;

export class Physics {
  static GRAVITY = -28;
  static TERMINAL_VELOCITY = -50;

  static createAABB(position: THREE.Vector3, width: number, height: number): AABB {
    const halfWidth = width / 2;
    return {
      min: new THREE.Vector3(position.x - halfWidth, position.y, position.z - halfWidth),
      max: new THREE.Vector3(position.x + halfWidth, position.y + height, position.z + halfWidth)
    };
  }

  static applyGravity(velocity: THREE.Vector3, deltaTime: number): void {
    velocity.y += Physics.GRAVITY * deltaTime;
    if (velocity.y < Physics.TERMINAL_VELOCITY) {
      velocity.y = Physics.TERMINAL_VELOCITY;
    }
  }

  static moveAndCollide(
    position: THREE.Vector3,
    velocity: THREE.Vector3,
    width: number,
    height: number,
    getBlock: BlockGetter,
    deltaTime: number
  ): { grounded: boolean; hitWall: boolean } {
    let grounded = false;
    let hitWall = false;
    const halfWidth = width / 2;

    const moveY = velocity.y * deltaTime;
    const moveX = velocity.x * deltaTime;
    const moveZ = velocity.z * deltaTime;

    if (moveY !== 0) {
      const newY = position.y + moveY;
      if (Physics.collidesAt(position.x, newY, position.z, halfWidth, height, getBlock)) {
        if (moveY < 0) {
          grounded = true;
          position.y = Math.floor(position.y + moveY) + 1 + 0.001;
          for (let checkY = Math.floor(position.y); checkY >= Math.floor(newY); checkY--) {
            if (Physics.collidesAt(position.x, checkY, position.z, halfWidth, height, getBlock)) {
              position.y = checkY + 1 + 0.001;
              break;
            }
          }
        } else {
          position.y = Math.ceil(position.y + height + moveY) - height - 0.001;
        }
        velocity.y = 0;
      } else {
        position.y = newY;
      }
    }

    if (moveX !== 0) {
      const newX = position.x + moveX;
      if (Physics.collidesAt(newX, position.y, position.z, halfWidth, height, getBlock)) {
        velocity.x = 0;
        hitWall = true;
      } else {
        position.x = newX;
      }
    }

    if (moveZ !== 0) {
      const newZ = position.z + moveZ;
      if (Physics.collidesAt(position.x, position.y, newZ, halfWidth, height, getBlock)) {
        velocity.z = 0;
        hitWall = true;
      } else {
        position.z = newZ;
      }
    }

    if (!grounded && velocity.y <= 0) {
      const belowY = position.y - 0.01;
      if (Physics.collidesAt(position.x, belowY, position.z, halfWidth, 0.01, getBlock)) {
        grounded = true;
      }
    }

    return { grounded, hitWall };
  }

  static collidesAt(
    x: number,
    y: number,
    z: number,
    halfWidth: number,
    height: number,
    getBlock: BlockGetter
  ): boolean {
    const minX = Math.floor(x - halfWidth);
    const maxX = Math.floor(x + halfWidth - 0.001);
    const minY = Math.floor(y);
    const maxY = Math.floor(y + height - 0.001);
    const minZ = Math.floor(z - halfWidth);
    const maxZ = Math.floor(z + halfWidth - 0.001);

    for (let bx = minX; bx <= maxX; bx++) {
      for (let by = minY; by <= maxY; by++) {
        for (let bz = minZ; bz <= maxZ; bz++) {
          if (isSolid(getBlock(bx, by, bz))) {
            return true;
          }
        }
      }
    }
    return false;
  }

  static calculateFallDamage(fallDistance: number): number {
    if (fallDistance <= 3) return 0;
    return Math.floor(fallDistance - 3);
  }
}
