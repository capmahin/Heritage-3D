/**
 * Utility functions for the Heritage 3D Demo
 */

/**
 * Detect if the user is on a mobile device
 * @returns {boolean} True if on mobile device
 */
export function isMobile() {
  if (typeof window === 'undefined') return false;
  
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

/**
 * Get optimized pixel ratio for the device
 * @returns {number} Pixel ratio (capped for performance)
 */
export function getOptimizedPixelRatio() {
  if (typeof window === 'undefined') return 1;
  
  const isMobileDevice = isMobile();
  const baseRatio = window.devicePixelRatio || 1;
  
  // Cap pixel ratio for better performance on mobile
  if (isMobileDevice) {
    return Math.min(baseRatio, 1.5);
  }
  
  // Cap pixel ratio on desktop for performance
  return Math.min(baseRatio, 2);
}

/**
 * Get optimized quality settings based on device
 * @returns {Object} Quality settings object
 */
export function getQualitySettings() {
  const isMobileDevice = isMobile();
  
  return {
    shadows: !isMobileDevice, // Disable shadows on mobile for performance
    antiAliasing: !isMobileDevice, // Disable AA on mobile for performance
    maxRenderScale: isMobileDevice ? 0.8 : 1.0, // Reduce render scale on mobile
    enablePostProcessing: !isMobileDevice, // Disable post-processing on mobile
    detailLevel: isMobileDevice ? 'low' : 'high' // Adjust detail level
  };
}