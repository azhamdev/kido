import type { Direction, GridPosition } from '../types/coding';

const VECTORS: Record<Direction, GridPosition> = {
  north: { x: 0, y: -1 },
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 },
};

export const DIRECTIONS: readonly Direction[] = ['north', 'east', 'south', 'west'];

export function vectorFor(direction: Direction): GridPosition {
  return VECTORS[direction];
}

export function turnLeft(direction: Direction): Direction {
  switch (direction) {
    case 'north':
      return 'west';
    case 'west':
      return 'south';
    case 'south':
      return 'east';
    case 'east':
      return 'north';
  }
}

export function turnRight(direction: Direction): Direction {
  switch (direction) {
    case 'north':
      return 'east';
    case 'east':
      return 'south';
    case 'south':
      return 'west';
    case 'west':
      return 'north';
  }
}

export function opposite(direction: Direction): Direction {
  switch (direction) {
    case 'north':
      return 'south';
    case 'east':
      return 'west';
    case 'south':
      return 'north';
    case 'west':
      return 'east';
  }
}
