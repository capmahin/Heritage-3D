'use client';

import { useState, useEffect } from 'react';

interface ModelInfo {
  heritageBuilding: {
    exists: boolean;
    size: number | null;
    readable: number | null;
  };
  duck: {
    exists: boolean;
    size: number | null;
    readable: number | null;
  };
}

export default function ModelTestPage() {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchModelInfo = async () => {
      try {
        const response = await fetch('/api/model-test');
        const data = await response.json();
        setModelInfo(data);
        setLoading(false);
      } catch (err: any) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchModelInfo();
  }, []);

  const testModelAccess = async (modelPath: string) => {
    try {
      const response = await fetch(modelPath, { method: 'HEAD' });
      alert(`Model access test for ${modelPath}: ${response.ok ? 'SUCCESS' : 'FAILED'} (Status: ${response.status})`);
    } catch (err: any) {
      alert(`Model access test for ${modelPath}: ERROR - ${err.message}`);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!modelInfo) return <div>No model info available</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Model File Test</h1>
      
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Heritage Building Model</h2>
        <p>Exists: {modelInfo.heritageBuilding.exists ? 'Yes' : 'No'}</p>
        <p>Size: {modelInfo.heritageBuilding.size ? `${modelInfo.heritageBuilding.size} bytes` : 'N/A'}</p>
        <button 
          onClick={() => testModelAccess('/models/heritage_building.glb')}
          className="mt-2 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Test Access
        </button>
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Duck Model</h2>
        <p>Exists: {modelInfo.duck.exists ? 'Yes' : 'No'}</p>
        <p>Size: {modelInfo.duck.size ? `${modelInfo.duck.size} bytes` : 'N/A'}</p>
        <button 
          onClick={() => testModelAccess('/models/duck.glb')}
          className="mt-2 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Test Access
        </button>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2">Try Loading Models</h2>
        <p>Refresh the main page to see if models load correctly.</p>
        <a href="/" className="mt-4 inline-block bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">
          Go to Main Page
        </a>
      </div>
    </div>
  );
}