import type { BlockType } from '../types/coding';
import { getBlockDefinition } from '../engine';
import { BlockIcon } from './BlockIcon';

interface DragGhostProps {
  readonly type: BlockType;
  readonly x: number;
  readonly y: number;
}

export function DragGhost({ type, x, y }: DragGhostProps) {
  const definition = getBlockDefinition(type);

  return (
    <div
      className="pointer-events-none fixed z-[100] flex h-[108px] w-[108px] -translate-x-1/2 -translate-y-1/2 rotate-3 flex-col items-center justify-center gap-1 rounded-2xl border-b-[5px] border-black/15 opacity-90 shadow-2xl"
      style={{
        left: x,
        top: y,
        backgroundColor: definition.color,
        color: definition.ink,
      }}
    >
      <BlockIcon icon={definition.icon} className="h-9 w-9" />
      <span className="text-sm font-black">{definition.label}</span>
    </div>
  );
}
