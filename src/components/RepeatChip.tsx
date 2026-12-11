import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { RepeatBlock, RepeatCount } from '../types/coding';
import { clampRepeatCount, getBlockDefinition, REPEAT_MAX, REPEAT_MIN } from '../engine';
import { BlockIcon } from './BlockIcon';

interface RepeatChipProps {
  readonly block: RepeatBlock;
  readonly selected: boolean;
  readonly containsActive: boolean;
  readonly dragTarget: boolean;
  readonly locked: boolean;
  readonly onSelect: () => void;
  readonly onRemove: () => void;
  readonly onChangeCount: (count: RepeatCount) => void;
  readonly children: ReactNode;
}

export function RepeatChip({
  block,
  selected,
  containsActive,
  dragTarget,
  locked,
  onSelect,
  onRemove,
  onChangeCount,
  children,
}: RepeatChipProps) {
  const definition = getBlockDefinition('REPEAT');
  const canDecrease = !locked && block.iterations > REPEAT_MIN;
  const canIncrease = !locked && block.iterations < REPEAT_MAX;
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = bodyRef.current;
    if (node !== null) {
      node.scrollTo({ left: node.scrollWidth, behavior: 'smooth' });
    }
  }, [block.body.length]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.7 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className={`min-w-0 max-w-full shrink-0 rounded-3xl border-2 bg-white/90 p-2 shadow-block ${
        dragTarget
          ? 'border-kido-sun ring-4 ring-kido-sun/60'
          : selected
            ? 'border-kido-grape ring-4 ring-kido-grape/40'
            : containsActive
              ? 'border-kido-grape/70 ring-4 ring-white'
              : 'border-kido-grape/30'
      }`}
    >
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          className="flex min-h-12 items-center gap-2 rounded-xl px-2 active:scale-95"
        >
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ backgroundColor: definition.color, color: definition.ink }}
          >
            <BlockIcon icon={definition.icon} className="h-6 w-6" />
          </span>
          <span className="text-sm font-black" style={{ color: definition.ink }}>
            Ulangi
          </span>
        </button>

        <div className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onChangeCount(clampRepeatCount(block.iterations - 1))}
            disabled={!canDecrease}
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-kido-grape/10 text-xl font-black text-kido-grape disabled:opacity-30 active:scale-95"
            aria-label="Kurangi jumlah ulangan"
          >
            -
          </button>
          <span className="w-9 text-center text-lg font-black text-kido-grape">
            {block.iterations}x
          </span>
          <button
            type="button"
            onClick={() => onChangeCount(clampRepeatCount(block.iterations + 1))}
            disabled={!canIncrease}
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-kido-grape/10 text-xl font-black text-kido-grape disabled:opacity-30 active:scale-95"
            aria-label="Tambah jumlah ulangan"
          >
            +
          </button>
        </div>

        {!locked && (
          <button
            type="button"
            onClick={onRemove}
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-kido-ink/5 text-kido-ink/60 active:scale-95"
            aria-label="Hapus blok Ulangi"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>

      <div
        ref={bodyRef}
        data-drop-repeat-id={block.id}
        className={`mt-2 flex min-h-[120px] items-center gap-2 overflow-x-auto rounded-2xl border-2 border-dashed p-2 no-scrollbar ${
          dragTarget
            ? 'border-kido-sun bg-kido-sun/20'
            : 'border-kido-grape/30 bg-kido-grape/5'
        }`}
      >
        {children}
        {block.body.length === 0 && (
          <span className="px-3 text-sm font-bold text-kido-ink/45">
            Letakkan blok di sini
          </span>
        )}
      </div>
    </motion.div>
  );
}
