# AssetLoader System

## Overview
The `AssetLoader` class provides a centralized system for loading and managing textures with proper pixel art filtering. It integrates seamlessly with the `TextureGenerator` for procedural texture atlas generation.

## Features

### 1. Texture Loading
- **`loadTexture(path: string): Promise<THREE.Texture>`**
  - Loads textures from file paths
  - Applies pixel art filtering automatically
  - Caches loaded textures to avoid reloading
  - Handles errors gracefully

### 2. Block Atlas Management
- **`getBlockAtlas(): THREE.Texture`**
  - Returns the procedurally generated texture atlas
  - Lazy-loads on first access
  - Uses `createThreeTexture()` from TextureGenerator
  - Caches result for performance

### 3. Pixel Art Filtering
All textures are configured with:
- `magFilter = THREE.NearestFilter` (no smoothing on magnification)
- `minFilter = THREE.NearestFilter` (no smoothing on minification)
- `colorSpace = THREE.SRGBColorSpace` (correct color interpretation)

This ensures textures maintain their crisp, pixelated appearance.

### 4. Asset Preloading
- **`preload(): Promise<void>`**
  - Generates and caches the block atlas on startup
  - Logs "Assets preloaded" to console on success
  - Handles errors and throws for caller to handle

### 5. Utility Methods
- **`isLoaded(key: string): boolean`** - Check if a texture is cached
- **`getTexture(key: string): THREE.Texture | undefined`** - Retrieve cached texture

## Usage

```typescript
import { AssetLoader } from './core/AssetLoader';

const assetLoader = new AssetLoader();

// Preload essential assets
await assetLoader.preload();

// Get the block atlas
const blockAtlas = assetLoader.getBlockAtlas();

// Apply to material
const material = new THREE.MeshStandardMaterial({
  map: blockAtlas,
});

// Load additional textures
const customTexture = await assetLoader.loadTexture('path/to/texture.png');
```

## Integration with TextureGenerator

The AssetLoader uses `createThreeTexture(THREE)` from TextureGenerator to:
1. Generate a 256x256 pixel texture atlas
2. Draw all block textures procedurally
3. Apply pixel art filtering
4. Return a THREE.CanvasTexture ready for use

## Architecture

```
AssetLoader
├── textureLoader: THREE.TextureLoader
├── loadedTextures: Map<string, THREE.Texture>
├── blockAtlas: THREE.Texture | null
└── Methods:
    ├── loadTexture(path)
    ├── getBlockAtlas()
    ├── preload()
    ├── isLoaded(key)
    └── getTexture(key)
```

## Performance Considerations

- **Caching**: Textures are cached to prevent redundant loading
- **Lazy Loading**: Block atlas is generated only when first accessed
- **Pixel Art**: NearestFilter prevents expensive texture interpolation
- **Procedural Generation**: No external image files needed for block textures

## Future Enhancements

- Add loading progress tracking
- Support for texture atlases from image files
- Texture animation support
- Memory management/unloading
- Texture compression options
