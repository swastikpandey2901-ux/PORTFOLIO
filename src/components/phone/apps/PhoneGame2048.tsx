import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

type Board = number[][];
type Direction = 'up' | 'down' | 'left' | 'right';

const BEST_KEY = 'sp_phone_2048_best_v1';

function readBest(): number {
  try {
    const val = Number(localStorage.getItem(BEST_KEY));
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function saveBest(val: number) {
  try {
    localStorage.setItem(BEST_KEY, String(val));
  } catch {
    // ignore storage quota errors
  }
}

function emptyBoard(): Board {
  return [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
}

function addRandomTile(board: Board): Board {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return board;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = board.map((row) => [...row]);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function createInitialBoard(): Board {
  return addRandomTile(addRandomTile(emptyBoard()));
}

function slideRowLeft(row: number[]): { row: number[]; gained: number; moved: boolean } {
  const nonZero = row.filter((v) => v !== 0);
  const result: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i += 1) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      result.push(merged);
      gained += merged;
      i += 1;
    } else {
      result.push(nonZero[i]);
    }
  }
  while (result.length < 4) result.push(0);
  const moved = result.some((v, idx) => v !== row[idx]);
  return { row: result, gained, moved };
}

function rotateClockwise(board: Board): Board {
  const next = emptyBoard();
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      next[c][3 - r] = board[r][c];
    }
  }
  return next;
}

function moveBoard(board: Board, dir: Direction): { next: Board; gained: number; moved: boolean } {
  const rotations = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
  let working = board.map((r) => [...r]);
  for (let i = 0; i < rotations; i += 1) working = rotateClockwise(working);

  let gained = 0;
  let moved = false;
  working = working.map((r) => {
    const res = slideRowLeft(r);
    gained += res.gained;
    if (res.moved) moved = true;
    return res.row;
  });

  const backRotations = (4 - rotations) % 4;
  for (let i = 0; i < backRotations; i += 1) working = rotateClockwise(working);

  return { next: working, gained, moved };
}

function hasMovesLeft(board: Board): boolean {
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (board[r][c] === 0) return true;
      if (c < 3 && board[r][c] === board[r][c + 1]) return true;
      if (r < 3 && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

const TILE_STYLES: Record<number, string> = {
  0: 'bg-[#cdc1b4]/60 text-transparent',
  2: 'bg-[#eee4da] text-[#776e65]',
  4: 'bg-[#ede0c8] text-[#776e65]',
  8: 'bg-[#f2b179] text-white',
  16: 'bg-[#f59563] text-white',
  32: 'bg-[#f67c5f] text-white',
  64: 'bg-[#f65e3b] text-white',
  128: 'bg-[#edcf72] text-white text-[15px]',
  256: 'bg-[#edcc61] text-white text-[15px]',
  512: 'bg-[#edc850] text-white text-[15px]',
  1024: 'bg-[#edc53f] text-white text-[12px]',
  2048: 'bg-[#edc22e] text-white text-[12px]',
};

export const PhoneGame2048: React.FC = () => {
  const [board, setBoard] = useState<Board>(() => createInitialBoard());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => readBest());
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const applyMove = useCallback(
    (dir: Direction) => {
      setBoard((prev) => {
        const { next, gained, moved } = moveBoard(prev, dir);
        if (!moved) return prev;
        setScore((s) => {
          const nextScore = s + gained;
          setBest((b) => {
            if (nextScore > b) {
              saveBest(nextScore);
              return nextScore;
            }
            return b;
          });
          return nextScore;
        });
        return addRandomTile(next);
      });
    },
    []
  );

  const handleNewGame = () => {
    setBoard(createInitialBoard());
    setScore(0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        applyMove('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        applyMove('down');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        applyMove('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        applyMove('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyMove]);

  const gameOver = !hasMovesLeft(board);
  const has2048 = board.some((r) => r.some((v) => v >= 2048));

  return (
    <div className="flex h-full flex-col justify-between bg-[#faf8ef] p-3 text-[#776e65] select-none">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[22px] font-extrabold leading-none text-[#776e65]">
            2048
          </h2>
          <p className="mt-0.5 text-[9.5px] text-[#9b8f84]">
            Swipe or use arrow keys
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="rounded-md bg-[#bbada0] px-2 py-1 text-center text-white">
            <p className="text-[8px] font-bold uppercase tracking-wider text-[#eee4da]">
              Score
            </p>
            <p className="text-[12px] font-bold tabular-nums leading-tight">
              {score}
            </p>
          </div>
          <div className="rounded-md bg-[#bbada0] px-2 py-1 text-center text-white">
            <p className="text-[8px] font-bold uppercase tracking-wider text-[#eee4da]">
              Best
            </p>
            <p className="text-[12px] font-bold tabular-nums leading-tight">
              {best}
            </p>
          </div>
        </div>
      </div>

      {/* 4x4 Grid */}
      <div
        onPointerDown={(e) => {
          swipeStartRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const start = swipeStartRef.current;
          swipeStartRef.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          const dy = e.clientY - start.y;
          if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
          if (Math.abs(dx) > Math.abs(dy)) {
            applyMove(dx > 0 ? 'right' : 'left');
          } else {
            applyMove(dy > 0 ? 'down' : 'up');
          }
        }}
        className="relative mx-auto w-full max-w-[244px] rounded-xl bg-[#bbada0] p-2 touch-none"
      >
        <div className="grid grid-cols-4 gap-2">
          {board.flatMap((row, r) =>
            row.map((val, c) => (
              <div
                key={`${r}-${c}`}
                className={`flex aspect-square items-center justify-center rounded-md text-[17px] font-extrabold transition-colors duration-100 ${
                  TILE_STYLES[val] ?? 'bg-[#3c3a32] text-white text-[11px]'
                }`}
              >
                {val > 0 ? val : ''}
              </div>
            ))
          )}
        </div>

        {(gameOver || has2048) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-[#faf8ef]/85 p-3 text-center backdrop-blur-[1px]">
            <p className="text-[16px] font-extrabold text-[#776e65]">
              {has2048 ? 'You reached 2048!' : 'Game Over'}
            </p>
            <button
              type="button"
              onClick={handleNewGame}
              className="mt-2 rounded-lg bg-[#8f7a66] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#7f6a56] cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            aria-label="Move Left"
            onClick={() => applyMove('left')}
            className="rounded bg-[#e6dfd5] px-2 py-1 text-[11px] font-bold hover:bg-[#dcd2c5] cursor-pointer"
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Move Up"
            onClick={() => applyMove('up')}
            className="rounded bg-[#e6dfd5] px-2 py-1 text-[11px] font-bold hover:bg-[#dcd2c5] cursor-pointer"
          >
            ↑
          </button>
          <button
            type="button"
            aria-label="Move Down"
            onClick={() => applyMove('down')}
            className="rounded bg-[#e6dfd5] px-2 py-1 text-[11px] font-bold hover:bg-[#dcd2c5] cursor-pointer"
          >
            ↓
          </button>
          <button
            type="button"
            aria-label="Move Right"
            onClick={() => applyMove('right')}
            className="rounded bg-[#e6dfd5] px-2 py-1 text-[11px] font-bold hover:bg-[#dcd2c5] cursor-pointer"
          >
            →
          </button>
        </div>

        <button
          type="button"
          onClick={handleNewGame}
          className="inline-flex items-center gap-1 rounded-lg bg-[#8f7a66] px-2.5 py-1.5 text-[10.5px] font-bold text-white hover:bg-[#7f6a56] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          New Game
        </button>
      </div>
    </div>
  );
};
