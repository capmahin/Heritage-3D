'use client';

import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { hotspots } from '@/lib/constants';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function Hotspots() {
  const { camera } = useThree();
  const isAnimatingRef = useRef(false);
  const [hoveredHotspot, setHoveredHotspot] = useState(null);
  
  // Improved camera animation function
  const animateCamera = (targetPosition, targetLookAt, duration = 1000) => {
    if (isAnimatingRef.current) return; // Prevent multiple animations
    
    isAnimatingRef.current = true;
    const startPosition = camera.position.clone();
    const startLookAt = camera.getWorldDirection(new THREE.Vector3()).clone();
    const startTime = performance.now();
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out function for smooth animation
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      
      // Interpolate camera position
      camera.position.lerpVectors(startPosition, targetPosition, easeProgress);
      
      // For lookAt, we interpolate the target point
      const currentLookAt = new THREE.Vector3()
        .lerpVectors(startLookAt, targetLookAt, easeProgress);
      
      camera.lookAt(currentLookAt);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        isAnimatingRef.current = false;
      }
    };
    
    requestAnimationFrame(animate);
  };
  
  const handleHotspotClick = (hotspot) => {
    try {
      // Use the improved animation function
      const targetPos = new THREE.Vector3(...hotspot.cameraPosition);
      const targetLook = new THREE.Vector3(...hotspot.targetPosition);
      
      animateCamera(targetPos, targetLook);
      
      // Dispatch custom event for UI to handle
      window.dispatchEvent(new CustomEvent('hotspot-clicked', {
        detail: hotspot
      }));
    } catch (error) {
      console.error('Error handling hotspot click:', error);
    }
  };
  
  return hotspots.map((hotspot, index) => (
    <mesh
      key={index}
      position={hotspot.position}
      onClick={() => handleHotspotClick(hotspot)}
      onPointerOver={(e) => {
        document.body.style.cursor = 'pointer';
        setHoveredHotspot(hotspot.id);
        // Prevent interference with controls
        e.stopPropagation();
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        setHoveredHotspot(null);
      }}
    >
      <sphereGeometry args={[0.3, 16, 16]} />
      <meshBasicMaterial 
        color={hoveredHotspot === hotspot.id ? "#FF9800" : "#FF5722"} 
        transparent 
        opacity={0.7} 
      />
      
      <Html distanceFactor={10} center>
        <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1 shadow-lg border border-gray-200">
          {/* Fixed: Access the EN property of the title object */}
          <p className="text-sm font-semibold text-gray-800">{hotspot.title.EN}</p>
        </div>
      </Html>
    </mesh>
  ));
}