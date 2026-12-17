import { test, expect } from 'vitest';
import {
  createBoard,
  getOpenCards,
  isMatch,
  countMatched,
  isWin,
  type CardDef,
} from '@/games/memory-match/logic';

function card(partial: Partial<CardDef> = {}): CardDef {
  return {
    id: 'card-0',
    pairId: 'A',
    face: 'A',
    x: 0,
    y: 0,
    flipped: false,
    matched: false,
    ...partial,
  };
}

test('createBoard returns 12 cards forming 6 pairs', () => {
  const board = createBoard();
  expect(board.cards).toHaveLength(12);
  const pairCounts = new Map<string, number>();
  for (const c of board.cards) pairCounts.set(c.pairId, (pairCounts.get(c.pairId) ?? 0) + 1);
  expect(pairCounts.size).toBe(6);
  for (const count of pairCounts.values()) expect(count).toBe(2);
});

test('getOpenCards returns the two open cards only when exactly two are flipped', () => {
  const cards = [
    card({ id: 'a', flipped: true }),
    card({ id: 'b', pairId: 'B', flipped: true }),
    card({ id: 'c', pairId: 'C', flipped: false }),
  ];
  const open = getOpenCards(cards);
  expect(open).not.toBeNull();
  expect(open![0].id).toBe('a');
  expect(open![1].id).toBe('b');

  expect(getOpenCards([card({ id: 'a', flipped: true })])).toBeNull();
  expect(getOpenCards([card({ id: 'a', flipped: true }), card({ id: 'b', flipped: false })])).toBeNull();
});

test('isMatch is true only for same pair, different card', () => {
  expect(isMatch(card({ id: 'a', pairId: 'A' }), card({ id: 'b', pairId: 'A' }))).toBe(true);
  expect(isMatch(card({ id: 'a', pairId: 'A' }), card({ id: 'b', pairId: 'B' }))).toBe(false);
  expect(isMatch(card({ id: 'a', pairId: 'A' }), card({ id: 'a', pairId: 'A' }))).toBe(false);
});

test('countMatched and isWin reflect matched state', () => {
  const cards = [
    card({ id: 'a', matched: true }),
    card({ id: 'b', matched: false }),
  ];
  expect(countMatched(cards)).toBe(1);
  expect(isWin(cards)).toBe(false);
  expect(isWin([card({ id: 'a', matched: true }), card({ id: 'b', matched: true })])).toBe(true);
  expect(isWin([])).toBe(false);
});
