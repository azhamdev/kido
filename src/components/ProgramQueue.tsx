import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { Block, Program, RepeatCount } from '../types/coding';
import { findBlockPath } from '../engine';
import { ActionChip } from './ActionChip';
import { RepeatChip } from './RepeatChip';

interface ProgramQueueProps {
  readonly program: Program;
  readonly activeRepeatId: string | null;
  readonly activeBlockId: string | null;
  readonly dragTarget: string | 'root' | null;
  readonly locked: boolean;
  readonly onSelectRepeat: (id: string) => void;
  readonly onClearSelection: () => void;
  readonly onRemoveBlock: (id: string) => void;
  readonly onChangeRepeatCount: (id: string, count: RepeatCount) => void;
}

export function ProgramQueue({
  program,
  activeRepeatId,
  activeBlockId,
  dragTarget,
  locked,
  onSelectRepeat,
  onClearSelection,
  onRemoveBlock,
  onChangeRepeatCount,
}: ProgramQueueProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const activePathIds = new Set(
    activeBlockId === null
      ? []
      : findBlockPath(program, activeBlockId).map((block) => block.id),
  );

  useEffect(() => {
    const node = scrollRef.current;
    if (node !== null) {
      node.scrollTo({ left: node.scrollWidth, behavior: 'smooth' });
    }
  }, [program.blocks.length]);

  const renderBlock = (block: Block): ReactNode => {
    if (block.type === 'REPEAT') {
      return (
        <RepeatChip
          key={block.id}
          block={block}
          selected={activeRepeatId === block.id}
          containsActive={activePathIds.has(block.id)}
          dragTarget={dragTarget === block.id}
          locked={locked}
          onSelect={() => onSelectRepeat(block.id)}
          onRemove={() => onRemoveBlock(block.id)}
          onChangeCount={(count) => onChangeRepeatCount(block.id, count)}
        >
          <AnimatePresence initial={false}>
            {block.body.map((child) => renderBlock(child))}
          </AnimatePresence>
        </RepeatChip>
      );
    }

    return (
      <ActionChip
        key={block.id}
        block={block}
        active={activeBlockId === block.id}
        locked={locked}
        onRemove={() => onRemoveBlock(block.id)}
      />
    );
  };

  return (
    <section className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wide text-kido-ink/70">
            Kode Kiko
          </h2>
          <p className="text-xs font-bold text-kido-ink/45">
            Blok dibaca dari kiri ke kanan
          </p>
        </div>

        {activeRepeatId !== null && !locked && (
          <button
            type="button"
            onClick={onClearSelection}
            className="min-h-12 rounded-xl bg-kido-grape px-4 text-xs font-black text-white shadow-block active:scale-95"
          >
            Selesai
          </button>
        )}
      </div>

      {activeRepeatId !== null && !locked && (
        <div className="rounded-xl bg-kido-grape/10 px-3 py-2 text-xs font-extrabold text-kido-grape">
          Blok baru akan masuk ke dalam Ulangi
        </div>
      )}

      <div
        data-drop-repeat-id=""
        className={`min-h-[136px] min-w-0 rounded-2xl border-2 border-dashed p-2 transition-colors ${
          dragTarget === 'root'
            ? 'border-kido-sun bg-kido-sun/20'
            : 'border-kido-ink/15 bg-kido-cloud'
        }`}
      >
        {program.blocks.length === 0 ? (
          <div className="flex h-[120px] items-center justify-center px-4 text-center text-sm font-bold text-kido-ink/40">
            Ketuk blok di bawah untuk mulai membuat cerita Kiko
          </div>
        ) : (
          <div
            ref={scrollRef}
            className="flex w-full min-w-0 items-stretch gap-2 overflow-x-auto p-1 no-scrollbar"
          >
            <AnimatePresence initial={false}>
              {program.blocks.map((block) => renderBlock(block))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
