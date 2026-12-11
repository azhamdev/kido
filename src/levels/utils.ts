import type { TileGrid, TileType } from '../types/coding';

const TILE_CHARS: Record<string, TileType> = {
  G: 'ground',
  W: 'wall',
  A: 'water',
  V: 'void',
};

export function createGrid(rows: readonly string[]): TileGrid {
  const firstRow = rows[0];
  if (firstRow === undefined || firstRow.length === 0) {
    throw new Error('A level grid needs at least one row.');
  }

  const width = firstRow.length;
  if (!rows.every((row) => row.length === width)) {
    throw new Error('Every level grid row must have the same width.');
  }

  const tiles = rows.map((row) =>
    [...row].map((character) => {
      const tile = TILE_CHARS[character];
      if (tile === undefined) {
        throw new Error(`Unknown grid character: ${character}`);
      }
      return tile;
    }),
  );

  return { width, height: rows.length, tiles };
}
