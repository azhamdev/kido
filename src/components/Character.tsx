import type { KikoFur, KikoLook } from '../levels/cosmetics';
import { DEFAULT_LOOK } from '../levels/cosmetics';

interface CharacterProps {
  readonly className?: string;
  readonly look?: KikoLook;
}

interface FurPalette {
  readonly base: string;
  readonly dark: string;
  readonly light: string;
  readonly tummy: string;
  readonly innerEar: string;
  readonly scarf: string;
  readonly scarfDark: string;
  readonly blush: string;
}

const FUR_PALETTES: Record<KikoFur, FurPalette> = {
  coral: {
    base: '#FF8A5B',
    dark: '#F9784B',
    light: '#FFB08A',
    tummy: '#FFE8D6',
    innerEar: '#FFD7C2',
    scarf: '#5BC0EB',
    scarfDark: '#3EA8D8',
    blush: '#FF6B9A',
  },
  sun: {
    base: '#FFC93C',
    dark: '#E0A800',
    light: '#FFE28A',
    tummy: '#FFF3C4',
    innerEar: '#FFE9A8',
    scarf: '#FF6B9A',
    scarfDark: '#D94F7D',
    blush: '#FF8A5B',
  },
  sky: {
    base: '#5BC0EB',
    dark: '#3EA8D8',
    light: '#9BE0FA',
    tummy: '#E6F8FF',
    innerEar: '#C9F1FF',
    scarf: '#FFD166',
    scarfDark: '#D9A62E',
    blush: '#FF6B9A',
  },
  grape: {
    base: '#9B7BFF',
    dark: '#7E5BEA',
    light: '#C2AEFF',
    tummy: '#F0EBFF',
    innerEar: '#DDD3FF',
    scarf: '#7BD389',
    scarfDark: '#4FAE64',
    blush: '#FF6B9A',
  },
};

function Hat({ look }: { readonly look: KikoLook }) {
  if (look.hat === 'leaf') {
    return (
      <g>
        <path d="M50 18c0-10 6-14 12-16-1 9-4 14-12 16z" fill="#4FAE64" />
        <path d="M50 18c0-9-6-13-12-15 1 8 4 13 12 15z" fill="#7BD389" />
        <path
          d="M50 18v-9"
          stroke="#2F7D43"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (look.hat === 'cap') {
    return (
      <g>
        <path d="M29 25c0-11 9-17 21-17s21 6 21 17H29z" fill="#3EA8D8" />
        <path
          d="M25 25h50c2.5 0 4 1.8 4 4s-1.5 4-4 4H25c-2.5 0-4-1.8-4-4s1.5-4 4-4z"
          fill="#5BC0EB"
        />
        <circle cx="50" cy="9" r="3" fill="#FFD166" />
      </g>
    );
  }

  if (look.hat === 'crown') {
    return (
      <g>
        <path
          d="M30 21l4-13 9 8 7-11 7 11 9-8 4 13z"
          fill="#FFD166"
          stroke="#D9A62E"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="8" r="2.5" fill="#FF6B9A" />
      </g>
    );
  }

  return null;
}

export function Character({ className, look = DEFAULT_LOOK }: CharacterProps) {
  const palette = FUR_PALETTES[look.fur];

  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <ellipse cx="50" cy="90" rx="25" ry="6" fill="#24324A" opacity="0.18" />
      <path d="M27 64C12 60 10 42 22 34c-2 14 4 24 16 27z" fill={palette.dark} />
      <path
        d="M30 62C16 58 15 45 24 39c-1 10 3 18 12 21z"
        fill={palette.light}
      />
      <ellipse cx="51" cy="64" rx="22" ry="21" fill={palette.base} />
      <ellipse cx="51" cy="68" rx="13" ry="12" fill={palette.tummy} />
      <circle cx="50" cy="40" r="23" fill={palette.base} />
      <path d="M31 27L27 8l17 12z" fill={palette.base} />
      <path d="M69 27L73 8 56 20z" fill={palette.base} />
      <path d="M34 22l-2-8 8 7z" fill={palette.innerEar} />
      <path d="M66 22l2-8-8 7z" fill={palette.innerEar} />
      <ellipse cx="53" cy="47" rx="12" ry="8" fill="#FFF3E8" />
      <circle cx="43" cy="38" r="3.2" fill="#24324A" />
      <circle cx="61" cy="38" r="3.2" fill="#24324A" />
      <circle cx="44" cy="37" r="1" fill="#FFFFFF" />
      <circle cx="62" cy="37" r="1" fill="#FFFFFF" />
      <circle cx="55" cy="45" r="2.7" fill="#24324A" />
      <path
        d="M50 49c1.5 2 4.5 2 6 0"
        stroke="#24324A"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M34 54c10 7 24 7 34 0l-3 8c-9 5-20 5-28 0z"
        fill={palette.scarf}
      />
      <path d="M67 61l9 5-7 7-6-8z" fill={palette.scarfDark} />
      <circle cx="31" cy="48" r="3.5" fill={palette.blush} opacity="0.55" />
      <circle cx="69" cy="48" r="3.5" fill={palette.blush} opacity="0.55" />
      <Hat look={look} />
    </svg>
  );
}
