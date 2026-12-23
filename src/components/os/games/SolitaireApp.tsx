import React, { useCallback, useEffect, useRef, useState } from 'react';
import { recordSolitaireWin } from '../../../utils/osStorage';
import {
  canMoveToFoundation,
  canMoveToTableau,
  computeOverlapRatio,
  isRedSuit,
  RANK_LABEL,
  SUIT_SYMBOL,
  SUITS,
  type Card,
  type RectBox,
} from './solitaireRules';

interface GameState {
  stock: Card[];
  waste: Card[];
  foundations: [Card[], Card[], Card[], Card[]];
  tableau: Card[][];
  moves: number;
}

interface SolitaireAppProps {
  isVisible: boolean;
  onClickSound?: () => void;
}

interface DragState {
  source: 'waste' | 'foundation' | 'tableau';
  colIdx: number;
  cardIdx: number;
  cards: Card[];
  pointerId: number;
  x: number;
  y: number;
  originX: number;
  originY: number;
  offsetX: number;
  offsetY: number;
  moved: boolean;
  returning: boolean;
}

const MIN_DROP_OVERLAP = 0.3;

function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 13; rank += 1) {
      deck.push({ id: `${suit}-${rank}`, suit, rank, faceUp: false });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function dealNewGame(): GameState {
  const deck = createDeck();
  const tableau: Card[][] = [[], [], [], [], [], [], []];
  let idx = 0;
  for (let col = 0; col < 7; col += 1) {
    for (let row = 0; row <= col; row += 1) {
      const c = { ...deck[idx++], faceUp: row === col };
      tableau[col].push(c);
    }
  }
  const stock = deck.slice(idx).map((c) => ({ ...c, faceUp: false }));
  return {
    stock,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    moves: 0,
  };
}

function cloneState(s: GameState): GameState {
  return {
    stock: s.stock.map((c) => ({ ...c })),
    waste: s.waste.map((c) => ({ ...c })),
    foundations: [
      s.foundations[0].map((c) => ({ ...c })),
      s.foundations[1].map((c) => ({ ...c })),
      s.foundations[2].map((c) => ({ ...c })),
      s.foundations[3].map((c) => ({ ...c })),
    ],
    tableau: s.tableau.map((col) => col.map((c) => ({ ...c }))),
    moves: s.moves,
  };
}

/** Original SP OS geometric card back (no Microsoft card backs) */
const CardBack: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    style={{ width: 'var(--card-w)', height: 'var(--card-h)' }}
    className={`border border-black bg-white p-[3px] shadow-sm select-none ${className}`}
  >
    <div
      className="flex h-full w-full items-center justify-center border border-[#000080] bg-[#008080]"
      style={{
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(0,0,128,0.35) 0px, rgba(0,0,128,0.35) 3px, transparent 3px, transparent 6px)',
      }}
    >
      <div className="border border-white bg-[#000080] px-1.5 py-0.5 text-[9px] font-bold text-[#ffff00]">
        SP
      </div>
    </div>
  </div>
);

/** Original crisp card face */
const CardFace: React.FC<{ card: Card; className?: string }> = ({
  card,
  className = '',
}) => {
  const red = isRedSuit(card.suit);
  const sym = SUIT_SYMBOL[card.suit];
  const label = RANK_LABEL(card.rank);
  return (
    <div
      style={{ width: 'var(--card-w)', height: 'var(--card-h)' }}
      className={`relative flex flex-col justify-between border border-black bg-white p-1 select-none ${
        red ? 'text-[#cc0000]' : 'text-[#000000]'
      } ${className}`}
    >
      <div className="flex items-center justify-between text-[11px] font-bold leading-none">
        <span>{label}</span>
        <span>{sym}</span>
      </div>
      <div className="flex items-center justify-center text-[22px] leading-none">
        {sym}
      </div>
      <div className="flex items-center justify-between text-[11px] font-bold leading-none rotate-180">
        <span>{label}</span>
        <span>{sym}</span>
      </div>
    </div>
  );
};

