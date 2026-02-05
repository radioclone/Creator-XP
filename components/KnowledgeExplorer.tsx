
import React from 'react';

interface Resource { 
  name: string; 
  url: string; 
  desc: string; 
  isFeatured?: boolean; 
  isUpcoming?: boolean;
  thumbnail?: string;
}

interface Category { id: string; name: string; items: Resource[]; }

const RESOURCES: Category[] = [
  { 
    id: 'core', 
    name: 'LEARNING PATHS', 
    items: [
      { 
        name: 'DevRel Academy', 
        url: 'https://www.skool.com/stackers', 
        desc: 'Official Stacks DevRel community. Guided courses, badges, and peer support for Bitcoin developers.',
        isFeatured: true,
        thumbnail: 'https://logo.clearbit.com/skool.com'
      },
      { 
        name: 'Clarity Guide', 
        url: 'https://docs.stacks.co/write-smart-contracts', 
        desc: 'The safer, decidable language for Bitcoin smart contracts.',
        thumbnail: 'https://stacks.co/favicon.ico'
      },
      { 
        name: 'sBTC Overview', 
        url: 'https://docs.stacks.co/sbtc', 
        desc: 'Understanding the 1:1 Bitcoin-backed asset on Stacks.',
        thumbnail: 'https://stacks.co/favicon.ico'
      }
    ] 
  },
  { 
    id: 'upcoming', 
    name: 'UPCOMING PIPELINE', 
    items: [
      { 
        name: 'BTC University', 
        url: 'https://www.skool.com/btcu-3446', 
        desc: 'Upcoming ecosystem project focusing on Bitcoin-native education and deep Stacks integration.',
        isUpcoming: true,
        thumbnail: 'https://logo.clearbit.com/skool.com'
      },
      { 
        name: 'Nakamoto Release', 
        url: 'https://stacks.co/nakamoto', 
        desc: 'The next evolution of Stacks block production and fast transactions.',
        thumbnail: 'https://stacks.co/favicon.ico'
      }
    ] 
  },
  { 
    id: 'eco', 
    name: 'COMMUNITY & TOOLS', 
    items: [
      { 
        name: 'Clarinet CLI', 
        url: 'https://docs.hiro.so/clarinet', 
        desc: 'The fundamental tool for local Clarity development.',
        thumbnail: 'https://hiro.so/favicon.ico'
      },
      { 
        name: 'Leather Wallet', 
        url: 'https://leather.io', 
        desc: 'Authoritative wallet for Bitcoin and Stacks assets.',
        thumbnail: 'https://leather.io/favicon.ico'
      },
      { 
        name: 'Stacks Discord', 
        url: 'https://discord.gg/stacks', 
        desc: 'Join thousands of developers building on Bitcoin.',
        thumbnail: 'https://discord.com/favicon.ico'
      }
    ] 
  }
];

const KnowledgeExplorer: React.FC<{ onBack: () => void; playSFX: (t: any) => void }> = ({ onBack, playSFX }) => {
  return (
    <div className="fixed inset-0 z-[60] bg-[#050505] p-12 flex flex-col animate-entrance overflow-hidden">
      <div className="flex justify-between items-center border-b border-white/10 pb-10 mb-10">
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 bg-[#F7931A] rounded-2xl flex items-center justify-center font-black text-black text-xl shadow-lg">₿</div>
          <h1 className="text-3xl font-black uppercase tracking-tight">STACKS RESOURCES</h1>
        </div>
        <button onClick={() => { playSFX('click'); onBack(); }} className="pill-button-large pill-button-outline !px-10 !py-3 !text-[12px] !font-black">
          CLOSE HUB
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-6 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {RESOURCES.map(cat => (
            <div key={cat.id} className="flex flex-col gap-6">
              <h2 className="text-[#F7931A] font-black text-sm uppercase tracking-[0.25em] opacity-80 border-b border-[#F7931A]/20 pb-3">{cat.name}</h2>
              <div className="flex flex-col gap-4">
                {cat.items.map((item, i) => (
                  <a 
                    key={i} 
                    href={item.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={() => playSFX('click')}
                    className={`card-ui p-6 border-white/5 bg-white/[0.01] hover:bg-white/[0.04] hover:border-white/20 transition-all duration-300 flex flex-col gap-4 group relative overflow-hidden
                      ${item.isFeatured ? 'border-[#F7931A]/40 bg-[#F7931A]/5 shadow-[0_0_40px_rgba(247,147,26,0.15)]' : ''}
                      ${item.isUpcoming ? 'border-blue-500/20 bg-blue-500/5' : ''}
                    `}
                  >
                    {(item.isFeatured || item.isUpcoming) && (
                      <div className={`absolute top-0 right-0 text-[8px] font-black px-3 py-1 rounded-bl-lg uppercase tracking-widest ${item.isFeatured ? 'bg-[#F7931A] text-black' : 'bg-blue-500 text-white'}`}>
                        {item.isFeatured ? 'FEATURED' : 'UPCOMING'}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-white/5 overflow-hidden flex-shrink-0 border border-white/10 group-hover:border-[#F7931A]/30 transition-colors">
                        {item.thumbnail ? (
                          <img src={item.thumbnail} className="w-full h-full object-cover p-1" alt="" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#F7931A] font-bold text-xs uppercase">
                            {item.name[0]}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <span className={`text-white font-black text-base tracking-tight uppercase group-hover:text-[#F7931A] transition-colors truncate ${item.isFeatured ? 'text-[#F7931A]' : ''}`}>
                            {item.name}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-white/30 text-[13px] font-medium leading-relaxed group-hover:text-white/60 transition-colors">
                      {item.desc}
                    </p>
                    
                    <div className="mt-2 flex items-center gap-2 text-[10px] font-bold text-white/10 group-hover:text-[#F7931A]/50 transition-colors uppercase tracking-widest">
                      <span>VISIT PROJECT</span>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeExplorer;
