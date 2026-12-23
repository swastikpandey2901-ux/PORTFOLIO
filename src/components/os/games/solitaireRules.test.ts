import {
  canMoveToFoundation,
  canMoveToTableau,
  computeOverlapRatio,
  type Card,
} from './solitaireRules.ts';

function assertEqual<T>(actual: T, expected: T, label: string) {
  if (actual !== expected) {
    throw new Error(`FAIL (${label}): expected ${String(expected)}, got ${String(actual)}`);
  }
}

const card = (suit: Card['suit'], rank: number, faceUp = true): Card => ({
  id: `${suit}-${rank}`,
  suit,
  rank,
  faceUp,
});

const tests: Array<{ name: string; fn: () => void }> = [
  {
    name: 'red 6 on black 7 is allowed',
    fn: () => {
      assertEqual(
        canMoveToTableau(card('hearts', 6), [card('spades', 7)]),
        true,
        'hearts 6 on spades 7'
      );
      assertEqual(
        canMoveToTableau(card('diamonds', 6), [card('clubs', 7)]),
        true,
        'diamonds 6 on clubs 7'
      );
    },
  },
  {
    name: 'red 6 on red 7 is rejected',
    fn: () => {
      assertEqual(
        canMoveToTableau(card('hearts', 6), [card('diamonds', 7)]),
        false,
        'hearts 6 on diamonds 7'
      );
    },
  },
  {
    name: '6 on 8 is rejected',
    fn: () => {
      assertEqual(
        canMoveToTableau(card('hearts', 6), [card('spades', 8)]),
        false,
        'hearts 6 on spades 8'
      );
    },
  },
  {
    name: 'non-King on empty column is rejected',
    fn: () => {
      assertEqual(canMoveToTableau(card('spades', 12), []), false, 'Queen on empty');
      assertEqual(canMoveToTableau(card('hearts', 1), []), false, 'Ace on empty');
    },
  },
  {
    name: 'King on empty column is allowed',
    fn: () => {
      assertEqual(canMoveToTableau(card('spades', 13), []), true, 'Spades King on empty');
      assertEqual(canMoveToTableau(card('hearts', 13), []), true, 'Hearts King on empty');
    },
  },
  {
    name: 'foundation accepts Ace first then ascending same suit',
    fn: () => {
      assertEqual(canMoveToFoundation(card('spades', 1), []), true, 'Ace on empty');
      assertEqual(canMoveToFoundation(card('spades', 2), []), false, '2 on empty');
      assertEqual(
        canMoveToFoundation(card('spades', 2), [card('spades', 1)]),
        true,
        '2 spades on Ace spades'
      );
      assertEqual(
        canMoveToFoundation(card('hearts', 2), [card('spades', 1)]),
        false,
        '2 hearts on Ace spades'
      );
    },
  },
  {
    name: 'computeOverlapRatio returns accurate fraction and >= 0.30 threshold works',
    fn: () => {
      const drag = { left: 100, top: 100, right: 160, bottom: 180 }; // 60x80 = 4800
      const targetHalf = { left: 130, top: 100, right: 190, bottom: 180 }; // 30x80 = 2400 (50%)
      assertEqual(computeOverlapRatio(drag, targetHalf), 0.5, '50% overlap');
      const targetSmall = { left: 150, top: 160, right: 210, bottom: 240 }; // 10x20 = 200 (~4.1%)
      assertEqual(computeOverlapRatio(drag, targetSmall) < 0.3, true, '<30% overlap');
    },
  },
];

let passed = 0;
for (const t of tests) {
  t.fn();
  passed += 1;
  console.log(`PASS: ${t.name}`);
}
console.log(`\n${passed}/${tests.length} Solitaire rule tests passed.`);
