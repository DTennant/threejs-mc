import * as THREE from 'three';
import { BlockType } from '../world/BlockRegistry';

export interface RaycastHit {
  hit: boolean;
  blockPos: THREE.Vector3;
  faceNormal: THREE.Vector3;
  distance: number;
}

type BlockGetter = (x: number, y: number, z: number) => BlockType;

export class RaycastPicker {
  private maxDistance = 5;
  private highlightMesh: THREE.LineSegments;
  private scene: THREE.Scene;
  private currentTarget: THREE.Vector3 | null = null;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.highlightMesh = this.createHighlight();
    this.scene.add(this.highlightMesh);
    this.highlightMesh.visible = false;
  }

  private createHighlight(): THREE.LineSegments {
    const geo = new THREE.BoxGeometry(1.01, 1.01, 1.01);
    const edges = new THREE.EdgesGeometry(geo);
    const mat = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 });
    return new THREE.LineSegments(edges, mat);
  }

  pick(origin: THREE.Vector3, direction: THREE.Vector3, getBlock: BlockGetter): RaycastHit {
    const step = new THREE.Vector3(
      direction.x >= 0 ? 1 : -1,
      direction.y >= 0 ? 1 : -1,
      direction.z >= 0 ? 1 : -1
    );

    const blockPos = new THREE.Vector3(
      Math.floor(origin.x),
      Math.floor(origin.y),
      Math.floor(origin.z)
    );

    const tDelta = new THREE.Vector3(
      Math.abs(1 / direction.x),
      Math.abs(1 / direction.y),
      Math.abs(1 / direction.z)
    );

    const tMax = new THREE.Vector3(
      direction.x >= 0
        ? (blockPos.x + 1 - origin.x) * tDelta.x
        : (origin.x - blockPos.x) * tDelta.x,
      direction.y >= 0
        ? (blockPos.y + 1 - origin.y) * tDelta.y
        : (origin.y - blockPos.y) * tDelta.y,
      direction.z >= 0
        ? (blockPos.z + 1 - origin.z) * tDelta.z
        : (origin.z - blockPos.z) * tDelta.z
    );

    let distance = 0;
    let lastNormal = new THREE.Vector3();

    while (distance < this.maxDistance) {
      const block = getBlock(blockPos.x, blockPos.y, blockPos.z);

      if (block !== BlockType.AIR && block !== BlockType.WATER) {
        this.updateHighlight(blockPos);
        return {
          hit: true,
          blockPos: blockPos.clone(),
          faceNormal: lastNormal.clone(),
          distance
        };
      }

      if (tMax.x < tMax.y && tMax.x < tMax.z) {
        distance = tMax.x;
        tMax.x += tDelta.x;
        blockPos.x += step.x;
        lastNormal.set(-step.x, 0, 0);
      } else if (tMax.y < tMax.z) {
        distance = tMax.y;
        tMax.y += tDelta.y;
        blockPos.y += step.y;
        lastNormal.set(0, -step.y, 0);
      } else {
        distance = tMax.z;
        tMax.z += tDelta.z;
        blockPos.z += step.z;
        lastNormal.set(0, 0, -step.z);
      }
    }

    this.highlightMesh.visible = false;
    this.currentTarget = null;
    return {
      hit: false,
      blockPos: new THREE.Vector3(),
      faceNormal: new THREE.Vector3(),
      distance: 0
    };
  }

  private updateHighlight(blockPos: THREE.Vector3): void {
    this.highlightMesh.position.set(blockPos.x + 0.5, blockPos.y + 0.5, blockPos.z + 0.5);
    this.highlightMesh.visible = true;
    this.currentTarget = blockPos.clone();
  }

  getTargetBlock(): THREE.Vector3 | null {
    return this.currentTarget;
  }

  dispose(): void {
    this.scene.remove(this.highlightMesh);
    this.highlightMesh.geometry.dispose();
    (this.highlightMesh.material as THREE.Material).dispose();
  }
}
