import type {
  ExecutionOptions,
  ExecutionState,
  ExecutionTraceEntry,
  FlattenedStep,
  LevelMap,
  Program,
  RunStatus,
} from '../types/coding';
import { flattenProgram } from './program';

export const DEFAULT_EXECUTION_OPTIONS: ExecutionOptions = {
  stepDelayMs: 600,
  soundEnabled: true,
  speechEnabled: true,
  speechLanguage: 'id-ID',
};

export interface ExecutionCallbacks {
  readonly onState: (state: ExecutionState) => void;
  readonly onStep?: (step: FlattenedStep) => void;
}

export function createIdleExecution(level: LevelMap, program: Program): ExecutionState {
  return {
    status: 'idle',
    steps: flattenProgram(program, level),
    trace: [],
    currentStepIndex: -1,
    character: {
      position: { ...level.start.position },
      facing: level.start.facing,
    },
    collectedCollectibleIds: [],
  };
}

export class ExecutionEngine {
  private readonly level: LevelMap;
  private readonly program: Program;
  private readonly options: ExecutionOptions;
  private readonly callbacks: ExecutionCallbacks;
  private steps: readonly FlattenedStep[];
  private state: ExecutionState;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private timerResolve: (() => void) | null = null;
  private pauseWaiters: Array<() => void> = [];
  private paused = false;
  private cancelled = false;
  private running = false;

  constructor(
    level: LevelMap,
    program: Program,
    options: ExecutionOptions,
    callbacks: ExecutionCallbacks,
  ) {
    this.level = level;
    this.program = program;
    this.options = options;
    this.callbacks = callbacks;
    this.steps = flattenProgram(program, level);
    this.state = createIdleExecution(level, program);
  }

  getState(): ExecutionState {
    return this.state;
  }

  start(): void {
    if (this.running) {
      return;
    }

    this.steps = flattenProgram(this.program, this.level);
    this.cancelled = false;
    this.paused = false;
    this.running = true;
    this.state = {
      status: 'running',
      steps: this.steps,
      trace: [],
      currentStepIndex: -1,
      character: {
        position: { ...this.level.start.position },
        facing: this.level.start.facing,
      },
      collectedCollectibleIds: [],
    };
    this.emit();
    void this.run();
  }

  pause(): void {
    if (!this.running || this.paused) {
      return;
    }
    this.paused = true;
    this.updateStatus('paused');
  }

  resume(): void {
    if (!this.running || !this.paused) {
      return;
    }
    this.paused = false;
    this.updateStatus('running');
    this.releasePauseWaiters();
  }

  cancel(): void {
    if (!this.running) {
      return;
    }
    this.cancelled = true;
    this.running = false;
    this.paused = false;
    this.clearTimer();
    this.releasePauseWaiters();
    this.state = {
      ...this.state,
      status: 'cancelled',
      message: 'Dijalankan ulang.',
    };
    this.emit();
  }

  reset(): void {
    this.cancelled = true;
    this.running = false;
    this.paused = false;
    this.clearTimer();
    this.releasePauseWaiters();
    this.state = createIdleExecution(this.level, this.program);
    this.emit();
  }

  dispose(): void {
    this.cancelled = true;
    this.running = false;
    this.paused = false;
    this.clearTimer();
    this.releasePauseWaiters();
  }

  private updateStatus(status: RunStatus): void {
    this.state = { ...this.state, status };
    this.emit();
  }

  private emit(): void {
    this.callbacks.onState(this.state);
  }

  private succeed(): void {
    this.running = false;
    this.paused = false;
    this.releasePauseWaiters();
    this.state = {
      ...this.state,
      status: 'success',
      message: this.level.successMessage,
    };
    this.emit();
  }

  private fail(message: string): void {
    this.running = false;
    this.paused = false;
    this.releasePauseWaiters();
    this.state = {
      ...this.state,
      status: 'failure',
      message,
    };
    this.emit();
  }

  private releasePauseWaiters(): void {
    const waiters = this.pauseWaiters;
    this.pauseWaiters = [];
    for (const resolve of waiters) {
      resolve();
    }
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.timerResolve !== null) {
      const resolve = this.timerResolve;
      this.timerResolve = null;
      resolve();
    }
  }

  private wait(delayMs: number): Promise<void> {
    return new Promise<void>((resolve) => {
      const finish = (): void => {
        if (this.timer !== null) {
          clearTimeout(this.timer);
          this.timer = null;
        }
        this.timerResolve = null;
        resolve();
      };
      this.timerResolve = finish;
      this.timer = setTimeout(finish, Math.max(0, delayMs));
    });
  }

  private async waitIfPaused(): Promise<void> {
    if (!this.paused || this.cancelled) {
      return;
    }
    await new Promise<void>((resolve) => {
      this.pauseWaiters.push(resolve);
    });
  }

  private async run(): Promise<void> {
    if (this.steps.length === 0) {
      this.fail('Tambahkan blok dulu, ya.');
      return;
    }

    for (let index = 0; index < this.steps.length; index += 1) {
      if (this.cancelled) {
        return;
      }
      await this.waitIfPaused();
      if (this.cancelled) {
        return;
      }

      const step = this.steps[index];
      if (step === undefined) {
        continue;
      }

      const characterBefore = this.state.character;
      const entry: ExecutionTraceEntry = {
        stepIndex: index,
        blockId: step.blockId,
        blockType: step.blockType,
        status: 'active',
        characterBefore,
        characterAfter: step.character,
        events: step.events,
      };

      this.state = {
        ...this.state,
        currentStepIndex: index,
        character: step.character,
        trace: [...this.state.trace, entry],
      };
      this.emit();
      this.callbacks.onStep?.(step);

      await this.wait(this.options.stepDelayMs);
      if (this.cancelled) {
        return;
      }

      const collectedCollectibleIds =
        step.collectedCollectibleId !== undefined
          ? [...this.state.collectedCollectibleIds, step.collectedCollectibleId]
          : this.state.collectedCollectibleIds;

      const completedEntry: ExecutionTraceEntry = {
        ...entry,
        status: 'completed',
      };

      this.state = {
        ...this.state,
        trace: [...this.state.trace.slice(0, -1), completedEntry],
        collectedCollectibleIds,
      };
      this.emit();

      if (step.events.includes('finish')) {
        if (
          this.level.requireAllCollectibles &&
          collectedCollectibleIds.length < this.level.collectibles.length
        ) {
          this.fail('Bintangnya belum lengkap! Kumpulkan semua bintang dulu, ya.');
        } else {
          this.succeed();
        }
        return;
      }

      await this.waitIfPaused();
    }

    if (!this.cancelled) {
      this.fail('Kiko belum sampai tujuan. Coba lagi, ya!');
    }
  }
}
