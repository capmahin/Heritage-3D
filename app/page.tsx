'use client';

import { Suspense } from 'react';
import Scene from '@/components/Scene';
import UIManager from '@/components/UIManager';
import NavigationHistory from '@/components/NavigationHistory';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorBoundary from '@/components/ErrorBoundary';
import TestModelLoader from '@/components/TestModelLoader';

export default function HomePage() {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div className="absolute top-4 left-4 z-50 bg-black/70 text-white p-2 rounded text-sm max-w-xs md:max-w-md">
        Heritage Building 3D Model (Press 'T' to toggle view)
      </div>
      <div className="absolute top-4 right-4 z-50 bg-black/70 text-white p-2 rounded text-sm max-w-xs md:max-w-md">
        Lighting: Press 1-5 for different effects
      </div>
      <ErrorBoundary>
        <Suspense fallback={<LoadingSpinner />}>
          <Scene />
          <UIManager />
          <NavigationHistory />
        </Suspense>
      </ErrorBoundary>
      <TestModelLoader />
    </div>
  );
}