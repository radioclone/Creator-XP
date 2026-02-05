
import { SegmentMetadata } from '../types';
import { AUDIO_ASSETS } from '../constants';

export const SEGMENT_MAP: Record<string, SegmentMetadata> = {
  "foundations_intro": {
    "segment_id": "foundations_intro",
    "location": "BITCOIN FOUNDATIONS",
    "type": "choice",
    "duration_ms": 15000,
    "audio": { "music": AUDIO_ASSETS.background_vibe },
    "visual": {
      "background": "black",
      "video": "https://assets.mixkit.co/videos/preview/mixkit-abstract-glowing-particles-in-motion-30018-large.mp4"
    },
    "decision_window": {
      "enabled": true,
      "start_ms": 1000,
      "end_ms": 15000,
      "prompt": "BITCOIN IS THE WORLD'S MOST SECURE BLOCKCHAIN. STACKS EXTENDS IT. READY TO SEE HOW?",
      "choices": [
        { 
          "id": "continue", 
          "text": "LEARN THE BASICS", 
          "description": "Understand the core mission of Stacks.",
          "next_segment": "welcome" 
        },
        { 
          "id": "hub", 
          "text": "GO TO RESOURCE HUB", 
          "description": "Browse documentation and tutorials directly.",
          "next_segment": "resource_hub" 
        }
      ],
      "default_choice": "continue",
      "timeout_ms": 14000
    },
    "next_segments": { "default": "welcome" }
  },
  "welcome": {
    "segment_id": "welcome",
    "location": "MAIN DASHBOARD",
    "type": "choice",
    "duration_ms": 12000,
    "audio": { "music": AUDIO_ASSETS.background_vibe },
    "visual": {
      "background": "black",
      "video": "https://assets.mixkit.co/videos/preview/mixkit-abstract-glowing-particles-in-motion-30018-large.mp4"
    },
    "decision_window": {
      "enabled": true,
      "start_ms": 500,
      "end_ms": 12000,
      "prompt": "SELECT A TRAINING MODULE TO BEGIN.",
      "choices": [
        { 
          "id": "intro", 
          "text": "BITCOIN CONNECTION", 
          "description": "How Stacks uses Proof-of-Transfer (PoX) to anchor to Bitcoin.",
          "next_segment": "coding_workspace" 
        },
        { 
          "id": "nakamoto", 
          "text": "BLOCK PRODUCTION", 
          "description": "Deep dive into fast blocks and Nakamoto architecture.",
          "next_segment": "coding_workspace" 
        },
        { 
          "id": "clarity", 
          "text": "SMART CONTRACTS", 
          "description": "Introduction to the Clarity 4 language.",
          "next_segment": "coding_workspace" 
        }
      ],
      "default_choice": "intro",
      "timeout_ms": 11000
    },
    "next_segments": { "default": "coding_workspace" }
  },
  "coding_workspace": {
    "segment_id": "coding_workspace",
    "location": "DEVELOPER WORKSPACE",
    "type": "dojo",
    "duration_ms": 600000,
    "audio": { "music": AUDIO_ASSETS.focus_vibe },
    "visual": { 
      "background": "black",
      "video": "https://assets.mixkit.co/videos/preview/mixkit-scanning-a-screen-with-green-lines-of-code-31846-large.mp4" 
    },
    "next_segments": { "default": "resource_hub" }
  },
  "resource_hub": {
    "segment_id": "resource_hub",
    "location": "DOCUMENTATION HUB",
    "type": "choice",
    "duration_ms": 10000,
    "audio": { "music": AUDIO_ASSETS.background_vibe },
    "visual": {
      "background": "black",
      "video": "https://assets.mixkit.co/videos/preview/mixkit-digital-data-stream-background-large.mp4"
    },
    "decision_window": {
      "enabled": true,
      "start_ms": 500,
      "end_ms": 10000,
      "prompt": "MODULE COMPLETE. WHAT IS YOUR NEXT OBJECTIVE?",
      "choices": [
        { 
          "id": "explore", 
          "text": "VIEW RESOURCES", 
          "description": "Dive into the official technical documentation.",
          "next_segment": "resource_hub" 
        },
        { 
          "id": "done", 
          "text": "FINISH SESSION", 
          "description": "Return to the home dashboard.",
          "next_segment": "foundations_intro" 
        }
      ],
      "default_choice": "done",
      "timeout_ms": 9000
    },
    "next_segments": { "default": "foundations_intro" }
  }
};
