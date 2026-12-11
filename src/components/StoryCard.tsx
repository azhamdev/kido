import type { LevelMap } from '../types/coding';
import type { KikoLook } from '../levels/cosmetics';
import { Character } from './Character';
import { Collectible } from './Collectible';

interface StoryCardProps {
  readonly level: LevelMap;
  readonly levelNumber: number;
  readonly totalLevels: number;
  readonly look: KikoLook;
  readonly wardrobeDisabled: boolean;
  readonly onOpenWardrobe: () => void;
}

export function StoryCard({
  level,
  levelNumber,
  totalLevels,
  look,
  wardrobeDisabled,
  onOpenWardrobe,
}: StoryCardProps) {
  return (
    <section className="rounded-[2rem] bg-white/90 p-4 shadow-card">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onOpenWardrobe}
          disabled={wardrobeDisabled}
          aria-label="Ganti gaya Kiko"
          className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-kido-sky transition active:scale-95 disabled:opacity-60"
        >
          <Character look={look} className="h-14 w-14" />
          <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-kido-grape text-white shadow">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 18h16M6 18l1.5-9 4 4L12 6l.5 7 4-4L18 18" />
            </svg>
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-kido-sun/30 px-3 py-1 text-[11px] font-black uppercase tracking-wide text-kido-ink/65">
              Level {levelNumber} dari {totalLevels}
            </span>
            <h2 className="text-lg font-black leading-tight text-kido-ink">
              {level.name}
            </h2>
          </div>
          <p className="mt-1 text-sm font-bold leading-relaxed text-kido-ink/65">
            {level.story}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-2xl bg-kido-sun/20 p-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-kido-sun">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18h6M10 21h4" />
            <path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" />
          </svg>
        </span>
        <div>
          <span className="text-[10px] font-black uppercase tracking-wide text-kido-ink/45">
            Petunjuk
          </span>
          <p className="text-sm font-bold leading-snug text-kido-ink/70">
            {level.hint}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-kido-ink/50">
        <Collectible kind="star" className="h-5 w-5" />
        {level.collectibles.length} benda untuk dikumpulkan
        <span className="text-kido-ink/35">·</span>
        <span className="text-[10px] text-kido-ink/40">
          3 bintang: selesai, semua benda, hemat blok
        </span>
      </div>
    </section>
  );
}
