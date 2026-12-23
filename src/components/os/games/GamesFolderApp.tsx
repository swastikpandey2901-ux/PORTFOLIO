import React, { useState } from 'react';
import {
  HighScoresPixelIcon,
  MinesweeperPixelIcon,
  SolitairePixelIcon,
  SudokuPixelIcon,
} from '../pixelIcons';

interface GamesFolderAppProps {
  onOpenApp: (appId: string) => void;
  onClickSound?: () => void;
}

const GAME_ENTRIES = [
  {
    id: 'solitaire',
    label: 'Solitaire',
    sub: 'Klondike Cards',
    icon: <SolitairePixelIcon size={32} />,
  },
  {
    id: 'minesweeper',
    label: 'Minesweeper',
    sub: 'Classic Puzzle',
    icon: <MinesweeperPixelIcon size={32} />,
  },
  {
    id: 'sudoku',
    label: 'Sudoku',
    sub: '9x9 Logic',
    icon: <SudokuPixelIcon size={32} />,
  },
  {
    id: 'high-scores',
    label: 'High Scores',
    sub: 'Best Results',
    icon: <HighScoresPixelIcon size={32} />,
  },
];

export const GamesFolderApp: React.FC<GamesFolderAppProps> = ({
  onOpenApp,
  onClickSound,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col bg-[#c0c0c0] text-black select-none">
      <div className="flex items-center gap-1.5 border-b border-[#808080] px-1.5 py-1 text-[11px]">
        <span className="font-bold">Address:</span>
        <div className="win95-sunken flex-1 px-2 py-0.5 font-bold">
          C:\SP OS\Games
        </div>
      </div>

      <div
        onClick={() => setSelectedId(null)}
        className="win95-sunken flex-1 overflow-auto bg-white p-3"
      >
        <p className="mb-3 text-[11px] text-[#404040]">
          Double-click or tap a game to play:
        </p>
        <div className="flex flex-wrap gap-4">
          {GAME_ENTRIES.map((g) => {
            const selected = selectedId === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClickSound?.();
                  setSelectedId(g.id);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onOpenApp(g.id);
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onOpenApp(g.id);
                }}
                className="flex w-[92px] flex-col items-center gap-1 p-1.5 text-center"
              >
                <div className={selected ? 'brightness-75 contrast-125' : ''}>
                  {g.icon}
                </div>
                <span
                  className={`px-1 text-[11px] font-bold ${
                    selected
                      ? 'bg-[#000080] text-white outline-1 outline-dotted outline-[#ffff00]'
                      : 'text-black'
                  }`}
                >
                  {g.label}
                </span>
                <span className="text-[10px] text-[#404040]">{g.sub}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
