import { motion } from 'framer-motion';
import type { LevelMap, LevelStarResult } from '../types/coding';
import type { BadgeId } from '../levels/badges';
import { getBadge } from '../levels/badges';
import type { KikoLook } from '../levels/cosmetics';
import { Character } from './Character';
import { Collectible } from './Collectible';
import { RatingStars } from './RatingStars';

interface WinModalProps {
  readonly level: LevelMap;
  readonly result: LevelStarResult;
  readonly collected: number;
  readonly total: number;
  readonly collectedIds: readonly string[];
  readonly look: KikoLook;
  readonly newBadges: readonly BadgeId[];
  readonly hasNext: boolean;
  readonly onNext: () => void;
  readonly onReplay: () => void;
}

const CONFETTI_COLORS = ['#FFD166', '#FF6B9A', '#5BC0EB', '#7BD389', '#9B7BFF'];

const CONFETTI = Array.from({ length: 16 }, (_, index) => ({
  left: `${(index * 41 + 13) % 100}%`,
  delay: (index % 6) * 0.12,
  duration: 2.2 + (index % 5) * 0.22,
  rotate: (index * 53) % 360,
  color: CONFETTI_COLORS[index % CONFETTI_COLORS.length] ?? '#FFD166',
  width: index % 3 === 0 ? 9 : 6,
}));

function GoalRow({
  done,
  label,
}: {
  readonly done: boolean;
  readonly label: string;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-3 py-2 ${
        done ? 'bg-kido-grass/15 text-kido-leaf' : 'bg-kido-ink/5 text-kido-ink/40'
      }`}
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
          done ? 'bg-kido-grass text-white' : 'bg-kido-ink/10'
        }`}
      >
        {done ? (
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
        )}
      </span>
      <span className="text-xs font-black">{label}</span>
    </div>
  );
}

export function WinModal({
  level,
  result,
  collected,
  total,
  collectedIds,
  look,
  newBadges,
  hasNext,
  onNext,
  onReplay,
}: WinModalProps) {
  const title =
    result.stars === 3
      ? 'Sempurna, Kiko!'
      : result.stars === 2
        ? 'Hebat, Kiko!'
        : 'Berhasil, Kiko!';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-kido-ink/45 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="win-title"
    >
      {CONFETTI.map((item, index) => (
        <motion.span
          key={`confetti-${index}`}
          className="pointer-events-none absolute top-0 rounded-full"
          style={{
            left: item.left,
            width: item.width,
            height: item.width * 1.6,
            backgroundColor: item.color,
          }}
          initial={{ y: '-10vh', rotate: item.rotate, opacity: 0 }}
          animate={{ y: '110vh', rotate: item.rotate + 360, opacity: [0, 1, 1, 0] }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            ease: 'linear',
          }}
        />
      ))}

      <motion.div
        initial={{ scale: 0.75, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="relative z-10 max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-[2rem] bg-white p-5 text-center shadow-card sm:p-6"
      >
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-kido-sun/30">
          <motion.span
            className="absolute inset-0 rounded-full border-4 border-kido-sun/40"
            initial={{ scale: 0.7, opacity: 0.9 }}
            animate={{ scale: 1.35, opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
          <Character look={look} className="h-20 w-20 animate-wiggle" />
        </div>

        <h2 id="win-title" className="mt-2 text-2xl font-black text-kido-ink">
          {title}
        </h2>
        <p className="mt-1 text-sm font-bold leading-relaxed text-kido-ink/60">
          {level.successMessage}
        </p>

        <RatingStars
          value={result.stars}
          starClassName="h-12 w-12"
          animated
          className="mt-3 justify-center"
        />

        <div className="mt-3 flex items-center justify-center gap-1">
          {level.collectibles.map((item) => {
            const gathered = collectedIds.includes(item.id);
            return (
              <Collectible
                key={item.id}
                kind={item.kind}
                className={`h-8 w-8 ${gathered ? '' : 'opacity-25 grayscale'}`}
              />
            );
          })}
        </div>
        <p className="mt-1 text-[11px] font-black uppercase tracking-wide text-kido-ink/40">
          {collected} dari {total} benda
        </p>

        <div className="mt-4 grid gap-1.5 text-left">
          <GoalRow done label="Selesaikan level" />
          <GoalRow
            done={result.collectedAll}
            label={`Kumpulkan semua benda (${collected}/${total})`}
          />
          <GoalRow
            done={result.withinPar}
            label={`Hemat blok: maksimal ${level.parBlockCount} blok`}
          />
        </div>

        {newBadges.length > 0 && (
          <div className="mt-4 rounded-2xl bg-kido-grape/10 p-3">
            <p className="text-[10px] font-black uppercase tracking-wide text-kido-grape">
              Lencana baru
            </p>
            <div className="mt-1 flex flex-wrap justify-center gap-1.5">
              {newBadges.map((badgeId) => {
                const badge = getBadge(badgeId);
                if (badge === undefined) {
                  return null;
                }
                return (
                  <span
                    key={badge.id}
                    className="rounded-full px-3 py-1 text-xs font-black"
                    style={{ backgroundColor: badge.color, color: badge.ink }}
                  >
                    {badge.name}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onNext}
            className="min-h-14 rounded-2xl bg-kido-leaf px-5 text-sm font-black text-white shadow-block"
          >
            {hasNext ? 'Level Berikutnya' : 'Main dari Awal'}
          </motion.button>
          <button
            type="button"
            onClick={onReplay}
            className="min-h-14 rounded-2xl bg-kido-cloud px-5 text-sm font-black text-kido-ink/60"
          >
            Ulangi Level
          </button>
        </div>
      </motion.div>
    </div>
  );
}
