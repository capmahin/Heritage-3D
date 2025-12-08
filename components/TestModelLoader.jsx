'use client';

import { useState, useEffect } from 'react';

export default function TestModelLoader() {
  const [status, setStatus] = useState('idle');
  const [results, setResults] = useState([]);

  const testModelLoading = async () => {
    setStatus('testing');
    setResults([]);
    
    try {
      // Test if heritage building model file exists
      const buildingFilePath = '/models/heritage_building.glb';
      
      // Test building model
      try {
        const response = await fetch(buildingFilePath, { method: 'HEAD' });
        setResults(prev => [...prev, {
          test: `Heritage building model file access`,
          status: response.ok ? 'PASS' : 'FAIL',
          details: response.ok ? `Status: ${response.status}` : `Status: ${response.status} ${response.statusText}`
        }]);
      } catch (error) {
        setResults(prev => [...prev, {
          test: `Heritage building model file access`,
          status: 'FAIL',
          details: error.message
        }]);
      }
      
      // Test building model file size
      try {
        const response = await fetch(buildingFilePath, { method: 'HEAD' });
        if (response.ok) {
          const contentLength = response.headers.get('content-length');
          const size = contentLength ? parseInt(contentLength) : 0;
          setResults(prev => [...prev, {
            test: `Heritage building model file size`,
            status: size > 100 ? 'PASS' : 'WARN',
            details: `${size} bytes ${size <= 100 ? '(Very small, might be empty)' : ''}`
          }]);
        }
      } catch (error) {
        setResults(prev => [...prev, {
          test: `Heritage building model file size`,
          status: 'FAIL',
          details: error.message
        }]);
      }
      
      setStatus('completed');
    } catch (error) {
      setStatus('error');
      setResults(prev => [...prev, {
        test: 'Overall test',
        status: 'FAIL',
        details: error.message
      }]);
    }
  };

  return (
    <div className="fixed top-4 right-4 bg-white p-4 rounded-lg shadow-lg z-50 max-w-xs hidden md:block">
      <h3 className="font-bold mb-2">Heritage Building Test</h3>
      <div className="mb-2">
        Status: <span className="font-mono">{status}</span>
      </div>
      
      {results.length > 0 && (
        <div className="mb-2 max-h-40 overflow-y-auto">
          {results.map((result, index) => (
            <div key={index} className="text-xs mb-1">
              <span className={`font-bold ${result.status === 'PASS' ? 'text-green-600' : result.status === 'WARN' ? 'text-yellow-600' : 'text-red-600'}`}>
                {result.status}
              </span>: {result.test}
              <div className="text-gray-500 ml-2">{result.details}</div>
            </div>
          ))}
        </div>
      )}
      
      <button
        onClick={testModelLoading}
        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm w-full"
        disabled={status === 'testing'}
      >
        {status === 'testing' ? 'Testing...' : 'Test Heritage Building'}
      </button>
    </div>
  );
}