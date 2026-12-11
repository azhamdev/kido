import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type {
  BlockType,
  ExecutionOptions,
  Program,
  RepeatCount,
} from './types/coding';
import type { BadgeId } from './levels/badges';
import {
  DEFAULT_EXECUTION_OPTIONS,
  DEFAULT_REPEAT_COUNT,
  MAX_REPEAT_NESTING_DEPTH,
  appendBlock,
  countBlocks,
  createActionBlock,
  createRepeatBlock,
  findBlock,
  flattenProgram,
  getBlockDefinition,
  getRepeatNestingLevel,
  hasBlockType,
  rateLevelRun,
  removeBlock,
  updateRepeatCount,
  validateProgram,
} from './engine';
import { LEVELS } from './levels';
import { BADGES } from './levels/badges';
import { playBlockClick, speakBlock, stopSpeaking } from './audio';
import { useExecution } from './hooks/useExecution';
import { useProgress } from './hooks/useProgress';
import { AchievementModal } from './components/AchievementModal';
import { BadgeIcon } from './components/BadgeIcon';
import { Controls } from './components/Controls';
import { DragGhost } from './components/DragGhost';
import { GameBoard } from './components/GameBoard';
import { KikoWardrobe } from './components/KikoWardrobe';
import { LevelSelect } from './components/LevelSelect';
import { Palette } from './components/Palette';
import { ProgramQueue } from './components/ProgramQueue';
import { StoryCard } from './components/StoryCard';
import { WinModal } from './components/WinModal';
import { Collectible } from './components/Collectible';

const EXECUTION_OPTIONS: ExecutionOptions = DEFAULT_EXECUTION_OPTIONS;

interface DragState {
  readonly type: BlockType;
  readonly x: number;
  readonly y: number;
  readonly target: string | 'root' | null;
}

