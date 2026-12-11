import type { LevelMap } from '../types/coding';
import type { ProgressMap } from '../hooks/useProgress';
import { CHAPTERS } from '../levels/chapters';

interface LevelSelectProps {
  readonly levels: readonly LevelMap[];
  readonly currentIndex: number;
  readonly progress: ProgressMap;
  readonly onSelect: (index: number) => void;
}

export function LevelSelect({
  levels,
  currentIndex,
  progress,
  onSelect,
}: LevelSelectProps) {
  const firstIncomplete = levels.findIndex(
    (level) => progress[level.id]?.completed !== true,
  );
  const recommendedIndex = firstIncomplete === -1 ? 0 : firstIncomplete;

  return (
    <nav
      className="flex items-stretch gap-2 overflow-x-auto no-scrollbar"
      aria-label="Peta petualangan"
    >
      {CHAPTERS.map((chapter) => {
        const chapterLevels = levels
          .map((level, index) => ({ level, index }))
          .filter(({ level }) => level.chapterId === chapter.id);
        if (chapterLevels.length === 0) {
          return null;
        }
        const completedCount = chapterLevels.filter(
          ({ level }) => progress[level.id]?.completed === true,
        ).length;

        return (
          <div
            key={chapter.id}
            className="flex shrink-0 items-stretch gap-1.5 rounded-2xl border border-white/80 bg-white/60 p-1.5 shadow-sm"
          >
            <div className="flex w-[76px] shrink-0 flex-col justify-center px-1.5">
              <span className="text-[9px] font-black uppercase tracking-wide text-kido-ink/40">
                {chapter.name}
              </span>
              <span className="text-xs font-black leading-tight text-kido-ink">
                {chapter.subtitle}
              </span>
              <span className="mt-0.5 text-[9px] font-bold text-kido-ink/45">
                {completedCount}/{chapterLevels.length} selesai
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {chapterLevels.map(({ level, index }) => {
                const stars = progress[level.id]?.stars ?? 0;
                const isCurrent = index === currentIndex;
                const recommended = index === recommendedIndex;

                return (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => onSelect(index)}
                    aria-current={isCurrent ? 'step' : undefined}
                    aria-label={`Level ${index + 1}: ${level.name}${
                      progress[level.id]?.completed ? ', selesai' : ''
                    }${recommended ? ', disarankan' : ''}`}
                    className={`relative flex h-14 w-14 flex-col items-center justify-center rounded-2xl font-black shadow-block transition active:scale-95 ${
                      isCurrent
                        ? 'bg-kido-ink text-white ring-4 ring-kido-ink/15'
                        : recommended
                          ? 'bg-white text-kido-ink ring-2 ring-kido-grass/70'
                          : 'bg-white text-kido-ink/55'
                    }`}
                  >
                    <span className="text-base leading-none">{index + 1}</span>
                    <span className="mt-1 flex h-2 items-center gap-0.5" aria-hidden="true">
                      {[0, 1, 2].map((starIndex) => (
                        <span
                          key={starIndex}
                          className={`h-1.5 w-1.5 rounded-full ${
                            starIndex < stars
                              ? 'bg-kido-sun'
                              : isCurrent
                                ? 'bg-white/25'
                                : 'bg-kido-ink/10'
                          }`}
                        />
                      ))}
                    </span>
                    {recommended && (
                      <span
                        className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-kido-grass ring-2 ring-white"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );
}
