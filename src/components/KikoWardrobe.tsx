import type { StarRating } from '../types/coding';
import { KIKO_LOOKS, isLookUnlocked } from '../levels/cosmetics';
import { Character } from './Character';
import { ModalShell } from './ModalShell';
import { RatingStars } from './RatingStars';

interface KikoWardrobeProps {
  readonly totalStars: number;
  readonly selectedLookId: string;
  readonly onSelect: (lookId: string) => void;
  readonly onClose: () => void;
}

export function KikoWardrobe({
  totalStars,
  selectedLookId,
  onSelect,
  onClose,
}: KikoWardrobeProps) {
  return (
    <ModalShell titleId="wardrobe-title" onClose={onClose} className="max-w-xl">
      <div className="pr-12">
        <span className="text-[10px] font-black uppercase tracking-wide text-kido-ink/40">
          Gaya Kiko
        </span>
        <h2 id="wardrobe-title" className="text-2xl font-black text-kido-ink">
          Lemari Kiko
        </h2>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm font-bold text-kido-ink/55">
          <RatingStars
            value={Math.min(3, totalStars) as StarRating}
            starClassName="h-4 w-4"
          />
          <span>{totalStars} bintang terkumpul</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {KIKO_LOOKS.map((look) => {
          const unlocked = isLookUnlocked(look, totalStars);
          const selected = look.id === selectedLookId;
          return (
            <button
              key={look.id}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelect(look.id)}
              aria-pressed={selected}
              aria-label={`${look.name}${
                unlocked ? '' : `, butuh ${look.requiredStars} bintang`
              }`}
              className={`relative flex min-h-[150px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 text-center transition active:scale-95 ${
                selected
                  ? 'border-kido-grape bg-kido-grape/10 ring-4 ring-kido-grape/20'
                  : unlocked
                    ? 'border-kido-ink/10 bg-kido-cloud'
                    : 'border-kido-ink/5 bg-kido-ink/[0.03]'
              }`}
            >
              <span
                className={`flex h-20 w-20 items-center justify-center rounded-full bg-white ${
                  unlocked ? '' : 'opacity-35 grayscale'
                }`}
              >
                <Character look={look} className="h-16 w-16" />
              </span>
              <span
                className={`text-xs font-black ${
                  unlocked ? 'text-kido-ink' : 'text-kido-ink/40'
                }`}
              >
                {look.name}
              </span>
              {unlocked ? (
                <span className="text-[10px] font-bold leading-tight text-kido-ink/50">
                  {look.description}
                </span>
              ) : (
                <span className="rounded-full bg-kido-sun/30 px-2 py-1 text-[10px] font-black text-kido-ink/60">
                  Butuh {look.requiredStars} bintang
                </span>
              )}
              {selected && (
                <span className="absolute -right-1 -top-1 rounded-full bg-kido-grape px-2 py-1 text-[9px] font-black uppercase text-white shadow">
                  Dipakai
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-4 rounded-2xl bg-kido-sun/20 px-4 py-3 text-center text-xs font-bold text-kido-ink/60">
        Kumpulkan bintang dari level untuk membuka gaya baru.
      </p>
    </ModalShell>
  );
}
