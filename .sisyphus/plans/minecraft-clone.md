# Full Minecraft Clone with Three.js

## TL;DR

> **Quick Summary**: Build a complete browser-based Minecraft clone featuring infinite procedural terrain with 5 biomes, chunk-based world system, block interaction, survival mechanics (health/hunger), inventory & crafting, 8 mob types with AI, day/night cycle, and full UI - all rendered with Three.js.
> 
> **Deliverables**:
> - Playable Minecraft clone running in browser
> - Infinite procedural world with caves, trees, ores
> - Full inventory & crafting system
> - 4 passive + 4 hostile mobs with AI
> - Day/night cycle with lighting
> - Complete UI (HUD, inventory, crafting, pause menu, debug)
> - Audio system (sounds + music)
> 
> **Estimated Effort**: XL (50+ tasks, ~2-3 weeks full-time)
> **Parallel Execution**: YES - 8 waves with significant parallelism
> **Critical Path**: Project Setup → Core Renderer → Chunk System → Player Controller → Block Interaction → Mobs → Polish

---

## Context

### Original Request
Build a full Minecraft clone with Three.js including: infinite procedural terrain, all block types, inventory/crafting, day/night cycle, mobs (hostile + passive), survival mechanics, classic 16x16 pixel art style.

### Interview Summary
**Key Discussions**:
- Tech stack: Three.js + TypeScript + Vite + simplex-noise
- Rendering: Merged geometry per chunk with face culling (VoxelWorld pattern)
- Chunk size: 16x16x256 blocks (matches Minecraft)
- Biomes: Plains, Forest, Desert, Mountains, Ocean
- Mobs: 4 passive (Pig, Cow, Sheep, Chicken) + 4 hostile (Zombie, Skeleton, Creeper, Spider)
- Test strategy: Manual QA verification (visual/interactive testing)

**Research Findings**:
- Three.js VoxelWorld pattern from official docs - face culling for exposed faces only
- PointerLockControls for first-person camera with WASD movement
- simplex-noise v4 with alea for seeded terrain generation
- FBM (Fractal Brownian Motion) for natural multi-octave terrain
- A* pathfinding on voxel grid for mob AI
- Howler.js for audio management with 3D positional sound

### Self-Review Gap Analysis
**Identified Gaps (addressed in plan)**:
- Water physics/flow: Simplified to static water blocks (no flow simulation)
- Mob pathfinding edge cases: Basic A* with 2-block height clearance
- Save/load: Excluded from scope (can add later)
- Texture atlas creation: Will use procedural/simple textures initially

---

## Work Objectives

### Core Objective
Create a fully playable browser-based Minecraft clone with survival mechanics, infinite world generation, and complete gameplay loop (explore, mine, craft, survive, fight).

### Concrete Deliverables
- `index.html` - Entry point
- `src/` - Complete TypeScript codebase (~40 files)
- `public/textures/` - Block and mob textures (16x16 PNG atlas)
- `public/sounds/` - Audio files for SFX and music
- Playable game at `http://localhost:5173`

### Definition of Done
- [ ] Player can move infinitely in any direction with terrain generating
- [ ] All 5 biomes generate correctly with appropriate blocks/features
- [ ] Blocks can be broken (with progress) and placed
- [ ] Inventory functions with drag/drop and stacking
- [ ] Crafting works with defined recipes
- [ ] Day/night cycle affects lighting and mob spawning
- [ ] All 8 mob types spawn, move, and interact correctly
- [ ] Health/hunger deplete and can cause death
- [ ] All UI screens functional (HUD, inventory, crafting, pause, debug)
- [ ] Audio plays for actions and ambient

### Must Have
- Infinite procedural terrain with 5 biomes
- Chunk-based rendering with face culling
- Block breaking/placing with collision
- First-person controls with physics
- Health, hunger, fall damage
- Inventory (36 slots) with hotbar
- Crafting table with recipes
- 8 mob types with basic AI
- Day/night cycle
- Complete UI system
- Basic audio

### Must NOT Have (Guardrails)
- **NO redstone/circuits** - Too complex, out of scope
- **NO enchanting/potions** - Requires additional systems
- **NO multiplayer/networking** - Single player only
- **NO world save/load** - Session-based (can add later)
- **NO weather system** - Visual complexity
- **NO Nether/End dimensions** - Single overworld only
- **NO water flow physics** - Static water blocks only
- **NO complex mob behaviors** - Basic AI only (wander, target, attack)
- **NO over-engineered abstractions** - Keep code straightforward
- **NO premature optimization** - Get it working first

---

## Verification Strategy (MANDATORY)

### Test Decision
- **Infrastructure exists**: NO (greenfield project)
- **User wants tests**: NO (Manual QA)
- **Framework**: None
- **QA approach**: Manual verification with browser testing

### Manual Verification Protocol

Each TODO includes EXECUTABLE verification procedures:

**For Rendering/Visual changes**:
```
1. Run: bun run dev
2. Open: http://localhost:5173 in browser
3. Observe: [specific visual check]
4. Console: Check for errors (F12 → Console)
```

**For Gameplay Mechanics**:
```
1. Run game in browser
2. Perform: [specific action sequence]
3. Verify: [expected behavior]
4. Edge case: [boundary condition to test]
```

**Evidence to Capture**:
- Console output confirming no errors
- Visual confirmation of expected behavior
- Interaction testing results

---

## File Structure

```
minecraft/
├── index.html                    # Entry point with canvas
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript configuration
├── package.json                 # Dependencies
│
├── public/
│   ├── textures/
│   │   ├── blocks.png           # 16x16 texture atlas (all blocks)
│   │   └── mobs/                # Mob sprite textures
│   │       ├── pig.png
│   │       ├── cow.png
│   │       ├── sheep.png
│   │       ├── chicken.png
│   │       ├── zombie.png
│   │       ├── skeleton.png
│   │       ├── creeper.png
│   │       └── spider.png
│   └── sounds/
│       ├── blocks/              # Block break/place sounds
│       ├── mobs/                # Mob sounds
│       ├── player/              # Footsteps, hurt, etc.
│       └── music/               # Ambient music
│
└── src/
    ├── main.ts                  # Application bootstrap
    ├── Game.ts                  # Main game class, loop orchestration
    ├── types.ts                 # Shared TypeScript types/interfaces
    │
    ├── core/                    # Core engine systems
    │   ├── Renderer.ts          # Three.js scene, camera, renderer setup
    │   ├── InputManager.ts      # Keyboard/mouse input handling
    │   ├── AudioManager.ts      # Howler.js audio system
    │   └── AssetLoader.ts       # Texture atlas and asset loading
    │
    ├── world/                   # World generation & management
    │   ├── World.ts             # World container, chunk orchestration
    │   ├── Chunk.ts             # Single chunk data structure
    │   ├── ChunkMeshBuilder.ts  # Geometry generation with face culling
    │   ├── TerrainGenerator.ts  # Height map generation with FBM
    │   ├── BiomeGenerator.ts    # Biome selection (temp + moisture)
    │   ├── CaveGenerator.ts     # 3D noise cave carving
    │   ├── StructureGenerator.ts # Trees, ores, plants placement
    │   ├── BlockRegistry.ts     # Block type definitions & properties
    │   └── TextureAtlas.ts      # UV coordinate mapping
    │
    ├── entities/                # Player & mobs
    │   ├── Entity.ts            # Base entity class
    │   ├── Player.ts            # Player state, camera attachment
    │   ├── PlayerController.ts  # Movement, physics, collision
    │   ├── Physics.ts           # Gravity, AABB collision detection
    │   └── mobs/
    │       ├── Mob.ts           # Base mob class
    │       ├── MobRegistry.ts   # Mob type definitions
    │       ├── passive/
    │       │   ├── Pig.ts
    │       │   ├── Cow.ts
    │       │   ├── Sheep.ts
    │       │   └── Chicken.ts
    │       ├── hostile/
    │       │   ├── Zombie.ts
    │       │   ├── Skeleton.ts
    │       │   ├── Creeper.ts
    │       │   └── Spider.ts
    │       └── ai/
    │           ├── AIController.ts   # Behavior state machine
    │           └── Pathfinding.ts    # A* on voxel grid
    │
    ├── inventory/               # Inventory & crafting
    │   ├── Inventory.ts         # Inventory container class
    │   ├── ItemStack.ts         # Item with quantity
    │   ├── ItemRegistry.ts      # Item type definitions
    │   ├── CraftingSystem.ts    # Recipe matching logic
    │   └── RecipeRegistry.ts    # All crafting recipes
    │
    ├── systems/                 # Game systems
    │   ├── DayNightCycle.ts     # Time progression, sun/moon
    │   ├── LightingSystem.ts    # Ambient + directional lighting
    │   ├── MobSpawner.ts        # Spawn logic based on time/biome
    │   ├── CombatSystem.ts      # Damage calculation, knockback
    │   └── SurvivalSystem.ts    # Health, hunger, fall damage
    │
    ├── interaction/             # Block interaction
    │   ├── BlockBreaker.ts      # Mining with progress
    │   ├── BlockPlacer.ts       # Placement with collision check
    │   └── RaycastPicker.ts     # Block selection via raycasting
    │
    └── ui/                      # User interface (DOM-based)
        ├── UIManager.ts         # UI state management
        ├── HUD.ts               # Health, hunger, hotbar overlay
        ├── InventoryUI.ts       # Full inventory screen
        ├── CraftingUI.ts        # Crafting table interface
        ├── PauseMenu.ts         # Pause screen
        └── DebugOverlay.ts      # F3 debug info
```

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Foundation - Start Immediately):
├── Task 1: Project Setup (Vite + TS + Three.js)
├── Task 2: Create Texture Atlas
└── Task 3: Define Block Registry & Types

