'use client';

import { useState, useEffect } from 'react';
import { contentData } from '@/lib/contentData';

export default function ContentPanel({ activeMenu, activeHotspot, language }) {
  const [content, setContent] = useState(null);
  
  useEffect(() => {
    if (activeHotspot) {
      setContent(contentData.hotspots[activeHotspot.id]);
    } else if (activeMenu) {
      setContent(contentData.menus[activeMenu]);
    } else {
      setContent(null);
    }
  }, [activeMenu, activeHotspot]);
  
  if (!content) return null;
  
  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 bg-white/95 backdrop-blur-sm border-t border-gray-200">
      <div className="container mx-auto p-6 max-h-96 overflow-y-auto">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Text Content */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-4">
              {content.title[language]}
            </h2>
            <p className="text-gray-700 mb-4">
              {content.description[language]}
            </p>
            
            {/* Child Hotspots */}
            {content.childHotspots && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-3">Explore Further:</h3>
                <div className="flex flex-wrap gap-2">
                  {content.childHotspots.map((hotspot) => (
                    <button
                      key={hotspot.id}
                      className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-3 py-1 rounded-lg"
                    >
                      {hotspot.title[language]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* Media Content */}
          <div className="w-full md:w-1/3">
            {content.media && (
              <div className="space-y-4">
                {content.media.images?.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt=""
                    className="w-full h-auto rounded-lg shadow"
                  />
                ))}
                
                {content.media.video && (
                  <video
                    src={content.media.video}
                    controls
                    className="w-full rounded-lg"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}