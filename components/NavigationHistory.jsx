'use client';

import { useState, useEffect } from 'react';
import { menuItems, hotspots } from '@/lib/constants';

export default function NavigationHistory() {
  const [history, setHistory] = useState([]);
  const [currentPosition, setCurrentPosition] = useState(0);

  // Listen to navigation events
  useEffect(() => {
    const handleMenuClick = (event) => {
      if (event.detail?.type === 'menu-click') {
        const menuItem = menuItems.find(item => item.id === event.detail.id);
        if (menuItem) {
          addToHistory({
            type: 'menu',
            id: menuItem.id,
            title: menuItem.title.EN,
            timestamp: new Date()
          });
        }
      }
    };

    const handleHotspotClick = (event) => {
      if (event.detail) {
        addToHistory({
          type: 'hotspot',
          id: event.detail.id,
          title: event.detail.title.EN,
          timestamp: new Date()
        });
      }
    };

    window.addEventListener('menu-clicked', handleMenuClick);
    window.addEventListener('hotspot-clicked', handleHotspotClick);
    
    return () => {
      window.removeEventListener('menu-clicked', handleMenuClick);
      window.removeEventListener('hotspot-clicked', handleHotspotClick);
    };
  }, []);

  const addToHistory = (item) => {
    // Remove any items after current position (if we're not at the end)
    const newHistory = history.slice(0, currentPosition + 1);
    
    // Add new item
    setHistory([...newHistory, item]);
    setCurrentPosition(newHistory.length);
  };

  const goBack = () => {
    if (currentPosition > 0) {
      setCurrentPosition(prev => prev - 1);
      
      // Trigger back navigation
      window.dispatchEvent(new CustomEvent('navigate-back', {
        detail: history[currentPosition - 1]
      }));
    }
  };

  const goForward = () => {
    if (currentPosition < history.length - 1) {
      setCurrentPosition(prev => prev + 1);
      
      // Trigger forward navigation
      window.dispatchEvent(new CustomEvent('navigate-forward', {
        detail: history[currentPosition + 1]
      }));
    }
  };

  const goToHistoryItem = (index) => {
    setCurrentPosition(index);
    
    window.dispatchEvent(new CustomEvent('navigate-to-history', {
      detail: { item: history[index], index }
    }));
  };

  const clearHistory = () => {
    setHistory([]);
    setCurrentPosition(0);
  };

  return (
    <div className="absolute bottom-20 left-4 z-10 hidden md:block">
      <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-2xl border border-gray-200 max-w-sm">
        {/* Navigation Controls */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex space-x-2">
            <button
              onClick={goBack}
              disabled={currentPosition === 0}
              className="px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Back
            </button>
            <button
              onClick={goForward}
              disabled={currentPosition === history.length - 1}
              className="px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Forward →
            </button>
          </div>
          
          <button
            onClick={clearHistory}
            className="px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-sm"
          >
            Clear
          </button>
        </div>

        {/* Breadcrumb Trail */}
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">Navigation Path:</h3>
          <div className="flex items-center flex-wrap gap-2">
            {/* Home */}
            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
              Home
            </span>
            
            {/* History Items */}
            {history.slice(0, currentPosition + 1).map((item, index) => (
              <div key={index} className="flex items-center">
                <span className="text-gray-400 mx-1">→</span>
                <button
                  onClick={() => goToHistoryItem(index)}
                  className={`px-2 py-1 rounded text-sm transition-colors ${
                    index === currentPosition
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                  }`}
                >
                  {item.type === 'menu' ? '📁' : '📍'} {item.title}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed History List */}
        <div className="max-h-40 overflow-y-auto">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">History:</h3>
          <div className="space-y-2">
            {history.length === 0 ? (
              <p className="text-gray-500 text-sm italic">No navigation history yet</p>
            ) : (
              history.map((item, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                    index === currentPosition
                      ? 'bg-blue-50 border border-blue-200'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => goToHistoryItem(index)}
                >
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 rounded-full ${
                      index === currentPosition ? 'bg-blue-600' : 'bg-gray-300'
                    }`} />
                    <span className="text-gray-700">{item.title}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                      {item.type}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.timestamp.toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Total Steps: {history.length}</span>
            <span>Current: {currentPosition + 1}</span>
            <span>
              Depth: {history.filter(h => h.type === 'hotspot').length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}