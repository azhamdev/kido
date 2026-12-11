import type { ActionBlockType, BlockType, RepeatCount } from '../types/coding';

export type BlockIconKey =
  | 'forward'
  | 'left'
  | 'right'
  | 'jump'
  | 'interact'
  | 'repeat';

export interface BlockDefinition {
  readonly type: BlockType;
  readonly label: string;
  readonly speech: string;
  readonly color: string;
  readonly ink: string;
  readonly icon: BlockIconKey;
}

export const ACTION_BLOCK_TYPES: readonly ActionBlockType[] = [
  'MOVE_FORWARD',
  'TURN_LEFT',
  'TURN_RIGHT',
  'JUMP',
  'INTERACT',
];

export const BLOCK_CATALOG: Record<BlockType, BlockDefinition> = {
  MOVE_FORWARD: {
    type: 'MOVE_FORWARD',
    label: 'Maju',
    speech: 'Maju',
    color: '#7BD389',
    ink: '#17492A',
    icon: 'forward',
  },
  TURN_LEFT: {
    type: 'TURN_LEFT',
    label: 'Kiri',
    speech: 'Putar kiri',
    color: '#5BC0EB',
    ink: '#0E3A52',
    icon: 'left',
  },
  TURN_RIGHT: {
    type: 'TURN_RIGHT',
    label: 'Kanan',
    speech: 'Putar kanan',
    color: '#FF8A5B',
    ink: '#57230F',
    icon: 'right',
  },
  JUMP: {
    type: 'JUMP',
    label: 'Lompat',
    speech: 'Lompat',
    color: '#FFD166',
    ink: '#5A4205',
    icon: 'jump',
  },
  INTERACT: {
    type: 'INTERACT',
    label: 'Ambil',
    speech: 'Ambil',
    color: '#FF6B9A',
    ink: '#5A102A',
    icon: 'interact',
  },
  REPEAT: {
    type: 'REPEAT',
    label: 'Ulangi',
    speech: 'Ulangi',
    color: '#9B7BFF',
    ink: '#2E1C66',
    icon: 'repeat',
  },
};

export const DEFAULT_REPEAT_COUNT: RepeatCount = 2;
export const REPEAT_MIN = 1;
export const REPEAT_MAX = 10;
export const MAX_REPEAT_NESTING_DEPTH = 3;

export function getBlockDefinition(type: BlockType): BlockDefinition {
  return BLOCK_CATALOG[type];
}
