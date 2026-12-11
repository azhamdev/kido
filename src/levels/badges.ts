export type BadgeId =
  | 'first-win'
  | 'collector'
  | 'perfect'
  | 'no-bump'
  | 'looper'
  | 'all-stars';

export type BadgeIconKey =
  | 'flag'
  | 'gem'
  | 'star'
  | 'leaf'
  | 'repeat'
  | 'crown';

export interface BadgeDefinition {
  readonly id: BadgeId;
  readonly name: string;
  readonly description: string;
  readonly icon: BadgeIconKey;
  readonly color: string;
  readonly ink: string;
}

export const BADGES: readonly BadgeDefinition[] = [
  {
    id: 'first-win',
    name: 'Langkah Pertama',
    description: 'Selesaikan satu level.',
    icon: 'flag',
    color: '#7BD389',
    ink: '#1F6B3A',
  },
  {
    id: 'collector',
    name: 'Kolektor',
    description: 'Kumpulkan semua benda di satu level.',
    icon: 'gem',
    color: '#7CE0D3',
    ink: '#146A60',
  },
  {
    id: 'perfect',
    name: 'Bintang Tiga',
    description: 'Dapatkan 3 bintang di satu level.',
    icon: 'star',
    color: '#FFD166',
    ink: '#7A4C00',
  },
  {
    id: 'no-bump',
    name: 'Jalan Mulus',
    description: 'Menang tanpa menabrak.',
    icon: 'leaf',
    color: '#A8E6B0',
    ink: '#246B35',
  },
  {
    id: 'looper',
    name: 'Ahli Ulang',
    description: 'Menang dengan blok Ulangi.',
    icon: 'repeat',
    color: '#C2AEFF',
    ink: '#46328A',
  },
  {
    id: 'all-stars',
    name: 'Kolektor Bintang',
    description: 'Dapatkan 3 bintang di semua level.',
    icon: 'crown',
    color: '#FF8A5B',
    ink: '#7A2D15',
  },
];

export function getBadge(badgeId: string): BadgeDefinition | undefined {
  return BADGES.find((badge) => badge.id === badgeId);
}

export function isBadgeId(value: unknown): value is BadgeId {
  return (
    typeof value === 'string' &&
    BADGES.some((badge) => badge.id === value)
  );
}
