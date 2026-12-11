import type { TileType } from '../types/coding';

interface TileProps {
  readonly type: TileType;
  readonly variant: number;
}

export function Tile({ type, variant }: TileProps) {
  const groundBase = variant % 2 === 0 ? '#7BD389' : '#74CD84';

  return (
    <svg
      viewBox="0 0 64 64"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-full w-full"
    >
      {type === 'ground' && (
        <>
          <rect width="64" height="64" fill={groundBase} />
          <path d="M0 52h64v12H0z" fill="#5FBF73" opacity="0.5" />
          <path
            d="M10 46c2-4 5-4 7 0M25 34c2-4 5-4 7 0M46 44c2-4 5-4 7 0"
            stroke="#A7E8B0"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="17" cy="18" r="2" fill="#FFE08A" opacity="0.8" />
          <circle cx="49" cy="25" r="1.7" fill="#FFE08A" opacity="0.7" />
        </>
      )}

      {type === 'wall' && (
        <>
          <rect width="64" height="64" fill="#B08968" />
          <rect y="48" width="64" height="16" fill="#8A674B" />
          <path d="M0 16h64M0 32h64M0 48h64" stroke="#8A674B" strokeWidth="2" />
          <path d="M16 0v16M48 0v16M32 16v16M8 32v16M40 32v16M24 48v16M56 48v16" stroke="#8A674B" strokeWidth="2" />
          <path d="M0 0h64v5H0z" fill="#D3B18D" opacity="0.55" />
        </>
      )}

      {type === 'water' && (
        <>
          <rect width="64" height="64" fill="#5BC0EB" />
          <rect y="42" width="64" height="22" fill="#3EA8D8" opacity="0.55" />
          <path
            d="M-6 22c8-7 16 7 24 0s16 7 24 0 16 7 24 0"
            stroke="#BDEBFF"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M-6 40c8-7 16 7 24 0s16 7 24 0 16 7 24 0"
            stroke="#D7F5FF"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            opacity="0.8"
          />
          <circle cx="14" cy="52" r="2" fill="#D7F5FF" opacity="0.7" />
          <circle cx="46" cy="54" r="1.5" fill="#D7F5FF" opacity="0.6" />
        </>
      )}

      {type === 'void' && (
        <>
          <rect width="64" height="64" fill="#22314F" />
          <circle cx="14" cy="16" r="2" fill="#BDEBFF" opacity="0.8" />
          <circle cx="46" cy="12" r="1.5" fill="#FFE08A" opacity="0.8" />
          <circle cx="34" cy="34" r="2" fill="#BDEBFF" opacity="0.6" />
          <circle cx="52" cy="44" r="1.5" fill="#FFE08A" opacity="0.7" />
          <circle cx="18" cy="50" r="1.5" fill="#BDEBFF" opacity="0.5" />
        </>
      )}
    </svg>
  );
}
