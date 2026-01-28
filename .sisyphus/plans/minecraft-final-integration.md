# Minecraft Clone - Final Integration Plan

## TL;DR

> **Quick Summary**: Complete the remaining 4 tasks to finish the Minecraft clone: DebugOverlay, AudioManager, GameSounds, and Final Integration of all 41 systems into a playable game.
> 
> **Deliverables**:
> - `src/ui/DebugOverlay.ts` - F3 debug screen
> - `src/audio/AudioManager.ts` - Web Audio API manager
> - `src/audio/GameSounds.ts` - Procedural sound generation
> - `src/main.ts` - Complete game integration
> 
> **Estimated Effort**: Medium (4 tasks)
> **Parallel Execution**: YES - 3 waves
> **Critical Path**: DebugOverlay → Final Integration

---

## Context

### Original Request
Build a complete Minecraft clone with:
- Infinite procedural terrain with 5 biomes
- Block breaking/placing
- Inventory & crafting
- Day/night cycle
- Mobs (passive + hostile)
- Survival mechanics
- Classic 16x16 pixel textures

### Current State
**39/43 tasks completed**. All core systems built:
- World generation (chunks, terrain, caves, biomes, structures)
- Player (physics, movement, interaction)
- Inventory & crafting (with recipes)
- Mobs (AI, pathfinding, combat, spawning)
- UI (UIManager, HUD, InventoryUI, CraftingUI, PauseMenu)

**Missing**:
1. DebugOverlay.ts (F3 screen)
2. AudioManager.ts (Web Audio)
3. GameSounds.ts (procedural sounds)
4. main.ts rewrite (integration)

### Files Created (41 TypeScript files)
```
src/
├── core/         Renderer, InputManager, AssetLoader
├── world/        BlockRegistry, Chunk, ChunkMeshBuilder, World,
│                 TerrainGenerator, BiomeGenerator, CaveGenerator, StructureGenerator
├── entities/     Player, PlayerController, Physics
├── interaction/  RaycastPicker, BlockBreaker, BlockPlacer
├── inventory/    Inventory, ItemStack, ItemRegistry, CraftingSystem, RecipeRegistry
├── systems/      DayNightCycle, SurvivalSystem
├── mobs/         Mob, AIController, Pathfinding, CombatSystem,
│                 MobSpawner, PassiveMobs, HostileMobs
├── ui/           UIManager, HUD, InventoryUI, CraftingUI, PauseMenu
├── utils/        TextureGenerator
├── types.ts
└── main.ts       (needs complete rewrite)
```

---

## Work Objectives

### Core Objective
Complete the Minecraft clone by adding remaining UI/audio components and integrating all 41 files into a playable game.

### Concrete Deliverables
- `/home/bingchen/minecraft/src/ui/DebugOverlay.ts`
- `/home/bingchen/minecraft/src/audio/AudioManager.ts`
- `/home/bingchen/minecraft/src/audio/GameSounds.ts`
- `/home/bingchen/minecraft/src/main.ts` (complete rewrite)

### Definition of Done
- [ ] `bun run src/main.ts` starts the game without errors
- [ ] Player can move with WASD, look with mouse
- [ ] Terrain generates procedurally around player
- [ ] Blocks can be broken (left click) and placed (right click)
- [ ] E opens inventory, ESC opens pause menu
- [ ] F3 shows debug overlay
- [ ] Health/hunger/hotbar visible in HUD

### Must Have
- All systems integrated and functional
- No TypeScript compilation errors
- Game loop running at 60fps

### Must NOT Have (Guardrails)
- No external audio files (procedural sounds only)
- No React/Vue/framework dependencies
- No changes to existing working files (only add new files + rewrite main.ts)

---

## Verification Strategy

### Test Decision
- **Infrastructure exists**: YES (bun test)
- **User wants tests**: NO for final integration (manual verification)
- **QA approach**: Manual browser verification

### Manual Verification Procedure
```bash
# Start the game
cd /home/bingchen/minecraft
bun run src/main.ts

# Expected: Browser opens at localhost:3000
# Verify in browser:
# 1. 3D world renders with terrain
# 2. WASD moves player
# 3. Mouse look works after clicking canvas
# 4. Left click breaks blocks
# 5. Right click places blocks
# 6. E opens inventory
# 7. ESC opens pause menu
# 8. F3 shows debug overlay
# 9. Hearts/hunger/hotbar visible
```

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Start Immediately):
├── Task 1: DebugOverlay.ts [no dependencies]
├── Task 2: AudioManager.ts [no dependencies]
└── Task 3: GameSounds.ts [no dependencies]

Wave 2 (After Wave 1):
└── Task 4: Final Integration (main.ts rewrite) [depends: 1, 2, 3]