Wave 2 (Core Rendering - After Wave 1):
├── Task 4: Core Renderer Setup
├── Task 5: Asset Loader
└── Task 6: Input Manager

Wave 3 (World Foundation - After Wave 2):
├── Task 7: Chunk Data Structure
├── Task 8: Terrain Generator (Noise)
├── Task 9: Biome Generator
└── Task 10: Texture Atlas UV Mapping

Wave 4 (World Rendering - After Wave 3):
├── Task 11: Chunk Mesh Builder (Face Culling)
├── Task 12: World Manager
├── Task 13: Cave Generator
└── Task 14: Structure Generator (Trees, Ores)

Wave 5 (Player - After Task 12):
├── Task 15: Physics System
├── Task 16: Player Entity
├── Task 17: Player Controller
├── Task 18: Raycast Picker
├── Task 19: Block Breaker
└── Task 20: Block Placer

Wave 6 (Systems - After Wave 5):
├── Task 21: Day/Night Cycle
├── Task 22: Lighting System
├── Task 23: Survival System (Health/Hunger)
├── Task 24: Inventory System
├── Task 25: Item Registry
├── Task 26: Crafting System
└── Task 27: Recipe Registry

Wave 7 (Mobs - After Wave 6):
├── Task 28: Base Mob Class
├── Task 29: AI Controller
├── Task 30: Pathfinding (A*)
├── Task 31: Combat System
├── Task 32: Mob Spawner
├── Task 33-36: Passive Mobs (Pig, Cow, Sheep, Chicken)
└── Task 37-40: Hostile Mobs (Zombie, Skeleton, Creeper, Spider)

