import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  History,
  Pin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { PHONE_CONFIG } from '../../../data/phoneConfig';

/* ===================== 1. NOTES APP ===================== */
interface PhoneNote {
  id: string;
  title: string;
  body: string;
  pinned?: boolean;
  updatedAt: number;
}

const NOTES_KEY = 'sp_phone_notes_v1';

const DEFAULT_NOTES: PhoneNote[] = [
  {
    id: 'about-me',
    title: 'About me',
    pinned: true,
    body: `${PHONE_CONFIG.ownerName}\nB.Tech CSBS (2024–2028) at Oriental Institute of Science and Technology.\n\n• Event Management Head at SAC OIST\n• Head Technical Club at Venture Verse\n• Passionate about full-stack web apps, robotics, and creative interactive experiences.`,
    updatedAt: 1700000000000,
  },
];

function loadNotes(): PhoneNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) return DEFAULT_NOTES;
    const parsed = JSON.parse(raw) as PhoneNote[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_NOTES;
  } catch {
    return DEFAULT_NOTES;
  }
}

export const PhoneNotesApp: React.FC = () => {
  const [notes, setNotes] = useState<PhoneNote[]>(() => loadNotes());
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage errors
    }
  }, [notes]);

  const activeNote = notes.find((n) => n.id === editingId) ?? null;

  const createNote = () => {
    const id = `note-${Date.now()}`;
    const newNote: PhoneNote = {
      id,
      title: 'Untitled Note',
      body: '',
      updatedAt: Date.now(),
    };
    setNotes((prev) => [newNote, ...prev]);
    setEditingId(id);
  };

  const updateNote = (id: string, patch: Partial<PhoneNote>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n))
    );
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (editingId === id) setEditingId(null);
  };

  if (activeNote) {
    return (
      <div className="flex h-full flex-col bg-[#fffdf7] text-slate-900">
        <div className="flex items-center justify-between border-b border-amber-200/70 px-2.5 py-2">
          <button
            type="button"
            onClick={() => setEditingId(null)}
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-700 hover:text-amber-900 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Notes
          </button>
          <button
            type="button"
            aria-label="Delete note"
            onClick={() => deleteNote(activeNote.id)}
            className="rounded p-1 text-rose-500 hover:bg-rose-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <input
          type="text"
          value={activeNote.title}
          onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
          placeholder="Title"
          className="border-b border-amber-100 bg-transparent px-3 py-2 text-[13px] font-bold focus:outline-none"
        />
        <textarea
          value={activeNote.body}
          onChange={(e) => updateNote(activeNote.id, { body: e.target.value })}
          placeholder="Write your note..."
          className="flex-1 resize-none bg-transparent p-3 text-[11.5px] leading-relaxed focus:outline-none"
        />
      </div>
    );
  }

  const filtered = notes
    .filter((n) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  return (
    <div className="flex h-full flex-col bg-[#f6f5f0] text-slate-900">
      <div className="flex items-center justify-between px-3 pt-2.5 pb-1.5">
        <h3 className="text-[16px] font-bold">Notes</h3>
        <button
          type="button"
          onClick={createNote}
          aria-label="New note"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white shadow hover:bg-amber-600 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="px-3 pb-2">
        <div className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 shadow-sm border border-slate-200">
          <Search className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full bg-transparent text-[11px] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-3">
        {filtered.map((note) => (
          <div
            key={note.id}
            onClick={() => setEditingId(note.id)}
            className="group relative rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm transition hover:border-amber-300 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 min-w-0">
                {note.pinned && (
                  <Pin className="h-3 w-3 shrink-0 text-amber-500" />
                )}
                <p className="truncate text-[12px] font-bold">{note.title || 'Untitled'}</p>
              </div>
              <button
                type="button"
                aria-label="Delete note"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNote(note.id);
                }}
                className="rounded p-0.5 text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
            <p className="mt-0.5 line-clamp-2 text-[10px] text-slate-500">
              {note.body || 'No additional text'}
            </p>
          </div>
        ))}

        {filtered.length === 0 && (
          <p className="py-6 text-center text-[11px] text-slate-400">
            No matching notes.
          </p>
        )}
      </div>
    </div>
  );
};

