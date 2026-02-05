
export type TrackType = 'vo' | 'ambience' | 'ui' | 'music';

export type Specialization = 'CLARITY_ENGINEER' | 'PROTOCOL_ARCHITECT' | 'APPLICATION_BUILDER';

export interface Condition {
  type: 'simple' | 'and' | 'or' | 'not';
  var?: string;
  op?: '==' | '!=' | '>' | '<' | '>=' | '<=' | 'includes';
  value?: any;
  conditions?: Condition[];
  condition?: Condition;
}

export interface Choice {
  id: string;
  text: string;
  description?: string; // Added for more intuitive UI
  icon?: string;        // Added for visual clarity
  next_segment: string;
  updates_state?: Record<string, any>;
}

export interface SegmentMetadata {
  segment_id: string;
  location: string;
  type: 'narrative' | 'choice' | 'wait' | 'dojo';
  duration_ms: number;
  audio: {
    vo?: string;
    ambience?: string;
    music?: string;
    ui?: string;
  };
  visual: {
    background: string;
    video?: string;
    character?: string;
  };
  transitions?: {
    fade_in_ms: number;
    fade_out_ms: number;
  };
  decision_window?: {
    enabled: boolean;
    start_ms: number;
    end_ms: number;
    prompt: string;
    choices: Choice[];
    default_choice: string;
    timeout_ms: number;
  };
  next_segments: {
    default: string;
    conditionals?: Array<{
      if: Condition;
      then: string;
    }>;
  };
  preconditions?: Condition;
}

export interface UserProfile {
  pace: 'patient' | 'fast' | null;
  style: 'reading' | 'hands_on' | null;
  level: string | null;
  math: string | null;
  interests: string[];
  background: string | null;
  track?: Specialization | null;
}

export interface UserState {
  user_id: string;
  profile: UserProfile;
  progress: {
    current_segment: string;
    segments_completed: string[];
    choices: Record<string, any>;
    dojo_level: number;
  };
  session: {
    start_time: number;
    loop_count: number;
    total_time_ms: number;
    last_interaction: number;
    interaction_history: number[];
  };
}

export interface WaitConfig {
  duration_ms: number;
  visual: {
    darken?: number;
    blur?: number;
    spinner?: boolean;
    progressive_darken?: boolean;
  };
  audio?: {
    ui_sound: string;
    trigger_at_ms?: number[];
  };
}

export interface FSNode {
  name: string;
  type: 'file' | 'dir';
  content?: string;
  children?: FSNode[];
}

export interface DrillStep {
  instruction: string;
  validation_cmd: string;
  expected_output_contains?: string;
  success_msg: string;
  hint: string;
  trivia?: string;
}

export interface DojoLesson {
  id: string;
  title: string;
  objective: string;
  steps: DrillStep[];
}
