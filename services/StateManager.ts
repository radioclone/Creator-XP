
import { UserState } from '../types';
import { INITIAL_STATE } from '../constants';

export class StateManager {
  private state: UserState;
  private readonly HISTORY_LIMIT = 3;
  private readonly THRESHOLD_FAST = 3500; // Under 3.5s is considered fast
  private readonly THRESHOLD_PATIENT = 7000; // Over 7s is considered patient

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): UserState {
    const saved = localStorage.getItem('sonic_paths_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration: Ensure interaction_history exists
        if (!parsed.session.interaction_history) {
          parsed.session.interaction_history = [];
        }
        return parsed;
      } catch (e) {
        console.error("Failed to parse saved state", e);
      }
    }
    return { ...INITIAL_STATE };
  }

  private saveState() {
    localStorage.setItem('sonic_paths_state', JSON.stringify(this.state));
  }

  public getState(): UserState {
    return { ...this.state };
  }

  public getNestedValue(path: string): any {
    return path.split('.').reduce((obj, key) => (obj && (obj as any)[key] !== undefined) ? (obj as any)[key] : undefined, this.state);
  }

  public updateState(path: string, value: any) {
    const keys = path.split('.');
    const lastKey = keys.pop()!;
    const target = keys.reduce((obj, key) => {
      if (!(obj as any)[key]) (obj as any)[key] = {};
      return (obj as any)[key];
    }, this.state);
    
    (target as any)[lastKey] = value;
    this.saveState();
  }

  public recordInteractionSpeed(durationMs: number) {
    const history = [...this.state.session.interaction_history, durationMs].slice(-this.HISTORY_LIMIT);
    this.updateState('session.interaction_history', history);

    if (history.length >= this.HISTORY_LIMIT) {
      const average = history.reduce((a, b) => a + b, 0) / history.length;
      let newPace: 'fast' | 'patient' | null = this.state.profile.pace;

      if (average < this.THRESHOLD_FAST) {
        newPace = 'fast';
      } else if (average > this.THRESHOLD_PATIENT) {
        newPace = 'patient';
      }

      if (newPace !== this.state.profile.pace) {
        console.log(`Pace analysis: Adjusting user pace to ${newPace} (Avg speed: ${Math.round(average)}ms)`);
        this.updateState('profile.pace', newPace);
      }
    }
    this.updateState('session.last_interaction', Date.now());
  }

  public applyUpdates(updates: Record<string, any>) {
    Object.entries(updates).forEach(([path, value]) => {
      this.updateState(path, value);
    });
  }

  public markSegmentComplete(segmentId: string) {
    const completed = this.state.progress.segments_completed;
    if (!completed.includes(segmentId)) {
        this.updateState('progress.segments_completed', [...completed, segmentId]);
    }
    this.updateState('progress.current_segment', segmentId);
  }

  public reset() {
    this.state = { ...INITIAL_STATE, user_id: crypto.randomUUID() };
    this.saveState();
  }
}
