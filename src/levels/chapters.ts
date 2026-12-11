import type { LevelMap } from '../types/coding';
import { LEVELS } from './index';

export interface Chapter {
  readonly id: string;
  readonly name: string;
  readonly subtitle: string;
}

export const CHAPTERS: readonly Chapter[] = [
  { id: 'taman', name: 'Bab 1', subtitle: 'Taman Bintang' },
  { id: 'sungai', name: 'Bab 2', subtitle: 'Sungai & Bukit' },
  { id: 'danau', name: 'Bab 3', subtitle: 'Danau Malam' },
];

export function getChapterLevels(chapterId: string): readonly LevelMap[] {
  return LEVELS.filter((level) => level.chapterId === chapterId);
}
