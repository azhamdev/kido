import { BADGES } from '../levels/badges';
import type { BadgeId } from '../levels/badges';
import { BadgeIcon } from './BadgeIcon';
import { ModalShell } from './ModalShell';

interface AchievementModalProps {
  readonly badges: readonly BadgeId[];
  readonly onClose: () => void;
}

export function AchievementModal({ badges, onClose }: AchievementModalProps) {
  const earned = new Set(badges);

  return (
    <ModalShell titleId="achievements-title" onClose={onClose}>
      <div className="pr-12">
        <span className="text-[10px] font-black uppercase tracking-wide text-kido-ink/40">
          Koleksi Kiko
        </span>
        <h2
          id="achievements-title"
          className="text-2xl font-black text-kido-ink"
        >
          Pencapaian
        </h2>
        <p className="mt-1 text-sm font-bold text-kido-ink/55">
          {earned.size} dari {BADGES.length} lencana terbuka.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {BADGES.map((badge) => {
          const unlocked = earned.has(badge.id);
          return (
            <div
              key={badge.id}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3 transition ${
                unlocked
                  ? 'border-kido-grass/30 bg-kido-cloud'
                  : 'border-kido-ink/10 bg-kido-ink/[0.03]'
              }`}
            >
              <span
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                  unlocked ? '' : 'opacity-25 grayscale'
                }`}
                style={{ backgroundColor: badge.color, color: badge.ink }}
              >
                <BadgeIcon icon={badge.icon} className="h-8 w-8" />
              </span>
              <div className={unlocked ? '' : 'opacity-45'}>
                <p className="text-sm font-black text-kido-ink">{badge.name}</p>
                <p className="text-xs font-bold leading-snug text-kido-ink/55">
                  {badge.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 rounded-2xl bg-kido-sun/20 px-4 py-3 text-center text-xs font-bold text-kido-ink/60">
        Mainkan level lagi untuk membuka semua lencana.
      </p>
    </ModalShell>
  );
}
