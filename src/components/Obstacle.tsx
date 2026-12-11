import type { ObstacleKind } from '../types/coding';

interface ObstacleProps {
  readonly kind: ObstacleKind;
  readonly className?: string;
}

export function Obstacle({ kind, className }: ObstacleProps) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      {kind === 'rock' && (
        <>
          <ellipse cx="32" cy="54" rx="24" ry="6" fill="#24324A" opacity="0.16" />
          <path
            d="M10 50c-3-8 2-18 11-22 5-9 19-11 26-3 8 2 10 12 6 19 2 7-4 12-10 12H18c-5 0-8-2-8-6z"
            fill="#9AA6B8"
            stroke="#6C788C"
            strokeWidth="2"
          />
          <path d="M19 35c5-7 15-9 22-4" stroke="#C6D0DE" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M16 49c10-4 22-4 32 0" stroke="#7B879A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      )}

      {kind === 'cactus' && (
        <>
          <ellipse cx="32" cy="55" rx="20" ry="5" fill="#24324A" opacity="0.16" />
          <rect x="24" y="16" width="16" height="38" rx="8" fill="#3FA96B" />
          <path d="M24 30h-8c-4 0-6 3-6 7s2 7 6 7h8" fill="#3FA96B" />
          <path d="M40 36h7c4 0 6 3 6 7s-2 7-6 7h-7" fill="#3FA96B" />
          <path d="M32 22v26M27 33h10M27 41h10" stroke="#7BD389" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 16l-2-7M38 16l2-7" stroke="#FFD166" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {kind === 'puddle' && (
        <>
          <ellipse cx="32" cy="44" rx="24" ry="12" fill="#3EA8D8" opacity="0.65" />
          <ellipse cx="32" cy="42" rx="20" ry="9" fill="#5BC0EB" />
          <path d="M16 40c5-3 11-3 16 0s11 3 16 0" stroke="#BDEBFF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="46" cy="28" r="3" fill="#5BC0EB" opacity="0.7" />
        </>
      )}
    </svg>
  );
}
