'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Sky } from '@react-three/drei';
import { useEffect, useRef, useState } from 'react';
import Model from './Model';
import { getOptimizedPixelRatio, getQualitySettings } from '@/lib/utils';

// Realistic sky environment with glassy effects
function RealisticEnvironment() {
  const { detailLevel } = getQualitySettings();
  
  // Reduce star count on mobile for performance
  const starCount = detailLevel === 'low' ? 500 : 1000;
  
  return (
    <>
      {/* Realistic sky with gradient */}
      <Sky
        distance={450000}
        sunPosition={[100, 10, 100]}
        inclination={0}
        azimuth={0.25}
      />
      
      {/* Atmospheric fog for depth */}
      <fog attach="fog" args={['#87CEEB', 10, 50]} />
      
      {/* Subtle stars for realism */}
      <Stars 
        radius={100} 
        depth={50} 
        count={starCount} 
        factor={4} 
        saturation={0.7} 
        fade 
        speed={0.2}
      />
    </>
  );
}

// Glassy reflective ground
function GlassyGround() {
  const { detailLevel } = getQualitySettings();
  
  // Simplify geometry on mobile
  const segments = detailLevel === 'low' ? 10 : 50;
  
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
      <planeGeometry args={[100, 100, segments, segments]} />
      <meshPhysicalMaterial 
        color="#87CEEB" 
        roughness={0.1}
        metalness={0.9}
        clearcoat={1}
        clearcoatRoughness={0.1}
        reflectivity={0.9}
        transparent={true}
        opacity={0.8}
      />
    </mesh>
  );
}

// Lighting controls component
function LightingControls({ setLights }) {
  const directionalLightRef = useRef();
  const pointLightRef = useRef();
  const ambientLightRef = useRef();
  
  // Expose lights to parent component
  useEffect(() => {
    // Wait a frame to ensure refs are populated
    const timeoutId = setTimeout(() => {
      setLights({
        directional: directionalLightRef.current,
        ambient: ambientLightRef.current,
        point: pointLightRef.current
      });
    }, 0);
    
    return () => clearTimeout(timeoutId);
  }, [setLights]);
  
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Change lighting with number keys
      switch (event.key) {
        case '1':
          // Warm lighting
          if (directionalLightRef.current) {
            directionalLightRef.current.color.set('#FFA500'); // Orange
          }
          if (ambientLightRef.current) {
            ambientLightRef.current.intensity = 0.6;
          }
          break;
        case '2':
          // Cool lighting
          if (directionalLightRef.current) {
            directionalLightRef.current.color.set('#87CEEB'); // Sky blue
          }
          if (ambientLightRef.current) {
            ambientLightRef.current.intensity = 0.8;
          }
          break;
        case '3':
          // Sunset lighting
          if (directionalLightRef.current) {
            directionalLightRef.current.color.set('#FF6347'); // Tomato
          }
          if (ambientLightRef.current) {
            ambientLightRef.current.intensity = 0.5;
          }
          break;
        case '4':
          // Default lighting
          if (directionalLightRef.current) {
            directionalLightRef.current.color.set('#FFFFFF'); // White
          }
          if (ambientLightRef.current) {
            ambientLightRef.current.intensity = 0.8;
          }
          break;
        case '5':
          // Party lighting (cycle through colors)
          if (directionalLightRef.current) {
            const colors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF'];
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            directionalLightRef.current.color.set(randomColor);
          }
          break;
      }
    };

    // Handle light intensity changes
    const handleIntensityChange = (event) => {
      const intensity = event.detail;
      if (directionalLightRef.current) {
        directionalLightRef.current.intensity = intensity;
      }
      if (ambientLightRef.current) {
        ambientLightRef.current.intensity = intensity * 0.8; // Ambient is typically softer
      }
      if (pointLightRef.current) {
        pointLightRef.current.intensity = intensity * 0.5;
      }
    };

    // Toggle shadows
    const toggleShadows = () => {
      if (directionalLightRef.current) {
        directionalLightRef.current.castShadow = !directionalLightRef.current.castShadow;
      }
      if (pointLightRef.current) {
        pointLightRef.current.castShadow = !pointLightRef.current.castShadow;
      }
    };

    // Reset view
    const resetView = () => {
      window.dispatchEvent(new CustomEvent('reset-camera'));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('light-intensity-change', handleIntensityChange);
    window.addEventListener('toggle-shadows', toggleShadows);
    window.addEventListener('reset-view', resetView);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('light-intensity-change', handleIntensityChange);
      window.removeEventListener('toggle-shadows', toggleShadows);
      window.removeEventListener('reset-view', resetView);
    };
  }, []);

  return (
    <>
      <ambientLight ref={ambientLightRef} intensity={0.8} />
      <directionalLight 
        ref={directionalLightRef} 
        position={[10, 10, 5]} 
        intensity={1} 
        castShadow 
      />
      <pointLight 
        ref={pointLightRef} 
        position={[0, 10, 0]} 
        intensity={0.5} 
      />
    </>
  );
}

