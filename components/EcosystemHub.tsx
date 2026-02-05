import React, { useState } from 'react';

interface Project { name: string; url: string; desc: string; }
interface Category { id: string; name: string; projects: Project[]; }

const DATA: Category[] = [
  { id: 'defi', name: 'DEFI', projects: [{ name: 'ALEX', url: 'https://alexgo.io/', desc: 'Full DeFi platform.' }] },
  { id: 'learn', name: 'LEARN', projects: [{ name: 'Docs', url: 'https://docs.stacks.co/', desc: 'Developer hub.' }] }
];

const EcosystemHub: React.FC<{ onBack: () => void; playSFX: (t: any) => void }> = ({ onBack, playSFX }) => {
  const [cat, setCat] = useState<Category | null>(null);
  return (
    <div className="fixed inset-0 z-[60] bg-black p-12 flex flex-col font-mono">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="flex flex-col gap-2 h-full">{Array.from({length: 30}).map((_, i) => <div key={i} className="h-px w-full border-b border-[#F7931A]/20" />)}</div>
      </div>
      <div className="relative z-10 flex justify-between border-b-4 border-[#F7931A] pb-6 mb-12">
        <h1 className="text-2xl text-white font-black">ARCADE // <span className="text-[#F7931A]">HUB</span></h1>
        <button onClick={onBack} className="text-[#F7931A] text-xs font-black">BACK</button>
      </div>
      <div className="relative z-10 flex-1 grid grid-cols-2 md:grid-cols-4 gap-6">
        {!cat ? DATA.map(c => (
          <button key={c.id} onClick={() => setCat(c)} className="card-ui p-8 border-white/10 hover:border-[#F7931A] transition-all flex flex-col items-center">
            <span className="text-white font-black text-xl">{c.name}</span>
          </button>
        )) : (
          <div className="col-span-full">
            <button onClick={() => setCat(null)} className="mb-8 text-[#F7931A] text-xs">← ALL</button>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {cat.projects.map((p, i) => (
                <div key={i} className="card-ui p-6 border-white/5">
                  <h3 className="text-[#F7931A] font-black mb-2 uppercase">{p.name}</h3>
                  <p className="text-white/40 text-xs mb-6">{p.desc}</p>
                  <a href={p.url} target="_blank" className="pill-button-large !py-3 !text-[10px] !w-full justify-center">OPEN</a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default EcosystemHub;