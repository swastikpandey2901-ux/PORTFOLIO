import React, { useState } from 'react';
import { getHighScores, resetHighScores } from '../../../utils/osStorage';
import { HighScoresPixelIcon } from '../pixelIcons';

export const HighScoresApp: React.FC<{ onClickSound?: () => void }> = ({
  onClickSound,
}) => {
  const [scores, setScores] = useState(() => getHighScores());

  const handleReset = () => {
    onClickSound?.();
    resetHighScores();
    setScores(getHighScores());
  };

  return (
    <div className="space-y-3 p-1 text-[12px] text-black">
      <div className="flex items-center justify-between border-b border-[#808080] pb-2">
        <div className="flex items-center gap-2">
          <HighScoresPixelIcon size={24} />
          <div>
            <h2 className="text-[14px] font-bold text-[#000080]">
              SP OS High Scores
            </h2>
            <p className="text-[11px] text-[#404040]">
              Saved in browser storage
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="win95-btn px-2.5 py-0.5 text-[11px]"
        >
          Reset Scores
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="win95-raised p-2">
          <h3 className="font-bold text-[#000080]">Solitaire</h3>
          <p className="mt-1">Wins: {scores.solitaire.wins}</p>
          <p>
            Best Time:{' '}
            {scores.solitaire.bestTimeSec !== null
              ? `${scores.solitaire.bestTimeSec}s`
              : '---'}
          </p>
          <p>
            Fewest Moves:{' '}
            {scores.solitaire.fewestMoves !== null
              ? scores.solitaire.fewestMoves
              : '---'}
          </p>
        </div>

        <div className="win95-raised p-2">
          <h3 className="font-bold text-[#000080]">Minesweeper</h3>
          <p className="mt-1">
            Beginner:{' '}
            {scores.minesweeper.beginner !== null
              ? `${scores.minesweeper.beginner}s`
              : '---'}
          </p>
          <p>
            Intermediate:{' '}
            {scores.minesweeper.intermediate !== null
              ? `${scores.minesweeper.intermediate}s`
              : '---'}
          </p>
          <p>
            Expert:{' '}
            {scores.minesweeper.expert !== null
              ? `${scores.minesweeper.expert}s`
              : '---'}
          </p>
        </div>

        <div className="win95-raised p-2">
          <h3 className="font-bold text-[#000080]">Sudoku</h3>
          <p className="mt-1">Solved: {scores.sudoku.solvedCount}</p>
          <p>
            Easy:{' '}
            {scores.sudoku.easy !== null ? `${scores.sudoku.easy}s` : '---'}
          </p>
          <p>
            Medium:{' '}
            {scores.sudoku.medium !== null ? `${scores.sudoku.medium}s` : '---'}
          </p>
          <p>
            Hard:{' '}
            {scores.sudoku.hard !== null ? `${scores.sudoku.hard}s` : '---'}
          </p>
        </div>

        <div className="win95-raised p-2">
          <h3 className="font-bold text-[#000080]">Typing Test</h3>
          <p className="mt-1">
            Best Speed:{' '}
            {scores.typing.bestWpm !== null
              ? `${scores.typing.bestWpm} WPM`
              : '---'}
          </p>
          <p>Tests Completed: {scores.typing.testsCompleted}</p>
        </div>
      </div>
    </div>
  );
};