// Visible lighting control panel
function LightingControlPanel() {
  const [currentPreset, setCurrentPreset] = useState('Default');
  const [isOpen, setIsOpen] = useState(true); // Track if panel is open
  const [intensity, setIntensity] = useState(1); // Light intensity control
  
  const handlePresetChange = (presetKey, presetName) => {
    setCurrentPreset(presetName);
    const event = new KeyboardEvent('keydown', { key: presetKey });
    window.dispatchEvent(event);
  };

  // Toggle panel visibility
  const togglePanel = () => {
    setIsOpen(!isOpen);
  };

  // Handle intensity change
  const handleIntensityChange = (value) => {
    setIntensity(value);
    // Dispatch custom event to update light intensity
    window.dispatchEvent(new CustomEvent('light-intensity-change', { detail: value }));
  };

  return (
    <div className="fixed bottom-4 right-4 bg-black/70 text-white p-4 rounded-lg z-50 min-w-[200px]">
      {/* Panel header with toggle button */}
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold">Lighting Controls</h3>
        <button 
          onClick={togglePanel}
          className="text-white hover:text-gray-300 focus:outline-none"
        >
          {isOpen ? '−' : '+'}
        </button>
      </div>
      
      {/* Panel content */}
      {isOpen && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => handlePresetChange('1', 'Warm')}
              className={`px-3 py-1 rounded text-sm ${currentPreset === 'Warm' ? 'bg-orange-500' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
              Warm
            </button>
            <button 
              onClick={() => handlePresetChange('2', 'Cool')}
              className={`px-3 py-1 rounded text-sm ${currentPreset === 'Cool' ? 'bg-blue-500' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
              Cool
            </button>
            <button 
              onClick={() => handlePresetChange('3', 'Sunset')}
              className={`px-3 py-1 rounded text-sm ${currentPreset === 'Sunset' ? 'bg-red-500' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
              Sunset
            </button>
            <button 
              onClick={() => handlePresetChange('4', 'Default')}
              className={`px-3 py-1 rounded text-sm ${currentPreset === 'Default' ? 'bg-white text-black' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
              Default
            </button>
            <button 
              onClick={() => handlePresetChange('5', 'Party')}
              className={`px-3 py-1 rounded text-sm col-span-2 ${currentPreset === 'Party' ? 'bg-purple-500' : 'bg-gray-700 hover:bg-gray-600'}`}
            >
              Party Mode
            </button>
          </div>
          
          {/* Intensity slider */}
          <div className="mt-3">
            <label className="block text-xs mb-1">Intensity: {intensity.toFixed(1)}</label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={intensity}
              onChange={(e) => handleIntensityChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          
          {/* Additional lighting options */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('toggle-shadows'))}
              className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs"
            >
              Toggle Shadows
            </button>
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('reset-view'))}
              className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs"
            >
              Reset View
            </button>
          </div>
          
          <div className="mt-2 text-xs text-gray-300">
            Or press keys 1-5
          </div>
        </>
      )}
    </div>
  );
}

// Automatic camera movement component
function AutoCamera({ controlsEnabled }) {
  const { camera } = useThree();
  const startTime = useRef(Date.now());

  // Camera animation
  useEffect(() => {
    let animationFrameId;
    
    // Handle reset camera event
    const handleResetCamera = () => {
      if (camera) {
        // Reset to initial position
        camera.position.set(0, 2, 10);
        camera.lookAt(0, 0, 0);
      }
    };

    window.addEventListener('reset-camera', handleResetCamera);

    const animate = () => {
      // Only auto-move when controls are not actively being used
      if (!controlsEnabled) {
        const elapsed = (Date.now() - startTime.current) / 1000;
        
        // Smooth circular motion
        const radius = 8;
        const height = 3 + Math.sin(elapsed * 0.5) * 2;
        const angle = elapsed * 0.3;
        
        camera.position.x = Math.cos(angle) * radius;
        camera.position.z = Math.sin(angle) * radius;
        camera.position.y = height;
        
        // Look at the center
        camera.lookAt(0, 0, 0);
      }
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener('reset-camera', handleResetCamera);
    };
  }, [camera, controlsEnabled]);

  return null;
}

