export type BlockGetter = (x: number, y: number, z: number) => number;

export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface PathNode {
  x: number;
  y: number;
  z: number;
  g: number;
  h: number;
  f: number;
  parent: PathNode | null;
}

const AIR = 0;
const MAX_DROP_DISTANCE = 3;
const DROP_COST_MULTIPLIER = 1.5;
const STEP_UP_COST = 1.2;
const DIAGONAL_COST = Math.SQRT2;

export class Pathfinder {
  private getBlock: BlockGetter;

  constructor(getBlock: BlockGetter) {
    this.getBlock = getBlock;
  }

  isWalkable(x: number, y: number, z: number): boolean {
    const blockBelow = this.getBlock(x, y - 1, z);
    if (blockBelow === AIR) {
      return false;
    }

    const blockAtFeet = this.getBlock(x, y, z);
    if (blockAtFeet !== AIR) {
      return false;
    }

    const blockAtHead = this.getBlock(x, y + 1, z);
    if (blockAtHead !== AIR) {
      return false;
    }

    return true;
  }

  private hasClearance(x: number, y: number, z: number): boolean {
    return this.getBlock(x, y, z) === AIR && this.getBlock(x, y + 1, z) === AIR;
  }

  getNeighbors(node: PathNode): PathNode[] {
    const neighbors: PathNode[] = [];
    const { x, y, z } = node;

    const cardinalDirs = [
      { dx: 1, dz: 0 },
      { dx: -1, dz: 0 },
      { dx: 0, dz: 1 },
      { dx: 0, dz: -1 },
    ];

    const diagonalDirs = [
      { dx: 1, dz: 1 },
      { dx: 1, dz: -1 },
      { dx: -1, dz: 1 },
      { dx: -1, dz: -1 },
    ];

    for (const dir of cardinalDirs) {
      const nx = x + dir.dx;
      const nz = z + dir.dz;

      if (this.isWalkable(nx, y, nz)) {
        neighbors.push(this.createNode(nx, y, nz, node, 1));
      } else if (this.canStepUp(x, y, z, nx, nz)) {
        neighbors.push(this.createNode(nx, y + 1, nz, node, STEP_UP_COST));
      } else {
        const dropY = this.findDropPosition(nx, y, nz);
        if (dropY !== null) {
          const dropDistance = y - dropY;
          const cost = 1 + dropDistance * DROP_COST_MULTIPLIER;
          neighbors.push(this.createNode(nx, dropY, nz, node, cost));
        }
      }
    }

    for (const dir of diagonalDirs) {
      const nx = x + dir.dx;
      const nz = z + dir.dz;

      const canPassX = this.hasClearance(x + dir.dx, y, z);
      const canPassZ = this.hasClearance(x, y, nz);

      if (!canPassX || !canPassZ) {
        continue;
      }

      if (this.isWalkable(nx, y, nz)) {
        neighbors.push(this.createNode(nx, y, nz, node, DIAGONAL_COST));
      }
    }

    return neighbors;
  }

  private canStepUp(
    fromX: number,
    fromY: number,
    fromZ: number,
    toX: number,
    toZ: number
  ): boolean {
    if (this.getBlock(fromX, fromY + 2, fromZ) !== AIR) {
      return false;
    }

    return this.isWalkable(toX, fromY + 1, toZ);
  }

  private findDropPosition(
    x: number,
    startY: number,
    z: number
  ): number | null {
    if (!this.hasClearance(x, startY, z)) {
      return null;
    }

    for (let dropY = startY - 1; dropY >= startY - MAX_DROP_DISTANCE; dropY--) {
      if (this.isWalkable(x, dropY, z)) {
        return dropY;
      }
      if (this.getBlock(x, dropY, z) !== AIR) {
        return null;
      }
    }

    return null;
  }

  private createNode(
    x: number,
    y: number,
    z: number,
    parent: PathNode | null,
    moveCost: number
  ): PathNode {
    const g = parent ? parent.g + moveCost : 0;
    return {
      x,
      y,
      z,
      g,
      h: 0,
      f: g,
      parent,
    };
  }

  private heuristic(a: Position, b: Position): number {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z);
  }

  private posKey(x: number, y: number, z: number): string {
    return `${x},${y},${z}`;
  }

  findPath(
    start: Position,
    end: Position,
    maxIterations: number = 1000
  ): Position[] | null {
    if (!this.isWalkable(start.x, start.y, start.z)) {
      return null;
    }
    if (!this.isWalkable(end.x, end.y, end.z)) {
      return null;
    }

    const openSet: PathNode[] = [];
    const closedSet = new Set<string>();
    const openSetKeys = new Set<string>();

    const startNode: PathNode = {
      x: start.x,
      y: start.y,
      z: start.z,
      g: 0,
      h: this.heuristic(start, end),
      f: 0,
      parent: null,
    };
    startNode.f = startNode.g + startNode.h;

    openSet.push(startNode);
    openSetKeys.add(this.posKey(start.x, start.y, start.z));

    let iterations = 0;

    while (openSet.length > 0 && iterations < maxIterations) {
      iterations++;

      let lowestIndex = 0;
      for (let i = 1; i < openSet.length; i++) {
        const node = openSet[i];
        const lowestNode = openSet[lowestIndex];
        if (node && lowestNode && node.f < lowestNode.f) {
          lowestIndex = i;
        }
      }

      const current = openSet[lowestIndex];
      if (!current) break;

      if (current.x === end.x && current.y === end.y && current.z === end.z) {
        return this.reconstructPath(current);
      }

      openSet.splice(lowestIndex, 1);
      const currentKey = this.posKey(current.x, current.y, current.z);
      openSetKeys.delete(currentKey);
      closedSet.add(currentKey);

      const neighbors = this.getNeighbors(current);

      for (const neighbor of neighbors) {
        const neighborKey = this.posKey(neighbor.x, neighbor.y, neighbor.z);

        if (closedSet.has(neighborKey)) {
          continue;
        }

        neighbor.h = this.heuristic(neighbor, end);
        neighbor.f = neighbor.g + neighbor.h;

        if (openSetKeys.has(neighborKey)) {
          const existingIndex = openSet.findIndex(
            (n) => n.x === neighbor.x && n.y === neighbor.y && n.z === neighbor.z
          );
          const existingNode = existingIndex !== -1 ? openSet[existingIndex] : undefined;
          if (existingIndex !== -1 && existingNode && neighbor.g < existingNode.g) {
            openSet[existingIndex] = neighbor;
          }
        } else {
          openSet.push(neighbor);
          openSetKeys.add(neighborKey);
        }
      }
    }

    return null;
  }

  private reconstructPath(endNode: PathNode): Position[] {
    const path: Position[] = [];
    let current: PathNode | null = endNode;

    while (current !== null) {
      path.unshift({
        x: current.x,
        y: current.y,
        z: current.z,
      });
      current = current.parent;
    }

    return path;
  }
}
