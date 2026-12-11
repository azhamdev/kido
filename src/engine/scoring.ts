import type {
  ExecutionState,
  LevelMap,
  LevelStarResult,
  StarRating,
} from '../types/coding';

/**
 * Evaluate a run against the level's three star goals.
 *
 * The result is intentionally conservative: a run that is not in the
 * `success` state always receives zero stars, even if it collected items or
 * stayed within the block budget.
 */
export function rateLevelRun(
  level: LevelMap,
  state: ExecutionState,
  blockCount: number,
): LevelStarResult {
  const collected = new Set(state.collectedCollectibleIds);
  const completed = state.status === 'success';
  const collectedAll = level.collectibles.every((collectible) =>
    collected.has(collectible.id),
  );
  const withinPar = blockCount <= level.parBlockCount;
  const stars = (completed
    ? 1 + (collectedAll ? 1 : 0) + (withinPar ? 1 : 0)
    : 0) as StarRating;

  return {
    stars,
    completed,
    collectedAll,
    withinPar,
    blockCount,
  };
}
