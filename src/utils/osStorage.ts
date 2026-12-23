export interface VirtualDoc {
  name: string;
  type: 'text' | 'image';
  content: string; // plain text or PNG data URL
  updatedAt: string;
}

export interface HighScoresData {
  solitaire: {
    wins: number;
    bestTimeSec: number | null;
    fewestMoves: number | null;
  };
  minesweeper: {
    beginner: number | null;
    intermediate: number | null;
    expert: number | null;
  };
  sudoku: {
    easy: number | null;
    medium: number | null;
    hard: number | null;
    solvedCount: number;
  };
  typing: {
    bestWpm: number | null;
    testsCompleted: number;
  };
}

export interface DisplaySettings {
  wallpaperColor: string;
  wallpaperPattern: 'solid' | 'grid' | 'dots' | 'stripes';
  brightness: number; // 50..120
  nightLight: boolean;
  volume: number; // 0..100
  startupChime: boolean;
  screensaverEnabled: boolean;
  screensaverTimeoutSec: 30 | 60 | 120;
}

const DOCS_KEY = 'sp_os_documents_v1';
const SCORES_KEY = 'sp_os_highscores_v1';
const SUDOKU_SAVE_KEY = 'sp_os_sudoku_save_v1';
const CALENDAR_KEY = 'sp_os_calendar_v1';
const DISPLAY_KEY = 'sp_os_display_v1';

const DEFAULT_README: VirtualDoc = {
  name: 'README.txt',
  type: 'text',
  content: `Welcome to SP OS!
====================

Thanks for exploring Swastik Pandey's interactive retro workstation.

Contact Details:
- Name: Swastik Pandey
- College: Oriental Institute of Science and Technology
- Phone: 9301732087
- Email: swastikpandey2901@gmail.com
- LinkedIn: https://www.linkedin.com/in/swastikpandey2901
- GitHub: https://github.com/swastikpandey2901-ux

Try opening SP Explorer for live projects, SPTube for videos,
or Games & Accessories from the Start menu!`,
  updatedAt: new Date().toISOString(),
};

const DEFAULT_SCORES: HighScoresData = {
  solitaire: { wins: 0, bestTimeSec: null, fewestMoves: null },
  minesweeper: { beginner: null, intermediate: null, expert: null },
  sudoku: { easy: null, medium: null, hard: null, solvedCount: 0 },
  typing: { bestWpm: null, testsCompleted: 0 },
};

let lastStorageError: string | null = null;

export function getStorageError(): string | null {
  return lastStorageError;
}

export function clearStorageError(): void {
  lastStorageError = null;
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    lastStorageError =
      'Browser storage is blocked. Progress and files cannot be saved across reloads.';
    return null;
  }
}

function safeSet(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    lastStorageError = null;
    return true;
  } catch {
    lastStorageError =
      'Browser storage is blocked or full. Changes may not persist after reload.';
    return false;
  }
}