export const SolitaireApp: React.FC<SolitaireAppProps> = ({
  isVisible,
  onClickSound,
}) => {
  const [game, setGame] = useState<GameState>(() => dealNewGame());
  const [undoStack, setUndoStack] = useState<GameState[]>([]);
  const [drawCount, setDrawCount] = useState<1 | 3>(1);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [metrics, setMetrics] = useState({
    cardW: 62,
    cardH: 86,
    faceUpStep: 25,
    faceDownStep: 12,
  });

  const boardRef = useRef<HTMLDivElement | null>(null);
  const foundationRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null]);
  const emptyColRefs = useRef<Array<HTMLDivElement | null>>([
    null,
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const lastCardRefs = useRef<Array<HTMLDivElement | null>>([
    null,
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const dragLeadCardRef = useRef<HTMLDivElement | null>(null);
  const returnTimerRef = useRef<number | null>(null);
  const winCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const recordedWinRef = useRef(false);

  const isWon = won || game.foundations.every((pile) => pile.length === 13);

  // Responsive card dimensions & offsets tracked in CSS variables
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth || 600;
      const cardW = Math.max(46, Math.min(82, Math.floor((w - 76) / 7)));
      const cardH = Math.round(cardW * 1.38);
      const faceUpStep = Math.max(20, Math.round(cardH * 0.28));
      const faceDownStep = Math.max(10, Math.round(cardH * 0.14));
      setMetrics({ cardW, cardH, faceUpStep, faceDownStep });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Timer (pauses when window is minimized or game is won)
  useEffect(() => {
    if (!isVisible || isWon) return;
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isVisible, isWon]);

  // Record win once
  useEffect(() => {
    if (isWon && !recordedWinRef.current) {
      recordedWinRef.current = true;
      recordSolitaireWin(seconds, game.moves);
    }
  }, [game.moves, isWon, seconds]);

  useEffect(() => {
    return () => {
      if (returnTimerRef.current) window.clearTimeout(returnTimerRef.current);
    };
  }, []);

  // Bouncing cards win animation on canvas
  useEffect(() => {
    if (!isWon) return;
    const canvas = winCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth || 640;
    canvas.height = canvas.offsetHeight || 420;

    const particles = Array.from({ length: 16 }, (_, i) => ({
      x: 120 + (i % 4) * 90,
      y: 20 + Math.floor(i / 4) * 15,
      vx: (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2.5),
      vy: -2 - Math.random() * 3,
      suit: SUITS[i % 4],
      rank: 13 - Math.floor(i / 4),
    }));

    let raf = 0;
    const tick = () => {
      ctx.fillStyle = 'rgba(0, 128, 64, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.vy += 0.32;
        p.x += p.vx;
        p.y += p.vy;
        if (p.y + 76 > canvas.height) {
          p.y = canvas.height - 76;
          p.vy *= -0.82;
        }
        if (p.x < 0 || p.x + 54 > canvas.width) {
          p.vx *= -1;
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x, p.y, 54, 76);
        ctx.strokeStyle = '#000000';
        ctx.strokeRect(p.x, p.y, 54, 76);
        ctx.fillStyle = isRedSuit(p.suit) ? '#cc0000' : '#000000';
        ctx.font = 'bold 12px Tahoma, sans-serif';
        ctx.fillText(
          `${RANK_LABEL(p.rank)}${SUIT_SYMBOL[p.suit]}`,
          p.x + 6,
          p.y + 16
        );
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isWon]);

  const commitGame = useCallback(
    (next: GameState) => {
      setUndoStack((prev) => [...prev.slice(-29), cloneState(game)]);
      setGame(next);
    },
    [game]
  );

  const startNewGame = (newDraw?: 1 | 3) => {
    onClickSound?.();
    if (newDraw) setDrawCount(newDraw);
    setGame(dealNewGame());
    setUndoStack([]);
    setSeconds(0);
    setWon(false);
    setDragState(null);
    recordedWinRef.current = false;
    setMenuOpen(false);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    onClickSound?.();
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setGame(prev);
    setDragState(null);
    setMenuOpen(false);
  };

  const handleStockClick = () => {
    onClickSound?.();
    const next = cloneState(game);
    if (next.stock.length === 0) {
      if (next.waste.length === 0) return;
      next.stock = next.waste.reverse().map((c) => ({ ...c, faceUp: false }));
      next.waste = [];
      next.moves += 1;
      commitGame(next);
      return;
    }
    const count = Math.min(drawCount, next.stock.length);
    for (let i = 0; i < count; i += 1) {
      const c = next.stock.pop()!;
      c.faceUp = true;
      next.waste.push(c);
    }
    next.moves += 1;
    commitGame(next);
  };

  const tryAutoToFoundation = (
    source: 'waste' | 'tableau',
    colIdx: number
  ) => {
    const next = cloneState(game);
    let card: Card | undefined;
    if (source === 'waste') {
      card = next.waste[next.waste.length - 1];
    } else {
      const col = next.tableau[colIdx];
      card = col[col.length - 1];
    }
    if (!card || !card.faceUp) return;

    const fIdx = next.foundations.findIndex((f) => canMoveToFoundation(card!, f));
    if (fIdx < 0) return;

    onClickSound?.();
    if (source === 'waste') {
      next.waste.pop();
    } else {
      const col = next.tableau[colIdx];
      col.pop();
      if (col.length > 0) col[col.length - 1].faceUp = true;
    }
    next.foundations[fIdx].push(card);
    next.moves += 1;
    commitGame(next);
  };

  const finishDropByOverlap = useCallback(
    (currentDrag: DragState) => {
      const leadCard = currentDrag.cards[0];
      const boardEl = boardRef.current;
      const leadEl = dragLeadCardRef.current;

      if (!currentDrag.moved || !boardEl) {
        setDragState(null);
        return;
      }

      const boardRect = boardEl.getBoundingClientRect();
      const dragRect: RectBox = leadEl
        ? leadEl.getBoundingClientRect()
        : {
            left: boardRect.left + currentDrag.x,
            top: boardRect.top + currentDrag.y,
            right: boardRect.left + currentDrag.x + metrics.cardW,
            bottom: boardRect.top + currentDrag.y + metrics.cardH,
          };

      let bestTarget:
        | { kind: 'foundation'; idx: number; ratio: number }
        | { kind: 'tableau'; idx: number; ratio: number }
        | null = null;

      // 1. Evaluate all valid Foundations (single card only)
      if (currentDrag.cards.length === 1) {
        for (let fIdx = 0; fIdx < 4; fIdx += 1) {
          if (currentDrag.source === 'foundation' && currentDrag.colIdx === fIdx) {
            continue;
          }
          if (!canMoveToFoundation(leadCard, game.foundations[fIdx])) continue;
          const el = foundationRefs.current[fIdx];
          if (!el) continue;
          const ratio = computeOverlapRatio(dragRect, el.getBoundingClientRect());
          if (ratio >= MIN_DROP_OVERLAP && (!bestTarget || ratio > bestTarget.ratio)) {
            bestTarget = { kind: 'foundation', idx: fIdx, ratio };
          }
        }
      }

      // 2. Evaluate all valid Tableau columns against their last card (or empty slot)
      for (let tIdx = 0; tIdx < 7; tIdx += 1) {
        if (currentDrag.source === 'tableau' && currentDrag.colIdx === tIdx) {
          continue;
        }
        const targetCol = game.tableau[tIdx];
        if (!canMoveToTableau(leadCard, targetCol)) continue;

        const targetEl =
          targetCol.length > 0
            ? lastCardRefs.current[tIdx] ?? emptyColRefs.current[tIdx]
            : emptyColRefs.current[tIdx];
        if (!targetEl) continue;

        const ratio = computeOverlapRatio(dragRect, targetEl.getBoundingClientRect());
        if (ratio >= MIN_DROP_OVERLAP && (!bestTarget || ratio > bestTarget.ratio)) {
          bestTarget = { kind: 'tableau', idx: tIdx, ratio };
        }
      }

      if (bestTarget?.kind === 'foundation') {
        const next = cloneState(game);
        if (currentDrag.source === 'waste') {
          next.waste.pop();
        } else if (currentDrag.source === 'foundation') {
          next.foundations[currentDrag.colIdx].pop();
        } else {
          const col = next.tableau[currentDrag.colIdx];
          col.pop();
          if (col.length > 0) col[col.length - 1].faceUp = true;
        }
        next.foundations[bestTarget.idx].push(leadCard);
        next.moves += 1;
        onClickSound?.();
        commitGame(next);
        setDragState(null);
        return;
      }

      if (bestTarget?.kind === 'tableau') {
        const next = cloneState(game);
        let movedCards: Card[] = [];
        if (currentDrag.source === 'waste') {
          movedCards = [next.waste.pop()!];
        } else if (currentDrag.source === 'foundation') {
          movedCards = [next.foundations[currentDrag.colIdx].pop()!];
        } else {
          const col = next.tableau[currentDrag.colIdx];
          movedCards = col.splice(currentDrag.cardIdx);
          if (col.length > 0) col[col.length - 1].faceUp = true;
        }
        next.tableau[bestTarget.idx].push(...movedCards);
        next.moves += 1;
        onClickSound?.();
        commitGame(next);
        setDragState(null);
        return;
      }

      // No valid target with >=30% overlap -> animate back to origin
      setDragState({
        ...currentDrag,
        x: currentDrag.originX,
        y: currentDrag.originY,
        returning: true,
      });
      if (returnTimerRef.current) window.clearTimeout(returnTimerRef.current);
      returnTimerRef.current = window.setTimeout(() => {
        setDragState(null);
      }, 190);
    },
    [commitGame, game, metrics.cardH, metrics.cardW, onClickSound]
  );

  // Global PointerMove / PointerUp for smooth dragging even outside card bounds
  useEffect(() => {
    if (!dragState || dragState.returning) return;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== dragState.pointerId) return;
      const boardEl = boardRef.current;
      if (!boardEl) return;
      const boardRect = boardEl.getBoundingClientRect();
      const nextX = e.clientX - boardRect.left - dragState.offsetX;
      const nextY = e.clientY - boardRect.top - dragState.offsetY;
      const moved =
        dragState.moved ||
        Math.hypot(nextX - dragState.originX, nextY - dragState.originY) > 4;

      setDragState((prev) =>
        prev && !prev.returning ? { ...prev, x: nextX, y: nextY, moved } : prev
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== dragState.pointerId) return;
      finishDropByOverlap(dragState);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [dragState, finishDropByOverlap]);

  const startDrag = (
    e: React.PointerEvent<HTMLElement>,
    source: 'waste' | 'foundation' | 'tableau',
    colIdx: number,
    cardIdx: number,
    cards: Card[]
  ) => {
    if (e.button !== 0 || isWon || dragState?.returning) return;
    const boardEl = boardRef.current;
    if (!boardEl) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    const boardRect = boardEl.getBoundingClientRect();
    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left - boardRect.left + boardEl.scrollLeft;
    const originY = rect.top - boardRect.top + boardEl.scrollTop;

    setDragState({
      source,
      colIdx,
      cardIdx,
      cards,
      pointerId: e.pointerId,
      x: originX,
      y: originY,
      originX,
      originY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      moved: false,
      returning: false,
    });
  };

  const canAutoComplete =
    !isWon &&
    game.stock.length === 0 &&
    game.waste.length === 0 &&
    game.tableau.every((col) => col.every((c) => c.faceUp));

  const runAutoComplete = () => {
    onClickSound?.();
    const next = cloneState(game);
    next.tableau = [[], [], [], [], [], [], []];
    next.foundations = SUITS.map((suit) =>
      Array.from({ length: 13 }, (_, i) => ({
        id: `${suit}-${i + 1}`,
        suit,
        rank: i + 1,
        faceUp: true,
      }))
    ) as [Card[], Card[], Card[], Card[]];
    next.moves += 1;
    commitGame(next);
    setWon(true);
  };

  const wasteVisible = game.waste.slice(-(drawCount === 3 ? 3 : 1));

  return (
    <div
      className="relative flex h-full flex-col bg-[#008040] text-black select-none"
      onClick={() => setMenuOpen(false)}
    >
      {/* Game Menu Bar */}
      <div className="relative flex h-[20px] shrink-0 items-center justify-between border-b border-[#808080] bg-[#c0c0c0] px-1 text-[12px] text-black">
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
                className="win95-raised absolute left-0 top-full z-50 w-[160px] p-[2px] text-[12px]"
              >
                <button
                  type="button"
                  onClick={() => startNewGame()}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  New Game
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white disabled:opacity-50"
                >
                  Undo
                </button>
                <div className="my-1 border-t border-[#808080]" />
                <button
                  type="button"
                  onClick={() => startNewGame(1)}
                  className="flex w-full items-center justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  <span>Draw 1 Card</span>
                  {drawCount === 1 && <span>✓</span>}
                </button>
                <button
                  type="button"
                  onClick={() => startNewGame(3)}
                  className="flex w-full items-center justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  <span>Draw 3 Cards</span>
                  {drawCount === 3 && <span>✓</span>}
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => startNewGame()}
            className="win95-btn px-2 py-[1px] text-[11px]"
          >
            New Game
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="win95-btn px-2 py-[1px] text-[11px] disabled:opacity-50"
          >
            Undo
          </button>
          {canAutoComplete && (
            <button
              type="button"
              onClick={runAutoComplete}
              className="win95-btn px-2 py-[1px] text-[11px] font-bold text-[#000080]"
            >
              Auto-Complete
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 pr-1 text-[11px] font-bold">
          <span>Draw: {drawCount}</span>
          <span>Moves: {game.moves}</span>
          <span className="tabular-nums">Time: {seconds}s</span>
        </div>
      </div>

      {/* Playing Felt */}
      <div
        ref={boardRef}
        style={
          {
            '--card-w': `${metrics.cardW}px`,
            '--card-h': `${metrics.cardH}px`,
            '--face-up-step': `${metrics.faceUpStep}px`,
            '--face-down-step': `${metrics.faceDownStep}px`,
          } as React.CSSProperties
        }
        className="relative flex-1 overflow-auto p-3 touch-none"
      >
        {/* Top Row: Stock + Waste (left) and 4 Foundations (right) */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {/* Stock */}
            <button
              type="button"
              aria-label="Draw from stock"
              onClick={handleStockClick}
              className="focus:outline-none"
            >
              {game.stock.length > 0 ? (
                <CardBack />
              ) : (
                <div
                  style={{ width: 'var(--card-w)', height: 'var(--card-h)' }}
                  className="flex items-center justify-center border border-dashed border-white/70 bg-[#006633] text-[18px] text-white"
                >
                  ↻
                </div>
              )}
            </button>

            {/* Waste */}
            <div
              style={{
                width: `${metrics.cardW + 38}px`,
                height: 'var(--card-h)',
              }}
              className="relative"
            >
              {wasteVisible.map((card, i) => {
                const isTop = i === wasteVisible.length - 1;
                const hiddenByDrag =
                  isTop && Boolean(dragState?.moved) && dragState?.source === 'waste';
                if (hiddenByDrag) return null;
                return (
                  <div
                    key={card.id}
                    style={{ left: i * 18 }}
                    onPointerDown={
                      isTop
                        ? (e) => startDrag(e, 'waste', 0, 0, [card])
                        : undefined
                    }
                    onDoubleClick={
                      isTop ? () => tryAutoToFoundation('waste', 0) : undefined
                    }
                    className="os-cursor-hand absolute top-0 touch-none"
                  >
                    <CardFace card={card} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4 Foundations */}
          <div className="flex items-start gap-2">
            {game.foundations.map((pile, fIdx) => {
              const topCard = pile[pile.length - 1];
              const isDragged =
                Boolean(dragState?.moved) &&
                dragState?.source === 'foundation' &&
                dragState.colIdx === fIdx;
              const displayCard = isDragged ? pile[pile.length - 2] : topCard;
              return (
                <div
                  key={fIdx}
                  ref={(el) => {
                    foundationRefs.current[fIdx] = el;
                  }}
                  style={{ width: 'var(--card-w)', height: 'var(--card-h)' }}
                  className="flex items-center justify-center border border-dashed border-white/60 bg-[#006633]"
                >
                  {displayCard ? (
                    <div
                      onPointerDown={(e) =>
                        !isDragged &&
                        startDrag(e, 'foundation', fIdx, pile.length - 1, [
                          displayCard,
                        ])
                      }
                      className="os-cursor-hand touch-none"
                    >
                      <CardFace card={displayCard} />
                    </div>
                  ) : (
                    <span className="text-[18px] font-bold text-white/40">A</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 7 Tableau Columns */}
        <div className="mt-4 grid grid-cols-7 gap-2">
          {game.tableau.map((col, colIdx) => {
            // Compute cumulative top offset per card: ~25px face-up, ~12px face-down
            const tops: number[] = [];
            let yCursor = 0;
            for (let i = 0; i < col.length; i += 1) {
              tops.push(yCursor);
              yCursor += col[i].faceUp ? metrics.faceUpStep : metrics.faceDownStep;
            }
            const visibleCount =
              dragState?.moved &&
              dragState?.source === 'tableau' &&
              dragState.colIdx === colIdx
                ? dragState.cardIdx
                : col.length;
            const colMinHeight = Math.max(
              metrics.cardH + 40,
              (tops[Math.max(0, col.length - 1)] ?? 0) + metrics.cardH + 16
            );

            return (
              <div
                key={colIdx}
                style={{ height: `${colMinHeight}px` }}
                className="relative"
              >
                {/* Dashed empty-column drop zone */}
                <div
                  ref={(el) => {
                    emptyColRefs.current[colIdx] = el;
                  }}
                  style={{ width: 'var(--card-w)', height: 'var(--card-h)' }}
                  className="flex items-center justify-center border border-dashed border-white/45 bg-[#006633]/60 text-[12px] text-white/35"
                >
                  K
                </div>

                {col.map((card, cardIdx) => {
                  const isHiddenByDrag =
                    Boolean(dragState?.moved) &&
                    dragState?.source === 'tableau' &&
                    dragState.colIdx === colIdx &&
                    cardIdx >= dragState.cardIdx;
                  if (isHiddenByDrag) return null;
                  const isTop = cardIdx === col.length - 1;
                  const isVisibleLast = cardIdx === visibleCount - 1;
                  return (
                    <div
                      key={card.id}
                      ref={
                        isVisibleLast
                          ? (el) => {
                              lastCardRefs.current[colIdx] = el;
                            }
                          : undefined
                      }
                      style={{ top: `${tops[cardIdx]}px` }}
                      onPointerDown={
                        card.faceUp
                          ? (e) =>
                              startDrag(
                                e,
                                'tableau',
                                colIdx,
                                cardIdx,
                                col.slice(cardIdx)
                              )
                          : undefined
                      }
                      onDoubleClick={
                        isTop && card.faceUp
                          ? () => tryAutoToFoundation('tableau', colIdx)
                          : undefined
                      }
                      className={`absolute left-0 touch-none ${
                        card.faceUp ? 'os-cursor-hand' : ''
                      }`}
                    >
                      {card.faceUp ? <CardFace card={card} /> : <CardBack />}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Floating Drag Stack (board-relative coordinates, pointer-events: none, high z-index) */}
        {dragState && dragState.moved && (
          <div
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${dragState.x}px, ${dragState.y}px, 0)`,
              transition: dragState.returning
                ? 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)'
                : undefined,
            }}
            className="pointer-events-none absolute z-[90]"
          >
            {dragState.cards.map((card, i) => (
              <div
                key={card.id}
                ref={i === 0 ? dragLeadCardRef : undefined}
                style={{ top: i * metrics.faceUpStep }}
                className="absolute left-0"
              >
                <CardFace card={card} className="shadow-xl" />
              </div>
            ))}
          </div>
        )}

        {/* Win Animation Canvas */}
        {isWon && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#008040]/85">
            <canvas
              ref={winCanvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
            <div className="win95-raised relative z-10 p-4 text-center">
              <h2 className="text-[16px] font-bold text-[#000080]">
                You Won Solitaire!
              </h2>
              <p className="mt-1 text-[12px]">
                Time: {seconds}s • Moves: {game.moves}
              </p>
              <button
                type="button"
                onClick={() => startNewGame()}
                className="win95-btn mt-3 px-4 py-1 text-[12px] font-bold"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
