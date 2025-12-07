'use client';

import { useThree } from '@react-three/fiber';
import { useState } from 'react';

export default function LightingControls() {
  const { scene } = useThree();
  const [lightIntensity, setLightIntensity] = useState(1);
  
  return (
    <>
      {/* Ambient Light */}
      <ambientLight intensity={0.3} />
      
      {/* Directional Light (Sun) */}
      <directionalLight
        position={[10, 20, 10]}
        intensity={lightIntensity}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      >
        <orthographicCamera attach="shadow-camera" args={[-20, 20, 20, -20]} />
      </directionalLight>
      
      {/* Spotlights for highlighting */}
      <spotLight
        position={[0, 15, 0]}
        angle={0.3}
        penumbra={1}
        intensity={0.5}
        castShadow
      />
      
      {/* Hemisphere Light for natural outdoor effect */}
      <hemisphereLight
        args={['#87CEEB', '#8B7355', 0.3]}
      />
    </>
  );
}