import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { StarRating } from '../types/coding';
import { LEVELS } from '../levels';
import { isBadgeId } from '../levels/badges';
import type { BadgeId } from '../levels/badges';
import {
  DEFAULT_LOOK,
  getLook,
  isLookUnlocked,
} from '../levels/cosmetics';
import type { KikoLook } from '../levels/cosmetics';

export interface LevelProgress {
  readonly completed: boolean;
  readonly stars: StarRating;
}

export type ProgressMap = Record<string, LevelProgress>;

export interface GameProgress {
  readonly version: 2;
  readonly levels: ProgressMap;
  readonly badges: readonly BadgeId[];
  readonly selectedLookId: string;
}

const STORAGE_KEY = 'kido-progress-v2';
const LEGACY_STORAGE_KEY = 'kido-progress-v1';

const EMPTY_PROGRESS: GameProgress = {
  version: 2,
  levels: {},
  badges: [],
  selectedLookId: DEFAULT_LOOK.id,
};

function isStarRating(value: unknown): value is StarRating {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 3
  );
}

function isLevelProgress(value: unknown): value is LevelProgress {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as { completed?: unknown; stars?: unknown };
  return (
    typeof candidate.completed === 'boolean' &&
    isStarRating(candidate.stars)
  );
}

function totalStarsFor(levels: ProgressMap): number {
  return Object.values(levels).reduce((sum, level) => sum + level.stars, 0);
}

function selectedLookFor(levels: ProgressMap, lookId: string): KikoLook {
  const look = getLook(lookId);
  if (look === undefined || !isLookUnlocked(look, totalStarsFor(levels))) {
    return DEFAULT_LOOK;
  }
  return look;
}

function normalizeLevels(
  value: unknown,
  allowUnknownIds: boolean,
): ProgressMap {
  if (typeof value !== 'object' || value === null) {
    return {};
  }

  const result: ProgressMap = {};
  for (const [levelId, entry] of Object.entries(value)) {
    if (!allowUnknownIds && !LEVELS.some((level) => level.id === levelId)) {
      continue;
    }
    if (!isLevelProgress(entry)) {
      continue;
    }
    const stars = entry.completed
      ? (Math.max(1, entry.stars) as StarRating)
      : 0;
    result[levelId] = {
      completed: entry.completed,
      stars,
    };
  }
  return result;
}

function normalizeBadges(value: unknown): readonly BadgeId[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const unique = new Set<BadgeId>();
  for (const item of value) {
    if (isBadgeId(item)) {
      unique.add(item);
    }
  }
  return [...unique];
}

function normalizeProgress(value: unknown): GameProgress {
  if (typeof value !== 'object' || value === null) {
    return EMPTY_PROGRESS;
  }
  const candidate = value as {
    version?: unknown;
    levels?: unknown;
    badges?: unknown;
    selectedLookId?: unknown;
  };
  if (candidate.version !== 2) {
    return EMPTY_PROGRESS;
  }

  const levels = normalizeLevels(candidate.levels, false);
  const selectedLookId =
    typeof candidate.selectedLookId === 'string'
      ? selectedLookFor(levels, candidate.selectedLookId).id
      : DEFAULT_LOOK.id;

  return {
    version: 2,
    levels,
    badges: normalizeBadges(candidate.badges),
    selectedLookId,
  };
}

function migrateLegacyProgress(value: unknown): GameProgress {
  if (typeof value !== 'object' || value === null) {
    return EMPTY_PROGRESS;
  }

  const levels: ProgressMap = {};
  let collectedAtLeastOnce = false;

  for (const [levelId, entry] of Object.entries(value)) {
    if (!isLevelProgress(entry) || !entry.completed) {
      continue;
    }
    const level = LEVELS.find((candidate) => candidate.id === levelId);
    if (level === undefined) {
      continue;
    }
    const collected = Math.min(entry.stars, level.collectibles.length);
    const collectedAll =
      level.collectibles.length > 0 && collected >= level.collectibles.length;
    collectedAtLeastOnce = collectedAtLeastOnce || collectedAll;
    levels[levelId] = {
      completed: true,
      stars: collectedAll ? 2 : 1,
    };
  }

  const badges: BadgeId[] = [];
  if (Object.keys(levels).length > 0) {
    badges.push('first-win');
  }
  if (collectedAtLeastOnce) {
    badges.push('collector');
  }

  return {
    version: 2,
    levels,
    badges,
    selectedLookId: DEFAULT_LOOK.id,
  };
}

