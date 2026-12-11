import type { LevelMap } from '../types/coding';
import { createGrid } from './utils';

export const LEVELS: readonly LevelMap[] = [
  {
    id: 'taman-bintang',
    name: 'Bintang di Taman',
    chapterId: 'taman',
    story:
      'Kiko si rubah kecil melihat bintang jatuh di taman. Bantu Kiko berjalan ke arah bintang itu!',
    hint: 'Ketuk blok Maju. Setiap blok Maju membuat Kiko melangkah satu petak.',
    successMessage: 'Hore! Kiko menemukan bintang pertama di taman.',
    grid: createGrid([
      'GGGGGG',
      'GGGGGG',
      'GGGGGG',
      'GGGGGG',
    ]),
    start: { position: { x: 0, y: 3 }, facing: 'east' },
    finish: { position: { x: 5, y: 3 } },
    collectibles: [
      { id: 'taman-star-1', kind: 'star', position: { x: 2, y: 3 } },
      { id: 'taman-coin-1', kind: 'coin', position: { x: 4, y: 3 } },
    ],
    obstacles: [],
    maxBlockBudget: 8,
    parBlockCount: 5,
    requireAllCollectibles: true,
  },
  {
    id: 'bukit-belok',
    name: 'Belok di Bukit',
    chapterId: 'taman',
    story:
      'Bintang kedua bersembunyi di puncak bukit. Jalan Kiko harus berbelok ke atas!',
    hint: 'Gunakan blok Kiri dan Kanan untuk memutar arah Kiko.',
    successMessage: 'Hebat! Kiko berhasil mendaki bukit dan menemukan bintang.',
    grid: createGrid([
      'GGGGGGG',
      'GWGGGGG',
      'GGGGGGG',
      'GGGGGAG',
      'GGGGGGG',
    ]),
    start: { position: { x: 0, y: 4 }, facing: 'east' },
    finish: { position: { x: 6, y: 0 } },
    collectibles: [
      { id: 'bukit-star-1', kind: 'star', position: { x: 3, y: 4 } },
      { id: 'bukit-coin-1', kind: 'coin', position: { x: 3, y: 2 } },
    ],
    obstacles: [
      { id: 'bukit-rock-1', kind: 'rock', position: { x: 5, y: 2 } },
      { id: 'bukit-puddle-1', kind: 'puddle', position: { x: 1, y: 3 } },
    ],
    maxBlockBudget: 12,
    parBlockCount: 11,
    requireAllCollectibles: true,
  },
  {
    id: 'sungai-lompat',
    name: 'Lompati Sungai',
    chapterId: 'sungai',
    story:
      'Sungai deras menghalangi jalan Kiko. Kiko harus melompat tinggi untuk menyeberang!',
    hint: 'Blok Lompat melewati satu petak air dan mendarat dua petak di depan.',
    successMessage: 'Keren! Kiko menyeberangi sungai dengan satu lompatan.',
    grid: createGrid([
      'GGGWGGG',
      'GGGWGGG',
      'GGGWGGG',
      'GGGWGGG',
    ]),
    start: { position: { x: 0, y: 2 }, facing: 'east' },
    finish: { position: { x: 6, y: 2 } },
    collectibles: [
      { id: 'sungai-star-1', kind: 'star', position: { x: 1, y: 2 } },
      { id: 'sungai-coin-1', kind: 'coin', position: { x: 5, y: 2 } },
    ],
    obstacles: [],
    maxBlockBudget: 8,
    parBlockCount: 5,
    requireAllCollectibles: true,
  },
  {
    id: 'ulangi-langkah',
    name: 'Ulangi Langkah',
    chapterId: 'sungai',
    story:
      'Jalan Kiko sangat panjang. Kalau satu per satu, bloknya tidak akan cukup!',
    hint: 'Masukkan blok Maju ke dalam blok Ulangi, lalu atur jumlah ulangannya.',
    successMessage: 'Pintar! Kiko berjalan jauh dengan blok Ulangi.',
    grid: createGrid([
      'GGGGGGGGG',
      'GGGGGGGGG',
      'GGGGGGGGG',
    ]),
    start: { position: { x: 0, y: 1 }, facing: 'east' },
    finish: { position: { x: 8, y: 1 } },
    collectibles: [
      { id: 'ulang-star-1', kind: 'star', position: { x: 2, y: 1 } },
      { id: 'ulang-coin-1', kind: 'coin', position: { x: 5, y: 1 } },
      { id: 'ulang-gem-1', kind: 'gem', position: { x: 8, y: 1 } },
    ],
    obstacles: [],
    maxBlockBudget: 4,
    parBlockCount: 3,
    requireAllCollectibles: true,
  },
  {
    id: 'bintang-di-air',
    name: 'Bintang di Air',
    chapterId: 'danau',
    story:
      'Bintang terakhir jatuh ke kolam. Kiko tidak bisa berenang, tetapi bisa mengambilnya dari tepi!',
    hint: 'Berdiri di tepi kolam, hadapkan Kiko ke bintang, lalu ketuk blok Ambil.',
    successMessage: 'Luar biasa! Kiko mengumpulkan semua bintang dan sampai ke tujuan.',
    grid: createGrid([
      'GGGGGGGG',
      'GGGWGGGG',
      'GGGGGGGG',
      'GGGGGGGG',
      'GGGGGGGG',
    ]),
    start: { position: { x: 0, y: 2 }, facing: 'east' },
    finish: { position: { x: 7, y: 2 } },
    collectibles: [
      { id: 'air-star-1', kind: 'star', position: { x: 3, y: 1 } },
      { id: 'air-coin-1', kind: 'coin', position: { x: 5, y: 2 } },
    ],
    obstacles: [
      { id: 'air-rock-1', kind: 'rock', position: { x: 2, y: 0 } },
      { id: 'air-cactus-1', kind: 'cactus', position: { x: 6, y: 4 } },
    ],
    maxBlockBudget: 12,
    parBlockCount: 10,
    requireAllCollectibles: true,
  },
];

export function getLevel(levelId: string): LevelMap | undefined {
  return LEVELS.find((level) => level.id === levelId);
}
