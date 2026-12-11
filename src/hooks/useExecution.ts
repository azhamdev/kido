import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ExecutionOptions,
  ExecutionState,
  FlattenedStep,
  LevelMap,
  Program,
} from '../types/coding';
import { createIdleExecution, ExecutionEngine } from '../engine';
import { playBump, playCollect, playStep, playWin } from '../audio';

function playStepFeedback(step: FlattenedStep): void {
  if (step.events.includes('finish')) {
    playWin();
    return;
  }
  if (step.events.includes('bump')) {
    playBump();
    return;
  }
  if (step.events.includes('collect')) {
    playCollect();
    return;
  }
  playStep();
}

export interface ExecutionControls {
  readonly state: ExecutionState;
  readonly isLocked: boolean;
  readonly play: () => void;
  readonly pause: () => void;
  readonly resume: () => void;
  readonly reset: () => void;
  readonly cancel: () => void;
}

export function useExecution(
  level: LevelMap,
  program: Program,
  options: ExecutionOptions,
): ExecutionControls {
  const [state, setState] = useState<ExecutionState>(() =>
    createIdleExecution(level, program),
  );
  const engineRef = useRef<ExecutionEngine | null>(null);

  useEffect(() => {
    engineRef.current?.dispose();
    engineRef.current = null;
    setState(createIdleExecution(level, program));
  }, [level, program]);

  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    [],
  );

  const play = useCallback(() => {
    engineRef.current?.dispose();
    const engine = new ExecutionEngine(level, program, options, {
      onState: setState,
      onStep: (step) => {
        if (options.soundEnabled) {
          playStepFeedback(step);
        }
      },
    });
    engineRef.current = engine;
    engine.start();
  }, [level, options, program]);

  const pause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  const reset = useCallback(() => {
    engineRef.current?.reset();
  }, []);

  const cancel = useCallback(() => {
    engineRef.current?.cancel();
  }, []);

  const isLocked = state.status === 'running' || state.status === 'paused';

  return { state, isLocked, play, pause, resume, reset, cancel };
}
