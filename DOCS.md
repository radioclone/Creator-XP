
# 🎓 Technical Architecture & Concept Design

This document provides a deep dive into how **CREATOR XP** functions under the hood.

---

## 🏗️ 1. The Narrative Engine (Concept Architecture)

The app operates on a **State-Driven Segment Model**. Unlike traditional linear courses, this project treats education as a graph of "Segments."

### Architecture Diagram
`User Interaction` -> `StateManager` -> `SegmentRouter` -> `UI/Audio Update`

- **StateManager**: Tracks the "Source of Truth." It records user pace, math comfort, and completed modules.
- **SegmentRouter**: Acts as the brain of the flow. It evaluates **Conditions** (e.g., *if user is NEWBIE and interest is DEFI, then play FOUNDATIONS_DEFI_SCENE*).
- **SegmentMetadata**: The data structure that defines a scene. It includes visual assets, audio tracks, and "Decision Windows."

---

## 🤖 2. Gemini AI Integration (The Tutor)

The AI Tutor is not just a chatbot; it is a **Contextually Aware Mentor**.

### How it works:
1. **Context Harvesting**: When you ask a question, the app gathers:
   - Your `UserProfile` (Experience, Math Level).
   - Your `CurrentContext` (The scene you are currently watching).
   - Your `TerminalHistory` (The last 5 commands typed in the Dojo).
2. **Dynamic Prompting**: This data is injected into a specialized System Instruction.
3. **Adaptive Explanation**:
   - **Math Avoidance**: If the profile says `NOT_GOOD` at math, Gemini is instructed to use physical analogies (e.g., "Think of a smart contract like a vending machine") instead of formal proofs.
   - **Grounding**: Uses `googleSearch` grounding to fetch the latest docs from `docs.stacks.co`.

### Model Selection:
- **Flash (gemini-3-flash-preview)**: Used for rapid profiling and standard Q&A to keep latency low.
- **Pro (gemini-3-pro-preview)**: Used when `Thinking` or `Search` mode is enabled for complex logic debugging.

---

## 💻 3. The Terminal Dojo (Simulated Learning)

The Dojo uses a mock-shell approach. This allows students to build "muscle memory" for CLI commands without needing a full local environment setup.

### Data Structure: `DojoLesson`
Each lesson consists of `DrillSteps`.
- `validation_cmd`: The exact string required to progress.
- `success_msg`: The simulated terminal output.
- `trivia`: Tidbits of Stacks knowledge shown after completion.

---

## 📊 4. Data Models

### UserState
```typescript
{
  profile: {
    track: 'CLARITY_ENGINEER',
    level: 'DEV',
    math: 'NOT_GOOD',
    interests: ['DEFI']
  },
  progress: {
    current_segment: 'coding_workspace',
    segments_completed: ['welcome']
  }
}
```

### SegmentMetadata
```typescript
{
  segment_id: "welcome",
  type: "choice",
  audio: { music: "lofi_bitcoin.mp3" },
  decision_window: {
    prompt: "Choose your path:",
    choices: [...]
  }
}
```

---

## 🤝 5. Contributing
We welcome contributions to the `segmentMap.ts` to add more narrative branches or to the `TerminalDojo.tsx` for more advanced Clarinet drills.

---

*For official documentation on Stacks, visit [docs.stacks.co](https://docs.stacks.co).*