/* ===================== 2. TO-DO APP ===================== */
interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

const TODO_KEY = 'sp_phone_todos_v1';

const DEFAULT_TODOS: TodoItem[] = [
  { id: 't1', text: 'Check out Mudra & RANGpreet in PC', done: true },
  { id: 't2', text: 'Call Swastik from the Phone app', done: false },
  { id: 't3', text: 'Beat high score in 2048', done: false },
];

function loadTodos(): TodoItem[] {
  try {
    const raw = localStorage.getItem(TODO_KEY);
    if (!raw) return DEFAULT_TODOS;
    const parsed = JSON.parse(raw) as TodoItem[];
    return Array.isArray(parsed) ? parsed : DEFAULT_TODOS;
  } catch {
    return DEFAULT_TODOS;
  }
}

export const PhoneTodoApp: React.FC = () => {
  const [todos, setTodos] = useState<TodoItem[]>(() => loadTodos());
  const [input, setInput] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  useEffect(() => {
    try {
      localStorage.setItem(TODO_KEY, JSON.stringify(todos));
    } catch {
      // ignore storage errors
    }
  }, [todos]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [{ id: `todo-${Date.now()}`, text, done: false }, ...prev]);
    setInput('');
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const moveTodo = (id: string, dir: -1 | 1) => {
    setTodos((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const visible = todos.filter((t) =>
    filter === 'all' ? true : filter === 'active' ? !t.done : t.done
  );

  return (
    <div className="flex h-full flex-col bg-slate-50 text-slate-900">
      <div className="border-b border-slate-200 bg-white px-3 py-2.5">
        <h3 className="text-[15px] font-bold">To-Do</h3>
        <form onSubmit={addTodo} className="mt-2 flex gap-1.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add a task..."
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Add task"
            className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500 cursor-pointer"
          >
            Add
          </button>
        </form>

        <div className="mt-2 flex gap-1">
          {(['all', 'active', 'done'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize cursor-pointer ${
                filter === f
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
        {visible.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 py-2 shadow-sm"
          >
            <button
              type="button"
              aria-label={t.done ? 'Mark incomplete' : 'Mark complete'}
              onClick={() => toggleTodo(t.id)}
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border cursor-pointer ${
                t.done
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-slate-300 bg-white'
              }`}
            >
              {t.done && <Check className="h-2.5 w-2.5" />}
            </button>
            <span
              className={`min-w-0 flex-1 break-words text-[11px] ${
                t.done ? 'text-slate-400 line-through' : 'text-slate-800'
              }`}
            >
              {t.text}
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                aria-label="Move up"
                onClick={() => moveTodo(t.id, -1)}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Move down"
                onClick={() => moveTodo(t.id, 1)}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Delete task"
                onClick={() => deleteTodo(t.id)}
                className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <p className="py-6 text-center text-[11px] text-slate-400">
            No tasks in this view.
          </p>
        )}
      </div>
    </div>
  );
};

/* ===================== 3. CALCULATOR APP ===================== */
export const PhoneCalculatorApp: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const [history, setHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const inputDigit = useCallback(
    (d: string) => {
      setDisplay((prev) => {
        if (fresh) {
          setFresh(false);
          return d === '.' ? '0.' : d;
        }
        if (d === '.' && prev.includes('.')) return prev;
        return prev === '0' && d !== '.' ? d : prev + d;
      });
    },
    [fresh]
  );

  const evaluate = useCallback((a: number, b: number, operator: string): number => {
    switch (operator) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
      case '*':
        return a * b;
      case '÷':
      case '/':
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  }, []);

  const handleOperator = useCallback(
    (nextOp: string) => {
      const current = Number(display);
      if (acc === null) {
        setAcc(current);
      } else if (op && !fresh) {
        const res = evaluate(acc, current, op);
        const formatted = Number.isNaN(res) ? 'Error' : String(Number(res.toFixed(8)));
        setDisplay(formatted);
        setAcc(Number.isNaN(res) ? null : res);
      }
      setOp(nextOp);
      setFresh(true);
    },
    [acc, display, evaluate, fresh, op]
  );

  const handleEquals = useCallback(() => {
    if (acc === null || !op) return;
    const current = Number(display);
    const res = evaluate(acc, current, op);
    const formatted = Number.isNaN(res) ? 'Error' : String(Number(res.toFixed(8)));
    setHistory((h) => [`${acc} ${op} ${current} = ${formatted}`, ...h.slice(0, 14)]);
    setDisplay(formatted);
    setAcc(null);
    setOp(null);
    setFresh(true);
  }, [acc, display, evaluate, op]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setAcc(null);
    setOp(null);
    setFresh(true);
  }, []);

  const handleBackspace = useCallback(() => {
    setDisplay((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9.]$/.test(e.key)) {
        inputDigit(e.key);
      } else if (e.key === '+' || e.key === '-') {
        handleOperator(e.key);
      } else if (e.key === '*') {
        handleOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key.toLowerCase() === 'c') {
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleClear, handleEquals, handleOperator, inputDigit]);

  const buttons = [
    ['C', '±', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '⌫', '='],
  ];

  const onButton = (label: string) => {
    if (/^[0-9.]$/.test(label)) return inputDigit(label);
    if (label === 'C') return handleClear();
    if (label === '⌫') return handleBackspace();
    if (label === '±') {
      setDisplay((d) => (d.startsWith('-') ? d.slice(1) : d === '0' ? d : `-${d}`));
      return;
    }
    if (label === '%') {
      setDisplay((d) => String(Number(d) / 100));
      return;
    }
    if (label === '=') return handleEquals();
    handleOperator(label);
  };

  return (
    <div className="flex h-full flex-col justify-between bg-black p-3 text-white select-none">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold text-slate-400">
          {acc !== null && op ? `${acc} ${op}` : 'Calculator'}
        </span>
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] text-slate-300 hover:bg-white/20 cursor-pointer"
        >
          <History className="h-2.5 w-2.5" />
          History
        </button>
      </div>

      {showHistory ? (
        <div className="my-2 flex-1 overflow-y-auto rounded-xl bg-neutral-900 p-2.5 text-right">
          {history.length === 0 ? (
            <p className="py-8 text-center text-[11px] text-neutral-500">
              No calculations yet
            </p>
          ) : (
            history.map((item, idx) => (
              <p
                key={idx}
                className="border-b border-neutral-800 py-1.5 text-[11.5px] text-neutral-200 tabular-nums"
              >
                {item}
              </p>
            ))
          )}
        </div>
      ) : (
        <div className="flex flex-1 items-end justify-end pb-2">
          <p className="truncate text-[34px] font-light tracking-tight tabular-nums">
            {display}
          </p>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2">
        {buttons.flat().map((b) => {
          const isOp = ['÷', '×', '-', '+', '='].includes(b);
          const isUtil = ['C', '±', '%'].includes(b);
          return (
            <button
              key={b}
              type="button"
              onClick={() => onButton(b)}
              className={`flex h-10 items-center justify-center rounded-full text-[15px] font-semibold transition active:scale-95 cursor-pointer ${
                isOp
                  ? 'bg-amber-500 text-white hover:bg-amber-400'
                  : isUtil
                  ? 'bg-neutral-400 text-black hover:bg-neutral-300'
                  : 'bg-neutral-800 text-white hover:bg-neutral-700'
              }`}
            >
              {b}
            </button>
          );
        })}
      </div>
    </div>
  );
};