export function listDocuments(): VirtualDoc[] {
  const raw = safeGet(DOCS_KEY);
  if (!raw) {
    const initial = [DEFAULT_README];
    safeSet(DOCS_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as VirtualDoc[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [DEFAULT_README];
    }
    // Upgrade old placeholder README.txt in localStorage if still present
    let upgraded = false;
    const next = parsed.map((doc) => {
      if (
        doc.name === 'README.txt' &&
        (doc.content.includes('[your-email@example.com]') ||
          doc.content.includes('[github.com/your-handle]'))
      ) {
        upgraded = true;
        return DEFAULT_README;
      }
      return doc;
    });
    if (upgraded) {
      safeSet(DOCS_KEY, JSON.stringify(next));
    }
    return next;
  } catch {
    return [DEFAULT_README];
  }
}

export function getDocument(name: string): VirtualDoc | undefined {
  return listDocuments().find(
    (d) => d.name.toLowerCase() === name.toLowerCase()
  );
}

export function saveDocument(
  name: string,
  type: 'text' | 'image',
  content: string
): { ok: boolean; error: string | null } {
  const docs = listDocuments();
  const cleanName = name.trim();
  const nextDoc: VirtualDoc = {
    name: cleanName,
    type,
    content,
    updatedAt: new Date().toISOString(),
  };
  const idx = docs.findIndex(
    (d) => d.name.toLowerCase() === cleanName.toLowerCase()
  );
  const next =
    idx >= 0
      ? docs.map((d, i) => (i === idx ? nextDoc : d))
      : [...docs, nextDoc];
  const ok = safeSet(DOCS_KEY, JSON.stringify(next));
  return { ok, error: ok ? null : lastStorageError };
}

export function getHighScores(): HighScoresData {
  const raw = safeGet(SCORES_KEY);
  if (!raw) return DEFAULT_SCORES;
  try {
    const parsed = JSON.parse(raw) as Partial<HighScoresData>;
    return {
      solitaire: { ...DEFAULT_SCORES.solitaire, ...parsed.solitaire },
      minesweeper: { ...DEFAULT_SCORES.minesweeper, ...parsed.minesweeper },
      sudoku: { ...DEFAULT_SCORES.sudoku, ...parsed.sudoku },
      typing: { ...DEFAULT_SCORES.typing, ...parsed.typing },
    };
  } catch {
    return DEFAULT_SCORES;
  }
}

export function recordSolitaireWin(timeSec: number, moves: number): void {
  const scores = getHighScores();
  scores.solitaire.wins += 1;
  scores.solitaire.bestTimeSec =
    scores.solitaire.bestTimeSec === null
      ? timeSec
      : Math.min(scores.solitaire.bestTimeSec, timeSec);
  scores.solitaire.fewestMoves =
    scores.solitaire.fewestMoves === null
      ? moves
      : Math.min(scores.solitaire.fewestMoves, moves);
  safeSet(SCORES_KEY, JSON.stringify(scores));
}

export function recordMinesweeperWin(
  level: 'beginner' | 'intermediate' | 'expert',
  timeSec: number
): void {
  const scores = getHighScores();
  const prev = scores.minesweeper[level];
  scores.minesweeper[level] = prev === null ? timeSec : Math.min(prev, timeSec);
  safeSet(SCORES_KEY, JSON.stringify(scores));
}

export function recordSudokuWin(
  level: 'easy' | 'medium' | 'hard',
  timeSec: number
): void {
  const scores = getHighScores();
  scores.sudoku.solvedCount += 1;
  const prev = scores.sudoku[level];
  scores.sudoku[level] = prev === null ? timeSec : Math.min(prev, timeSec);
  safeSet(SCORES_KEY, JSON.stringify(scores));
}

export function resetHighScores(): void {
  safeSet(SCORES_KEY, JSON.stringify(DEFAULT_SCORES));
}

export function loadSudokuSave<T>(): T | null {
  const raw = safeGet(SUDOKU_SAVE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function saveSudokuState(state: unknown): boolean {
  return safeSet(SUDOKU_SAVE_KEY, JSON.stringify(state));
}

export function recordTypingWpm(wpm: number): void {
  const scores = getHighScores();
  scores.typing.testsCompleted += 1;
  scores.typing.bestWpm =
    scores.typing.bestWpm === null ? wpm : Math.max(scores.typing.bestWpm, wpm);
  safeSet(SCORES_KEY, JSON.stringify(scores));
}

export function getCalendarNotes(): Record<string, string> {
  const raw = safeGet(CALENDAR_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    return {};
  }
}

export function saveCalendarNote(dateKey: string, note: string): boolean {
  const notes = getCalendarNotes();
  if (!note.trim()) {
    delete notes[dateKey];
  } else {
    notes[dateKey] = note;
  }
  return safeSet(CALENDAR_KEY, JSON.stringify(notes));
}

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  wallpaperColor: '#008080',
  wallpaperPattern: 'solid',
  brightness: 100,
  nightLight: false,
  volume: 40,
  startupChime: true,
  screensaverEnabled: true,
  screensaverTimeoutSec: 60,
};

export function getDisplaySettings(): DisplaySettings {
  const raw = safeGet(DISPLAY_KEY);
  if (!raw) {
    return { ...DEFAULT_DISPLAY_SETTINGS };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<DisplaySettings>;
    return {
      ...DEFAULT_DISPLAY_SETTINGS,
      ...parsed,
      brightness:
        typeof parsed.brightness === 'number'
          ? Math.max(50, Math.min(120, parsed.brightness))
          : 100,
      volume:
        typeof parsed.volume === 'number'
          ? Math.max(0, Math.min(100, parsed.volume))
          : 80,
    };
  } catch {
    return { ...DEFAULT_DISPLAY_SETTINGS };
  }
}

export function saveDisplaySettings(settings: DisplaySettings): boolean {
  return safeSet(DISPLAY_KEY, JSON.stringify(settings));
}
