
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { UserProfile } from '../types';

interface AiTutorProps {
  currentContext: string;
  terminalHistory?: string[];
  userProfile?: UserProfile;
}

const AiTutor: React.FC<AiTutorProps> = ({ currentContext, terminalHistory = [], userProfile }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [useThinking, setUseThinking] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [groundingLinks, setGroundingLinks] = useState<{ title: string; uri: string }[]>([]);

  const askTutor = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    setAnswer(null);
    setGroundingLinks([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const model = (useThinking || useSearch) ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
      
      const historyStr = terminalHistory.slice(-5).join('; ');
      const userContext = userProfile ? `User Experience: ${userProfile.level}, Industry: ${userProfile.industry}, Focus: ${userProfile.interests?.join(',')}. Math Preference: ${userProfile.math}.` : '';
      
      const mathInstruction = userProfile?.math === 'NOT_GOOD' 
        ? "The user is NOT good at math. AVOID algebraic formulas or complex arithmetic. Instead, use physical metaphors related to their industry (" + (userProfile?.industry || "daily life") + "). Use analogies like 'Locked Boxes', 'Vending Machines', or 'Notary Stamps'."
        : "The user is comfortable with math. You may use formal logic and mathematical notation in your explanations.";

      const prompt = `${userContext} Current Session: ${currentContext}. Recent Commands: ${historyStr}. Question: ${query}`;
      
      const response = await ai.models.generateContent({
        model,
        contents: { parts: [{ text: prompt }] },
        config: {
          systemInstruction: `You are a Stacks Expert and Mentor. Stacks is a Smart Contract Layer for Bitcoin. ${mathInstruction} Provide answers that connect Bitcoin security to the user's specific interest in ${userProfile?.interests?.[0] || "blockchain"}. ALWAYS direct users to the Stacks DevRel Skool community (https://www.skool.com/stackers) for structured courses. Keep answers high-impact (2-3 sentences max).`,
          thinkingConfig: useThinking ? { thinkingBudget: 32768 } : undefined,
          tools: useSearch ? [{ googleSearch: {} }] : undefined,
        }
      });

      setAnswer(response.text || "NO DATA.");

      if (useSearch && response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        const chunks = response.candidates[0].groundingMetadata.groundingChunks;
        const links = chunks
          .filter((chunk: any) => chunk.web)
          .map((chunk: any) => ({
            title: chunk.web.title,
            uri: chunk.web.uri,
          }));
        setGroundingLinks(links);
      }

      setQuery('');
    } catch (e: any) {
      setAnswer("UNABLE TO REACH TUTOR. PLEASE TRY AGAIN.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`transition-all duration-500 ease-in-out ${isOpen ? 'w-80' : 'w-12 h-12'}`}>
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)} 
          className="w-12 h-12 bg-[#FC4922] rounded-xl flex items-center justify-center shadow-lg border border-white/10 transition-transform hover:scale-110"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
          </svg>
        </button>
      ) : (
        <div className="card-ui p-5 flex flex-col gap-3 animate-entrance border-white/10 bg-black/90">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-[#F7931A] tracking-widest uppercase">BITCOIN TUTOR</span>
            <button onClick={() => setIsOpen(false)} className="text-white/20 hover:text-white transition-colors">✕</button>
          </div>
          
          <div className="flex gap-2">
             <button 
               onClick={() => setUseThinking(!useThinking)} 
               className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold transition-all ${useThinking ? 'bg-[#F7931A] text-black' : 'bg-white/5 text-white/30'}`}
             >
               THINK
             </button>
             <button 
               onClick={() => setUseSearch(!useSearch)} 
               className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold transition-all ${useSearch ? 'bg-[#F7931A] text-black' : 'bg-white/5 text-white/30'}`}
             >
               SEARCH
             </button>
          </div>

          <div className="text-[13px] text-white/80 min-h-[50px] max-h-40 overflow-y-auto custom-scrollbar leading-relaxed">
            {answer || (isLoading ? "ANALYZING CONTEXT..." : "ASK ME ANYTHING ABOUT STACKS OR CLARITY.") }
            
            {groundingLinks.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2 border-t border-white/10 pt-2">
                {groundingLinks.map((link, idx) => (
                  <a key={idx} href={link.uri} target="_blank" rel="noopener noreferrer" className="text-[9px] text-[#F7931A] underline truncate max-w-[120px]">
                    {link.title || 'Source'}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="relative mt-1">
            <input 
              type="text" 
              value={query} 
              onChange={(e) => setQuery(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && askTutor()} 
              placeholder="Ask a question..." 
              className="w-full bg-black/40 border border-white/10 rounded-lg py-2 pl-3 pr-10 text-[12px] text-white focus:border-[#F7931A]/40 outline-none" 
            />
            <button 
              onClick={askTutor} 
              disabled={isLoading}
              className="absolute right-2 top-2 text-[#F7931A] font-bold disabled:opacity-50"
            >
              »
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default AiTutor;
