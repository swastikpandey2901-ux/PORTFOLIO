import React, { useCallback, useEffect, useState } from 'react';
import {
  getStorageError,
  loadSudokuSave,
  recordSudokuWin,
  saveSudokuState,
} from '../../../utils/osStorage';

type SudokuLevel = 'easy' | 'medium' | 'hard';

interface SavedSudoku {
  level: SudokuLevel;
  puzzle: number[];
  solution: number[];
  board: number[];
  notes: number[][];
  seconds: number;
  won: boolean;
}

interface SudokuAppProps {
  isVisible: boolean;
  onClickSound?: () => void;
}

const CLUE_COUNTS: Record<SudokuLevel, number> = {
  easy: 38,
  medium: 30,
  hard: 24,
};

function isValidPlacement(board: number[], idx: number, num: number): boolean {
  const r = Math.floor(idx / 9);
  const c = idx % 9;
  for (let i = 0; i < 9; i += 1) {
    if (board[r * 9 + i] === num) return false;
    if (board[i * 9 + c] === num) return false;
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let dr = 0; dr < 3; dr += 1) {
    for (let dc = 0; dc < 3; dc += 1) {
      if (board[(br + dr) * 9 + (bc + dc)] === num) return false;
    }
  }
  return true;
}

function generateSolvedBoard(): number[] {
  const board = Array(81).fill(0);
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const fill = (idx: number): boolean => {
    if (idx === 81) return true;
    const shuffled = [...digits];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    for (const num of shuffled) {
      if (isValidPlacement(board, idx, num)) {
        board[idx] = num;
        if (fill(idx + 1)) return true;
        board[idx] = 0;
      }
    }
    return false;
  };

  fill(0);
  return board;
}

function countSolutions(board: number[], limit = 2): number {
  let emptyIdx = -1;
  for (let i = 0; i < 81; i += 1) {
    if (board[i] === 0) {
      emptyIdx = i;
      break;
    }
  }
  if (emptyIdx === -1) return 1;

  let count = 0;
  for (let num = 1; num <= 9; num += 1) {
    if (isValidPlacement(board, emptyIdx, num)) {
      board[emptyIdx] = num;
      count += countSolutions(board, limit);
      board[emptyIdx] = 0;
      if (count >= limit) return count;
    }
  }
  return count;
}

