/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Difficulty {
  EASY = 'easy', // 하
  MEDIUM = 'medium', // 중
  HARD = 'hard', // 상
}

export interface DifficultyConfig {
  rows: number;
  cols: number;
  label: string;
}

export const DIFFICULTY_SETTINGS: Record<Difficulty, DifficultyConfig> = {
  [Difficulty.EASY]: { rows: 3, cols: 3, label: '하 (Easy)' },
  [Difficulty.MEDIUM]: { rows: 4, cols: 4, label: '중 (Medium)' },
  [Difficulty.HARD]: { rows: 5, cols: 5, label: '상 (Hard)' },
};

// Target piece counts for dynamic calculation
export const DIFFICULTY_TARGETS = {
  [Difficulty.EASY]: 9,
  [Difficulty.MEDIUM]: 16,
  [Difficulty.HARD]: 25,
};

export const MOBILE_DIFFICULTY_SETTINGS: Record<Difficulty, DifficultyConfig> = {
  [Difficulty.EASY]: { rows: 4, cols: 3, label: '하 (Easy)' },
  [Difficulty.MEDIUM]: { rows: 5, cols: 3, label: '중 (Medium)' },
  [Difficulty.HARD]: { rows: 6, cols: 4, label: '상 (Hard)' },
};

export interface PuzzleImage {
  id: string;
  url: string;
  name: string;
}

export const PUZZLE_IMAGES: PuzzleImage[] = [
  {
    id: 'sudal-shadow',
    url: '/images/sudal_shadow.jpg',
    name: 'Shadow Marksman Sudal',
  },
  {
    id: 'sudal-water',
    url: '/images/sudal_water.jpg',
    name: 'Water Guardian Sudal',
  },
  {
    id: 'sudal-verdant',
    url: '/images/sudal_verdant.jpg',
    name: 'Verdant Guardian Sudal',
  },
  {
    id: 'otter-solo',
    url: '/images/otter_solo.jpg',
    name: 'Neon Rider Solo',
  },
  {
    id: 'otter-couple',
    url: '/images/otter_couple.jpg',
    name: 'Neon Rider Couple',
  },
  {
    id: 'cave',
    url: 'https://picsum.photos/seed/cave/800/800',
    name: 'Crystal Cave',
  },
];
