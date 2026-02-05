
import React, { useState, useRef, useCallback } from 'react';
import { StateManager } from './services/StateManager';
import { AudioController } from './services/AudioController';
import { SegmentRouter } from './services/SegmentRouter';
import { SEGMENT_MAP } from './data/segmentMap';
import { WAIT_STATES, APP_NAME } from './constants';
import { SegmentMetadata, WaitConfig, Choice, Specialization } from './types';
import VisualOverlay from './components/VisualOverlay';
import ChoiceInterface from './components/ChoiceInterface';
import KnowledgeExplorer from './components/KnowledgeExplorer';
import TerminalDojo from './components/TerminalDojo';
import AiTutor from './components/AiTutor';
import { GoogleGenAI } from '@google/genai';

const StacksLogo = () => (
  <div className="w-16 h-16 relative flex items-center justify-center transition-all duration-500 hover:scale-110 group cursor-pointer">
    <div className="absolute inset-0 bg-[#FC4922] opacity-30 blur-2xl group-hover:opacity-50 transition-opacity rounded-full"></div>
    <img 
      src="https://i.ibb.co/R5pkvpk/Stacks-Logo-png.png" 
      alt="Stacks Logo" 
      className="w-full h-full object-contain relative z-10"
      onError={(e) => {
        e.currentTarget.src = "https://raw.githubusercontent.com/stacks-network/brand/main/logos/Stacks%20Logo%20Glyph%20White.png";
      }}
    />
  </div>
);