// Component to handle WebGL context loss
function ContextLossHandler() {
  const { gl } = useThree();
  
  useEffect(() => {
    const canvas = gl.domElement;
    
    const handleContextLost = (event) => {
      event.preventDefault();
      console.warn('WebGL context lost');
      // Dispatch event for UI to show warning
      window.dispatchEvent(new CustomEvent('webgl-context-lost'));
    };
    
    const handleContextRestored = () => {
      console.log('WebGL context restored');
      // Dispatch event for UI to hide warning
      window.dispatchEvent(new CustomEvent('webgl-context-restored'));
    };
    
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);
    
    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
    };
  }, [gl]);
  
  return null;
}

// Component to show WebGL context loss warning
function ContextLossWarning() {
  const [showWarning, setShowWarning] = useState(false);
  
  useEffect(() => {
    const handleContextLost = () => {
      setShowWarning(true);
    };
    
    const handleContextRestored = () => {
      setShowWarning(false);
    };
    
    window.addEventListener('webgl-context-lost', handleContextLost);
    window.addEventListener('webgl-context-restored', handleContextRestored);
    
    return () => {
      window.removeEventListener('webgl-context-lost', handleContextLost);
      window.removeEventListener('webgl-context-restored', handleContextRestored);
    };
  }, []);
  
  if (!showWarning) return null;
  
  return (
    <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white p-4 rounded-lg z-50 max-w-md text-center">
      <h3 className="font-bold mb-2">WebGL Context Lost</h3>
      <p className="text-sm mb-2">The 3D rendering context was lost. This can happen on low-memory devices or when switching tabs.</p>
      <p className="text-xs">Please refresh the page to restore 3D functionality.</p>
    </div>
  );
}

// Component to show model loading errors
function ModelErrorDisplay() {
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const handleError = (event) => {
      setError(event.detail);
    };
    
    window.addEventListener('model-error', handleError);
    
    return () => {
      window.removeEventListener('model-error', handleError);
    };
  }, []);
  
  if (!error) return null;
  
  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white p-3 rounded-lg z-50 max-w-md text-center">
      <h3 className="font-bold mb-1">Model Loading Error</h3>
      <p className="text-sm">{error}</p>
      <button 
        onClick={() => window.location.reload()}
        className="mt-2 px-3 py-1 bg-white text-red-500 rounded text-xs font-bold hover:bg-gray-100"
      >
        Reload Page
      </button>
    </div>
  );
}

// Responsive canvas component
function ResponsiveCanvas({ children }) {
  const canvasRef = useRef();
  
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.style.width = '100%';
        canvasRef.current.style.height = '100%';
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  
  return (
    <div ref={canvasRef} style={{ width: '100%', height: '100%' }}>
      {children}
    </div>
  );
}

export default function Scene() {
  const controlsRef = useRef();
  const [controlsEnabled, setControlsEnabled] = useState(false);
  const [lights, setLights] = useState({});
  
  // Get quality settings for device optimization
  const qualitySettings = getQualitySettings();
  
  // Handle control activation
  const handleControlChange = (event) => {
    setControlsEnabled(event.target.enabled);
  };

  return (
    <ResponsiveCanvas>
      <Canvas
        camera={{ position: [0, 2, 10], fov: 50 }}
        onCreated={({ gl, camera }) => {
          // Improve performance and mobile compatibility
          const pixelRatio = getOptimizedPixelRatio();
          gl.setPixelRatio(pixelRatio);
          
          // Handle resize properly
          const handleResize = () => {
            const canvas = gl.domElement;
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            
            if (canvas.width !== width || canvas.height !== height) {
              gl.setSize(width, height, false);
            }
          };
          
          // Initial size
          handleResize();
          
          // Listen for resize events
          window.addEventListener('resize', handleResize);
          
          // Cleanup
          return () => {
            window.removeEventListener('resize', handleResize);
          };
        }}
        // Make canvas responsive
        style={{ width: '100%', height: '100%' }}
        // Enable touch controls for mobile
        touch-action="none"
      >
        <ContextLossHandler />
        <ContextLossWarning />
        <ModelErrorDisplay />
        <RealisticEnvironment />
        <GlassyGround />
        <AutoCamera controlsEnabled={controlsEnabled} />
        <LightingControls setLights={setLights} />
        
        <Model />
        
        <OrbitControls
          ref={controlsRef}
          onChange={handleControlChange}
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={2}
          maxDistance={30}
          autoRotate={false}
          autoRotateSpeed={0}
          zoomSpeed={1.2}
          rotateSpeed={1.0}
          panSpeed={0.8}
          // Mobile touch controls
          enableDamping={true}
          dampingFactor={0.05}
        />
      </Canvas>
      <LightingControlPanel />
    </ResponsiveCanvas>
  );
}