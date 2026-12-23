import React, { useEffect, useRef, useState } from 'react';
import { getHighScores, recordMinesweeperWin } from '../../../utils/osStorage';

type MineLevel = 'beginner' | 'intermediate' | 'expert';

const LEVEL_CONFIG: Record<
  MineLevel,
  { label: string; rows: number; cols: number; mines: number }
> = {
  beginner: { label: 'Beginner (9x9)', rows: 9, cols: 9, mines: 10 },
  intermediate: { label: 'Intermediate (16x16)', rows: 16, cols: 16, mines: 40 },
  expert: { label: 'Expert (30x16)', rows: 16, cols: 30, mines: 99 },
};

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
  exploded?: boolean;
}

interface MinesweeperAppProps {
  isVisible: boolean;
  onClickSound?: () => void;
}

const NUMBER_COLORS: Record<number, string> = {
  1: '#0000ff',
  2: '#008000',
  3: '#ff0000',
  4: '#000080',
  5: '#800000',
  6: '#008080',
  7: '#000000',
  8: '#808080',
};

function createEmptyGrid(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  );
}

function placeMines(
  grid: Cell[][],
  rows: number,
  cols: number,
  mines: number,
  safeR: number,
  safeC: number
): Cell[][] {
  const next = grid.map((row) => row.map((c) => ({ ...c })));
  const candidates: Array<[number, number]> = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
      candidates.push([r, c]);
    }
  }
  for (let i = candidates.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  for (let i = 0; i < Math.min(mines, candidates.length); i += 1) {
    const [r, c] = candidates[i];
    next[r][c].mine = true;
  }
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (next[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && next[nr][nc].mine) {
            count += 1;
          }
        }
      }
      next[r][c].adjacent = count;
    }
  }
  return next;
}

function floodReveal(grid: Cell[][], r0: number, c0: number): Cell[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  const next = grid.map((row) => row.map((c) => ({ ...c })));
  const stack: Array<[number, number]> = [[r0, c0]];

  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    const cell = next[r][c];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (cell.adjacent === 0 && !cell.mine) {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const nr = r + dr;
          const nc = c + dc;
          if (
            nr >= 0 &&
            nr < rows &&
            nc >= 0 &&
            nc < cols &&
            !next[nr][nc].revealed
          ) {
            stack.push([nr, nc]);
          }
        }
      }
    }
  }
  return next;
}

function formatLed(n: number): string {
  const clamped = Math.max(-99, Math.min(999, n));
  if (clamped < 0) return `-${Math.abs(clamped).toString().padStart(2, '0')}`;
  return clamped.toString().padStart(3, '0');
}

