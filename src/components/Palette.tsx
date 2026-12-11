import type { PointerEvent } from 'react';
import type { BlockType } from '../types/coding';
import { ACTION_BLOCK_TYPES, getBlockDefinition } from '../engine';
import { BlockIcon } from './BlockIcon';

interface PaletteProps {
  readonly locked: boolean;
  readonly disabledTypes: Partial<Record<BlockType, boolean>>;
  readonly onPointerDownBlock: (
    event: PointerEvent<HTMLButtonElement>,
    type: BlockType,
  ) => void;
}

const PALETTE_TYPES: readonly BlockType[] = [...ACTION_BLOCK_TYPES, 'REPEAT'];

export function Palette({ locked, disabledTypes, onPointerDownBlock }: PaletteProps) {
  return (
    <section className="flex flex-col gap-2">
      <div>
        <h2 className="text-sm font-black uppercase tracking-wide text-kido-ink/70">
          Blok Kode
        </h2>
        <p className="text-xs font-bold text-kido-ink/45">
          Ketuk atau tarik blok ke kotak kode
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {PALETTE_TYPES.map((type) => {
          const definition = getBlockDefinition(type);
          const disabled = locked || disabledTypes[type] === true;

          return (
            <button
              key={type}
              type="button"
              disabled={disabled}
              onPointerDown={(event) => onPointerDownBlock(event, type)}
              draggable={false}
              className="flex min-h-[108px] touch-none select-none flex-col items-center justify-center gap-1 rounded-2xl border-b-[5px] border-black/10 bg-white p-2 shadow-block transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
              aria-label={`Tambah blok ${definition.label}`}
            >
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: definition.color,
                  color: definition.ink,
                }}
              >
                <BlockIcon icon={definition.icon} className="h-7 w-7" />
              </span>
              <span className="text-xs font-black text-kido-ink">
                {definition.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
