'use client';

import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Model() {
  const [model, setModel] = useState(null);
  const [error, setError] = useState(null);
  const [visible, setVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const modelRef = useRef(null);

  // Preflight check to verify model file exists and is valid with retry mechanism
  const preflightCheck = async (modelPath, retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        const response = await fetch(modelPath, { 
          method: 'HEAD',
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`Model file not found: ${response.status} ${response.statusText}`);
        }
        
        const contentLength = response.headers.get('content-length');
        if (contentLength && parseInt(contentLength) < 100) {
          throw new Error(`Model file too small (${contentLength} bytes), likely corrupted`);
        }
        
        return true;
      } catch (error) {
        console.warn(`Preflight check attempt ${i + 1} failed:`, error);
        if (i === retries - 1) {
          throw error;
        }
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
      }
    }
  };

  // Fallback model loader
  const loadFallbackModel = async () => {
    try {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const loader = new GLTFLoader();
      
      // Try to load the duck model as fallback
      return new Promise((resolve, reject) => {
        loader.load(
          '/models/duck.glb',
          (gltf) => {
            if (gltf.scene) {
              // Scale and position the duck model appropriately
              gltf.scene.scale.set(0.5, 0.5, 0.5);
              gltf.scene.position.set(0, -1, 0);
              gltf.scene.rotation.set(0, 0, 0);
              
              // Configure materials
              gltf.scene.traverse((child) => {
                if (child.isMesh) {
                  child.castShadow = true;
                  child.receiveShadow = true;
                  
                  if (child.material) {
                    child.material.side = THREE.DoubleSide;
                    child.material.transparent = false;
                    child.material.opacity = 1;
                  }
                }
              });
              
              resolve(gltf.scene);
            } else {
              reject(new Error('Fallback model loaded but scene is missing'));
            }
          },
          undefined,
          (error) => {
            reject(new Error(`Failed to load fallback model: ${error.message}`));
          }
        );
      });
    } catch (error) {
      throw new Error(`Error initializing fallback loader: ${error.message}`);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadModel = async () => {
      try {
        const modelPath = '/models/heritage_building.glb';
        
        // Set loading state
        setLoading(true);
        setError(null);
        
        // Perform preflight check with retry
        await preflightCheck(modelPath, 3);
        
        if (cancelled) return;
        
        // Import GLTFLoader dynamically
        const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
        
        // Create loader
        const loader = new GLTFLoader();
        
        // Load model with proper error handling and retry mechanism
        let retryCount = 0;
        const maxRetries = 2;
        
        const attemptLoad = () => {
          loader.load(
            modelPath,
            (gltf) => {
              if (!cancelled && gltf.scene) {
                // Clean up any existing model
                if (modelRef.current) {
                  modelRef.current.removeFromParent();
                }
                
                // Properly configure the model
                gltf.scene.scale.set(0.5, 0.5, 0.5);
                gltf.scene.position.set(0, -1, 0); // Position on ground level
                gltf.scene.rotation.set(0, 0, 0);
                
                // Ensure model is visible and add hover events
                gltf.scene.traverse((child) => {
                  if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    
                    // Add event handlers for both mouse and touch
                    const handlePointerOver = () => {
                      window.dispatchEvent(new CustomEvent('model-mouseenter'));
                    };
                    
                    const handlePointerOut = () => {
                      window.dispatchEvent(new CustomEvent('model-mouseleave'));
                    };
                    
                    // Mouse events
                    child.onPointerOver = handlePointerOver;
                    child.onPointerOut = handlePointerOut;
                    
                    // Touch events for mobile
                    child.onPointerDown = handlePointerOver;
                    child.onPointerUp = handlePointerOut;
                    
                    // Ensure material is properly configured
                    if (child.material) {
                      child.material.side = THREE.DoubleSide;
                      // Make sure the material is visible
                      child.material.transparent = false;
                      child.material.opacity = 1;
                    }
                  }
                });
                
                // Store reference for cleanup
                modelRef.current = gltf.scene;
                setModel(gltf.scene);
                setLoading(false);
              }
            },
            (progress) => {
              // Progress callback - can be used for loading indicators
              console.log(`Loading model: ${Math.round((progress.loaded / progress.total) * 100)}%`);
            },
            async (error) => {
              if (!cancelled) {
                console.error('Error loading model:', error);
                if (retryCount < maxRetries) {
                  retryCount++;
                  console.log(`Retrying model load (${retryCount}/${maxRetries})...`);
                  setTimeout(attemptLoad, 2000 * retryCount);
                } else {
                  // Try to load fallback model
                  try {
                    console.log('Attempting to load fallback model...');
                    const fallbackModel = await loadFallbackModel();
                    if (!cancelled) {
                      modelRef.current = fallbackModel;
                      setModel(fallbackModel);
                      setError(null);
                      setLoading(false);
                      console.log('Fallback model loaded successfully');
                    }
                  } catch (fallbackError) {
                    console.error('Error loading fallback model:', fallbackError);
                    setError(`Failed to load model: ${error.message}. Fallback also failed: ${fallbackError.message}`);
                    setModel(null);
                    setLoading(false);
                  }
                }
              }
            }
          );
        };
        
        // Start loading attempt
        attemptLoad();
      } catch (error) {
        if (!cancelled) {
          console.error('Error initializing loader:', error);
          setError(`Error initializing loader: ${error.message}`);
          setModel(null);
          setLoading(false);
        }
      }
    };

    if (visible) {
      loadModel();
    } else {
      // Clean up when not visible
      if (modelRef.current) {
        modelRef.current.removeFromParent();
        modelRef.current = null;
      }
      setModel(null);
    }

    return () => {
      cancelled = true;
      // Clean up model from scene
      if (modelRef.current) {
        modelRef.current.removeFromParent();
        modelRef.current = null;
      }
    };
  }, [visible]);

  // Handle keypress for toggling model visibility
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 't' || event.key === 'T') {
        setVisible(prev => !prev);
        console.log('Toggled model visibility:', !visible);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [visible]);

  // Show loading indicator
  if (loading) {
    return (
      <mesh>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial color="blue" wireframe />
      </mesh>
    );
  }

  // Show error indicator
  if (error) {
    console.error('Model loading error:', error);
    // Dispatch error event for UI display
    window.dispatchEvent(new CustomEvent('model-error', { detail: error }));
    // Show error cube but keep it smaller
    return (
      <mesh>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="red" wireframe />
      </mesh>
    );
  }

  // Add hover handling to the model
  if (model && visible) {
    return (
      <primitive 
        object={model} 
        onPointerOver={() => window.dispatchEvent(new CustomEvent('model-mouseenter'))}
        onPointerOut={() => window.dispatchEvent(new CustomEvent('model-mouseleave'))}
        // Add touch support for mobile
        onPointerDown={() => window.dispatchEvent(new CustomEvent('model-mouseenter'))}
        onPointerUp={() => window.dispatchEvent(new CustomEvent('model-mouseleave'))}
      />
    );
  }

  return null;
}