'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Sky } from '@react-three/drei';
import { useEffect, useRef, useState } from 'react';
import Model from './Model';

// Realistic sky environment with glassy effects
function RealisticEnvironment() {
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
        count={1000} 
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
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
      <planeGeometry args={[100, 100]} />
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

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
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
  
  const handlePresetChange = (presetKey, presetName) => {
    setCurrentPreset(presetName);
    const event = new KeyboardEvent('keydown', { key: presetKey });
    window.dispatchEvent(event);
  };

  return (
    <div className="fixed bottom-4 left-4 bg-black/70 text-white p-4 rounded-lg z-50">
      <h3 className="font-bold mb-2">Lighting Controls</h3>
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
      <div className="mt-2 text-xs text-gray-300">
        Or press keys 1-5
      </div>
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
    };
    
    const handleContextRestored = () => {
      console.log('WebGL context restored');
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

export default function Scene() {
  const controlsRef = useRef();
  const [controlsEnabled, setControlsEnabled] = useState(false);
  const [lights, setLights] = useState({});
  
  // Handle control activation
  const handleControlChange = (event) => {
    setControlsEnabled(event.target.enabled);
  };

  return (
    <>
      <Canvas
        camera={{ position: [0, 2, 10], fov: 50 }}
        style={{ width: '100%', height: '100vh' }}
        onCreated={({ gl }) => {
          // Improve performance
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          gl.setSize(window.innerWidth, window.innerHeight);
        }}
      >
        <ContextLossHandler />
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
        />
      </Canvas>
      <LightingControlPanel />
    </>
  );
}