function generateUniquePuzzle(level: SudokuLevel): {
  puzzle: number[];
  solution: number[];
} {
  const solution = generateSolvedBoard();
  const puzzle = [...solution];
  const indices = Array.from({ length: 81 }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  let filled = 81;
  const targetClues = CLUE_COUNTS[level];

  for (const idx of indices) {
    if (filled <= targetClues) break;
    const backup = puzzle[idx];
    puzzle[idx] = 0;
    if (countSolutions([...puzzle], 2) !== 1) {
      puzzle[idx] = backup;
    } else {
      filled -= 1;
    }
  }
  return { puzzle, solution };
}

function hasConflict(board: number[], idx: number): boolean {
  const val = board[idx];
  if (val === 0) return false;
  const r = Math.floor(idx / 9);
  const c = idx % 9;
  for (let i = 0; i < 9; i += 1) {
    const rowIdx = r * 9 + i;
    if (rowIdx !== idx && board[rowIdx] === val) return true;
    const colIdx = i * 9 + c;
    if (colIdx !== idx && board[colIdx] === val) return true;
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let dr = 0; dr < 3; dr += 1) {
    for (let dc = 0; dc < 3; dc += 1) {
      const boxIdx = (br + dr) * 9 + (bc + dc);
      if (boxIdx !== idx && board[boxIdx] === val) return true;
    }
  }
  return false;
}

export const SudokuApp: React.FC<SudokuAppProps> = ({
  isVisible,
  onClickSound,
}) => {
  const [state, setState] = useState<SavedSudoku>(() => {
    const saved = loadSudokuSave<SavedSudoku>();
    if (saved && Array.isArray(saved.board) && saved.board.length === 81) {
      return saved;
    }
    const { puzzle, solution } = generateUniquePuzzle('easy');
    return {
      level: 'easy',
      puzzle,
      solution,
      board: [...puzzle],
      notes: Array.from({ length: 81 }, () => []),
      seconds: 0,
      won: false,
    };
  });

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  const [undoStack, setUndoStack] = useState<
    Array<{ board: number[]; notes: number[][] }>
  >([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(() =>
    getStorageError()
  );

  // Auto-save on every state change
  useEffect(() => {
    const ok = saveSudokuState(state);
    if (!ok) {
      setStorageWarning(getStorageError());
    }
  }, [state]);

  // Timer (pauses when window is minimized or solved)
  useEffect(() => {
    if (!isVisible || state.won) return;
    const id = window.setInterval(() => {
      setState((prev) => ({ ...prev, seconds: prev.seconds + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isVisible, state.won]);

  const startNewGame = (lvl: SudokuLevel = state.level) => {
    onClickSound?.();
    const { puzzle, solution } = generateUniquePuzzle(lvl);
    setState({
      level: lvl,
      puzzle,
      solution,
      board: [...puzzle],
      notes: Array.from({ length: 81 }, () => []),
      seconds: 0,
      won: false,
    });
    setUndoStack([]);
    setSelectedIdx(null);
    setStatusMsg(`New ${lvl} puzzle ready.`);
    setMenuOpen(false);
  };

  const applyValue = useCallback(
    (num: number) => {
      if (selectedIdx === null || state.won) return;
      if (state.puzzle[selectedIdx] !== 0) return;

      onClickSound?.();
      setUndoStack((prev) => [
        ...prev.slice(-29),
        {
          board: [...state.board],
          notes: state.notes.map((n) => [...n]),
        },
      ]);

      if (notesMode && num !== 0) {
        setState((prev) => {
          const nextNotes = prev.notes.map((n, i) => {
            if (i !== selectedIdx) return n;
            return n.includes(num) ? n.filter((x) => x !== num) : [...n, num].sort();
          });
          return { ...prev, notes: nextNotes };
        });
        return;
      }

      setState((prev) => {
        const nextBoard = [...prev.board];
        nextBoard[selectedIdx] = num;
        const nextNotes = prev.notes.map((n, i) =>
          i === selectedIdx ? [] : n
        );
        const solved = nextBoard.every((v, i) => v === prev.solution[i]);
        if (solved && !prev.won) {
          recordSudokuWin(prev.level, Math.max(1, prev.seconds));
          setStatusMsg(`Solved in ${prev.seconds}s!`);
        } else {
          setStatusMsg(null);
        }
        return {
          ...prev,
          board: nextBoard,
          notes: nextNotes,
          won: solved,
        };
      });
    },
    [notesMode, onClickSound, selectedIdx, state.board, state.notes, state.puzzle, state.won]
  );

  // Keyboard support (1-9, Backspace/Delete, Arrows)
  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedIdx === null) return;
      if (e.key >= '1' && e.key <= '9') {
        applyValue(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        applyValue(0);
      } else if (e.key === 'ArrowRight') {
        setSelectedIdx((i) => (i === null ? 0 : (i + 1) % 81));
      } else if (e.key === 'ArrowLeft') {
        setSelectedIdx((i) => (i === null ? 0 : (i + 80) % 81));
      } else if (e.key === 'ArrowDown') {
        setSelectedIdx((i) => (i === null ? 0 : (i + 9) % 81));
      } else if (e.key === 'ArrowUp') {
        setSelectedIdx((i) => (i === null ? 0 : (i + 72) % 81));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyValue, isVisible, selectedIdx]);

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    onClickSound?.();
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setState((curr) => ({
      ...curr,
      board: prev.board,
      notes: prev.notes,
      won: false,
    }));
  };

  const handleHint = () => {
    if (state.won) return;
    const target =
      selectedIdx !== null && state.board[selectedIdx] !== state.solution[selectedIdx]
        ? selectedIdx
        : state.board.findIndex((v, i) => v !== state.solution[i]);
    if (target < 0) return;

    onClickSound?.();
    setSelectedIdx(target);
    setState((prev) => {
      const nextBoard = [...prev.board];
      nextBoard[target] = prev.solution[target];
      const solved = nextBoard.every((v, i) => v === prev.solution[i]);
      if (solved && !prev.won) {
        recordSudokuWin(prev.level, Math.max(1, prev.seconds));
        setStatusMsg(`Solved in ${prev.seconds}s!`);
      } else {
        setStatusMsg('Hint filled.');
      }
      return { ...prev, board: nextBoard, won: solved };
    });
  };

  const handleCheck = () => {
    onClickSound?.();
    let errors = 0;
    for (let i = 0; i < 81; i += 1) {
      if (state.board[i] !== 0 && state.board[i] !== state.solution[i]) {
        errors += 1;
      }
    }
    setStatusMsg(
      errors === 0
        ? 'Looking good — no mistakes so far!'
        : `Found ${errors} incorrect cell(s).`
    );
  };

  const selectedVal = selectedIdx !== null ? state.board[selectedIdx] : 0;

  return (
    <div
      className="relative flex h-full flex-col bg-[#c0c0c0] text-black select-none"
      onClick={() => setMenuOpen(false)}
    >
      {/* Game Menu Bar */}
      <div className="relative flex h-[20px] shrink-0 items-center justify-between border-b border-[#808080] bg-[#c0c0c0] px-1 text-[12px]">
        <div className="flex items-center gap-1">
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
                className="win95-raised absolute left-0 top-full z-50 w-[150px] p-[2px] text-[12px]"
              >
                <button
                  type="button"
                  onClick={() => startNewGame('easy')}
                  className="flex w-full justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  <span>New Easy</span>
                  {state.level === 'easy' && <span>✓</span>}
                </button>
                <button
                  type="button"
                  onClick={() => startNewGame('medium')}
                  className="flex w-full justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  <span>New Medium</span>
                  {state.level === 'medium' && <span>✓</span>}
                </button>
                <button
                  type="button"
                  onClick={() => startNewGame('hard')}
                  className="flex w-full justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  <span>New Hard</span>
                  {state.level === 'hard' && <span>✓</span>}
                </button>
              </div>
            )}
          </div>
          <span className="px-1 text-[11px] font-bold uppercase text-[#000080]">
            {state.level}
          </span>
        </div>

        <span className="pr-1 text-[11px] font-bold tabular-nums">
          Time: {state.seconds}s
        </span>
      </div>

      {storageWarning && (
        <div className="bg-[#ffffcc] px-2 py-0.5 text-[11px] text-[#800000] border-b border-[#808080]">
          {storageWarning}
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col sm:flex-row items-center justify-center gap-4 overflow-auto p-3">
        {/* 9x9 Grid */}
        <div className="win95-raised p-1 bg-[#000000]">
          <div className="grid grid-cols-9 bg-black">
            {state.board.map((val, idx) => {
              const r = Math.floor(idx / 9);
              const c = idx % 9;
              const isGiven = state.puzzle[idx] !== 0;
              const isSelected = selectedIdx === idx;
              const isMatch =
                selectedVal !== 0 && val === selectedVal && !isSelected;
              const conflict = !isGiven && hasConflict(state.board, idx);

              const borderRight =
                c === 2 || c === 5
                  ? 'border-r-2 border-r-black'
                  : 'border-r border-r-[#808080]';
              const borderBottom =
                r === 2 || r === 5
                  ? 'border-b-2 border-b-black'
                  : 'border-b border-b-[#808080]';

              const bg = isSelected
                ? 'bg-[#cce6ff]'
                : conflict
                ? 'bg-[#ffcccc]'
                : isMatch
                ? 'bg-[#d9f2e6]'
                : isGiven
                ? 'bg-[#ececec]'
                : 'bg-white';

              return (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                  onClick={() => {
                    onClickSound?.();
                    setSelectedIdx(idx);
                  }}
                  className={`flex h-[32px] w-[32px] items-center justify-center ${borderRight} ${borderBottom} ${bg} focus:outline-none`}
                >
                  {val !== 0 ? (
                    <span
                      className={`text-[14px] font-bold ${
                        conflict
                          ? 'text-[#cc0000]'
                          : isGiven
                          ? 'text-black'
                          : 'text-[#000080]'
                      }`}
                    >
                      {val}
                    </span>
                  ) : state.notes[idx]?.length > 0 ? (
                    <div className="grid grid-cols-3 gap-0 text-[8px] leading-none text-[#404040]">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <span key={n} className="w-[8px] text-center">
                          {state.notes[idx].includes(n) ? n : ''}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Controls & Number Pad */}
        <div className="flex w-[180px] flex-col gap-2">
          <div className="grid grid-cols-3 gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => applyValue(n)}
                className="win95-btn py-1.5 text-[13px] font-bold"
              >
                {n}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => applyValue(0)}
              className="win95-btn py-1 text-[11px]"
            >
              Erase
            </button>
            <button
              type="button"
              onClick={() => {
                onClickSound?.();
                setNotesMode((v) => !v);
              }}
              className={`py-1 text-[11px] font-bold ${
                notesMode ? 'win95-btn-pressed bg-[#dfdfdf]' : 'win95-btn'
              }`}
            >
              Notes: {notesMode ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="win95-btn py-1 text-[11px] disabled:opacity-50"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={handleHint}
              className="win95-btn py-1 text-[11px]"
            >
              Hint
            </button>
            <button
              type="button"
              onClick={handleCheck}
              className="win95-btn py-1 text-[11px]"
            >
              Check
            </button>
            <button
              type="button"
              onClick={() => startNewGame(state.level)}
              className="win95-btn py-1 text-[11px] font-bold"
            >
              New Game
            </button>
          </div>

          {statusMsg && (
            <div className="win95-sunken-grey p-1.5 text-center text-[11px] font-bold text-[#000080]">
              {statusMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