const App: React.FC = () => {
  const stateManager = useRef(new StateManager());
  const audioController = useRef(new AudioController());
  const segmentRouter = useRef(new SegmentRouter(SEGMENT_MAP, stateManager.current));

  const [currentSegment, setCurrentSegment] = useState<SegmentMetadata | null>(null);
  const [isDecisionActive, setIsDecisionActive] = useState(false);
  const [waitState, setWaitState] = useState<(WaitConfig & { text?: string }) | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [showResources, setShowResources] = useState(false);
  const [showWorkspace, setShowWorkspace] = useState(false);
  
  const [setupStep, setSetupStep] = useState<number>(-1);
  const [userProfile, setUserProfile] = useState<Record<string, string>>({});
  const [terminalHistory, setTerminalHistory] = useState<string[]>([]);

  const triggerWait = useCallback((type: string, message: string, onComplete: () => void) => {
    const config = WAIT_STATES[type] || { duration_ms: 1000, visual: { darken: 0.5 } };
    setWaitState({ ...config, text: message });
    setTimeout(() => {
      setWaitState(null);
      onComplete();
    }, config.duration_ms);
  }, []);

  const playSegment = useCallback(async (segmentId: string) => {
    const meta = segmentRouter.current.getSegmentMetadata(segmentId);
    
    if (segmentId === 'resource_hub') {
      triggerWait('sync', 'SYNCING DATA', () => setShowResources(true));
      return;
    }
    
    if (meta.type === 'dojo') {
      triggerWait('sync', 'INIT WORKSPACE', () => setShowWorkspace(true));
      return;
    }

    setCurrentSegment(meta);
    await audioController.current.playSegment(meta);
    stateManager.current.markSegmentComplete(segmentId);
    
    if (meta.decision_window?.enabled) {
      setTimeout(() => setIsDecisionActive(true), meta.decision_window.start_ms);
    } else if (meta.duration_ms < 60000 && meta.next_segments.default !== segmentId) {
      setTimeout(() => {
        const nextId = segmentRouter.current.getNextSegment(segmentId);
        playSegment(nextId);
      }, meta.duration_ms);
    }
  }, [triggerWait]);

  const handleChoice = useCallback((choiceId: string) => {
    if (!currentSegment) return;
    audioController.current.playSFX('click');
    setIsDecisionActive(false);
    triggerWait('broadcast', 'CALIBRATING', () => {
      const nextId = segmentRouter.current.getNextSegment(currentSegment.segment_id, choiceId);
      playSegment(nextId);
    });
  }, [currentSegment, playSegment, triggerWait]);

  const completeSetup = async (profile: Record<string, string>) => {
    setWaitState({ ...WAIT_STATES['boot'], text: 'CALIBRATING YOUR BITCOIN PATHWAY...' });
    
    let track: Specialization = 'APPLICATION_BUILDER';
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze user profile: ${JSON.stringify(profile)}. Classify as: CLARITY_ENGINEER, PROTOCOL_ARCHITECT, or APPLICATION_BUILDER. Return only the one-word classification.`,
      });
      const trackText = response.text?.trim().toUpperCase() || '';
      if (trackText.includes('CLARITY')) track = 'CLARITY_ENGINEER';
      else if (trackText.includes('PROTOCOL')) track = 'PROTOCOL_ARCHITECT';
    } catch (e) {
      track = profile.goal === 'DAPPS' ? 'APPLICATION_BUILDER' : 'CLARITY_ENGINEER';
    } finally {
      stateManager.current.applyUpdates({
        'profile.track': track,
        'profile.level': profile.background,
        'profile.industry': profile.industry,
        'profile.style': profile.skill === 'TECHNICAL' ? 'hands_on' : 'reading',
        'profile.math': profile.math,
        'profile.interests': [profile.interest]
      });

      setSetupStep(-1);
      setWaitState(null);
      setHasStarted(true);

      if (profile.background === 'NEWBIE') {
        playSegment('foundations_intro');
      } else if (profile.skill === 'VISUAL') {
        triggerWait('sync', 'LOADING RESOURCES', () => setShowResources(true));
      } else {
        playSegment('welcome');
      }
    }
  };

  const handleSetupChoice = (id: string, value: string) => {
    audioController.current.playSFX('click');
    const nextProfile = { ...userProfile, [id]: value };
    setUserProfile(nextProfile);
    if (setupStep < SETUP_FLOW.length - 1) {
      setSetupStep(prev => prev + 1);
    } else {
      completeSetup(nextProfile);
    }
  };

  const resetToHome = () => {
    audioController.current.playSFX('click');
    setHasStarted(false);
    setShowResources(false);
    setShowWorkspace(false);
    setSetupStep(-1);
    setIsDecisionActive(false);
  };

  const SETUP_FLOW = [
    { 
      id: 'background', 
      prompt: 'CURRENT STATUS?', 
      choices: [
        {id: 'NEWBIE', text: 'TOTAL NEWBIE', next_segment: ''}, 
        {id: 'DEV', text: 'WEB2 DEVELOPER', next_segment: ''}, 
        {id: 'PRO', text: 'BLOCKCHAIN PRO', next_segment: ''}
      ] 
    },
    {
      id: 'industry',
      prompt: 'YOUR SECTOR?',
      choices: [
        {id: 'FINTECH', text: 'FINANCE / TRADING', next_segment: ''},
        {id: 'CREATIVE', text: 'ART / GAMING / NFTS', next_segment: ''},
        {id: 'GOV', text: 'DAO / GOVERNANCE', next_segment: ''},
        {id: 'OTHER', text: 'JUST EXPLORING', next_segment: ''}
      ]
    },
    {
      id: 'math',
      prompt: 'MATH COMFORT?',
      choices: [
        {id: 'LOVE', text: 'I LOVE MATH (EXPERT)', next_segment: ''},
        {id: 'OKAY', text: 'I CAN DO LOGIC (MID)', next_segment: ''},
        {id: 'NOT_GOOD', text: 'NO MATH PLEASE (SIMPLIFY)', next_segment: ''}
      ]
    },
    {
      id: 'interest',
      prompt: 'PRIMARY FOCUS?',
      choices: [
        {id: 'STAKING', text: 'STAKING & POX', next_segment: ''},
        {id: 'ORDINALS', text: 'ORDINALS & ASSETS', next_segment: ''},
        {id: 'APPS', text: 'BITCOIN-NATIVE APPS', next_segment: ''},
        {id: 'INFRA', text: 'CORE PROTOCOLS', next_segment: ''}
      ]
    },
    { 
      id: 'skill', 
      prompt: 'STUDY METHOD?', 
      choices: [
        {id: 'TECHNICAL', text: 'HANDS-ON DOJO', next_segment: ''}, 
        {id: 'VISUAL', text: 'THEORY & VIDEO', next_segment: ''}
      ] 
    },
    { 
      id: 'goal', 
      prompt: 'FINAL TARGET?', 
      choices: [
        {id: 'CONCEPT', text: 'GAIN KNOWLEDGE', next_segment: ''}, 
        {id: 'DAPPS', text: 'DEPLOY A DAPP', next_segment: ''}, 
        {id: 'LOGIC', text: 'SECURE CONTRACTS', next_segment: ''}
      ] 
    }
  ];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050505] font-sans text-white select-none">
      <div className="absolute inset-0 z-0 opacity-10">
        <video key={currentSegment?.visual.video} autoPlay muted loop playsInline className="w-full h-full object-cover">
          <source src={currentSegment?.visual.video || "https://assets.mixkit.co/videos/preview/mixkit-abstract-glowing-particles-in-motion-30018-large.mp4"} type="video/mp4" />
        </video>
      </div>

      {showResources ? (
        <KnowledgeExplorer 
          onBack={() => triggerWait('sync', 'SYNCING', () => { 
            setShowResources(false); 
            if (hasStarted) {
                if (userProfile.background === 'NEWBIE') playSegment('foundations_intro');
                else playSegment('welcome');
            }
          })} 
          playSFX={(t) => audioController.current.playSFX(t)} 
        />
      ) : showWorkspace ? (
        <TerminalDojo 
          playSFX={(t) => audioController.current.playSFX(t)} 
          onComplete={() => triggerWait('broadcast', 'CALIBRATION COMPLETE', () => { setShowWorkspace(false); playSegment('resource_hub'); })} 
          onHistoryChange={setTerminalHistory} 
          onQuit={resetToHome} 
          userProfile={stateManager.current.getState().profile} 
        />
      ) : setupStep !== -1 ? (
        <ChoiceInterface 
          prompt={SETUP_FLOW[setupStep].prompt} 
          choices={SETUP_FLOW[setupStep].choices as Choice[]} 
          timeoutMs={20000} 
          onSelect={(val) => handleSetupChoice(SETUP_FLOW[setupStep].id, val)} 
        />
      ) : !hasStarted ? (
        <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center animate-entrance z-10 relative">
          <div className="flex items-center gap-8 mb-16">
            <div className="w-20 h-20 bg-[#F7931A] rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(247,147,26,0.5)]">
              <span className="text-white text-5xl font-black">₿</span>
            </div>
            <div className="h-12 w-px bg-white/10"></div>
            <StacksLogo />
          </div>
          
          <div className="max-w-5xl mb-16">
            <h1 className="text-6xl md:text-8xl font-[900] mb-4 tracking-tighter uppercase leading-none">{APP_NAME}</h1>
            <p className="text-white/40 text-lg md:text-2xl font-mono uppercase tracking-[0.4em] font-bold">SMART CONTRACT LAYER // BITCOIN L2</p>
          </div>
          
          <div className="flex flex-col md:flex-row gap-8">
            <button 
              onClick={() => { audioController.current.playSFX('click'); audioController.current.ensureContext(); setSetupStep(0); }} 
              className="pill-button-large group relative"
            >
              <span className="relative z-10">START CALIBRATION</span>
              <div className="absolute inset-0 bg-white/20 scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-full"></div>
            </button>
            <button 
              onClick={() => { audioController.current.playSFX('click'); audioController.current.ensureContext(); setShowResources(true); }} 
              className="pill-button-large pill-button-outline"
            >
              BROWSE HUB
            </button>
          </div>
          
          <div className="mt-24 flex items-center gap-16 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-1000">
             <img src="https://hiro.so/favicon.ico" alt="Hiro" className="h-8" />
             <img src="https://leather.io/favicon.ico" alt="Leather" className="h-8" />
             <img src="https://stacks.co/favicon.ico" alt="Stacks" className="h-8" />
          </div>
        </div>
      ) : (
        <div className="z-10 relative h-full w-full">
          {isDecisionActive && currentSegment?.decision_window && (
            <div className="pointer-events-auto">
              <ChoiceInterface 
                prompt={currentSegment.decision_window.prompt} 
                choices={currentSegment.decision_window.choices} 
                timeoutMs={currentSegment.decision_window.timeout_ms} 
                onSelect={handleChoice} 
              />
            </div>
          )}
          
          <div className="fixed top-10 left-10">
            <div className="card-ui p-6 px-8 border-white/10 bg-black/60 backdrop-blur-3xl shadow-2xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#F7931A] animate-pulse shadow-[0_0_10px_rgba(247,147,26,0.8)]"></div>
                <span className="text-[11px] font-black text-[#F7931A] uppercase tracking-widest">ACTIVE MODULE</span>
              </div>
              <div className="text-2xl font-black uppercase tracking-tight leading-none">{currentSegment?.location || 'Introduction'}</div>
            </div>
          </div>

          <div className="fixed top-10 right-10">
            <AiTutor 
              currentContext={currentSegment?.location || 'Core Academy'} 
              terminalHistory={terminalHistory} 
              userProfile={stateManager.current.getState().profile} 
            />
          </div>

          <button 
            onClick={resetToHome} 
            className="fixed bottom-12 right-12 pill-button-large pill-button-outline !px-12 !py-4 !text-[13px] !font-black"
          >
            END SESSION
          </button>
        </div>
      )}

      {waitState && (
        <VisualOverlay 
          darken={waitState.visual.darken || 0.95} 
          blur={waitState.visual.blur || 30} 
          showSpinner={true} 
          loadingText={waitState.text} 
          progressiveDarken={false} 
        />
      )}
    </div>
  );
};

export default App;