Critical Path: Tasks 1-3 (parallel) → Task 4
```

### Dependency Matrix

| Task | Depends On | Blocks | Can Parallelize With |
|------|------------|--------|---------------------|
| 1 (DebugOverlay) | None | 4 | 2, 3 |
| 2 (AudioManager) | None | 4 | 1, 3 |
| 3 (GameSounds) | None | 4 | 1, 2 |
| 4 (Integration) | 1, 2, 3 | None | None (final) |

---

## TODOs

### Wave 1 (Parallel)

- [ ] 1. Create DebugOverlay.ts

  **What to do**:
  - Create `/home/bingchen/minecraft/src/ui/DebugOverlay.ts`
  - Define `DebugData` interface with: fps, position, chunk, facing, biome, light, loadedChunks, entities, memory?
  - Create `DebugOverlay` class with:
    - `init(parent: HTMLElement)` - append to parent
    - `show()` / `hide()` / `toggle()` - visibility control
    - `isVisible()` - check state
    - `setLine(key, value)` - update individual line
    - `update(data: DebugData)` - update all lines
    - `destroy()` - cleanup
  - Style: top-left, white text with black shadow, monospace 13px
  - Display format:
    ```
    Minecraft Clone (fps: 60)
    XYZ: 123.45 / 64.00 / -78.90
    Chunk: 7, -5
    Facing: North
    Biome: Plains
    Light: 15
    Loaded Chunks: 81
    Entities: 12
    ```

  **Must NOT do**:
  - Do not calculate FPS (receive as parameter)
  - Do not import game systems (pure UI component)

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: `[]`
    - Simple DOM manipulation, no special skills needed

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2, 3)
  - **Blocks**: Task 4
  - **Blocked By**: None

  **References**:
  - `src/ui/UIManager.ts` - CSS class patterns (.ui-screen-debug styles already defined)
  - `src/ui/PauseMenu.ts:1-50` - Similar DOM creation pattern
  - `src/types.ts` - Vec3, ChunkCoord types

  **Acceptance Criteria**:
  - [ ] File exists: `src/ui/DebugOverlay.ts`
  - [ ] Exports: `DebugData` interface, `DebugOverlay` class
  - [ ] `bunx tsc --noEmit src/ui/DebugOverlay.ts` → no errors

  **Commit**: YES (group with 2, 3)
  - Message: `feat(ui): add debug overlay and audio system`
  - Files: `src/ui/DebugOverlay.ts`, `src/audio/*`

---

- [ ] 2. Create AudioManager.ts

  **What to do**:
  - Create directory: `mkdir -p src/audio`
  - Create `/home/bingchen/minecraft/src/audio/AudioManager.ts`
  - Use Web Audio API (AudioContext, GainNode, PannerNode)
  - Create `AudioManager` class with:
    - `init()` - create AudioContext (lazy, on user interaction)
    - `resume()` - resume suspended context
    - `loadSound(name, url)` / `playSound(name, options?)` / `stopSound(name)`
    - `playMusic(name, options?)` / `stopMusic()`
    - `setMasterVolume(0-1)` / `setSoundVolume()` / `setMusicVolume()`
    - `mute()` / `unmute()`
    - `playSound3D(name, position, listenerPosition)` - spatial audio
    - `generateTone(frequency, duration, type)` - procedural sounds
  - Singleton pattern: `export const audioManager = new AudioManager()`

  **Must NOT do**:
  - Do not require external audio files
  - Do not auto-play on load (browser restrictions)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
  - **Skills**: `[]`
    - Web Audio API is browser-native, no special skills needed

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 3)
  - **Blocks**: Task 4
  - **Blocked By**: None

  **References**:
  - `src/core/AssetLoader.ts` - Singleton pattern example
  - `src/core/InputManager.ts` - Event handling patterns
  - Web Audio API docs: AudioContext, GainNode, PannerNode

  **Acceptance Criteria**:
  - [ ] File exists: `src/audio/AudioManager.ts`
  - [ ] Exports: `AudioManager` class, `audioManager` singleton
  - [ ] `bunx tsc --noEmit src/audio/AudioManager.ts` → no errors

  **Commit**: YES (group with 1, 3)

---

- [ ] 3. Create GameSounds.ts

  **What to do**:
  - Create `/home/bingchen/minecraft/src/audio/GameSounds.ts`
  - Use Web Audio API oscillators and noise for procedural sounds
  - Create `GameSounds` class with constructor taking `AudioContext`
  - Sound generation methods returning `AudioBuffer`:
    - Block sounds: `generateDigSound(material)`, `generatePlaceSound(material)`, `generateBreakSound(material)`
    - Player sounds: `generateFootstepSound(surface)`, `generateHurtSound()`, `generateJumpSound()`
    - Mob sounds: `generateMobHurtSound()`, `generateMobDeathSound()`, `generateZombieGroan()`, `generateSkeletonRattle()`
    - UI sounds: `generateClickSound()`, `generateInventorySound()`
  - Materials: 'stone', 'dirt', 'wood', 'glass', 'sand'
  - Helper methods: `createNoise(duration, type)`, `createEnvelope(adsr)`
  - Frequency ranges:
    - Stone: 80-200 Hz (deep)
    - Wood: 200-500 Hz (hollow)
    - Glass: 800-2000 Hz (bright)

  **Must NOT do**:
  - Do not load external audio files
  - Do not use deprecated ScriptProcessorNode (use AudioBuffer directly)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-low`
  - **Skills**: `[]`

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 2)
  - **Blocks**: Task 4
  - **Blocked By**: None

  **References**:
  - `src/audio/AudioManager.ts` - Will provide AudioContext
  - `src/world/BlockRegistry.ts` - BlockType enum for material mapping

  **Acceptance Criteria**:
  - [ ] File exists: `src/audio/GameSounds.ts`
  - [ ] Exports: `GameSounds` class
  - [ ] `bunx tsc --noEmit src/audio/GameSounds.ts` → no errors

  **Commit**: YES (group with 1, 2)

---

### Wave 2 (After Wave 1)

- [ ] 4. Final Integration - Rewrite main.ts

  **What to do**:
  - Completely rewrite `/home/bingchen/minecraft/src/main.ts` to integrate ALL systems
  - Structure:
    ```typescript
    // 1. Imports (all 41 modules)
    // 2. Game state variables
    // 3. Initialization function
    // 4. Game loop (update + render)
    // 5. Event handlers (keyboard, mouse, UI)
    // 6. Start game
    ```
  - Initialize in order:
    1. Renderer (Three.js scene, camera, lights)
    2. AssetLoader (textures)
    3. InputManager (keyboard/mouse)
    4. World (terrain generation)
    5. Player (spawn position from world)
    6. PlayerController (movement)
    7. UI (UIManager, HUD, screens)
    8. DayNightCycle
    9. SurvivalSystem
    10. MobSpawner
    11. AudioManager (on first click)
  - Game loop (~60fps):
    1. Calculate deltaTime
    2. Handle input (WASD, mouse, E, ESC, F3, number keys)
    3. Update PlayerController
    4. Update World (chunk loading around player)
    5. Update Physics (player + mobs)
    6. Update DayNightCycle
    7. Update SurvivalSystem
    8. Update Mobs (AI, pathfinding)
    9. Handle block interaction (break/place)
    10. Update UI (HUD, debug overlay)
    11. Render
    12. inputManager.update()
  - Key bindings:
    - WASD: Movement
    - Space: Jump
    - Shift: Sprint/Crouch
    - E: Toggle inventory
    - ESC: Toggle pause menu
    - F3: Toggle debug overlay
    - 1-9: Select hotbar slot
    - Left click: Break block
    - Right click: Place block
  - Camera: First-person, follows player eye position

  **Must NOT do**:
  - Do not leave console.log statements (except debug overlay)
  - Do not break existing module interfaces

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: `[]`
    - Complex integration task requiring understanding of all systems

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 2 (sequential)
  - **Blocks**: None (final task)
  - **Blocked By**: Tasks 1, 2, 3

  **References**:
  - ALL files in src/ - must integrate every module
  - Key patterns:
    - `src/core/Renderer.ts` - scene, camera setup
    - `src/entities/PlayerController.ts` - player movement
    - `src/world/World.ts` - chunk management
    - `src/ui/UIManager.ts` - screen management
    - `src/systems/DayNightCycle.ts` - time updates
    - `src/mobs/MobSpawner.ts` - mob creation

  **Acceptance Criteria**:
  - [ ] `bunx tsc --noEmit` → no errors in entire project
  - [ ] `bun run src/main.ts` starts without crashes
  - [ ] Browser shows 3D world with terrain
  - [ ] Player movement works (WASD + mouse look)
  - [ ] Block breaking/placing works
  - [ ] UI screens work (E, ESC, F3)
  - [ ] HUD displays health/hunger/hotbar

  **Commit**: YES
  - Message: `feat: complete game integration with all systems`
  - Files: `src/main.ts`
  - Pre-commit: `bunx tsc --noEmit`

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1, 2, 3 | `feat(ui,audio): add debug overlay and audio system` | src/ui/DebugOverlay.ts, src/audio/*.ts | bunx tsc --noEmit |
| 4 | `feat: complete game integration with all systems` | src/main.ts | bunx tsc --noEmit && bun run src/main.ts |

---

## Success Criteria

### Verification Commands
```bash
# Type check all files
bunx tsc --noEmit

# Start the game
bun run src/main.ts

# Expected: Opens in browser, playable Minecraft clone
```

### Final Checklist
- [ ] All 43 tasks completed
- [ ] No TypeScript errors
- [ ] Game runs in browser
- [ ] Core gameplay loop functional:
  - [ ] World generation
  - [ ] Player movement
  - [ ] Block interaction
  - [ ] Inventory/crafting
  - [ ] Mobs spawn and move
  - [ ] Day/night cycle
  - [ ] UI screens work
