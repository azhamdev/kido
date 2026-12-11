import { motion } from 'framer-motion';
import type { ActionBlock } from '../types/coding';
import { getBlockDefinition } from '../engine';
import { BlockIcon } from './BlockIcon';

interface ActionChipProps {
  readonly block: ActionBlock;
  readonly active: boolean;
  readonly locked: boolean;
  readonly onRemove: () => void;
}

export function ActionChip({ block, active, locked, onRemove }: ActionChipProps) {
  const definition = getBlockDefinition(block.type);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.75 }}
      animate={{ opacity: 1, scale: active ? 1.06 : 1 }}
      exit={{ opacity: 0, scale: 0.65 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={`relative flex h-[120px] w-[124px] shrink-0 flex-col items-center justify-center rounded-2xl border-b-[5px] border-black/15 shadow-block ${
        active ? 'z-10 ring-4 ring-white' : ''
      }`}
      style={{ backgroundColor: definition.color, color: definition.ink }}
    >
      <div className="flex flex-col items-center gap-1 pb-11">
        <BlockIcon icon={definition.icon} className="h-9 w-9" />
        <span className="text-sm font-black leading-none">{definition.label}</span>
      </div>

      {!locked && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
          className="absolute bottom-1 right-1 flex h-12 w-12 items-center justify-center rounded-xl bg-black/10 active:scale-95"
          aria-label={`Hapus blok ${definition.label}`}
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
    </motion.div>
  );
}
