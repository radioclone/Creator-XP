
import { Condition, SegmentMetadata, UserState } from '../types';
import { StateManager } from './StateManager';

export class SegmentRouter {
  constructor(
    private segmentMap: Record<string, SegmentMetadata>,
    private stateManager: StateManager
  ) {}

  public getNextSegment(currentSegmentId: string, choiceId?: string): string {
    const current = this.segmentMap[currentSegmentId];
    if (!current) return 'welcome';

    // If a choice was made, find that choice's target
    if (choiceId && current.decision_window?.enabled) {
      const choice = current.decision_window.choices.find(c => c.id === choiceId);
      if (choice) return choice.next_segment;
    }

    // Otherwise, check conditionals
    if (current.next_segments.conditionals) {
      const state = this.stateManager.getState();
      for (const cond of current.next_segments.conditionals) {
        if (this.evaluateCondition(cond.if, state)) {
          return cond.then;
        }
      }
    }

    return current.next_segments.default;
  }

  public evaluateCondition(condition: Condition, state: UserState): boolean {
    switch (condition.type) {
      case 'simple': {
        const val = this.stateManager.getNestedValue(condition.var!);
        const target = condition.value;
        switch (condition.op) {
          case '==': return val == target;
          case '!=': return val != target;
          case '>': return val > target;
          case '<': return val < target;
          case '>=': return val >= target;
          case '<=': return val <= target;
          case 'includes': return Array.isArray(val) && val.includes(target);
          default: return false;
        }
      }
      case 'and':
        return condition.conditions!.every(c => this.evaluateCondition(c, state));
      case 'or':
        return condition.conditions!.some(c => this.evaluateCondition(c, state));
      case 'not':
        return !this.evaluateCondition(condition.condition!, state);
      default:
        return false;
    }
  }

  public getSegmentMetadata(id: string): SegmentMetadata {
    return this.segmentMap[id] || this.segmentMap['welcome'];
  }
}