export const MinesweeperApp: React.FC<MinesweeperAppProps> = ({
  isVisible,
  onClickSound,
}) => {
  const [level, setLevel] = useState<MineLevel>('beginner');
  const cfg = LEVEL_CONFIG[level];

  const [grid, setGrid] = useState<Cell[][]>(() =>
    createEmptyGrid(cfg.rows, cfg.cols)
  );
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [seconds, setSeconds] = useState(0);
  const [pressing, setPressing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showBestTimes, setShowBestTimes] = useState(false);

  const longPressRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);

  // Timer (pauses when window is minimized)
  useEffect(() => {
    if (!isVisible || !started || status !== 'playing') return;
    const id = window.setInterval(() => {
      setSeconds((s) => Math.min(999, s + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isVisible, started, status]);

  const resetGame = (nextLevel: MineLevel = level) => {
    onClickSound?.();
    const nextCfg = LEVEL_CONFIG[nextLevel];
    setLevel(nextLevel);
    setGrid(createEmptyGrid(nextCfg.rows, nextCfg.cols));
    setStarted(false);
    setStatus('playing');
    setSeconds(0);
    setMenuOpen(false);
  };

  const flagCount = grid.reduce(
    (acc, row) => acc + row.filter((c) => c.flagged).length,
    0
  );

  const checkWin = (next: Cell[][]): boolean => {
    for (const row of next) {
      for (const cell of row) {
        if (!cell.mine && !cell.revealed) return false;
      }
    }
    return true;
  };

  const handleReveal = (r: number, c: number) => {
    if (status !== 'playing') return;
    let working = grid;
    if (working[r][c].flagged || working[r][c].revealed) return;

    onClickSound?.();
    if (!started) {
      working = placeMines(working, cfg.rows, cfg.cols, cfg.mines, r, c);
      setStarted(true);
    }

    if (working[r][c].mine) {
      const revealedAll = working.map((row, ri) =>
        row.map((cell, ci) => ({
          ...cell,
          revealed: cell.mine ? true : cell.revealed,
          exploded: ri === r && ci === c,
        }))
      );
      setGrid(revealedAll);
      setStatus('lost');
      return;
    }

    const next = floodReveal(working, r, c);
    if (checkWin(next)) {
      const flaggedWins = next.map((row) =>
        row.map((cell) => (cell.mine ? { ...cell, flagged: true } : cell))
      );
      setGrid(flaggedWins);
      setStatus('won');
      recordMinesweeperWin(level, Math.max(1, seconds));
    } else {
      setGrid(next);
    }
  };

  const toggleFlag = (r: number, c: number) => {
    if (status !== 'playing' || grid[r][c].revealed) return;
    onClickSound?.();
    setGrid((prev) =>
      prev.map((row, ri) =>
        ri === r
          ? row.map((cell, ci) =>
              ci === c ? { ...cell, flagged: !cell.flagged } : cell
            )
          : row
      )
    );
  };

  const smiley =
    status === 'won'
      ? '8-)'
      : status === 'lost'
      ? 'X-('
      : pressing
      ? ':-O'
      : ':-)';

  const scores = getHighScores().minesweeper;

  return (
    <div
      className="relative flex h-full flex-col bg-[#c0c0c0] text-black select-none"
      onClick={() => setMenuOpen(false)}
    >
      {/* Game Menu Bar */}
      <div className="relative flex h-[20px] shrink-0 items-center justify-between border-b border-[#808080] bg-[#c0c0c0] px-1 text-[12px]">
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClickSound?.();
              setMenuOpen((v) => !v);
            }}
            className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white"
          >
            <span className="underline">G</span>ame
          </button>
          {menuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="win95-raised absolute left-0 top-full z-50 w-[180px] p-[2px] text-[12px]"
            >
              <button
                type="button"
                onClick={() => resetGame(level)}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                New Game
              </button>
              <div className="my-1 border-t border-[#808080]" />
              {(['beginner', 'intermediate', 'expert'] as MineLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => resetGame(lvl)}
                  className="flex w-full items-center justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  <span>{LEVEL_CONFIG[lvl].label}</span>
                  {level === lvl && <span>✓</span>}
                </button>
              ))}
              <div className="my-1 border-t border-[#808080]" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setShowBestTimes(true);
                }}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Best Times...
              </button>
            </div>
          )}
        </div>
        <span className="pr-1 text-[11px] text-[#404040]">
          Right-click or long-press to flag
        </span>
      </div>

      {/* Main Minefield Container */}
      <div className="flex flex-1 flex-col items-center justify-start overflow-auto p-3">
        <div className="win95-raised p-2">
          {/* Top LED Header */}
          <div className="win95-sunken-grey mb-2 flex items-center justify-between px-2 py-1">
            <div className="bg-black px-1.5 py-0.5 font-mono-code text-[16px] font-bold tracking-wider text-[#ff0000]">
              {formatLed(cfg.mines - flagCount)}
            </div>
            <button
              type="button"
              aria-label="Reset Minesweeper"
              onClick={() => resetGame(level)}
              className="win95-btn px-2 py-0.5 text-[13px] font-bold"
            >
              {smiley}
            </button>
            <div className="bg-black px-1.5 py-0.5 font-mono-code text-[16px] font-bold tracking-wider text-[#ff0000]">
              {formatLed(seconds)}
            </div>
          </div>

          {/* Grid */}
          <div
            className="win95-sunken-grey grid gap-0"
            style={{
              gridTemplateColumns: `repeat(${cfg.cols}, 22px)`,
            }}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const bg = cell.exploded
                  ? 'bg-[#ff0000]'
                  : cell.revealed
                  ? 'bg-[#c0c0c0] border border-[#808080]/60'
                  : 'win95-btn';

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    aria-label={`Row ${r + 1} Column ${c + 1}`}
                    onMouseDown={(e) => {
                      if (e.button === 0 && status === 'playing' && !cell.revealed) {
                        setPressing(true);
                      }
                    }}
                    onMouseUp={() => setPressing(false)}
                    onMouseLeave={() => setPressing(false)}
                    onClick={() => {
                      if (longPressedRef.current) {
                        longPressedRef.current = false;
                        return;
                      }
                      handleReveal(r, c);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      toggleFlag(r, c);
                    }}
                    onTouchStart={() => {
                      longPressedRef.current = false;
                      longPressRef.current = window.setTimeout(() => {
                        longPressedRef.current = true;
                        toggleFlag(r, c);
                      }, 450);
                    }}
                    onTouchEnd={() => {
                      if (longPressRef.current) {
                        window.clearTimeout(longPressRef.current);
                        longPressRef.current = null;
                      }
                    }}
                    className={`flex h-[22px] w-[22px] items-center justify-center text-[12px] font-bold leading-none ${bg}`}
                    style={{
                      color:
                        cell.revealed && !cell.mine && cell.adjacent > 0
                          ? NUMBER_COLORS[cell.adjacent]
                          : '#000000',
                    }}
                  >
                    {!cell.revealed
                      ? cell.flagged
                        ? '⚑'
                        : ''
                      : cell.mine
                      ? '✹'
                      : cell.adjacent > 0
                      ? cell.adjacent
                      : ''}
                  </button>
                );
              })
            )}
          </div>

          {status !== 'playing' && (
            <p
              className={`mt-2 text-center text-[12px] font-bold ${
                status === 'won' ? 'text-[#008000]' : 'text-[#cc0000]'
              }`}
            >
              {status === 'won'
                ? `You cleared the minefield in ${seconds}s!`
                : 'Boom! Click the smiley to try again.'}
            </p>
          )}
        </div>
      </div>

      {/* Best Times Modal */}
      {showBestTimes && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="win95-raised w-[260px] p-[3px]">
            <div className="flex h-[20px] items-center justify-between bg-[#000080] px-1.5 text-white">
              <span className="text-[12px] font-bold">Fastest Mine Sweepers</span>
            </div>
            <div className="p-3 text-[12px]">
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span>Beginner:</span>
                  <span className="font-bold">
                    {scores.beginner !== null ? `${scores.beginner}s` : '---'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Intermediate:</span>
                  <span className="font-bold">
                    {scores.intermediate !== null ? `${scores.intermediate}s` : '---'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Expert:</span>
                  <span className="font-bold">
                    {scores.expert !== null ? `${scores.expert}s` : '---'}
                  </span>
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowBestTimes(false)}
                  className="win95-btn px-4 py-0.5 font-bold"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