export default function App() {
  const [levelIndex, setLevelIndex] = useState(0);
  const level = LEVELS[levelIndex] ?? LEVELS[0]!;
  const [program, setProgram] = useState<Program>({ blocks: [] });
  const [activeRepeatId, setActiveRepeatId] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [showWin, setShowWin] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showWardrobe, setShowWardrobe] = useState(false);
  const [newBadges, setNewBadges] = useState<readonly BadgeId[]>([]);
  const blockIdRef = useRef(0);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const runLevelIdRef = useRef<string | null>(null);

  const { state, isLocked, play, pause, resume, reset } = useExecution(
    level,
    program,
    EXECUTION_OPTIONS,
  );
  const {
    progress,
    totalStars,
    maximumStars,
    selectedLook,
    recordWin,
    selectLook,
  } = useProgress();

  const blockCount = countBlocks(program);
  const plannedSteps = useMemo(
    () => flattenProgram(program, level),
    [level, program],
  );
  const validation = validateProgram(program, level);
  const canPlay = validation.valid && plannedSteps.length > 0;
  const activeBlockId =
    state.currentStepIndex >= 0
      ? (state.steps[state.currentStepIndex]?.blockId ?? null)
      : null;
  const starResult = useMemo(
    () => rateLevelRun(level, state, blockCount),
    [blockCount, level, state],
  );

  useEffect(() => {
    if (activeRepeatId !== null && findBlock(program, activeRepeatId) === undefined) {
      setActiveRepeatId(null);
    }
  }, [activeRepeatId, program]);

  useEffect(() => {
    if (
      state.status === 'success' &&
      runLevelIdRef.current === level.id
    ) {
      setShowWin(true);
      const badges = recordWin({
        levelId: level.id,
        stars: starResult.stars,
        collectedAll: starResult.collectedAll,
        usedRepeat: hasBlockType(program, 'REPEAT'),
        noBump: !state.trace.some((entry) => entry.events.includes('bump')),
      });
      if (badges.length > 0) {
        setNewBadges(badges);
      }
    } else {
      setShowWin(false);
      setNewBadges((previous) => (previous.length === 0 ? previous : []));
    }
  }, [
    level.id,
    program,
    recordWin,
    starResult,
    state.status,
    state.trace,
  ]);

  useEffect(
    () => () => {
      dragCleanupRef.current?.();
    },
    [],
  );

  const addBlock = useCallback(
    (type: BlockType, parentOverride?: string | null) => {
      if (isLocked) {
        return;
      }
      if (blockCount >= level.maxBlockBudget) {
        return;
      }

      let parentId: string | undefined;
      if (parentOverride === null) {
        parentId = undefined;
      } else if (parentOverride !== undefined) {
        const parent = findBlock(program, parentOverride);
        if (parent?.type !== 'REPEAT') {
          return;
        }
        parentId = parent.id;
      } else if (activeRepeatId !== null) {
        const active = findBlock(program, activeRepeatId);
        if (active?.type === 'REPEAT') {
          parentId = active.id;
        }
      }

      if (type === 'REPEAT' && parentId !== undefined) {
        const nestingLevel = getRepeatNestingLevel(program, parentId);
        if (nestingLevel >= MAX_REPEAT_NESTING_DEPTH) {
          return;
        }
      }

      blockIdRef.current += 1;
      const id = `block-${Date.now().toString(36)}-${blockIdRef.current}`;
      const block =
        type === 'REPEAT'
          ? createRepeatBlock(id, DEFAULT_REPEAT_COUNT)
          : createActionBlock(type, id);

      let nextProgram = appendBlock(program, block, parentId);
      if (nextProgram === program && parentId !== undefined) {
        nextProgram = appendBlock(program, block);
      }
      if (nextProgram === program) {
        return;
      }

      setProgram(nextProgram);
      if (type === 'REPEAT') {
        setActiveRepeatId(id);
      }
      playBlockClick();
      speakBlock(getBlockDefinition(type).speech);
    },
    [
      activeRepeatId,
      blockCount,
      isLocked,
      level.maxBlockBudget,
      program,
    ],
  );

  const handleRemoveBlock = useCallback(
    (id: string) => {
      if (isLocked) {
        return;
      }
      const nextProgram = removeBlock(program, id);
      setProgram(nextProgram);
      if (
        activeRepeatId !== null &&
        findBlock(nextProgram, activeRepeatId) === undefined
      ) {
        setActiveRepeatId(null);
      }
      playBlockClick();
    },
    [activeRepeatId, isLocked, program],
  );

  const handleSelectRepeat = useCallback(
    (id: string) => {
      if (isLocked) {
        return;
      }
      setActiveRepeatId((current) => (current === id ? null : id));
    },
    [isLocked],
  );

  const handleChangeRepeatCount = useCallback(
    (id: string, count: RepeatCount) => {
      if (isLocked) {
        return;
      }
      setProgram(updateRepeatCount(program, id, count));
      playBlockClick();
    },
    [isLocked, program],
  );

  const handleSelectLevel = useCallback(
    (index: number) => {
      if (index === levelIndex) {
        return;
      }
      stopSpeaking();
      runLevelIdRef.current = null;
      setLevelIndex(index);
      setProgram({ blocks: [] });
      setActiveRepeatId(null);
      setShowWin(false);
      setNewBadges([]);
      setShowAchievements(false);
      setShowWardrobe(false);
    },
    [levelIndex],
  );

  const handlePlay = useCallback(() => {
    if (!canPlay || isLocked) {
      return;
    }
    runLevelIdRef.current = level.id;
    setShowWin(false);
    setNewBadges([]);
    play();
  }, [canPlay, isLocked, play]);

  const handleReset = useCallback(() => {
    stopSpeaking();
    runLevelIdRef.current = null;
    reset();
    setShowWin(false);
    setNewBadges([]);
  }, [reset]);

  const handleNext = useCallback(() => {
    const nextIndex =
      levelIndex < LEVELS.length - 1 ? levelIndex + 1 : 0;
    stopSpeaking();
    runLevelIdRef.current = null;
    setLevelIndex(nextIndex);
    setProgram({ blocks: [] });
    setActiveRepeatId(null);
    setShowWin(false);
    setNewBadges([]);
  }, [levelIndex]);

  const handleReplay = useCallback(() => {
    stopSpeaking();
    runLevelIdRef.current = null;
    reset();
    setShowWin(false);
    setNewBadges([]);
  }, [reset]);

  const handleOpenAchievements = useCallback(() => {
    if (isLocked) {
      return;
    }
    setShowWardrobe(false);
    setShowAchievements(true);
  }, [isLocked]);

  const handleOpenWardrobe = useCallback(() => {
    if (isLocked) {
      return;
    }
    setShowAchievements(false);
    setShowWardrobe(true);
  }, [isLocked]);

  const handleCloseAchievements = useCallback(() => {
    setShowAchievements(false);
  }, []);

  const handleCloseWardrobe = useCallback(() => {
    setShowWardrobe(false);
  }, []);

  const handleSelectLook = useCallback(
    (lookId: string) => {
      if (selectLook(lookId)) {
        playBlockClick();
      }
    },
    [selectLook],
  );

  const handlePointerDownBlock = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>, type: BlockType) => {
      if (isLocked) {
        return;
      }
      event.preventDefault();
      dragCleanupRef.current?.();

      const startX = event.clientX;
      const startY = event.clientY;
      let moved = false;

      const findDropTarget = (clientX: number, clientY: number): string | 'root' | null => {
        const element = document.elementFromPoint(clientX, clientY);
        if (element === null) {
          return null;
        }
        const zone = element.closest('[data-drop-repeat-id]');
        if (!(zone instanceof HTMLElement)) {
          return null;
        }
        const repeatId = zone.dataset.dropRepeatId;
        return repeatId === undefined || repeatId === '' ? 'root' : repeatId;
      };

      const handleMove = (moveEvent: PointerEvent): void => {
        if (
          !moved &&
          Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) < 8
        ) {
          return;
        }
        moved = true;
        setDrag({
          type,
          x: moveEvent.clientX,
          y: moveEvent.clientY,
          target: findDropTarget(moveEvent.clientX, moveEvent.clientY),
        });
      };

      const cleanup = (): void => {
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleUp);
        window.removeEventListener('pointercancel', handleCancel);
        dragCleanupRef.current = null;
      };

      const handleUp = (upEvent: PointerEvent): void => {
        cleanup();
        if (!moved) {
          setDrag(null);
          addBlock(type);
          return;
        }
        const target = findDropTarget(upEvent.clientX, upEvent.clientY);
        setDrag(null);
        if (target === null) {
          return;
        }
        addBlock(type, target === 'root' ? null : target);
      };

      const handleCancel = (): void => {
        cleanup();
        setDrag(null);
      };

      dragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', handleMove);
      window.addEventListener('pointerup', handleUp);
      window.addEventListener('pointercancel', handleCancel);
    },
    [addBlock, isLocked],
  );

  const activeRepeatLevel =
    activeRepeatId !== null ? getRepeatNestingLevel(program, activeRepeatId) : 0;
  const budgetFull = blockCount >= level.maxBlockBudget;
  const disabledTypes: Partial<Record<BlockType, boolean>> = {
    MOVE_FORWARD: budgetFull,
    TURN_LEFT: budgetFull,
    TURN_RIGHT: budgetFull,
    JUMP: budgetFull,
    INTERACT: budgetFull,
    REPEAT: budgetFull || activeRepeatLevel >= MAX_REPEAT_NESTING_DEPTH,
  };

  return (
    <div className="relative min-h-screen select-none overflow-hidden bg-gradient-to-b from-kido-sky via-[#E7F8FF] to-[#DFF7E6]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-8 h-56 w-56 rounded-full bg-white/45 blur-2xl" />
        <div className="absolute -right-16 top-40 h-72 w-72 rounded-full bg-kido-sun/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-kido-grass/20 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 sm:px-6 sm:py-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-kido-sun shadow-block">
              <svg
                viewBox="0 0 64 64"
                className="h-9 w-9 text-kido-ink"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="8" y="18" width="20" height="28" rx="6" />
                <rect x="36" y="18" width="20" height="28" rx="6" />
                <path d="M28 32h8" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-kido-ink">
                Kido
              </h1>
              <p className="text-xs font-bold text-kido-ink/50">
                Belajar coding lewat cerita
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <div className="flex min-h-12 items-center gap-2 rounded-full bg-white/80 px-4 py-2 shadow">
              <Collectible kind="star" className="h-6 w-6" />
              <span className="text-sm font-black text-kido-ink">
                {totalStars}
              </span>
              <span className="text-xs font-bold text-kido-ink/40">
                / {maximumStars} bintang
              </span>
            </div>
            <button
              type="button"
              onClick={handleOpenAchievements}
              disabled={isLocked}
              aria-label={`Pencapaian: ${progress.badges.length} dari ${BADGES.length} lencana`}
              className="flex min-h-12 items-center gap-2 rounded-full bg-white/80 px-3 py-2 shadow transition active:scale-95 disabled:opacity-40"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-kido-grape text-white">
                <BadgeIcon icon="crown" className="h-4 w-4" />
              </span>
              <span className="text-sm font-black text-kido-ink">
                {progress.badges.length}
              </span>
              <span className="text-xs font-bold text-kido-ink/40">
                / {BADGES.length} lencana
              </span>
            </button>
          </div>
        </header>

        <LevelSelect
          levels={LEVELS}
          currentIndex={levelIndex}
          progress={progress.levels}
          onSelect={handleSelectLevel}
        />

        <main className="grid min-w-0 gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div className="flex min-w-0 flex-col gap-4">
            <StoryCard
              level={level}
              levelNumber={levelIndex + 1}
              totalLevels={LEVELS.length}
              look={selectedLook}
              wardrobeDisabled={isLocked}
              onOpenWardrobe={handleOpenWardrobe}
            />

            <motion.div
              key={level.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <GameBoard level={level} state={state} look={selectedLook} />
            </motion.div>

            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/70 px-4 py-2 text-xs font-bold text-kido-ink/50">
              <span>
                {isLocked
                  ? 'Kiko sedang berjalan...'
                  : 'Arahkan Kiko ke bendera tujuan.'}
              </span>
              <span>{plannedSteps.length} langkah</span>
            </div>
          </div>

          <aside className="flex min-w-0 flex-col gap-4 rounded-[2rem] bg-white/85 p-4 shadow-card">
            <Controls
              status={state.status}
              blockCount={blockCount}
              maxBlockBudget={level.maxBlockBudget}
              canPlay={canPlay}
              message={state.message}
              onPlay={handlePlay}
              onPause={pause}
              onResume={resume}
              onReset={handleReset}
            />

            <ProgramQueue
              program={program}
              activeRepeatId={activeRepeatId}
              activeBlockId={activeBlockId}
              dragTarget={drag?.target ?? null}
              locked={isLocked}
              onSelectRepeat={handleSelectRepeat}
              onClearSelection={() => setActiveRepeatId(null)}
              onRemoveBlock={handleRemoveBlock}
              onChangeRepeatCount={handleChangeRepeatCount}
            />

            <Palette
              locked={isLocked}
              disabledTypes={disabledTypes}
              onPointerDownBlock={handlePointerDownBlock}
            />
          </aside>
        </main>

        <footer className="pb-2 text-center text-[10px] font-bold text-kido-ink/30">
          Dibuat dengan blok cerita untuk usia 6-8 tahun
        </footer>
      </div>

      {drag !== null && (
        <DragGhost type={drag.type} x={drag.x} y={drag.y} />
      )}

      <AnimatePresence>
        {showWin && state.status === 'success' && (
          <WinModal
            key={`win-${level.id}`}
            level={level}
            result={starResult}
            collected={state.collectedCollectibleIds.length}
            total={level.collectibles.length}
            collectedIds={state.collectedCollectibleIds}
            look={selectedLook}
            newBadges={newBadges}
            hasNext={levelIndex < LEVELS.length - 1}
            onNext={handleNext}
            onReplay={handleReplay}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAchievements && (
          <AchievementModal
            badges={progress.badges}
            onClose={handleCloseAchievements}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showWardrobe && (
          <KikoWardrobe
            totalStars={totalStars}
            selectedLookId={selectedLook.id}
            onSelect={handleSelectLook}
            onClose={handleCloseWardrobe}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
