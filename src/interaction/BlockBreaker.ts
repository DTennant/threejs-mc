import * as THREE from 'three';
import { BlockType, getHardness, getDrops } from '../world/BlockRegistry';

type BlockSetter = (x: number, y: number, z: number, type: BlockType) => void;
type BlockGetter = (x: number, y: number, z: number) => BlockType;

export class BlockBreaker {
  private breakingPos: THREE.Vector3 | null = null;
  private breakingType: BlockType = BlockType.AIR;
  private progress = 0;
  private isBreaking = false;

  startBreaking(pos: THREE.Vector3, blockType: BlockType): void {
    if (!this.breakingPos || !this.breakingPos.equals(pos)) {
      this.breakingPos = pos.clone();
      this.breakingType = blockType;
      this.progress = 0;
    }
    this.isBreaking = true;
  }

  stopBreaking(): void {
    this.isBreaking = false;
  }

  reset(): void {
    this.breakingPos = null;
    this.breakingType = BlockType.AIR;
    this.progress = 0;
    this.isBreaking = false;
  }

  update(deltaTime: number, setBlock: BlockSetter): { broken: boolean; drops: BlockType | null } {
    if (!this.isBreaking || !this.breakingPos) {
      return { broken: false, drops: null };
    }

    const hardness = getHardness(this.breakingType);
    
    if (hardness < 0) {
      return { broken: false, drops: null };
    }

    const breakTime = hardness === 0 ? 0.1 : hardness * 1.5;
    this.progress += deltaTime / breakTime;

    if (this.progress >= 1) {
      const drops = getDrops(this.breakingType);
      setBlock(this.breakingPos.x, this.breakingPos.y, this.breakingPos.z, BlockType.AIR);
      
      const result = { broken: true, drops };
      this.reset();
      return result;
    }

    return { broken: false, drops: null };
  }

  getProgress(): number {
    return Math.min(1, this.progress);
  }

  getBreakingPosition(): THREE.Vector3 | null {
    return this.breakingPos;
  }
}
