import * as THREE from 'three';
import { BlockType } from '../world/BlockRegistry';

type BlockSetter = (x: number, y: number, z: number, type: BlockType) => void;

export class BlockPlacer {
  placeBlock(
    targetPos: THREE.Vector3,
    faceNormal: THREE.Vector3,
    blockType: BlockType,
    playerPos: THREE.Vector3,
    playerWidth: number,
    playerHeight: number,
    setBlock: BlockSetter
  ): boolean {
    if (blockType === BlockType.AIR) return false;

    const placePos = new THREE.Vector3(
      targetPos.x + faceNormal.x,
      targetPos.y + faceNormal.y,
      targetPos.z + faceNormal.z
    );

    if (this.wouldCollideWithPlayer(placePos, playerPos, playerWidth, playerHeight)) {
      return false;
    }

    setBlock(placePos.x, placePos.y, placePos.z, blockType);
    return true;
  }

  private wouldCollideWithPlayer(
    blockPos: THREE.Vector3,
    playerPos: THREE.Vector3,
    playerWidth: number,
    playerHeight: number
  ): boolean {
    const halfWidth = playerWidth / 2;
    
    const playerMinX = playerPos.x - halfWidth;
    const playerMaxX = playerPos.x + halfWidth;
    const playerMinY = playerPos.y;
    const playerMaxY = playerPos.y + playerHeight;
    const playerMinZ = playerPos.z - halfWidth;
    const playerMaxZ = playerPos.z + halfWidth;

    const blockMinX = blockPos.x;
    const blockMaxX = blockPos.x + 1;
    const blockMinY = blockPos.y;
    const blockMaxY = blockPos.y + 1;
    const blockMinZ = blockPos.z;
    const blockMaxZ = blockPos.z + 1;

    return (
      playerMinX < blockMaxX &&
      playerMaxX > blockMinX &&
      playerMinY < blockMaxY &&
      playerMaxY > blockMinY &&
      playerMinZ < blockMaxZ &&
      playerMaxZ > blockMinZ
    );
  }
}
