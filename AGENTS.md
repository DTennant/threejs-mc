# Minecraft Clone - Session Context

## Project Location
`/home/bingchen/minecraft` - TypeScript + Three.js Minecraft clone using Bun runtime

## How to Run
```bash
cd /home/bingchen/minecraft
bun install        # if needed
bunx vite --host   # dev server at http://localhost:5173
```

## How to Test
```bash
bunx tsc --noEmit  # type check
bun test           # run tests
```

## Architecture Overview

### Core Systems (`src/core/`)
- `Renderer.ts` - Three.js scene, camera, lighting setup
- `InputManager.ts` - Keyboard/mouse input with pointer lock
- `AssetLoader.ts` - Texture atlas loading

### World Systems (`src/world/`)
- `World.ts` - Chunk management, block get/set, disposal
- `Chunk.ts` - 16x16x256 block storage
- `ChunkMeshBuilder.ts` - Generates THREE.Group with solid + water meshes
- `BlockRegistry.ts` - Block types, properties (solid, transparent, hardness)
- `TerrainGenerator.ts` - Procedural terrain with noise
- `BiomeGenerator.ts` - Biome selection and properties

### Entities (`src/entities/`)
- `Player.ts` - Player state (position, velocity, health, hunger)
- `PlayerController.ts` - Movement, mouse look, flying mode
- `Physics.ts` - Gravity, collision detection via `moveAndCollide()`

### Interaction (`src/interaction/`)
- `RaycastPicker.ts` - Block selection via raycasting
- `BlockBreaker.ts` - Breaking blocks with timing
- `BlockPlacer.ts` - Placing blocks with collision check

### UI (`src/ui/`)
- `HUD.ts` - Health, hunger, hotbar display
- `DebugOverlay.ts` - F3 debug info (position, chunk, FPS)

### Other Systems
- `src/inventory/Inventory.ts` - Item storage
- `src/systems/DayNightCycle.ts` - Sun position, sky color
- `src/audio/AudioManager.ts`, `GameSounds.ts` - Sound effects
- `src/utils/TextureGenerator.ts` - Procedural 16x16 block textures

## Key Technical Details

### Block Face Rendering
ChunkMeshBuilder uses CCW winding order for front faces:
- Indices: `[0, 1, 2, 0, 2, 3]` for two triangles per quad
- Vertices ordered counter-clockwise when viewed from outside block

### Water Rendering
- Separate THREE.Mesh with transparent material (`opacity: 0.6`, `DoubleSide`)
- `renderOrder: 1` to render after solid blocks

### Chunk Mesh Structure
`buildMesh()` returns `THREE.Group` containing:
- Child 0: Solid blocks mesh (opaque material)
- Child 1: Water mesh (transparent material) - if water exists

### Physics
- Gravity: -28 units/s²
- Terminal velocity: -50 units/s
- Collision: AABB vs voxel grid via `collidesAt()`
- Player dimensions: 0.6 width, 1.8 height

### Flying Mode
- Double-tap SPACE within 300ms to toggle
- While flying: SPACE=up, SHIFT=down, no gravity

## Controls
| Input | Action |
|-------|--------|
| WASD | Move |
| Mouse | Look |
| Space | Jump (double-tap for fly) |
| Shift | Sprint / Descend (flying) |
| LMB | Break block |
| RMB | Place block |
| 1-9 | Select hotbar slot |
| Scroll | Cycle hotbar |
| F3 | Toggle debug overlay |
| Escape | Release mouse |

## File Structure
```
src/
├── main.ts              # Entry point, game loop
├── types.ts             # Shared types, constants
├── core/
│   ├── Renderer.ts
│   ├── InputManager.ts
│   └── AssetLoader.ts
├── world/
│   ├── World.ts
│   ├── Chunk.ts
│   ├── ChunkMeshBuilder.ts
│   ├── BlockRegistry.ts
│   ├── TerrainGenerator.ts
│   └── BiomeGenerator.ts
├── entities/
│   ├── Player.ts
│   ├── PlayerController.ts
│   └── Physics.ts
├── interaction/
│   ├── RaycastPicker.ts
│   ├── BlockBreaker.ts
│   └── BlockPlacer.ts
├── inventory/
│   └── Inventory.ts
├── ui/
│   ├── HUD.ts
│   └── DebugOverlay.ts
├── systems/
│   └── DayNightCycle.ts
├── audio/
│   ├── AudioManager.ts
│   └── GameSounds.ts
└── utils/
    └── TextureGenerator.ts
```

## Recent Session History

### Session: Jan 28, 2026
**Fixed Issues:**
1. Block face winding order - all 6 faces now render correctly (CCW winding)
2. Water transparency - separate mesh with 0.6 opacity
3. THREE.Group disposal - `disposeObject()` helper in World.ts
4. Physics collision - player no longer falls through blocks
5. Flying mode - double-tap SPACE to toggle

**Status:** All systems functional, 13 tests passing
