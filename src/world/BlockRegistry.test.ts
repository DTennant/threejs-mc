import { test, expect } from "bun:test";
import { BlockType, BLOCKS, isTransparent, isSolid, getHardness, getDrops, getBlockProperties } from "./BlockRegistry";

test("BLOCKS map contains all block types", () => {
  expect(BLOCKS.size).toBe(26); // 0-25 inclusive
  expect(BLOCKS.has(BlockType.GRASS)).toBe(true);
  expect(BLOCKS.has(BlockType.STONE)).toBe(true);
  expect(BLOCKS.has(BlockType.WATER)).toBe(true);
});

test("isTransparent works correctly", () => {
  expect(isTransparent(BlockType.WATER)).toBe(true);
  expect(isTransparent(BlockType.GLASS)).toBe(true);
  expect(isTransparent(BlockType.STONE)).toBe(false);
  expect(isTransparent(BlockType.DIRT)).toBe(false);
  expect(isTransparent(BlockType.AIR)).toBe(true);
});

test("isSolid works correctly", () => {
  expect(isSolid(BlockType.AIR)).toBe(false);
  expect(isSolid(BlockType.WATER)).toBe(false);
  expect(isSolid(BlockType.STONE)).toBe(true);
  expect(isSolid(BlockType.GRASS)).toBe(true);
  expect(isSolid(BlockType.DIRT)).toBe(true);
});

test("getHardness returns correct values", () => {
  expect(getHardness(BlockType.DIRT)).toBe(0.5);
  expect(getHardness(BlockType.STONE)).toBe(1.5);
  expect(getHardness(BlockType.BEDROCK)).toBe(-1);
  expect(getHardness(BlockType.COAL_ORE)).toBe(3.0);
});

test("getDrops returns correct block drops", () => {
  expect(getDrops(BlockType.STONE)).toBe(BlockType.COBBLESTONE);
  expect(getDrops(BlockType.GRASS)).toBe(BlockType.DIRT);
  expect(getDrops(BlockType.DIRT)).toBe(BlockType.DIRT); // Returns itself
  expect(getDrops(BlockType.GLASS)).toBe(BlockType.AIR); // Drops nothing
});

test("getBlockProperties returns full properties", () => {
  const grassProps = getBlockProperties(BlockType.GRASS);
  expect(grassProps).toBeDefined();
  expect(grassProps?.name).toBe("Grass Block");
  expect(grassProps?.hardness).toBe(0.6);
  expect(grassProps?.transparent).toBe(false);
  expect(grassProps?.solid).toBe(true);
  expect(grassProps?.toolRequired).toBe("shovel");
});

test("Block properties are consistent", () => {
  for (const [blockType, props] of BLOCKS) {
    expect(props.id).toBe(blockType);
    expect(props.name).toBeDefined();
    expect(props.hardness).toBeGreaterThanOrEqual(-1);
    expect(typeof props.transparent).toBe("boolean");
    expect(typeof props.solid).toBe("boolean");
  }
});
