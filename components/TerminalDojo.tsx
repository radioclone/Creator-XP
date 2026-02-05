
import React, { useState, useEffect, useRef } from 'react';
import { DojoLesson, UserProfile } from '../types';

interface TerminalDojoProps {
  onComplete: () => void;
  onQuit: () => void;
  onHistoryChange?: (history: string[]) => void;
  playSFX: (type: 'click' | 'hover' | 'error') => void;
  userProfile?: UserProfile;
}

const LESSONS: DojoLesson[] = [
  {
    id: 'cli_fundamentals',
    title: 'CLI FUNDAMENTALS',
    objective: 'Master the basic shell navigation commands.',
    steps: [
      {
        instruction: 'Before building on Bitcoin, you must master the shell. Start by checking your current location. Type "pwd".',
        validation_cmd: 'pwd',
        success_msg: '/workspace/stacks-project',
        hint: 'pwd',
        trivia: 'pwd stands for "print working directory". It tells you exactly where you are in the file system.'
      },
      {
        instruction: 'Good. Now let\'s see what files are already here. Type "ls".',
        validation_cmd: 'ls',
        success_msg: 'README.md  assets/  package.json',
        hint: 'ls',
        trivia: 'ls is short for "list". Developers use it constantly to verify file presence.'
      },
      {
        instruction: 'Let\'s create a new folder for our smart contracts. Type "mkdir contracts".',
        validation_cmd: 'mkdir contracts',
        success_msg: 'DIRECTORY "contracts" CREATED SUCCESSFULLY',
        hint: 'mkdir contracts',
        trivia: 'mkdir (make directory) is how you organize projects from the terminal.'
      },
      {
        instruction: 'Now, move into that new folder. Type "cd contracts".',
        validation_cmd: 'cd contracts',
        success_msg: 'MOVED TO /workspace/stacks-project/contracts',
        hint: 'cd contracts',
        trivia: 'cd (change directory) is your primary way to navigate the "tree" of your project.'
      },
      {
        instruction: 'Time to create our first Clarity file. Type "touch project.clar".',
        validation_cmd: 'touch project.clar',
        success_msg: 'FILE "project.clar" CREATED',
        hint: 'touch project.clar',
        trivia: 'The touch command is a quick way to create empty files without opening an editor.'
      },
      {
        instruction: 'Let\'s print a message to the terminal. Type "echo Hello Bitcoin".',
        validation_cmd: 'echo Hello Bitcoin',
        success_msg: 'Hello Bitcoin',
        hint: 'echo Hello Bitcoin',
        trivia: 'echo is used to display strings of text or variables in the terminal.'
      },
      {
        instruction: 'Let\'s read the (currently empty) content of our file. Type "cat project.clar".',
        validation_cmd: 'cat project.clar',
        success_msg: '[EMPTY FILE CONTENT]',
        hint: 'cat project.clar',
        trivia: 'cat (concatenate) is most often used to display the entire contents of a file to the terminal.'
      },
      {
        instruction: 'If you ever get stuck, you can ask for a list of commands. Type "help".',
        validation_cmd: 'help',
        success_msg: 'AVAILABLE: pwd, ls, cd, mkdir, touch, echo, cat, help, npm install, npm run dev, stx_info, get_block_speed',
        hint: 'help',
        trivia: 'Most CLI tools provide a --help flag or a help command to guide users.'
      }
    ]
  },
  {
    id: 'project_workflow',
    title: 'PROJECT WORKFLOW',
    objective: 'Manage dependencies and start your development environment.',
    steps: [
      {
        instruction: 'Modern development uses package managers. Let\'s install the project dependencies listed in package.json. Type "npm install".',
        validation_cmd: 'npm install',
        success_msg: 'added 142 packages, and audited 143 packages in 4s. 22 packages are looking for funding. found 0 vulnerabilities.',
        hint: 'npm install',
        trivia: 'npm stands for Node Package Manager. It is the world\'s largest software registry.'
      },
      {
        instruction: 'Now that dependencies are installed, let\'s launch our local development environment. Type "npm run dev".',
        validation_cmd: 'npm run dev',
        success_msg: '> stacks-project@1.0.0 dev\n> vite\n\n  VITE v5.0.0  ready in 128 ms\n\n  ➜  Local:   http://localhost:5173/\n  ➜  Network: use --host to expose',
        hint: 'npm run dev',
        trivia: 'The "dev" script is commonly defined in package.json to start a hot-reloading development server.'
      }
    ]
  },
  {
    id: 'stacks_101',
    title: 'THE BITCOIN CONNECTION',
    objective: 'Anchoring Stacks to Bitcoin L1.',
    steps: [
      { 
        instruction: 'Stacks is a Bitcoin Layer. It uses Proof-of-Transfer (PoX) to anchor to the Bitcoin chain. Let\'s check our connection to the network. Type "stx_info".', 
        validation_cmd: 'stx_info', 
        success_msg: 'CONNECTED // ANCHORED TO BITCOIN MAINNET', 
        hint: 'stx_info', 
        trivia: 'Fact: Every Stacks block is eventually settled on the Bitcoin blockchain for security.' 
      },
      { 
        instruction: 'Nakamoto consensus enables fast blocks. Let\'s check the current block production speed. Type "get_block_speed".', 
        validation_cmd: 'get_block_speed', 
        success_msg: '5 SECONDS // NAKAMOTO PROTOCOL ACTIVE', 
        hint: 'get_block_speed', 
        trivia: 'Nakamoto fast blocks process transactions in seconds, while still being secured by Bitcoin.' 
      }
    ]
  },
  {
    id: 'clarity_basics',
    title: 'SMART CONTRACT BASICS',
    objective: 'Intro to Clarity.',
    steps: [
      { 
        instruction: 'Clarity is an interpreted, decidable language. Let\'s run a basic addition. Type "(+ 10 20)".', 
        validation_cmd: '(+ 10 20)', 
        success_msg: 'u30', 
        hint: '(+ 10 20)', 
        trivia: 'Clarity is "decidable," meaning you can predict its execution cost and behavior before running it.' 
      },
      { 
        instruction: 'Functions return a response type. Let\'s return a successful status. Type "(ok true)".', 
        validation_cmd: '(ok true)', 
        success_msg: '(ok true)', 
        hint: '(ok true)', 
        trivia: 'Response types like (ok ..) and (err ..) are core to Clarity transaction handling.' 
      }
    ]
  }
];

