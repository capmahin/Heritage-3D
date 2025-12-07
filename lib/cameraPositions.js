import * as THREE from 'three';

export const cameraPositions = {
  // Default home position
  home: {
    position: [10, 5, 10],
    target: [0, 0, 0],
    fov: 50
  },
  
  // Menu positions
  architecture: {
    position: [15, 10, 0],
    target: [0, 5, 0],
    fov: 45
  },
  history: {
    position: [0, 20, 15],
    target: [0, 0, 0],
    fov: 35
  },
  artifacts: {
    position: [-15, 5, 5],
    target: [0, 2, 0],
    fov: 40
  },
  
  // Hotspot positions
  main_entrance: {
    position: [0, 3, 10],
    target: [0, 2, 0],
    fov: 30
  },
  central_dome: {
    position: [0, 15, 5],
    target: [0, 10, 0],
    fov: 25
  },
  ancient_wall: {
    position: [12, 4, 2],
    target: [10, 3, 0],
    fov: 35
  }
};

// Helper function to animate camera
export function animateCamera(camera, toPosition, toTarget, duration = 1000) {
  // Ensure we have Vector3 objects
  const targetPosition = toPosition instanceof THREE.Vector3 ? toPosition : new THREE.Vector3(...toPosition);
  const targetLookAt = toTarget instanceof THREE.Vector3 ? toTarget : new THREE.Vector3(...toTarget);
  
  const startPosition = camera.position.clone();
  const startTarget = camera.target?.clone() || new THREE.Vector3();
  const startTime = performance.now();

  function animate(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function for smooth animation
    const easeProgress = easeOutCubic(progress);
    
    // Interpolate position
    camera.position.lerpVectors(startPosition, targetPosition, easeProgress);
    
    // Interpolate lookAt target
    const currentTarget = new THREE.Vector3()
      .lerpVectors(startTarget, targetLookAt, easeProgress);
    camera.lookAt(currentTarget);
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }
  
  requestAnimationFrame(animate);
}

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3);
}