import { motion } from 'framer-motion';
import type { RunStatus } from '../types/coding';

interface ControlsProps {
  readonly status: RunStatus;
  readonly blockCount: number;
  readonly maxBlockBudget: number;
  readonly canPlay: boolean;
  readonly message?: string;
  readonly onPlay: () => void;
  readonly onPause: () => void;
  readonly onResume: () => void;
  readonly onReset: () => void;
}

const STATUS_LABEL: Record<RunStatus, string> = {
  idle: 'Siap',
  running: 'Berjalan',
  paused: 'Jeda',
  success: 'Berhasil',
  failure: 'Coba lagi',
  cancelled: 'Berhenti',
};

const STATUS_STYLE: Record<RunStatus, string> = {
  idle: 'bg-kido-ink/5 text-kido-ink/50',
  running: 'bg-kido-grass/20 text-kido-leaf',
  paused: 'bg-kido-sun/30 text-kido-ink/70',
  success: 'bg-kido-grass/20 text-kido-leaf',
  failure: 'bg-red-100 text-red-500',
  cancelled: 'bg-kido-ink/5 text-kido-ink/50',
};

export function Controls({
  status,
  blockCount,
  maxBlockBudget,
  canPlay,
  message,
  onPlay,
  onPause,
  onResume,
  onReset,
}: ControlsProps) {
  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const primaryDisabled = isRunning || isPaused ? false : !canPlay;
  const primaryLabel = isRunning ? 'Jeda' : isPaused ? 'Lanjut' : 'Jalankan';
  const primaryColor = isRunning ? '#FF8A5B' : isPaused ? '#5BC0EB' : '#3FA96B';
  const ratio =
    maxBlockBudget > 0
      ? Math.min(100, (blockCount / maxBlockBudget) * 100)
      : 0;
  const overBudget = blockCount > maxBlockBudget;

  const handlePrimary = (): void => {
    if (isRunning) {
      onPause();
      return;
    }
    if (isPaused) {
      onResume();
      return;
    }
    onPlay();
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={handlePrimary}
          disabled={primaryDisabled}
          className="flex min-h-14 items-center gap-2 rounded-2xl px-5 text-sm font-black text-white shadow-block disabled:opacity-35"
          style={{ backgroundColor: primaryColor }}
        >
          {isRunning ? (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13a1 1 0 001.5.86l11-6.5a1 1 0 000-1.72l-11-6.5A1 1 0 008 5.5z" />
            </svg>
          )}
          {primaryLabel}
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={onReset}
          disabled={status === 'idle' && blockCount === 0}
          className="flex min-h-14 items-center gap-2 rounded-2xl bg-white px-4 text-sm font-black text-kido-ink/70 shadow-block disabled:opacity-35"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1015.5-6.2" />
            <path d="M3 4v6h6" />
          </svg>
          Ulangi
        </motion.button>

        <span
          className={`ml-auto rounded-full px-3 py-2 text-xs font-black ${STATUS_STYLE[status]}`}
        >
          {STATUS_LABEL[status]}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-black text-kido-ink/45">Blok</span>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-kido-ink/10">
          <div
            className={`h-full rounded-full transition-all ${
              overBudget ? 'bg-red-400' : 'bg-kido-grass'
            }`}
            style={{ width: `${ratio}%` }}
          />
        </div>
        <span
          className={`text-xs font-black ${
            overBudget ? 'text-red-500' : 'text-kido-ink/55'
          }`}
        >
          {blockCount}/{maxBlockBudget}
        </span>
      </div>

      {(status === 'failure' || status === 'cancelled') && message !== undefined && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-500">
          {message}
        </p>
      )}
    </div>
  );
}
