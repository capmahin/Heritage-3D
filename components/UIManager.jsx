'use client';

import { useState, useEffect } from 'react';
import ContentPanel from './ContentPanel';

export default function UIManager() {
  const [activeMenu, setActiveMenu] = useState(null);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [language, setLanguage] = useState('EN'); // Added language state with default 'EN'

  // Handle menu click events
  const handleMenuClick = (menuId) => {
    setActiveMenu(menuId);
    setActiveHotspot(null);
    
    // Dispatch event for NavigationHistory
    window.dispatchEvent(new CustomEvent('menu-clicked', {
      detail: { type: 'menu-click', id: menuId }
    }));
  };

  // Handle hotspot click events
  const handleHotspotClick = (event) => {
    setActiveHotspot(event.detail);
    setActiveMenu(null);
    
    // Event is already dispatched from Hotspots component
  };

  // Set up event listeners
  useEffect(() => {
    window.addEventListener('hotspot-clicked', handleHotspotClick);
    
    return () => {
      window.removeEventListener('hotspot-clicked', handleHotspotClick);
    };
  }, []);

  // Render the ContentPanel with the proper props
  return <ContentPanel activeMenu={activeMenu} activeHotspot={activeHotspot} language={language} />;
}