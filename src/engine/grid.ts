import type {
  Collectible,
  Direction,
  GridPosition,
  LevelMap,
  Obstacle,
  TileType,
} from '../types/coding';
import { vectorFor } from './direction';

export function samePosition(a: GridPosition, b: GridPosition): boolean {
  return a.x === b.x && a.y === b.y;
}

export function positionKey(position: GridPosition): string {
  return `${position.x},${position.y}`;
}

export function isInside(level: LevelMap, position: GridPosition): boolean {
  return (
    position.x >= 0 &&
    position.y >= 0 &&
    position.x < level.grid.width &&
    position.y < level.grid.height
  );
}

export function tileAt(level: LevelMap, position: GridPosition): TileType | null {
  if (!isInside(level, position)) {
    return null;
  }
  return level.grid.tiles[position.y]?.[position.x] ?? null;
}

export function obstacleAt(level: LevelMap, position: GridPosition): Obstacle | undefined {
  return level.obstacles.find((obstacle) => samePosition(obstacle.position, position));
}

export function collectibleAt(
  level: LevelMap,
  position: GridPosition,
): Collectible | undefined {
  return level.collectibles.find((collectible) =>
    samePosition(collectible.position, position),
  );
}

export function isWalkable(level: LevelMap, position: GridPosition): boolean {
  if (tileAt(level, position) !== 'ground') {
    return false;
  }
  return obstacleAt(level, position) === undefined;
}

export function isFinish(level: LevelMap, position: GridPosition): boolean {
  return samePosition(level.finish.position, position);
}

export function stepPosition(
  position: GridPosition,
  facing: Direction,
  distance = 1,
): GridPosition {
  const vector = vectorFor(facing);
  return {
    x: position.x + vector.x * distance,
    y: position.y + vector.y * distance,
  };
}
