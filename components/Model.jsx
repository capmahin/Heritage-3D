'use client';

import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Model() {
  const [model, setModel] = useState(null);
  const [error, setError] = useState(null);
  const [visible, setVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const modelRef = useRef(null);
  const controlsRef = useRef();

  // Preflight check to verify model file exists and is valid
  const preflightCheck = async (modelPath) => {
    try {
      const response = await fetch(modelPath, { method: 'HEAD' });
      
      if (!response.ok) {
        throw new Error(`Model file not found: ${response.status} ${response.statusText}`);
      }
      
      const contentLength = response.headers.get('content-length');
      if (contentLength && parseInt(contentLength) < 100) {
        throw new Error(`Model file too small (${contentLength} bytes), likely corrupted`);
      }
      
      return true;
    } catch (error) {
      console.error('Preflight check failed:', error);
      throw error;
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
        
        // Perform preflight check
        await preflightCheck(modelPath);
        
        if (cancelled) return;
        
        // Import GLTFLoader dynamically
        const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
        
        // Create loader
        const loader = new GLTFLoader();
        
        // Load model with proper error handling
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
                  
                  // Add hover event handlers for zoom
                  child.onPointerOver = (event) => {
                    window.dispatchEvent(new CustomEvent('model-mouseenter'));
                    // Get the controls from the global scope
                    const controls = document.querySelector('canvas').closest('[data-controls]').__controlsRef;
                    if (controls) {
                      controls.enabled = true;
                    }
                  };
                  child.onPointerOut = () => {
                    window.dispatchEvent(new CustomEvent('model-mouseleave'));
                  };
                  
                  // Ensure material is properly configured
                  if (child.material) {
                    child.material.side = THREE.DoubleSide;
                  }
                }
              });
              
              // Store reference for cleanup
              modelRef.current = gltf.scene;
              setModel(gltf.scene);
              setLoading(false);
            }
          },
          undefined,
          (error) => {
            if (!cancelled) {
              console.error('Error loading model:', error);
              setError(`Failed to load model: ${error.message}`);
              setModel(null);
              setLoading(false);
            }
          }
        );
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
      />
    );
  }

  return null;
}