import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

/**
 * Preflight check to verify model file exists and is valid
 * @param {string} modelPath - Path to the model file
 * @returns {Promise<{valid: boolean, error?: string}>} - Validation result
 */
export async function preflightCheck(modelPath) {
  try {
    // Check if file exists and get its size
    const response = await fetch(modelPath, { method: 'HEAD' });
    
    if (!response.ok) {
      return {
        valid: false,
        error: `Model file not found: ${response.status} ${response.statusText}`
      };
    }
    
    const contentLength = response.headers.get('content-length');
    if (contentLength && parseInt(contentLength) < 100) {
      return {
        valid: false,
        error: `Model file too small (${contentLength} bytes), likely corrupted`
      };
    }
    
    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `Network error during preflight check: ${error.message}`
    };
  }
}

/**
 * Load GLTF model with comprehensive error handling
 * @param {string} modelPath - Path to the model file
 * @returns {Promise<THREE.Group|null>} - Loaded model or null if failed
 */
export function loadGLTFModel(modelPath) {
  return new Promise((resolve, reject) => {
    try {
      const loader = new GLTFLoader();
      
      loader.load(
        modelPath,
        (gltf) => {
          if (gltf.scene) {
            resolve(gltf.scene);
          } else {
            reject(new Error('GLTF loaded but scene is missing'));
          }
        },
        undefined, // Progress callback
        (error) => {
          reject(new Error(`Failed to load model: ${error.message}`));
        }
      );
    } catch (error) {
      reject(new Error(`Exception during model loading: ${error.message}`));
    }
  });
}