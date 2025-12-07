'use client';

export default function LoadingSpinner() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-gray-100">
      {/* Animated 3D Spinner */}
      <div className="relative w-32 h-32 mb-8">
        {/* Outer ring */}
        <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-ping" />
        
        {/* Middle ring */}
        <div className="absolute inset-4 border-4 border-transparent rounded-full border-t-blue-500 animate-spin" />
        
        {/* Inner ring */}
        <div className="absolute inset-8 border-4 border-transparent rounded-full border-b-blue-700 animate-spin-slow" />
        
        {/* Center sphere */}
        <div className="absolute inset-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full animate-pulse" />
      </div>

      {/* Loading text with dots animation */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Loading Heritage Experience
        </h2>
        <p className="text-gray-600 mb-4">
          Preparing your 3D interactive journey
        </p>
        
        {/* Progress dots */}
        <div className="flex justify-center space-x-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
        
        {/* Progress bar */}
        <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden mt-8">
          <div 
            className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full animate-progress"
            style={{ width: '85%' }}
          />
        </div>
        
        {/* Loading tips */}
        <div className="mt-8 space-y-1">
          <p className="text-sm text-gray-500">
            🔄 Loading 3D models...
          </p>
          <p className="text-sm text-gray-500">
            📊 Initializing navigation system...
          </p>
          <p className="text-sm text-gray-500">
            🌐 Setting up multilingual interface...
          </p>
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes progress {
          0% { width: 0%; }
          50% { width: 85%; }
          100% { width: 85%; }
        }
        
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
        
        .animate-progress {
          animation: progress 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}