function loadProgress(): GameProgress {
  if (typeof window === 'undefined') {
    return EMPTY_PROGRESS;
  }

  try {
    const currentRaw = window.localStorage.getItem(STORAGE_KEY);
    if (currentRaw !== null) {
      const parsed: unknown = JSON.parse(currentRaw);
      return normalizeProgress(parsed);
    }

    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw !== null) {
      const parsed: unknown = JSON.parse(legacyRaw);
      return migrateLegacyProgress(parsed);
    }
  } catch {
    return EMPTY_PROGRESS;
  }

  return EMPTY_PROGRESS;
}

export interface WinRecord {
  readonly levelId: string;
  readonly stars: StarRating;
  readonly collectedAll: boolean;
  readonly usedRepeat: boolean;
  readonly noBump: boolean;
}

function getNewBadges(
  progress: GameProgress,
  result: WinRecord,
): readonly BadgeId[] {
  const existing = progress.levels[result.levelId];
  const nextLevels: ProgressMap = {
    ...progress.levels,
    [result.levelId]: {
      completed: true,
      stars: Math.max(existing?.stars ?? 0, result.stars) as StarRating,
    },
  };

  const candidates: BadgeId[] = [];
  if (result.stars > 0) {
    candidates.push('first-win');
  }
  if (result.collectedAll) {
    candidates.push('collector');
  }
  if (result.stars === 3) {
    candidates.push('perfect');
  }
  const runLevel = LEVELS.find((level) => level.id === result.levelId);
  if (result.noBump && (runLevel?.obstacles.length ?? 0) > 0) {
    candidates.push('no-bump');
  }
  if (result.usedRepeat) {
    candidates.push('looper');
  }
  if (LEVELS.every((level) => (nextLevels[level.id]?.stars ?? 0) === 3)) {
    candidates.push('all-stars');
  }

  return candidates.filter((badge) => !progress.badges.includes(badge));
}

function applyWin(progress: GameProgress, result: WinRecord): GameProgress {
  const existing = progress.levels[result.levelId];
  const nextLevels: ProgressMap = {
    ...progress.levels,
    [result.levelId]: {
      completed: true,
      stars: Math.max(existing?.stars ?? 0, result.stars) as StarRating,
    },
  };
  const newBadges = getNewBadges(progress, result);
  const badges = [...new Set([...progress.badges, ...newBadges])];

  return {
    ...progress,
    levels: nextLevels,
    badges,
  };
}

export interface ProgressControls {
  readonly progress: GameProgress;
  readonly totalStars: number;
  readonly maximumStars: number;
  readonly selectedLook: KikoLook;
  readonly recordWin: (result: WinRecord) => readonly BadgeId[];
  readonly selectLook: (lookId: string) => boolean;
  readonly resetProgress: () => void;
}

export function useProgress(): ProgressControls {
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const progressRef = useRef(progress);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      return;
    }
  }, [progress]);

  const totalStars = useMemo(
    () => totalStarsFor(progress.levels),
    [progress.levels],
  );
  const selectedLook = useMemo(
    () => selectedLookFor(progress.levels, progress.selectedLookId),
    [progress.levels, progress.selectedLookId],
  );

  const recordWin = useCallback((result: WinRecord): readonly BadgeId[] => {
    const current = progressRef.current;
    const newBadges = getNewBadges(current, result);
    setProgress((previous) => applyWin(previous, result));
    return newBadges;
  }, []);

  const selectLook = useCallback((lookId: string): boolean => {
    const current = progressRef.current;
    const look = getLook(lookId);
    if (
      look === undefined ||
      !isLookUnlocked(look, totalStarsFor(current.levels))
    ) {
      return false;
    }
    setProgress((previous) => ({ ...previous, selectedLookId: look.id }));
    return true;
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(EMPTY_PROGRESS);
  }, []);

  return {
    progress,
    totalStars,
    maximumStars: LEVELS.length * 3,
    selectedLook,
    recordWin,
    selectLook,
    resetProgress,
  };
}
