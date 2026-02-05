import React from 'react';

interface VisualOverlayProps {
  darken: number;
  blur: number;
  showSpinner: boolean;
  progressiveDarken: boolean;
  loadingText?: string;
}

const VisualOverlay: React.FC<VisualOverlayProps> = ({ 
  darken, 
  blur, 
  showSpinner, 
  progressiveDarken, 
  loadingText = "LOADING..." 
}) => {
  return (
    <div 
      className="fixed inset-0 z-[200] pointer-events-none flex items-center justify-center transition-all duration-700 ease-in-out"
      style={{
        backgroundColor: `rgba(0,0,0, ${progressiveDarken ? 0.98 : darken})`,
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
      }}
    >
      <div className="flex flex-col items-center">
        {showSpinner && (
          <div className="flex flex-col items-center animate-entrance">
            <div className="relative w-28 h-28 mb-12">
              <div className="absolute inset-0 border-[4px] border-white/5 border-t-[#F7931A] rounded-full animate-spin" style={{ animationDuration: '0.7s' }} />
              <div className="absolute -inset-4 border-[1px] border-white/10 rounded-full animate-pulse opacity-20" />
              <div className="absolute inset-0 flex items-center justify-center">
                 <span className="text-[#F7931A] text-4xl font-black">₿</span>
              </div>
            </div>
            
            <p className="text-white text-[13px] tracking-[0.5em] uppercase font-black text-center max-w-sm leading-relaxed">
              {loadingText}
            </p>
            
            <div className="mt-14 flex space-x-5">
              <div className="w-2.5 h-2.5 bg-[#F7931A] rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
              <div className="w-2.5 h-2.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2.5 h-2.5 bg-[#F7931A] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisualOverlay;