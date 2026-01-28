import * as THREE from 'three';
import { createThreeTexture } from '../utils/TextureGenerator';

export class AssetLoader {
  private textureLoader: THREE.TextureLoader;
  private loadedTextures: Map<string, THREE.Texture>;
  private blockAtlas: THREE.Texture | null;

  constructor() {
    this.textureLoader = new THREE.TextureLoader();
    this.loadedTextures = new Map();
    this.blockAtlas = null;
  }

  /**
   * Load a single texture with pixel art filtering
   */
  async loadTexture(path: string): Promise<THREE.Texture> {
    // Check cache first
    if (this.loadedTextures.has(path)) {
      return this.loadedTextures.get(path)!;
    }

    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        path,
        (texture) => {
          this.applyPixelArtSettings(texture);
          this.loadedTextures.set(path, texture);
          resolve(texture);
        },
        undefined,
        (error) => {
          console.error(`Failed to load texture: ${path}`, error);
          reject(error);
        }
      );
    });
  }

  /**
   * Get the block texture atlas (generates procedurally)
   */
  getBlockAtlas(): THREE.Texture {
    if (!this.blockAtlas) {
      this.blockAtlas = createThreeTexture(THREE);
    }
    return this.blockAtlas!;
  }

  /**
   * Apply pixel art settings to texture
   */
  private applyPixelArtSettings(texture: THREE.Texture): void {
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.colorSpace = THREE.SRGBColorSpace;
  }

  /**
   * Preload all essential textures
   */
  async preload(): Promise<void> {
    try {
      // Generate and cache the block atlas
      this.blockAtlas = this.getBlockAtlas();
      console.log('Assets preloaded');
    } catch (error) {
      console.error('Failed to preload assets:', error);
      throw error;
    }
  }

  /**
   * Check if an asset is loaded
   */
  isLoaded(key: string): boolean {
    return this.loadedTextures.has(key);
  }

  /**
   * Get a cached texture
   */
  getTexture(key: string): THREE.Texture | undefined {
    return this.loadedTextures.get(key);
  }
}
