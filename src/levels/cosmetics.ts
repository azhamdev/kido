export type KikoFur = 'coral' | 'sun' | 'sky' | 'grape';

export type KikoHat = 'none' | 'leaf' | 'cap' | 'crown';

export interface KikoLook {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly fur: KikoFur;
  readonly hat: KikoHat;
  readonly requiredStars: number;
}

export const KIKO_LOOKS: readonly KikoLook[] = [
  {
    id: 'kiko',
    name: 'Kiko',
    description: 'Gaya asli Kiko.',
    fur: 'coral',
    hat: 'none',
    requiredStars: 0,
  },
  {
    id: 'daun',
    name: 'Kiko Daun',
    description: 'Daun hijau yang lucu.',
    fur: 'coral',
    hat: 'leaf',
    requiredStars: 3,
  },
  {
    id: 'topi',
    name: 'Kiko Penjelajah',
    description: 'Topi petualang biru.',
    fur: 'sky',
    hat: 'cap',
    requiredStars: 6,
  },
  {
    id: 'matahari',
    name: 'Kiko Matahari',
    description: 'Bulu kuning cerah.',
    fur: 'sun',
    hat: 'none',
    requiredStars: 9,
  },
  {
    id: 'malam',
    name: 'Kiko Malam',
    description: 'Bulu ungu bintang.',
    fur: 'grape',
    hat: 'none',
    requiredStars: 12,
  },
  {
    id: 'raja',
    name: 'Kiko Raja',
    description: 'Mahkota emas untuk sang juara.',
    fur: 'sun',
    hat: 'crown',
    requiredStars: 15,
  },
];

export const DEFAULT_LOOK = KIKO_LOOKS[0]!;

export function getLook(lookId: string): KikoLook | undefined {
  return KIKO_LOOKS.find((look) => look.id === lookId);
}

export function isLookUnlocked(look: KikoLook, totalStars: number): boolean {
  return totalStars >= look.requiredStars;
}
