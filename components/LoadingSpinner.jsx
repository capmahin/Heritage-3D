'use client';

export default function LoadingSpinner() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="flex flex-col items-center">
        <div className="relative">
          {/* Main spinner */}
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          
          {/* Inner dot */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full"></div>
        </div>
        
        {/* Loading text */}
        <p className="mt-4 text-white font-medium">Loading 3D Model...</p>
        
        {/* Progress indicators */}
        <div className="flex justify-center space-x-2 mt-4">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
        
        {/* Progress bar */}
        <div className="w-64 h-2 bg-gray-700 rounded-full overflow-hidden mt-8">
          <div 
            className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full animate-progress"
            style={{ width: '85%' }}
          />
        </div>
        
        {/* Loading tips */}
        <div className="mt-8 space-y-1 text-center max-w-md">
          <p className="text-sm text-gray-300">
            🔄 Loading 3D models...
          </p>
          <p className="text-sm text-gray-300">
            📊 Initializing navigation system...
          </p>
          <p className="text-sm text-gray-300">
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
        
        .animate-progress {
          animation: progress 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}