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
    description:
      'A relaxing drag-and-drop puzzle. Sort every shape into its matching slot and clear the board.',
    icon: '/games/shape-sort/icon.png',
    glyph: '🧩',
    tags: ['Puzzle', 'Drag & Drop', 'Casual', 'Single Player'],
    accentColor: '#6c5ce7',
    featured: true,
    load: () => import('@/games/shape-sort'),
  },
  {
    id: 'memory-match',
    title: 'Memory Match',
    category: 'memory',
    description:
      'Flip the cards, train your memory, and clear the board by finding every matching pair.',
    icon: '/games/memory-match/icon.png',
    glyph: '🧠',
    tags: ['Memory', 'Cards', 'Casual', 'Single Player'],
    accentColor: '#00b894',
    featured: false,
    load: () => import('@/games/memory-match'),
  },
];

export function getGamesByCategory(categoryId: string): GameMeta[] {
  return GAMES.filter((g) => g.category === categoryId);
}

export function getGameById(id: string): GameMeta | undefined {
  return GAMES.find((g) => g.id === id);
}