const TerminalDojo: React.FC<TerminalDojoProps> = ({ onComplete, onQuit, onHistoryChange, playSFX, userProfile }) => {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [history, setHistory] = useState<{ cmd: string; out: string; type: 'success'|'error'|'neutral' }[]>([]);
  const [input, setInput] = useState('');
  
  const currentLesson = LESSONS[lessonIdx];
  const currentStep = currentLesson.steps[stepIdx];
  const endRef = useRef<HTMLDivElement>(null);

  const process = (raw: string) => {
    const cmd = raw.trim();
    let out = ''; let type: 'success'|'error'|'neutral' = 'neutral';
    
    if (cmd.toLowerCase() === currentStep.validation_cmd.toLowerCase()) {
      out = currentStep.success_msg;
      type = 'success';
    } else {
      out = "INVALID COMMAND. TRY: " + currentStep.hint;
      type = 'error';
    }
    
    const next = [...history, { cmd: raw, out, type }];
    setHistory(next);
    if (onHistoryChange) onHistoryChange(next.map(h => h.cmd));

    if (type === 'success') {
      playSFX('click');
      setTimeout(() => {
        if (stepIdx < currentLesson.steps.length - 1) {
          setStepIdx(prev => prev + 1);
        } else if (lessonIdx < LESSONS.length - 1) {
          setLessonIdx(prev => prev + 1);
          setStepIdx(0);
        } else {
          onComplete();
        }
      }, 1000);
    } else {
      playSFX('error');
    }
  };

  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [history]);

  return (
    <div className="fixed inset-0 z-[70] bg-[#050505] flex flex-col md:flex-row p-6 md:p-12 gap-6 md:gap-10 animate-entrance">
      <div className="w-full md:w-1/3 flex flex-col gap-6">
        <div className="card-ui p-8 flex-1 border-white/5 flex flex-col bg-black/40">
           <div className="flex justify-between items-center mb-6">
             <div className="glass-tab">{currentLesson.title}</div>
             <div className="text-[9px] text-white/20 font-bold tracking-widest uppercase">{lessonIdx + 1}/{LESSONS.length}</div>
           </div>
           
           <h3 className="text-white text-xl font-bold mb-4 uppercase tracking-tight">{currentLesson.objective}</h3>
           <p className="text-sm text-white/60 leading-relaxed mb-8 whitespace-pre-wrap">{currentStep.instruction}</p>
           
           <div className="p-5 bg-white/5 rounded-xl border border-white/5">
              <div className="text-[9px] text-white/20 font-bold uppercase tracking-widest mb-2">HINT</div>
              <div className="text-sm text-[#F7931A] font-mono font-bold">{currentStep.hint}</div>
           </div>
           
           <div className="mt-auto pt-8 border-t border-white/5 text-[11px] text-white/30 italic">
             {currentStep.trivia}
           </div>
        </div>
        <button onClick={onQuit} className="pill-button-large pill-button-outline !px-6 !py-3 !text-[11px]">EXIT WORKSPACE</button>
      </div>

      <div className="flex-1 card-ui !p-0 border-white/5 flex flex-col bg-black/60 shadow-2xl overflow-hidden">
        <div className="p-4 bg-white/5 border-b border-white/5 flex justify-between items-center">
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-white/10"></div>
             <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest">DEVELOPER_SHELL v1.0</span>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar font-mono text-sm">
          {history.length === 0 && (
            <div className="text-white/20 italic">Awaiting input...</div>
          )}
          {history.map((h, i) => (
            <div key={i} className="mb-4 animate-entrance">
              <div className="text-white/80 flex items-start gap-3">
                <span className="text-[#F7931A]">$</span>
                <span className="break-all">{h.cmd}</span>
              </div>
              {h.out && (
                <div className={`mt-2 p-3 rounded-lg border whitespace-pre-wrap ${h.type === 'error' ? 'bg-red-500/5 border-red-500/10 text-red-400' : 'bg-green-500/5 border-green-500/10 text-green-400'}`}>
                  {h.out}
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form onSubmit={e => { e.preventDefault(); if(input) process(input); setInput(''); }} className="p-4 bg-black/40 border-t border-white/5 flex items-center gap-3">
          <span className="text-[#F7931A] font-black">$</span>
          <input 
            autoFocus 
            type="text" 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            className="flex-1 bg-transparent border-none outline-none text-white font-mono text-sm placeholder:text-white/10" 
            placeholder="Type command..." 
          />
          <button type="submit" className="text-[10px] font-bold text-[#F7931A] uppercase tracking-widest hover:brightness-125 transition-all">EXECUTE</button>
        </form>
      </div>
    </div>
  );
};
export default TerminalDojo;
