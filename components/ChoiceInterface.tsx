
import React, { useEffect, useState } from 'react';
import { Choice } from '../types';

interface ChoiceInterfaceProps {
  prompt: string;
  choices: Choice[];
  timeoutMs: number;
  onSelect: (choiceId: string) => void;
  stepInfo?: string;
}

const ChoiceInterface: React.FC<ChoiceInterfaceProps> = ({ prompt, choices, timeoutMs, onSelect, stepInfo }) => {
  const [timeLeft, setTimeLeft] = useState(timeoutMs);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    if (timeLeft <= 0) {
      if (choices.length > 0) {
        onSelect(choices[0].id);
      }
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => Math.max(0, prev - 100)), 100);
    return () => clearInterval(timer);
  }, [timeLeft, choices, onSelect, isPaused]);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-entrance">
      {/* Centered Decision Card - Matches Screenshot Perfectly */}
      <div className="w-full max-w-[500px] flex flex-col items-center justify-center gap-10 p-12 relative rounded-[50px] border border-white/5 bg-black/40 backdrop-blur-[80px] shadow-[0_40px_100px_rgba(0,0,0,0.9)] overflow-hidden">
        
        {/* Subtle orange inner border glow from screenshot */}
        <div className="absolute inset-0 border border-[#F7931A]/10 rounded-[50px] pointer-events-none"></div>

        {/* QUERY Badge - Centered as per screenshot */}
        <div className="bg-black/40 border border-[#F7931A]/40 px-5 py-1.5 rounded-lg mb-2">
          <span className="text-[10px] font-black text-[#F7931A] tracking-[0.3em] uppercase">QUERY</span>
        </div>

        {/* Main Prompt - Punchy Caps */}
        <h2 className="text-4xl md:text-5xl text-white font-[900] text-center tracking-tighter uppercase leading-none">
          {prompt}
        </h2>

        {/* Vertical Pill Choices Stack */}
        <div className="w-full flex flex-col gap-4 px-6">
          {choices.map((c) => (
            <button 
              key={c.id} 
              onClick={() => onSelect(c.id)} 
              className="w-full py-5 rounded-full font-black text-lg transition-all duration-300 uppercase tracking-[0.2em] bg-[#F7931A] text-black shadow-[0_10px_40px_rgba(247,147,26,0.3)] hover:scale-[1.03] active:scale-[0.98] active:brightness-90"
            >
              {c.text}
            </button>
          ))}
        </div>

        {/* Footer: Progress Bar and Sync Text */}
        <div className="w-full flex flex-col items-center gap-4 mt-4">
          <div className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#F7931A] transition-all duration-100 linear shadow-[0_0_15px_rgba(247,147,26,1)]" 
              style={{ width: `${(timeLeft / timeoutMs) * 100}%` }} 
            />
          </div>
          <div className="flex items-center gap-6">
             <button 
                onClick={() => setIsPaused(!isPaused)}
                className="text-white/20 hover:text-[#F7931A] transition-colors text-[9px] font-black uppercase tracking-widest"
             >
                {isPaused ? 'RESUME' : 'PAUSE'}
             </button>
             <span className="text-[10px] text-white/30 font-black uppercase tracking-[0.3em] pointer-events-none">
               {isPaused ? 'SYNC HALTED' : `AUTO-SYNCING IN ${Math.ceil(timeLeft / 1000)}S`}
             </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChoiceInterface;
