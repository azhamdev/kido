import type { CollectibleKind } from '../types/coding';

interface CollectibleProps {
  readonly kind: CollectibleKind;
  readonly className?: string;
}

export function Collectible({ kind, className }: CollectibleProps) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      {kind === 'star' && (
        <>
          <path
            d="M32 5l7.6 17.2L58 24.3 45 36l3.7 18.2L32 45.4 15.3 54.2 19 36 6 24.3l18.4-2.1L32 5z"
            fill="#FFC93C"
            stroke="#D18A00"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M32 14l4 10 11 1-8 7 2 10-9-5-9 5 2-10-8-7 11-1z" fill="#FFE066" opacity="0.9" />
        </>
      )}

      {kind === 'coin' && (
        <>
          <circle cx="32" cy="32" r="24" fill="#FFC93C" stroke="#D18A00" strokeWidth="3" />
          <circle cx="32" cy="32" r="17" fill="#FFE066" />
          <path d="M32 19l3.7 8.3 9 .8-6.8 5.9 2 8.8L32 38.3 24.1 42.8l2-8.8-6.8-5.9 9-.8L32 19z" fill="#D18A00" />
        </>
      )}

      {kind === 'gem' && (
        <>
          <path d="M18 12h28l12 16-26 26L6 28 18 12z" fill="#7CE0D3" stroke="#1E9C8E" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M18 12l14 16 14-16M6 28h52M32 28v26" stroke="#B9FFF6" strokeWidth="2" fill="none" opacity="0.85" />
        </>
      )}
    </svg>
  );
}
