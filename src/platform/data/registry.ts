// Single source of truth for all games and categories. Drives the browse UI,
// PWA shortcuts, and test discovery. Adding a game = new folder + one entry.
import type { GameMeta, Category } from './types';

export const CATEGORIES: Category[] = [
  { id: 'puzzles', label: 'Puzzles', icon: '🧩' },
  { id: 'memory', label: 'Memory', icon: '🧠' },
  { id: 'math', label: 'Math', icon: '🔢' },
  { id: 'creativity', label: 'Creativity', icon: '🎨' },
];

export const GAMES: GameMeta[] = [
  {
    id: 'shape-sort',
    title: 'Shape Sort',
    category: 'puzzles',
    description: 'Drag shapes into matching slots',
    icon: '/games/shape-sort/icon.png',
    load: () => import('@/games/shape-sort'),
  },
  {
    id: 'memory-match',
    title: 'Memory Match',
    category: 'memory',
    description: 'Flip cards and find the pairs',
    icon: '/games/memory-match/icon.png',
    load: () => import('@/games/memory-match'),
  },
];

export function getGamesByCategory(categoryId: string): GameMeta[] {
  return GAMES.filter((g) => g.category === categoryId);
}

export function getGameById(id: string): GameMeta | undefined {
  return GAMES.find((g) => g.id === id);
}
