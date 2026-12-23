export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export interface Card {
  id: string;
  suit: Suit;
  rank: number; // Ace = 1 ... King = 13
  faceUp: boolean;
}

export interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export const SUIT_SYMBOL: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export const RANK_LABEL = (r: number): string =>
  r === 1 ? 'A' : r === 11 ? 'J' : r === 12 ? 'Q' : r === 13 ? 'K' : String(r);

export const isRedSuit = (suit: Suit): boolean =>
  suit === 'hearts' || suit === 'diamonds';

/**
 * Tableau rule:
 * - Empty column: only a King (rank 13) is allowed.
 * - Non-empty column: card must be face-up on top, opposite colour, and rank === top.rank - 1.
 */
export function canMoveToTableau(card: Card, column: Card[]): boolean {
  if (column.length === 0) return card.rank === 13;
  const top = column[column.length - 1];
  return (
    top.faceUp &&
    isRedSuit(top.suit) !== isRedSuit(card.suit) &&
    card.rank === top.rank - 1
  );
}

/**
 * Foundation rule:
 * - Empty foundation: Ace (rank 1) only.
 * - Non-empty foundation: same suit and rank === top.rank + 1.
 */
export function canMoveToFoundation(card: Card, pile: Card[]): boolean {
  if (pile.length === 0) return card.rank === 1;
  const top = pile[pile.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

/**
 * Computes the overlap ratio between `dragRect` and `targetRect` relative to `dragRect`'s area.
 * Returns a number in [0, 1].
 */
export function computeOverlapRatio(dragRect: RectBox, targetRect: RectBox): number {
  const dragArea = Math.max(
    1,
    (dragRect.right - dragRect.left) * (dragRect.bottom - dragRect.top)
  );
  const xOverlap = Math.max(
    0,
    Math.min(dragRect.right, targetRect.right) - Math.max(dragRect.left, targetRect.left)
  );
  const yOverlap = Math.max(
    0,
    Math.min(dragRect.bottom, targetRect.bottom) - Math.max(dragRect.top, targetRect.top)
  );
  return (xOverlap * yOverlap) / dragArea;
}