Wave 8 (UI & Polish - After Wave 7):
├── Task 41: UI Manager
├── Task 42: HUD
├── Task 43: Inventory UI
├── Task 44: Crafting UI
├── Task 45: Pause Menu
├── Task 46: Debug Overlay (F3)
├── Task 47: Audio Manager
├── Task 48: Block Sounds
├── Task 49: Mob Sounds
├── Task 50: Ambient Music
└── Task 51: Final Integration & Polish
```

### Dependency Matrix

| Task | Depends On | Blocks | Parallel With |
|------|------------|--------|---------------|
| 1 | None | 4,5,6 | 2,3 |
| 2 | None | 10 | 1,3 |
| 3 | None | 7,8,9 | 1,2 |
| 4 | 1 | 11,12 | 5,6 |
| 5 | 1 | 10 | 4,6 |
| 6 | 1 | 17 | 4,5 |
| 7 | 3 | 11,12 | 8,9,10 |
| 8 | 3 | 12,13,14 | 7,9,10 |
| 9 | 3 | 14 | 7,8,10 |
| 10 | 2,5 | 11 | 7,8,9 |
| 11 | 4,7,10 | 12 | 13,14 |
| 12 | 4,7,8,11 | 15-20 | 13,14 |
| 13 | 8 | 12 | 11,14 |
| 14 | 8,9 | 12 | 11,13 |
| 15 | 12 | 16,17 | 18 |
| 16 | 15 | 17,23 | 18,19,20 |
| 17 | 6,15,16 | 21-27 | 18,19,20 |
| 18 | 12 | 19,20 | 15,16 |
| 19 | 18 | 24 | 20 |
| 20 | 18 | 24 | 19 |
| 21-27 | 17 | 28-40 | Each other |
| 28-40 | 21-27 | 41-51 | Grouped |
| 41-51 | 28-40 | None | Each other |

### Critical Path
```
Task 1 → Task 4 → Task 11 → Task 12 → Task 17 → Task 24 → Task 31 → Task 42
(Setup → Renderer → Mesh Builder → World → Player → Inventory → Combat → HUD)
```

---

## TODOs

### Wave 1: Foundation

---

- [ ] 1. Project Setup with Vite, TypeScript, and Three.js

  **What to do**:
  - Initialize npm project with `bun init`
  - Install dependencies: three, simplex-noise, alea, howler
  - Install dev dependencies: typescript, vite, @types/three
  - Create vite.config.ts with proper Three.js handling
  - Create tsconfig.json with strict mode
  - Create index.html with canvas element
  - Create src/main.ts with basic Three.js scene (rotating cube test)
  - Create src/types.ts with shared type definitions

  **Must NOT do**:
  - Don't add testing frameworks
  - Don't add unnecessary build complexity
  - Don't add linting/formatting tools yet

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard project scaffolding, well-defined steps
  - **Skills**: None required
    - Standard npm/bun commands, no special domain knowledge

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2, 3)
  - **Blocks**: Tasks 4, 5, 6
  - **Blocked By**: None

  **References**:
  - Vite docs: https://vitejs.dev/guide/
  - Three.js installation: https://threejs.org/docs/#manual/en/introduction/Installation
  - simplex-noise: https://github.com/jwagner/simplex-noise.js

  **Acceptance Criteria**:
  ```bash
  # Run dev server
  bun run dev
  # Expected: Server starts on http://localhost:5173
  
  # Open browser, verify:
  # - Canvas fills viewport
  # - Rotating colored cube visible
  # - No console errors
  # - Hot reload works (edit main.ts, see changes)
  ```

  **Commit**: YES
  - Message: `feat(setup): initialize Vite + TypeScript + Three.js project`
  - Files: `package.json, vite.config.ts, tsconfig.json, index.html, src/main.ts, src/types.ts`

---

- [ ] 2. Create Block Texture Atlas

  **What to do**:
  - Create 256x256 PNG texture atlas (16x16 tiles = 16 block types)
  - Include textures for: grass_top, grass_side, dirt, stone, cobblestone, sand, wood_oak, wood_birch, leaves_oak, water, bedrock, coal_ore, iron_ore, gold_ore, diamond_ore, crafting_table
  - Use classic Minecraft-style 16x16 pixel art aesthetic
  - Save to public/textures/blocks.png
  - Document UV coordinates for each block type

  **Must NOT do**:
  - Don't create complex shaders yet
  - Don't add animated textures
  - Don't exceed 256x256 atlas size

  **Recommended Agent Profile**:
  - **Category**: `artistry`
    - Reason: Pixel art creation, visual design task
  - **Skills**: None (pure asset creation)

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 3)
  - **Blocks**: Task 10
  - **Blocked By**: None

  **References**:
  - Minecraft texture style: 16x16 pixel art, limited palette
  - Example layout: 16 columns x 16 rows grid

  **Acceptance Criteria**:
  ```
  1. File exists: public/textures/blocks.png
  2. Dimensions: 256x256 pixels
  3. Visual check: Each 16x16 tile is distinct and recognizable
  4. Include documentation file: public/textures/ATLAS_MAP.md with UV coords
  ```

  **Commit**: YES
  - Message: `feat(assets): add block texture atlas`
  - Files: `public/textures/blocks.png, public/textures/ATLAS_MAP.md`

---

- [ ] 3. Define Block Registry and Type System

  **What to do**:
  - Create src/world/BlockRegistry.ts
  - Define BlockType enum (AIR=0, GRASS, DIRT, STONE, SAND, WATER, WOOD_OAK, LEAVES, BEDROCK, COAL_ORE, IRON_ORE, GOLD_ORE, DIAMOND_ORE, COBBLESTONE, CRAFTING_TABLE, etc.)
  - Define BlockProperties interface (id, name, hardness, toolRequired, transparent, solid, drops)
  - Create BLOCKS Map<BlockType, BlockProperties> with all block definitions
  - Define helper functions: isTransparent(), isSolid(), getHardness(), getDrops()
  - Update src/types.ts with Vec3, ChunkCoord, BlockPos types

  **Must NOT do**:
  - Don't implement block behavior logic yet
  - Don't add more than 20 block types initially

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Type definitions, straightforward data structures
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 2)
  - **Blocks**: Tasks 7, 8, 9
  - **Blocked By**: None

  **References**:
  - Research finding: Block ID as byte (0-255)
  - Minecraft wiki for block hardness values

  **Acceptance Criteria**:
  ```typescript
  // Test in browser console or temp test file:
  import { BlockType, BLOCKS, isTransparent } from './world/BlockRegistry'
  
  console.log(BLOCKS.get(BlockType.GRASS)) 
  // Expected: { id: 1, name: 'Grass', hardness: 0.6, ... }
  
  console.log(isTransparent(BlockType.WATER)) // Expected: true
  console.log(isTransparent(BlockType.STONE)) // Expected: false
  ```

  **Commit**: YES
  - Message: `feat(world): add BlockRegistry with type definitions`
  - Files: `src/world/BlockRegistry.ts, src/types.ts`

---

### Wave 2: Core Engine

---

- [ ] 4. Core Renderer Setup

  **What to do**:
  - Create src/core/Renderer.ts class
  - Setup WebGLRenderer with antialiasing, proper pixel ratio
  - Create PerspectiveCamera (FOV 75, near 0.1, far 1000)
  - Create Scene with sky-blue background
  - Add HemisphereLight (sky/ground colors)
  - Add DirectionalLight (sun) with shadow mapping enabled
  - Implement resize handler for responsive canvas
  - Implement render() method
  - Export camera and scene references for other systems

  **Must NOT do**:
  - Don't implement post-processing yet
  - Don't add fog yet (will be part of day/night)

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 3D graphics setup, Three.js configuration
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 5, 6)
  - **Blocks**: Tasks 11, 12
  - **Blocked By**: Task 1

  **References**:
  - Three.js Renderer docs: https://threejs.org/docs/#api/en/renderers/WebGLRenderer
  - Research: Shadow mapping for directional light

  **Acceptance Criteria**:
  ```
  1. Run: bun run dev
  2. Open browser
  3. Verify: Sky-blue background visible
  4. Verify: Window resize updates canvas properly
  5. Console: No WebGL errors or warnings
  6. Add test cube to scene - verify lighting affects it (shadows work)
  ```

  **Commit**: YES
  - Message: `feat(core): add Renderer with lighting and shadows`
  - Files: `src/core/Renderer.ts, src/main.ts`

---

- [ ] 5. Asset Loader System

  **What to do**:
  - Create src/core/AssetLoader.ts class
  - Use THREE.TextureLoader for textures
  - Implement loadTexture(path): Promise<THREE.Texture>
  - Implement loadTextureAtlas(path): Promise<THREE.Texture> with nearest filtering (pixelated look)
  - Set texture.magFilter = THREE.NearestFilter for pixel art style
  - Set texture.minFilter = THREE.NearestFilter
  - Add loading progress tracking
  - Preload all required textures on game start

  **Must NOT do**:
  - Don't add model loading (GLTF) yet
  - Don't implement complex caching

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple async loading pattern
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 4, 6)
  - **Blocks**: Task 10
  - **Blocked By**: Task 1

  **References**:
  - Three.js TextureLoader: https://threejs.org/docs/#api/en/loaders/TextureLoader
  - NearestFilter for pixel art: prevents blurring

  **Acceptance Criteria**:
  ```
  1. Run: bun run dev
  2. Load texture atlas in main.ts
  3. Apply to test cube
  4. Verify: Texture appears pixelated (not blurry)
  5. Verify: Loading promise resolves correctly
  6. Console: "Texture loaded" log message
  ```

  **Commit**: YES
  - Message: `feat(core): add AssetLoader with texture atlas support`
  - Files: `src/core/AssetLoader.ts`

---

- [ ] 6. Input Manager

  **What to do**:
  - Create src/core/InputManager.ts class
  - Track keyboard state: Map<string, boolean> for pressed keys
  - Track mouse state: position, delta, buttons
  - Implement Pointer Lock API integration
  - Add event listeners: keydown, keyup, mousemove, mousedown, mouseup
  - Implement isKeyDown(key), isKeyPressed(key) (single frame), getMouseDelta()
  - Add requestPointerLock() and exitPointerLock() methods
  - Reset mouse delta each frame after reading

  **Must NOT do**:
  - Don't add gamepad support
  - Don't add touch controls

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard DOM event handling
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 4, 5)
  - **Blocks**: Task 17
  - **Blocked By**: Task 1

  **References**:
  - Pointer Lock API: https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API
  - Research: PointerLockControls pattern from Three.js

  **Acceptance Criteria**:
  ```
  1. Run: bun run dev
  2. Click canvas to activate pointer lock
  3. Verify: Mouse cursor disappears (locked)
  4. Press ESC - cursor reappears
  5. Console log key presses: isKeyDown('KeyW') returns true when W held
  6. Console log mouse delta: Non-zero values when moving mouse
  ```

  **Commit**: YES
  - Message: `feat(core): add InputManager with pointer lock support`
  - Files: `src/core/InputManager.ts`

---

### Wave 3: World Foundation

---

- [ ] 7. Chunk Data Structure

  **What to do**:
  - Create src/world/Chunk.ts class
  - Store chunk position (chunkX, chunkZ)
  - Store blocks as Uint8Array (16 * 256 * 16 = 65536 bytes)
  - Implement getBlock(localX, y, localZ): BlockType
  - Implement setBlock(localX, y, localZ, blockType): void
  - Implement getBlockIndex(x, y, z): number helper
  - Add dirty flag for mesh rebuild tracking
  - Add mesh reference (THREE.Mesh | null)
  - Constants: CHUNK_SIZE = 16, CHUNK_HEIGHT = 256

  **Must NOT do**:
  - Don't implement mesh generation here (separate task)
  - Don't implement serialization yet

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Data structure definition
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 8, 9, 10)
  - **Blocks**: Tasks 11, 12
  - **Blocked By**: Task 3

  **References**:
  - Research: Uint8Array for compact block storage
  - Index formula: x + z * 16 + y * 16 * 16

  **Acceptance Criteria**:
  ```typescript
  const chunk = new Chunk(0, 0)
  chunk.setBlock(5, 64, 5, BlockType.STONE)
  console.log(chunk.getBlock(5, 64, 5)) // Expected: BlockType.STONE
  console.log(chunk.getBlock(0, 0, 0))  // Expected: BlockType.AIR (0)
  ```

  **Commit**: YES
  - Message: `feat(world): add Chunk data structure`
  - Files: `src/world/Chunk.ts`

---

- [ ] 8. Terrain Generator with Simplex Noise

  **What to do**:
  - Create src/world/TerrainGenerator.ts class
  - Initialize simplex-noise with alea seed: createNoise2D(alea(seed))
  - Implement FBM (Fractal Brownian Motion) with 6 octaves:
    - Octaves: 6, Persistence: 0.5, Lacunarity: 2.0
  - Implement getHeight(worldX, worldZ): number (0-128 range)
  - Apply elevation redistribution: Math.pow(elevation, 1.5)
  - Sea level constant: 64
  - Implement getTerrainBlock(worldX, y, worldZ, surfaceHeight, biome): BlockType
    - Surface: grass/sand/snow based on biome
    - Below surface: 3-4 blocks of dirt
    - Below dirt: stone
    - Below 5: bedrock

  **Must NOT do**:
  - Don't implement biome blending yet (sharp boundaries OK)
  - Don't add ore generation here (separate task)

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: Algorithm implementation, noise mathematics
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 7, 9, 10)
  - **Blocks**: Tasks 12, 13, 14
  - **Blocked By**: Task 3

  **References**:
  - simplex-noise usage: `createNoise2D(alea('seed'))(x/scale, z/scale)`
  - Research FBM pattern from librarian agent
  - Red Blob Games terrain article

  **Acceptance Criteria**:
  ```typescript
  const terrain = new TerrainGenerator('test-seed')
  const h1 = terrain.getHeight(0, 0)
  const h2 = terrain.getHeight(100, 100)
  console.log(h1, h2) // Expected: Different values between 30-100
  
  // Same seed = same terrain
  const terrain2 = new TerrainGenerator('test-seed')
  console.log(terrain.getHeight(50, 50) === terrain2.getHeight(50, 50)) // true
  ```

  **Commit**: YES
  - Message: `feat(world): add TerrainGenerator with FBM noise`
  - Files: `src/world/TerrainGenerator.ts`

---

- [ ] 9. Biome Generator

  **What to do**:
  - Create src/world/BiomeGenerator.ts class
  - Define Biome enum: PLAINS, FOREST, DESERT, MOUNTAINS, OCEAN
  - Create separate noise for temperature and moisture (different seeds)
  - Implement getBiome(worldX, worldZ): Biome using Whittaker-style classification:
    - Low elevation (<0.3) + any moisture = OCEAN
    - Low moisture (<0.3) = DESERT
    - High elevation (>0.7) = MOUNTAINS  
    - High moisture (>0.6) = FOREST
    - Default = PLAINS
  - Implement getBiomeProperties(biome): { surfaceBlock, treeFrequency, mobTypes }

  **Must NOT do**:
  - Don't implement biome blending
  - Don't add more than 5 biomes

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Straightforward classification logic
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 7, 8, 10)
  - **Blocks**: Task 14
  - **Blocked By**: Task 3

  **References**:
  - Research: Temperature + moisture biome selection
  - Whittaker biome diagram

  **Acceptance Criteria**:
  ```typescript
  const biomes = new BiomeGenerator('test-seed')
  // Check various positions return valid biomes
  const b1 = biomes.getBiome(0, 0)
  const b2 = biomes.getBiome(1000, 1000)
  console.log(Biome[b1], Biome[b2]) // Expected: Valid biome names
  
  // Verify biome distribution across large area (should see multiple biomes)
  ```

  **Commit**: YES
  - Message: `feat(world): add BiomeGenerator with 5 biomes`
  - Files: `src/world/BiomeGenerator.ts`

---

- [ ] 10. Texture Atlas UV Mapping

  **What to do**:
  - Create src/world/TextureAtlas.ts class
  - Define texture atlas dimensions (16x16 tiles in 256x256 image)
  - Calculate tile size: 1/16 = 0.0625
  - Implement getUVs(blockType, face): { u1, v1, u2, v2 }
  - Handle different textures per face (grass: top=grass, side=grass_side, bottom=dirt)
  - Create shared MeshLambertMaterial with texture atlas
  - Set material.map to loaded texture with NearestFilter

  **Must NOT do**:
  - Don't implement animated textures
  - Don't add normal mapping

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: UV coordinate calculation, texture mapping
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 7, 8, 9)
  - **Blocks**: Task 11
  - **Blocked By**: Tasks 2, 5

  **References**:
  - Atlas layout from Task 2
  - UV formula: u = (tileX * tileSize), v = 1 - ((tileY + 1) * tileSize)

  **Acceptance Criteria**:
  ```typescript
  const atlas = new TextureAtlas(loadedTexture)
  const uvs = atlas.getUVs(BlockType.GRASS, 'top')
  console.log(uvs) // Expected: { u1: 0, v1: 0.9375, u2: 0.0625, v2: 1 } or similar
  
  // Visual test: Apply to cube, verify correct texture region displayed
  ```

  **Commit**: YES
  - Message: `feat(world): add TextureAtlas with UV mapping`
  - Files: `src/world/TextureAtlas.ts`

---

### Wave 4: World Rendering

---

- [ ] 11. Chunk Mesh Builder with Face Culling

  **What to do**:
  - Create src/world/ChunkMeshBuilder.ts class
  - Implement VoxelWorld face culling pattern from Three.js docs
  - For each solid block, check 6 neighbors - only add face if neighbor is air/transparent
  - Build BufferGeometry with positions, normals, uvs, indices arrays
  - Use TextureAtlas for UV coordinates per block type per face
  - Implement buildMesh(chunk, getNeighborBlock): THREE.Mesh
  - getNeighborBlock callback handles cross-chunk lookups
  - Add vertex colors for ambient occlusion (optional, can skip initially)

  **Must NOT do**:
  - Don't implement greedy meshing (optimization for later)
  - Don't add ambient occlusion in first pass

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Complex geometry generation, 3D graphics
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 13, 14)
  - **Blocks**: Task 12
  - **Blocked By**: Tasks 4, 7, 10

  **References**:
  - Three.js VoxelWorld tutorial (from research)
  - Face definitions with corners and normals
  - BufferGeometry construction pattern

  **Acceptance Criteria**:
  ```
  1. Create test chunk filled with stone
  2. Build mesh with ChunkMeshBuilder
  3. Add mesh to scene
  4. Verify: Only outer faces visible (6 faces for solid cube)
  5. Set some blocks to AIR - verify internal faces now render
  6. Verify: Correct textures applied to each block type
  ```

  **Commit**: YES
  - Message: `feat(world): add ChunkMeshBuilder with face culling`
  - Files: `src/world/ChunkMeshBuilder.ts`

---

- [ ] 12. World Manager

  **What to do**:
  - Create src/world/World.ts class
  - Store chunks in Map<string, Chunk> with key "x,z"
  - Implement getChunk(chunkX, chunkZ): Chunk | undefined
  - Implement generateChunk(chunkX, chunkZ): Chunk using TerrainGenerator + BiomeGenerator
  - Implement getBlock(worldX, y, worldZ): BlockType (converts to chunk coords)
  - Implement setBlock(worldX, y, worldZ, blockType): void (marks chunk dirty)
  - Implement update(playerPos): void - generates/unloads chunks based on render distance
  - Render distance: 8 chunks
  - Unload chunks beyond render distance + 2

  **Must NOT do**:
  - Don't implement chunk saving/loading
  - Don't use Web Workers yet (synchronous generation OK for now)

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: Complex state management, coordinate systems
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: NO (critical path)
  - **Parallel Group**: Sequential after Task 11
  - **Blocks**: Tasks 15-20
  - **Blocked By**: Tasks 4, 7, 8, 11

  **References**:
  - Research: Chunk-based lazy loading pattern
  - Coordinate conversion: worldX >> 4 = chunkX

  **Acceptance Criteria**:
  ```
  1. Run: bun run dev
  2. Create World instance
  3. Call update() with player at (0, 64, 0)
  4. Verify: Chunks generated in 8-chunk radius
  5. Verify: Terrain visible with varying heights
  6. Move player 100 blocks - verify new chunks generate
  7. Verify: Old chunks beyond render distance removed
  ```

  **Commit**: YES
  - Message: `feat(world): add World manager with chunk loading`
  - Files: `src/world/World.ts`

---

- [ ] 13. Cave Generator

  **What to do**:
  - Create src/world/CaveGenerator.ts class
  - Use 3D simplex noise: createNoise3D(alea(seed + '-caves'))
  - Implement isCave(worldX, y, worldZ): boolean
    - Sample noise at x/50, y/50, z/50 scale
    - Threshold: > 0.3 = cave
    - Only below y=50
    - Never carve bedrock (y < 5)
  - Integrate into World.generateChunk() - carve caves after terrain

  **Must NOT do**:
  - Don't implement Perlin worms (simpler 3D noise sufficient)
  - Don't create lava in caves

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple 3D noise application
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 11, 14)
  - **Blocks**: Task 12 integration
  - **Blocked By**: Task 8

  **References**:
  - Research: 3D noise carving pattern

  **Acceptance Criteria**:
  ```
  1. Generate terrain with caves enabled
  2. Walk around underground (fly mode for testing)
  3. Verify: Cave systems exist underground
  4. Verify: Caves don't breach surface (mostly)
  5. Verify: Bedrock layer intact at y<5
  ```

  **Commit**: YES
  - Message: `feat(world): add CaveGenerator with 3D noise`
  - Files: `src/world/CaveGenerator.ts`

---

- [ ] 14. Structure Generator (Trees, Ores, Plants)

  **What to do**:
  - Create src/world/StructureGenerator.ts class
  - Implement tree generation:
    - Use noise for tree placement (local maxima method)
    - Tree structure: trunk (3-5 wood) + leaves (3x3x2 canopy)
    - Only in FOREST and PLAINS biomes
  - Implement ore generation:
    - Coal: y < 128, density 1%
    - Iron: y < 64, density 0.7%
    - Gold: y < 32, density 0.3%
    - Diamond: y < 16, density 0.1%
    - Use 3D noise threshold for ore veins
  - Integrate into chunk generation after terrain + caves

  **Must NOT do**:
  - Don't add structures (villages, dungeons)
  - Don't add flowers/tall grass (keep simple)

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: Multiple procedural systems, spatial algorithms
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 11, 13)
  - **Blocks**: Task 12 integration
  - **Blocked By**: Tasks 8, 9

  **References**:
  - Research: Blue noise for tree placement
  - Ore generation with 3D noise thresholds

  **Acceptance Criteria**:
  ```
  1. Generate world
  2. Verify: Trees appear in forest/plains (not desert)
  3. Verify: Tree structure is correct (trunk + leaves)
  4. Mine underground - verify ores appear
  5. Verify: Diamond only below y=16
  6. Verify: Coal common, diamond rare
  ```

  **Commit**: YES
  - Message: `feat(world): add StructureGenerator for trees and ores`
  - Files: `src/world/StructureGenerator.ts`

---

### Wave 5: Player System

---

- [ ] 15. Physics System

  **What to do**:
  - Create src/entities/Physics.ts class
  - Define AABB (Axis-Aligned Bounding Box) class with min/max vectors
  - Implement AABB vs AABB collision detection
  - Implement AABB vs World collision (check blocks player overlaps)
  - Implement resolveCollision(aabb, velocity, world): { position, grounded }
    - Check each axis separately
    - Push out of solid blocks
    - Determine if grounded (block below feet)
  - Gravity constant: -25 (units per second squared)
  - Terminal velocity: -50

  **Must NOT do**:
  - Don't implement swept collision (discrete OK)
  - Don't add physics to entities yet (player only)

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: Physics calculations, collision math
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 5 (with Task 18)
  - **Blocks**: Tasks 16, 17
  - **Blocked By**: Task 12

  **References**:
  - Research: AABB collision detection
  - Three.js Box3 for AABB

  **Acceptance Criteria**:
  ```
  1. Create test AABB at player position
  2. Apply gravity each frame
  3. Verify: Player falls and lands on terrain
  4. Walk into wall - verify player stops (doesn't pass through)
  5. Jump - verify player rises then falls
  6. Stand on edge - verify grounded state updates correctly
  ```

  **Commit**: YES
  - Message: `feat(entities): add Physics with AABB collision`
  - Files: `src/entities/Physics.ts`

---

- [ ] 16. Player Entity

  **What to do**:
  - Create src/entities/Player.ts class
  - Store position (Vector3), velocity (Vector3), rotation (Euler)
  - Player hitbox: 0.6 wide, 1.8 tall, 0.6 deep
  - Camera at eye level: position.y + 1.6
  - Store health (max 20), hunger (max 20), saturation
  - Implement takeDamage(amount): void
  - Implement heal(amount): void
  - Implement updateHunger(delta): void (decrease over time)
  - Store selectedHotbarSlot (0-8)

  **Must NOT do**:
  - Don't implement inventory here (separate system)
  - Don't add experience/levels

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple state container class
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 5 (with Tasks 18, 19, 20)
  - **Blocks**: Tasks 17, 23
  - **Blocked By**: Task 15

  **References**:
  - Minecraft player dimensions: 0.6 x 1.8 x 0.6 blocks

  **Acceptance Criteria**:
  ```typescript
  const player = new Player()
  player.position.set(0, 64, 0)
  console.log(player.health) // 20
  player.takeDamage(5)
  console.log(player.health) // 15
  console.log(player.getAABB()) // Valid AABB around position
  ```

  **Commit**: YES
  - Message: `feat(entities): add Player entity class`
  - Files: `src/entities/Player.ts`

---

- [ ] 17. Player Controller

  **What to do**:
  - Create src/entities/PlayerController.ts class
  - Integrate InputManager for keyboard/mouse input
  - Implement camera rotation from mouse movement (pitch clamped ±89°)
  - Implement WASD movement relative to camera facing
  - Walking speed: 4.3 blocks/sec, Sprint (Shift): 5.6 blocks/sec
  - Implement jumping: initial velocity 8 when grounded, Space key
  - Apply gravity via Physics system
  - Update camera position to player eye level each frame
  - Handle pointer lock activation on click

  **Must NOT do**:
  - Don't implement flying/creative mode yet
  - Don't add swimming (basic water collision OK)

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Camera math, input handling, 3D movement
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: NO (depends on multiple systems)
  - **Parallel Group**: Sequential
  - **Blocks**: Tasks 21-27
  - **Blocked By**: Tasks 6, 15, 16

  **References**:
  - Research: PointerLockControls movement pattern
  - Minecraft movement speeds

  **Acceptance Criteria**:
  ```
  1. Run: bun run dev
  2. Click to activate pointer lock
  3. Move mouse - camera rotates smoothly
  4. WASD - player moves in camera direction
  5. Space - player jumps
  6. Hold Shift while moving - moves faster
  7. Walk into wall - stops correctly
  8. Walk off cliff - falls with gravity
  ```

  **Commit**: YES
  - Message: `feat(entities): add PlayerController with movement`
  - Files: `src/entities/PlayerController.ts`

---

- [ ] 18. Raycast Block Picker

  **What to do**:
  - Create src/interaction/RaycastPicker.ts class
  - Use THREE.Raycaster from camera position in camera direction
  - Implement custom voxel ray traversal (DDA algorithm) for precision
  - Max range: 5 blocks
  - Return: { hit: boolean, blockPos: Vec3, faceNormal: Vec3, distance: number }
  - faceNormal indicates which face was hit (for block placement)
  - Implement getTargetBlock(): returns block player is looking at
  - Add visual highlight (wireframe cube) on targeted block

  **Must NOT do**:
  - Don't implement entity picking (blocks only)
  - Don't add block outline shader (simple wireframe OK)

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: Voxel ray traversal algorithm
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 5 (with Tasks 15, 16)
  - **Blocks**: Tasks 19, 20
  - **Blocked By**: Task 12

  **References**:
  - Research: DDA voxel traversal algorithm
  - "A Fast Voxel Traversal Algorithm" by Amanatides & Woo

  **Acceptance Criteria**:
  ```
  1. Run game
  2. Look at blocks - wireframe highlight appears on targeted block
  3. Move mouse - highlight follows look direction
  4. Look at sky (no block) - no highlight
  5. Verify: Returns correct block position and face normal
  ```

  **Commit**: YES
  - Message: `feat(interaction): add RaycastPicker with block targeting`
  - Files: `src/interaction/RaycastPicker.ts`

---

- [ ] 19. Block Breaker

  **What to do**:
  - Create src/interaction/BlockBreaker.ts class
  - Track currently breaking block position
  - Track break progress (0-1) based on block hardness
  - Left mouse held = increase progress based on delta time
  - Different blocks have different hardness (from BlockRegistry)
  - Tool bonus: correct tool breaks faster (future enhancement hook)
  - When progress reaches 1: remove block, add to inventory, play sound
  - Reset progress if player looks away or releases mouse
  - Add breaking animation (crack texture overlay or particles - simple version)

  **Must NOT do**:
  - Don't implement tool requirements yet (any block breakable by hand)
  - Don't add silk touch/fortune mechanics

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Timer/progress system
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 5 (with Task 20)
  - **Blocks**: Task 24
  - **Blocked By**: Task 18

  **References**:
  - BlockRegistry hardness values

  **Acceptance Criteria**:
  ```
  1. Target a block
  2. Hold left mouse button
  3. Verify: Breaking progress indicator visible
  4. Hold until complete - block disappears
  5. Look away mid-break - progress resets
  6. Different blocks take different times (dirt fast, stone slow)
  ```

  **Commit**: YES
  - Message: `feat(interaction): add BlockBreaker with progress`
  - Files: `src/interaction/BlockBreaker.ts`

---

- [ ] 20. Block Placer

  **What to do**:
  - Create src/interaction/BlockPlacer.ts class
  - Right click = place block from selected hotbar slot
  - Place position = targeted block position + face normal
  - Check placement collision: don't place if overlaps player AABB
  - Check: must have block in selected slot
  - Remove one item from inventory on placement
  - Play placement sound
  - Mark chunk as dirty for mesh rebuild

  **Must NOT do**:
  - Don't implement block rotation (chests, furnaces)
  - Don't add special placement rules (torches on walls)

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple placement logic
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 5 (with Task 19)
  - **Blocks**: Task 24
  - **Blocked By**: Task 18

  **References**:
  - Face normal from RaycastPicker

  **Acceptance Criteria**:
  ```
  1. Have blocks in hotbar
  2. Right click on existing block
  3. Verify: New block placed adjacent to clicked face
  4. Verify: Can't place block inside player
  5. Verify: Item count decreases in hotbar
  6. Place on all 6 faces of a block - all work correctly
  ```

  **Commit**: YES
  - Message: `feat(interaction): add BlockPlacer`
  - Files: `src/interaction/BlockPlacer.ts`

---

### Wave 6: Game Systems

---

- [ ] 21. Day/Night Cycle

  **What to do**:
  - Create src/systems/DayNightCycle.ts class
  - Track time of day: 0-24000 ticks (20 min real time = full day)
  - Day: 0-12000, Night: 12000-24000
  - Implement update(delta): advances time
  - Expose: isDay(), isNight(), getTimeOfDay(), getSunAngle()
  - Calculate sun position on circular arc (East to West)
  - Store moon position (opposite of sun)

  **Must NOT do**:
  - Don't implement sleeping to skip night
  - Don't add weather tied to time

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple time tracking
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 6 (with Tasks 22-27)
  - **Blocks**: Tasks 22, 32
  - **Blocked By**: Task 17

  **References**:
  - Minecraft day/night: 20 real minutes per cycle
  - Research: Sun angle calculation

  **Acceptance Criteria**:
  ```
  1. Run game
  2. Watch time progress
  3. Verify: After ~10 minutes, day becomes night
  4. Verify: getSunAngle() changes smoothly
  5. Console.log time every second - verify progression
  ```

  **Commit**: YES
  - Message: `feat(systems): add DayNightCycle time tracking`
  - Files: `src/systems/DayNightCycle.ts`

---

- [ ] 22. Lighting System

  **What to do**:
  - Create src/systems/LightingSystem.ts class
  - Update DirectionalLight position based on DayNightCycle sun angle
  - Adjust light intensity: 1.0 at noon, 0.0 at midnight
  - Adjust ambient light: brighter during day, dim blue at night
  - Update scene background color (sky): blue day, dark blue/black night
  - Add fog that matches sky color
  - Sunrise/sunset color transitions (orange tints)

  **Must NOT do**:
  - Don't implement block-based lighting (torch light propagation)
  - Don't add point lights for torches yet

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Lighting math, color transitions
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 6 (with Tasks 21, 23-27)
  - **Blocks**: None
  - **Blocked By**: Task 21

  **References**:
  - Research: Day/night lighting implementation

  **Acceptance Criteria**:
  ```
  1. Run game
  2. Observe day: bright sun, blue sky, strong shadows
  3. Wait for night: dark, moonlight, dim ambient
  4. Observe sunrise/sunset: orange sky tints
  5. Fog matches sky color throughout cycle
  ```

  **Commit**: YES
  - Message: `feat(systems): add LightingSystem with day/night`
  - Files: `src/systems/LightingSystem.ts`

---

- [ ] 23. Survival System (Health, Hunger, Fall Damage)

  **What to do**:
  - Create src/systems/SurvivalSystem.ts class
  - Health: 20 points (10 hearts), regenerates when hunger > 18
  - Hunger: 20 points (10 drumsticks), decreases over time and with actions
  - Saturation: hidden value, depletes before hunger
  - Fall damage: 1 damage per block fallen > 3 blocks
  - Implement update(player, delta): void
    - Decrease hunger slowly (1 point per 80 seconds)
    - If hunger < 1: take starvation damage
    - If hunger > 18: regenerate health
  - Implement calculateFallDamage(fallDistance): number
  - Death handling: respawn at spawn point

  **Must NOT do**:
  - Don't implement food eating yet (will be part of inventory)
  - Don't add hardcore mode

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple stat management
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 6 (with Tasks 21, 22, 24-27)
  - **Blocks**: None
  - **Blocked By**: Task 16

  **References**:
  - Minecraft wiki for exact values

  **Acceptance Criteria**:
  ```
  1. Run game
  2. Observe hunger bar slowly decreases
  3. Jump off cliff (>3 blocks) - take damage
  4. Fall 10 blocks - take ~7 damage
  5. When hunger low - health stops regenerating
  6. When hunger depletes - take starvation damage
  ```

  **Commit**: YES
  - Message: `feat(systems): add SurvivalSystem with health/hunger`
  - Files: `src/systems/SurvivalSystem.ts`

---

- [ ] 24. Inventory System

  **What to do**:
  - Create src/inventory/Inventory.ts class
  - 36 slots total: 9 hotbar + 27 main inventory
  - Create src/inventory/ItemStack.ts: { itemId, count, maxStack }
  - Implement addItem(itemId, count): boolean - with auto-stacking
  - Implement removeItem(slot, count): ItemStack | null
  - Implement moveItem(fromSlot, toSlot): void
  - Implement swapItems(slot1, slot2): void
  - Max stack size: 64 for most items, 1 for tools
  - Link to player.inventory

  **Must NOT do**:
  - Don't implement durability yet
  - Don't add armor slots

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Data structure management
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 6 (with Tasks 21-23, 25-27)
  - **Blocks**: Tasks 43, 44
  - **Blocked By**: Tasks 19, 20

  **References**:
  - Research: Inventory stacking pattern

  **Acceptance Criteria**:
  ```typescript
  const inv = new Inventory()
  inv.addItem('stone', 32)
  inv.addItem('stone', 40) // Should split: 64 in slot 0, 8 in slot 1
  console.log(inv.getSlot(0)) // { itemId: 'stone', count: 64 }
  console.log(inv.getSlot(1)) // { itemId: 'stone', count: 8 }
  ```

  **Commit**: YES
  - Message: `feat(inventory): add Inventory with stacking`
  - Files: `src/inventory/Inventory.ts, src/inventory/ItemStack.ts`

---

- [ ] 25. Item Registry

  **What to do**:
  - Create src/inventory/ItemRegistry.ts
  - Define ItemType: BLOCK, TOOL, FOOD, MATERIAL
  - Define ItemProperties: { id, name, type, maxStack, blockId?, toolType?, foodValue? }
  - Register all block items (same ID as block for simplicity)
  - Register tools: wooden/stone/iron/diamond pickaxe, axe, shovel, sword
  - Register food items: raw/cooked beef, porkchop, chicken, bread
  - Helper: getItemProperties(itemId): ItemProperties

  **Must NOT do**:
  - Don't add durability values yet
  - Don't add enchantability

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Data definitions
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 6 (with Tasks 21-24, 26, 27)
  - **Blocks**: Tasks 26, 27
  - **Blocked By**: Task 3

  **References**:
  - Minecraft item IDs

  **Acceptance Criteria**:
  ```typescript
  const props = getItemProperties('diamond_pickaxe')
  console.log(props) // { type: 'TOOL', maxStack: 1, ... }
  
  const stoneProps = getItemProperties('stone')
  console.log(stoneProps.maxStack) // 64
  ```

  **Commit**: YES
  - Message: `feat(inventory): add ItemRegistry`
  - Files: `src/inventory/ItemRegistry.ts`

---

- [ ] 26. Crafting System

  **What to do**:
  - Create src/inventory/CraftingSystem.ts class
  - Support 2x2 (player inventory) and 3x3 (crafting table) grids
  - Implement matchRecipe(grid): Recipe | null
    - Check shaped recipes (pattern must match exactly)
    - Check shapeless recipes (ingredients match regardless of position)
  - Implement craft(recipe, grid): ItemStack - consumes ingredients, returns result
  - Grid represented as 2D array of itemIds (null for empty)

  **Must NOT do**:
  - Don't implement furnace smelting
  - Don't add recipe book UI

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: Pattern matching algorithm
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 6 (with Tasks 21-25, 27)
  - **Blocks**: Task 44
  - **Blocked By**: Task 25

  **References**:
  - Research: Shaped/shapeless crafting patterns

  **Acceptance Criteria**:
  ```typescript
  const crafting = new CraftingSystem()
  const grid = [
    ['wood', 'wood'],
    ['wood', 'wood']
  ]
  const recipe = crafting.matchRecipe(grid)
  console.log(recipe) // Crafting table recipe
  
  const result = crafting.craft(recipe, grid)
  console.log(result) // { itemId: 'crafting_table', count: 1 }
  ```

  **Commit**: YES
  - Message: `feat(inventory): add CraftingSystem with pattern matching`
  - Files: `src/inventory/CraftingSystem.ts`

---

- [ ] 27. Recipe Registry

  **What to do**:
  - Create src/inventory/RecipeRegistry.ts
  - Define Recipe interface: { id, pattern, result, shapeless? }
  - Register essential recipes:
    - Planks (1 log = 4 planks) - shapeless
    - Sticks (2 planks vertical = 4 sticks)
    - Crafting table (4 planks square = 1 table)
    - Wooden tools (sticks + planks pattern)
    - Stone tools (sticks + cobblestone pattern)
    - Iron tools (sticks + iron ingot pattern)
    - Diamond tools (sticks + diamond pattern)
    - Furnace (8 cobblestone ring) - placeholder, no smelting
    - Torch (coal + stick = 4 torches)
  - At least 20 recipes total

  **Must NOT do**:
  - Don't add complex recipes (potions, enchanting table)
  - Don't implement recipe unlocking

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Data entry
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 6 (with Tasks 21-26)
  - **Blocks**: Task 44
  - **Blocked By**: Tasks 25, 26

  **References**:
  - Minecraft wiki crafting recipes

  **Acceptance Criteria**:
  ```
  1. Verify: All 20+ recipes registered
  2. Test wooden pickaxe recipe in CraftingSystem
  3. Test shapeless recipes (planks from log)
  4. Verify: Results have correct counts
  ```

  **Commit**: YES
  - Message: `feat(inventory): add RecipeRegistry with 20+ recipes`
  - Files: `src/inventory/RecipeRegistry.ts`

---

### Wave 7: Mobs

---

- [ ] 28. Base Mob Class

  **What to do**:
  - Create src/entities/mobs/Mob.ts base class extending Entity
  - Properties: health, maxHealth, position, velocity, rotation
  - Hitbox dimensions (varies by mob type)
  - Implement takeDamage(amount, source): void with knockback
  - Implement die(): void - spawn drops, play sound, remove from world
  - Implement update(delta, world): void - base movement/physics
  - Store drops array: [{ itemId, count, chance }]
  - Create simple 3D mesh (colored boxes as placeholder)

  **Must NOT do**:
  - Don't implement complex animations
  - Don't add mob sounds yet (separate task)

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 3D entity with physics
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 7 (with Tasks 29, 30, 31)
  - **Blocks**: Tasks 33-40
  - **Blocked By**: Tasks 15, 23

  **References**:
  - Research: Entity class pattern

  **Acceptance Criteria**:
  ```
  1. Create test mob instance
  2. Add to scene - visible as colored boxes
  3. Apply damage - health decreases
  4. Kill mob - drops spawn, mob removed
  5. Mob affected by gravity (doesn't float)
  ```

  **Commit**: YES
  - Message: `feat(entities): add base Mob class`
  - Files: `src/entities/mobs/Mob.ts`

---

- [ ] 29. AI Controller

  **What to do**:
  - Create src/entities/mobs/ai/AIController.ts class
  - Implement state machine: IDLE, WANDERING, TARGETING, ATTACKING, FLEEING
  - IDLE: stand still, occasional random look
  - WANDERING: pick random nearby point, walk to it
  - TARGETING: move toward target (player for hostile, or flee for passive)
  - ATTACKING: within range, deal damage on cooldown
  - Implement update(mob, world, player): void
  - Detection range: 16 blocks for hostile mobs
  - Attack range: 2 blocks for melee

  **Must NOT do**:
  - Don't implement complex behaviors (creeper explosion pattern)
  - Don't add mob-to-mob interaction

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: State machine AI design
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 7 (with Tasks 28, 30, 31)
  - **Blocks**: Tasks 33-40
  - **Blocked By**: Task 17

  **References**:
  - Research: Behavior state machine pattern

  **Acceptance Criteria**:
  ```
  1. Create mob with AI
  2. Observe IDLE - mob stands still
  3. Wait - mob starts WANDERING randomly
  4. Approach hostile mob - it targets player
  5. Get close - mob attacks
  ```

  **Commit**: YES
  - Message: `feat(entities): add AIController state machine`
  - Files: `src/entities/mobs/ai/AIController.ts`

---

- [ ] 30. A* Pathfinding

  **What to do**:
  - Create src/entities/mobs/ai/Pathfinding.ts class
  - Implement A* algorithm on voxel grid
  - Node: { x, y, z, g, h, f, parent }
  - Walkable check: current block air, block below solid, 2-block headroom
  - Heuristic: Manhattan distance
  - Max search distance: 32 blocks (performance limit)
  - Return path as array of Vec3 waypoints
  - Path smoothing: skip intermediate waypoints in straight lines

  **Must NOT do**:
  - Don't implement jumping in paths (walk-only)
  - Don't add water pathfinding

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: A* algorithm implementation
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 7 (with Tasks 28, 29, 31)
  - **Blocks**: Tasks 33-40
  - **Blocked By**: Task 12

  **References**:
  - Research: A* on voxel grid
  - Walkability checks for 2-block tall entities

  **Acceptance Criteria**:
  ```
  1. Create pathfinding instance
  2. Find path from (0,64,0) to (10,64,10) - returns valid path
  3. Block the direct route - path goes around
  4. Request path to unreachable location - returns null
  5. Performance: Path calculation < 50ms
  ```

  **Commit**: YES
  - Message: `feat(entities): add A* pathfinding`
  - Files: `src/entities/mobs/ai/Pathfinding.ts`

---

- [ ] 31. Combat System

  **What to do**:
  - Create src/systems/CombatSystem.ts class
  - Player attacks: left click while not targeting block
  - Attack range: 3 blocks
  - Base damage: 1 (fist), varies by weapon
  - Weapon damage: wood=4, stone=5, iron=6, diamond=7
  - Attack cooldown: 0.5 seconds
  - Knockback: push target away from attacker
  - Critical hits: extra damage when falling
  - Mob attacks: damage based on mob type
  - Invincibility frames: 0.5 seconds after taking damage

  **Must NOT do**:
  - Don't implement sweeping edge
  - Don't add shields/blocking

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Damage calculation, cooldowns
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 7 (with Tasks 28, 29, 30)
  - **Blocks**: Tasks 33-40
  - **Blocked By**: Task 17

  **References**:
  - Minecraft combat mechanics

  **Acceptance Criteria**:
  ```
  1. Attack mob with fist - deals 1 damage
  2. Attack with diamond sword - deals 7 damage
  3. Spam click - respects cooldown
  4. Get hit by mob - take damage, knockback
  5. Take rapid hits - invincibility frames prevent stacking
  ```

  **Commit**: YES
  - Message: `feat(systems): add CombatSystem`
  - Files: `src/systems/CombatSystem.ts`

---

- [ ] 32. Mob Spawner

  **What to do**:
  - Create src/systems/MobSpawner.ts class
  - Spawn passive mobs: during day, in appropriate biomes
  - Spawn hostile mobs: only at night or in dark areas
  - Spawn distance: 24-128 blocks from player
  - Max mobs: 70 hostile, 10 passive (vanilla-like caps)
  - Check spawn conditions: solid block below, air at spawn point
  - Biome-specific spawns: pigs/cows in plains, sheep in mountains
  - Track mob count, despawn far mobs (>128 blocks)

  **Must NOT do**:
  - Don't implement mob spawners (dungeon blocks)
  - Don't add spawn eggs

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Spawn logic, distance checks
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 7 (with Tasks 33-40)
  - **Blocks**: None
  - **Blocked By**: Tasks 21, 28

  **References**:
  - Minecraft mob spawning rules

  **Acceptance Criteria**:
  ```
  1. Run game during day - passive mobs spawn
  2. Wait for night - hostile mobs spawn
  3. Verify: Mobs spawn at appropriate distances
  4. Walk far away - mobs despawn
  5. Check mob caps enforced
  ```

  **Commit**: YES
  - Message: `feat(systems): add MobSpawner`
  - Files: `src/systems/MobSpawner.ts`

---

- [ ] 33-36. Passive Mobs (Pig, Cow, Sheep, Chicken)

  **What to do**:
  - Create src/entities/mobs/passive/Pig.ts
    - Health: 10, drops: raw porkchop (1-3)
    - Wanders, flees when hit
  - Create src/entities/mobs/passive/Cow.ts
    - Health: 10, drops: raw beef (1-3), leather (0-2)
    - Wanders, flees when hit
  - Create src/entities/mobs/passive/Sheep.ts
    - Health: 8, drops: wool (1), mutton (1-2)
    - Wanders, flees when hit
  - Create src/entities/mobs/passive/Chicken.ts
    - Health: 4, drops: raw chicken (1), feather (0-2)
    - Wanders, flees when hit, occasionally lays egg
  - Each has simple box-based model with distinct colors

  **Must NOT do**:
  - Don't implement breeding
  - Don't add dyeable sheep

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Similar implementations, data differences
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES (all 4 mobs together)
  - **Parallel Group**: Wave 7 (with Tasks 37-40)
  - **Blocks**: Task 51
  - **Blocked By**: Tasks 28, 29, 30, 31, 32

  **References**:
  - Mob stats from Minecraft wiki

  **Acceptance Criteria**:
  ```
  1. Each mob type spawns in world
  2. Each has distinct appearance
  3. All wander and flee when attacked
  4. Killing drops correct items
  5. Chicken occasionally produces egg
  ```

  **Commit**: YES (one commit for all 4)
  - Message: `feat(entities): add passive mobs (pig, cow, sheep, chicken)`
  - Files: `src/entities/mobs/passive/*.ts`

---

- [ ] 37-40. Hostile Mobs (Zombie, Skeleton, Creeper, Spider)

  **What to do**:
  - Create src/entities/mobs/hostile/Zombie.ts
    - Health: 20, damage: 3-4
    - Chases player, melee attack
    - Drops: rotten flesh (0-2)
    - Burns in sunlight
  - Create src/entities/mobs/hostile/Skeleton.ts
    - Health: 20, damage: 2-5 (ranged)
    - Shoots arrows at player (projectile system needed)
    - Drops: bones (0-2), arrows (0-2)
    - Burns in sunlight
  - Create src/entities/mobs/hostile/Creeper.ts
    - Health: 20
    - Chases player, explodes when close (1.5s fuse)
    - Explosion damages blocks and player
    - Drops: gunpowder (0-2)
  - Create src/entities/mobs/hostile/Spider.ts
    - Health: 16, damage: 2-3
    - Neutral during day, hostile at night
    - Can climb (simplified: ignore for now)
    - Drops: string (0-2), spider eye (0-1)

  **Must NOT do**:
  - Don't implement spider climbing
  - Don't add spider jockeys

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: More complex behaviors (explosions, projectiles)
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES (all 4 mobs together)
  - **Parallel Group**: Wave 7 (with Tasks 33-36)
  - **Blocks**: Task 51
  - **Blocked By**: Tasks 28, 29, 30, 31, 32

  **References**:
  - Mob stats and behaviors from Minecraft wiki

  **Acceptance Criteria**:
  ```
  1. Zombies chase and attack player, burn in sun
  2. Skeletons shoot arrows at player, burn in sun
  3. Creepers approach and explode (damages blocks)
  4. Spiders passive during day, hostile at night
  5. All drop correct items on death
  ```

  **Commit**: YES (one commit for all 4)
  - Message: `feat(entities): add hostile mobs (zombie, skeleton, creeper, spider)`
  - Files: `src/entities/mobs/hostile/*.ts`

---

### Wave 8: UI & Polish

---

- [ ] 41. UI Manager

  **What to do**:
  - Create src/ui/UIManager.ts class
  - Manage UI state: PLAYING, INVENTORY, CRAFTING, PAUSED
  - Create overlay div containers for each UI layer
  - Implement showUI(screen): void, hideUI(screen): void
  - Handle ESC key to toggle pause
  - Handle E key to toggle inventory
  - Prevent game input when UI is open
  - CSS styling for UI containers

  **Must NOT do**:
  - Don't use React or other frameworks (vanilla DOM)
  - Don't add settings menu

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: DOM management, CSS styling
  - **Skills**: [`frontend-ui-ux`]
    - Reason: UI layout and interaction design

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 42-50)
  - **Blocks**: Tasks 42-46
  - **Blocked By**: Tasks 33-40

  **References**:
  - Minecraft UI style: dark backgrounds, pixelated look

  **Acceptance Criteria**:
  ```
  1. Press ESC - pause menu appears, game pauses
  2. Press E - inventory opens
  3. When UI open - WASD doesn't move player
  4. Click resume - UI closes, game resumes
  ```

  **Commit**: YES
  - Message: `feat(ui): add UIManager`
  - Files: `src/ui/UIManager.ts, index.html (styles)`

---

- [ ] 42. HUD (Health, Hunger, Hotbar)

  **What to do**:
  - Create src/ui/HUD.ts class
  - Health bar: 10 hearts (full/half/empty states)
  - Hunger bar: 10 drumsticks (full/half/empty states)
  - Hotbar: 9 slots with item icons and count
  - Selected slot highlight
  - Crosshair in center of screen
  - Position: bottom center of screen
  - Update from player state each frame

  **Must NOT do**:
  - Don't add experience bar
  - Don't add armor display

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: UI layout, dynamic updates
  - **Skills**: [`frontend-ui-ux`]
    - Reason: HUD design

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 41, 43-50)
  - **Blocks**: None
  - **Blocked By**: Task 41

  **References**:
  - Minecraft HUD layout

  **Acceptance Criteria**:
  ```
  1. HUD visible during gameplay
  2. Hearts reflect current health
  3. Drumsticks reflect current hunger
  4. Hotbar shows inventory items 0-8
  5. Number keys (1-9) change selected slot
  6. Crosshair centered on screen
  ```

  **Commit**: YES
  - Message: `feat(ui): add HUD with health, hunger, hotbar`
  - Files: `src/ui/HUD.ts`

---

- [ ] 43. Inventory UI

  **What to do**:
  - Create src/ui/InventoryUI.ts class
  - 27 main inventory slots in 3 rows
  - 9 hotbar slots at bottom
  - 2x2 crafting grid with output slot
  - Item icons with count display
  - Drag and drop: click to pick up, click to place
  - Shift-click: quick move between hotbar/inventory
  - Close with E key or ESC

  **Must NOT do**:
  - Don't implement armor slots
  - Don't add offhand slot

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Complex UI interactions
  - **Skills**: [`frontend-ui-ux`]
    - Reason: Inventory design, drag-drop UX

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 41, 42, 44-50)
  - **Blocks**: None
  - **Blocked By**: Tasks 24, 41

  **References**:
  - Minecraft inventory layout

  **Acceptance Criteria**:
  ```
  1. Press E - inventory opens
  2. See all inventory slots
  3. Click item - picks up (follows cursor)
  4. Click empty slot - places item
  5. Click occupied slot - swaps items
  6. 2x2 crafting works (planks from logs)
  ```

  **Commit**: YES
  - Message: `feat(ui): add InventoryUI with drag-drop`
  - Files: `src/ui/InventoryUI.ts`

---

- [ ] 44. Crafting UI

  **What to do**:
  - Create src/ui/CraftingUI.ts class
  - Opens when right-clicking crafting table block
  - 3x3 crafting grid with output slot
  - Player inventory visible below
  - Real-time recipe matching: output updates as grid changes
  - Click output to craft (consumes ingredients)
  - Same drag-drop as inventory
  - Close with ESC

  **Must NOT do**:
  - Don't add recipe book
  - Don't implement shift-click crafting stacks

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: Complex UI with real-time updates
  - **Skills**: [`frontend-ui-ux`]
    - Reason: Crafting interface design

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 41-43, 45-50)
  - **Blocks**: None
  - **Blocked By**: Tasks 26, 27, 41

  **References**:
  - Minecraft crafting table interface

  **Acceptance Criteria**:
  ```
  1. Right-click crafting table - UI opens
  2. 3x3 grid visible
  3. Place items in pattern - output shows result
  4. Click output - item crafted, ingredients consumed
  5. Invalid pattern - no output
  ```

  **Commit**: YES
  - Message: `feat(ui): add CraftingUI with 3x3 grid`
  - Files: `src/ui/CraftingUI.ts`

---

- [ ] 45. Pause Menu

  **What to do**:
  - Create src/ui/PauseMenu.ts class
  - Centered overlay with semi-transparent background
  - Buttons: Resume, Options (placeholder), Quit (returns to title - or just resumes)
  - Game loop pauses when menu open
  - ESC toggles pause menu
  - Pointer unlocks when paused

  **Must NOT do**:
  - Don't implement options menu
  - Don't add save/quit functionality

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple menu UI
  - **Skills**: [`frontend-ui-ux`]
    - Reason: Menu design

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 41-44, 46-50)
  - **Blocks**: None
  - **Blocked By**: Task 41

  **References**:
  - Minecraft pause menu style

  **Acceptance Criteria**:
  ```
  1. Press ESC - pause menu appears
  2. Game stops updating
  3. Mouse cursor visible
  4. Click Resume - game resumes
  5. Press ESC again - closes menu
  ```

  **Commit**: YES
  - Message: `feat(ui): add PauseMenu`
  - Files: `src/ui/PauseMenu.ts`

---

- [ ] 46. Debug Overlay (F3)

  **What to do**:
  - Create src/ui/DebugOverlay.ts class
  - Toggle with F3 key
  - Display:
    - Player position (X, Y, Z with decimals)
    - Player chunk coordinates
    - Facing direction (N/S/E/W)
    - Current biome
    - FPS counter
    - Loaded chunks count
    - Entity count
    - Time of day
  - Text in top-left corner, monospace font

  **Must NOT do**:
  - Don't add entity hitbox visualization
  - Don't add chunk boundary visualization

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple text overlay
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 41-45, 47-50)
  - **Blocks**: None
  - **Blocked By**: Task 41

  **References**:
  - Minecraft F3 screen

  **Acceptance Criteria**:
  ```
  1. Press F3 - debug info appears
  2. Position updates as player moves
  3. FPS counter shows reasonable values
  4. Press F3 again - overlay hides
  ```

  **Commit**: YES
  - Message: `feat(ui): add DebugOverlay (F3)`
  - Files: `src/ui/DebugOverlay.ts`

---

- [ ] 47. Audio Manager

  **What to do**:
  - Create src/core/AudioManager.ts class using Howler.js
  - Implement loadSound(id, path): void
  - Implement playSound(id, volume?): void
  - Implement play3DSound(id, position, listenerPos): void with distance falloff
  - Implement playMusic(id): void with crossfade
  - Master volume control
  - Sound categories: master, music, effects
  - Preload all sounds on game start

  **Must NOT do**:
  - Don't add audio settings UI
  - Don't implement complex audio filters

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Standard audio API usage
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 41-46, 48-50)
  - **Blocks**: Tasks 48, 49, 50
  - **Blocked By**: Task 1

  **References**:
  - Research: Howler.js patterns

  **Acceptance Criteria**:
  ```
  1. Sounds load without errors
  2. playSound plays audio
  3. play3DSound quieter when distant
  4. playMusic loops and crossfades
  5. Volume control works
  ```

  **Commit**: YES
  - Message: `feat(core): add AudioManager with Howler.js`
  - Files: `src/core/AudioManager.ts`

---

- [ ] 48. Block Sounds

  **What to do**:
  - Add sound files for block interactions:
    - break_stone.mp3, break_dirt.mp3, break_wood.mp3, break_sand.mp3
    - place_stone.mp3, place_dirt.mp3, place_wood.mp3, place_sand.mp3
  - Play appropriate sound on block break/place
  - Different sounds per material category:
    - Stone: stone, cobblestone, ores
    - Dirt: dirt, grass
    - Wood: logs, planks
    - Sand: sand, gravel
  - 3D positioned at block location

  **Must NOT do**:
  - Don't add breaking progress sounds
  - Don't vary pitch randomly (keep simple)

  **Recommended Agent Profile**:
  - **Category**: `artistry`
    - Reason: Sound asset selection/creation
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 49, 50)
  - **Blocks**: Task 51
  - **Blocked By**: Task 47

  **References**:
  - Minecraft sound style: crunchy, satisfying

  **Acceptance Criteria**:
  ```
  1. Break dirt - dirt break sound plays
  2. Break stone - different stone sound
  3. Place block - placement sound
  4. Sounds quieter when far from player
  ```

  **Commit**: YES
  - Message: `feat(audio): add block break/place sounds`
  - Files: `public/sounds/blocks/*.mp3, src/interaction/BlockBreaker.ts, src/interaction/BlockPlacer.ts`

---

- [ ] 49. Mob and Player Sounds

  **What to do**:
  - Add player sounds:
    - footstep_grass.mp3, footstep_stone.mp3
    - hurt.mp3
    - eat.mp3
  - Add mob sounds:
    - zombie_idle.mp3, zombie_hurt.mp3
    - skeleton_idle.mp3, skeleton_hurt.mp3
    - creeper_fuse.mp3, explosion.mp3
    - spider_idle.mp3
    - pig_idle.mp3, cow_idle.mp3, sheep_idle.mp3, chicken_idle.mp3
  - Footsteps play while walking (timed to movement)
  - Mob idle sounds play occasionally
  - Hurt sounds on damage

  **Must NOT do**:
  - Don't add death sounds per mob
  - Don't implement complex ambient sounds

  **Recommended Agent Profile**:
  - **Category**: `artistry`
    - Reason: Sound asset work
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 48, 50)
  - **Blocks**: Task 51
  - **Blocked By**: Task 47

  **References**:
  - Minecraft mob sounds style

  **Acceptance Criteria**:
  ```
  1. Walk on grass - footstep sounds
  2. Take damage - hurt sound
  3. Near zombie - occasional groaning
  4. Creeper approaches - fuse hiss before explosion
  ```

  **Commit**: YES
  - Message: `feat(audio): add mob and player sounds`
  - Files: `public/sounds/player/*.mp3, public/sounds/mobs/*.mp3`

---

- [ ] 50. Ambient Music

  **What to do**:
  - Add ambient music tracks (can be placeholder/royalty-free):
    - calm1.mp3, calm2.mp3 (peaceful ambient)
    - night.mp3 (slightly tense)
  - Music plays randomly with pauses between tracks
  - Different music pool for night vs day
  - Lower volume than sound effects
  - Crossfade between tracks

  **Must NOT do**:
  - Don't add biome-specific music
  - Don't sync to gameplay events

  **Recommended Agent Profile**:
  - **Category**: `artistry`
    - Reason: Music asset work
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 8 (with Tasks 48, 49)
  - **Blocks**: Task 51
  - **Blocked By**: Task 47

  **References**:
  - Minecraft music style: calm, ambient, piano-based

  **Acceptance Criteria**:
  ```
  1. Music plays in background
  2. Pauses between tracks
  3. Night music during nighttime
  4. Volume appropriate (doesn't drown out effects)
  ```

  **Commit**: YES
  - Message: `feat(audio): add ambient music`
  - Files: `public/sounds/music/*.mp3`

---

- [ ] 51. Final Integration and Polish

  **What to do**:
  - Review and connect all systems in Game.ts:
    - Initialize all managers in correct order
    - Game loop calls all update() methods
    - Proper cleanup on exit
  - Fix any integration bugs
  - Performance check: ensure 60 FPS with 8-chunk render distance
  - Add loading screen while assets load
  - Verify all features work together:
    - Spawn in world
    - Mine blocks, collect items
    - Craft tools
    - Day/night affects mobs
    - Combat works
    - Can die and respawn
    - UI all functional
  - Update README.md with:
    - How to run
    - Controls
    - Features list

  **Must NOT do**:
  - Don't add new features
  - Don't optimize prematurely (profile first)

  **Recommended Agent Profile**:
  - **Category**: `ultrabrain`
    - Reason: System integration, debugging
  - **Skills**: None required

  **Parallelization**:
  - **Can Run In Parallel**: NO (final integration)
  - **Parallel Group**: Sequential
  - **Blocks**: None (final task)
  - **Blocked By**: All previous tasks

  **References**:
  - All previous tasks

  **Acceptance Criteria**:
  ```
  1. Game starts without errors
  2. All features functional (checklist above)
  3. 60 FPS with 8-chunk render distance
  4. No console errors during normal play
  5. README documents all controls
  6. Complete playable game loop
  ```

  **Commit**: YES
  - Message: `feat: complete Minecraft clone integration`
  - Files: `src/Game.ts, README.md`

---

## Commit Strategy

| Wave | Tasks | Message Pattern |
|------|-------|-----------------|
| 1 | 1-3 | `feat(setup/assets/world): ...` |
| 2 | 4-6 | `feat(core): ...` |
| 3 | 7-10 | `feat(world): ...` |
| 4 | 11-14 | `feat(world): ...` |
| 5 | 15-20 | `feat(entities/interaction): ...` |
| 6 | 21-27 | `feat(systems/inventory): ...` |
| 7 | 28-40 | `feat(entities): ...` |
| 8 | 41-51 | `feat(ui/audio): ...` |

---

## Success Criteria

### Verification Commands
```bash
# Start development server
bun run dev
# Expected: Server starts, opens browser to game

# Build for production
bun run build
# Expected: Builds without errors to dist/
```

### Final Checklist
- [ ] Infinite terrain generates as player explores
- [ ] All 5 biomes present with correct features
- [ ] Caves exist underground with ores
- [ ] Trees generate in appropriate biomes
- [ ] Player can move, jump, sprint
- [ ] Blocks can be mined with progress indicator
- [ ] Blocks can be placed
- [ ] Inventory works with stacking and drag/drop
- [ ] Crafting works with 20+ recipes
- [ ] Day/night cycle with lighting changes
- [ ] 4 passive mobs spawn and behave correctly
- [ ] 4 hostile mobs spawn at night and attack
- [ ] Combat system functional
- [ ] Health and hunger systems work
- [ ] Fall damage works
- [ ] All UI screens functional
- [ ] Audio plays for all actions
- [ ] 60 FPS performance maintained
- [ ] No crashes during normal gameplay
