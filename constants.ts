
import { UserState, WaitConfig } from './types';

export const APP_NAME = "Bitcoin Builder Experience";
export const VERSION = "1.0.0";

export const INITIAL_STATE: UserState = {
  user_id: crypto.randomUUID(),
  profile: { 
    pace: null, 
    style: null, 
    level: null,
    math: null,
    interests: [],
    background: null,
    industry: null,
    track: null
  },
  progress: {
    current_segment: "welcome",
    segments_completed: [],
    choices: {},
    dojo_level: 0
  },
  session: {
    start_time: Date.now(),
    loop_count: 0,
    total_time_ms: 0,
    last_interaction: Date.now(),
    interaction_history: []
  }
};

export const WAIT_STATES: Record<string, WaitConfig> = {
  sync: {
    duration_ms: 1000,
    visual: { darken: 0.9, blur: 10, spinner: true },
    audio: { ui_sound: "https://www.soundjay.com/communication/sounds/digital-beeps-1.mp3" }
  },
  broadcast: {
    duration_ms: 1500,
    visual: { darken: 0.95, blur: 15, spinner: true },
    audio: { ui_sound: "https://www.soundjay.com/communication/sounds/digital-beeps-3.mp3" }
  },
  boot: {
    duration_ms: 2000,
    visual: { darken: 1, blur: 20, spinner: true },
    audio: { ui_sound: "https://www.soundjay.com/communication/sounds/digital-beeps-1.mp3" }
  }
};

export const AUDIO_ASSETS = {
  background_vibe: "https://www.soundjay.com/free-music/sounds/8-bit-music-01.mp3",
  focus_vibe: "https://www.soundjay.com/free-music/sounds/8-bit-music-05.mp3",
  click: "https://www.soundjay.com/buttons/sounds/button-09.mp3",
  hover: "https://www.soundjay.com/buttons/sounds/button-11.mp3",
  error: "https://www.soundjay.com/buttons/sounds/button-10.mp3",
  success: "https://www.soundjay.com/misc/sounds/success-fanfare-trumpet-1.mp3"
};
