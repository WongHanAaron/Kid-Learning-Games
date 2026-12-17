// Memory Match — pure game logic (no Phaser imports), so it is unit-testable.
// PlayScene uses these to lay out the board, track flips, and detect matches.
export interface CardDef {
  id: string;
  pairId: string;
  face: string;
  x: number;
  y: number;
  flipped: boolean;
  matched: boolean;
}

export interface BoardDef {
  cards: CardDef[];
}

// A 4x3 grid of 6 pairs (12 cards) on a 320x240 board.
const PAIRS = ['A', 'B', 'C', 'D', 'E', 'F'];
const COLS = 4;
const CELL_W = 70;
const CELL_H = 70;
const OFFSET_X = 20;
const OFFSET_Y = 20;

export function createBoard(): BoardDef {
  const faces = [...PAIRS, ...PAIRS];
  const cards: CardDef[] = faces.map((face, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    return {
      id: `card-${i}`,
      pairId: face,
      face,
      x: OFFSET_X + col * CELL_W + CELL_W / 2,
      y: OFFSET_Y + row * CELL_H + CELL_H / 2,
      flipped: false,
      matched: false,
    };
  });
  return { cards };
}

// Return the two currently-flipped, unmatched cards (or null if not exactly two).
export function getOpenCards(cards: CardDef[]): [CardDef, CardDef] | null {
  const open = cards.filter((c) => c.flipped && !c.matched);
  if (open.length !== 2) return null;
  return [open[0], open[1]];
}

export function isMatch(a: CardDef, b: CardDef): boolean {
  return a.pairId === b.pairId && a.id !== b.id;
}

export function countMatched(cards: CardDef[]): number {
  return cards.filter((c) => c.matched).length;
}

export function isWin(cards: CardDef[]): boolean {
  return cards.length > 0 && cards.every((c) => c.matched);
}
