import React, { useEffect, useState } from 'react';
import { SP_OS_DATA } from '../../../data/spOsData';
import {
  getCalendarNotes,
  getHighScores,
  recordTypingWpm,
  saveCalendarNote,
} from '../../../utils/osStorage';
import {
  AboutHelpPixelIcon,
  ContactMailPixelIcon,
  MyComputerPixelIcon,
  NotepadPixelIcon,
  RecycleBinPixelIcon,
  TaskManagerPixelIcon,
} from '../pixelIcons';
import type { OSWindowState } from '../OSWindow';

/* 1. CALENDAR */
export const CalendarApp: React.FC<{ onClickSound?: () => void }> = ({
  onClickSound,
}) => {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDate());
  const [notes, setNotes] = useState<Record<string, string>>(() => getCalendarNotes());
  const [draft, setDraft] = useState('');

  const dateKey = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(
    selectedDay
  ).padStart(2, '0')}`;

  useEffect(() => {
    setDraft(notes[dateKey] || '');
  }, [dateKey, notes]);

  const firstDay = new Date(cursor.year, cursor.month, 1).getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    onClickSound?.();
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
    setSelectedDay(1);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    onClickSound?.();
    saveCalendarNote(dateKey, draft);
    setNotes(getCalendarNotes());
  };

  return (
    <div className="flex h-full flex-col sm:flex-row gap-3 text-[12px] text-black">
      <div className="flex-1">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="win95-btn px-2 py-0.5 font-bold"
          >
            &lt;
          </button>
          <span className="font-bold text-[#000080]">{monthLabel}</span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="win95-btn px-2 py-0.5 font-bold"
          >
            &gt;
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#404040]">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const key = `${cursor.year}-${String(cursor.month + 1).padStart(
              2,
              '0'
            )}-${String(day).padStart(2, '0')}`;
            const hasNote = Boolean(notes[key]);
            const isSel = day === selectedDay;
            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  onClickSound?.();
                  setSelectedDay(day);
                }}
                className={`py-1 text-[11px] ${
                  isSel
                    ? 'bg-[#000080] font-bold text-white'
                    : hasNote
                    ? 'win95-btn bg-[#ffffcc] font-bold'
                    : 'win95-btn'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSaveNote} className="flex w-full sm:w-[175px] flex-col gap-1.5">
        <span className="font-bold text-[#000080]">Notes: {dateKey}</span>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add note for this date..."
          className="win95-sunken flex-1 resize-none p-1.5 text-[11px] focus:outline-none"
        />
        <button type="submit" className="win95-btn py-1 text-[11px] font-bold">
          Save Note
        </button>
      </form>
    </div>
  );
};

/* 2. CLOCK & SCREENSAVER TRIGGER */
export const ClockApp: React.FC<{
  onTestScreensaver: () => void;
  onClickSound?: () => void;
}> = ({ onTestScreensaver, onClickSound }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const sec = now.getSeconds();
  const min = now.getMinutes();
  const hr = (now.getHours() % 12) + min / 60;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-black">
      <svg width="130" height="130" viewBox="0 0 100 100" className="win95-sunken bg-white p-1">
        <circle cx="50" cy="50" r="44" fill="#ffffff" stroke="#000080" strokeWidth="3" />
        <line
          x1="50"
          y1="50"
          x2={50 + 24 * Math.sin((hr * 30 * Math.PI) / 180)}
          y2={50 - 24 * Math.cos((hr * 30 * Math.PI) / 180)}
          stroke="#000000"
          strokeWidth="3.5"
        />
        <line
          x1="50"
          y1="50"
          x2={50 + 34 * Math.sin((min * 6 * Math.PI) / 180)}
          y2={50 - 34 * Math.cos((min * 6 * Math.PI) / 180)}
          stroke="#000080"
          strokeWidth="2.5"
        />
        <line
          x1="50"
          y1="50"
          x2={50 + 38 * Math.sin((sec * 6 * Math.PI) / 180)}
          y2={50 - 38 * Math.cos((sec * 6 * Math.PI) / 180)}
          stroke="#cc0000"
          strokeWidth="1.2"
        />
        <circle cx="50" cy="50" r="3" fill="#000000" />
      </svg>

      <div className="win95-sunken-grey px-3 py-1 font-mono-code text-[15px] font-bold">
        {now.toLocaleTimeString()}
      </div>

      <button
        type="button"
        onClick={() => {
          onClickSound?.();
          onTestScreensaver();
        }}
        className="win95-btn px-3 py-1 text-[11px] font-bold"
      >
        Preview Screensaver
      </button>
    </div>
  );
};

/* 3. MY COMPUTER */
export const MyComputerApp: React.FC = () => (
  <div className="space-y-3 text-[12px] text-black">
    <div className="flex items-center gap-3 border-b border-[#808080] pb-2">
      <MyComputerPixelIcon size={32} />
      <div>
        <h2 className="text-[14px] font-bold text-[#000080]">
          SP OS System Specifications
        </h2>
        <p className="text-[11px] text-[#404040]">Personal Workstation 95</p>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <div className="win95-raised p-2 space-y-1">
        <p><strong>Owner:</strong> {SP_OS_DATA.owner.name}</p>
        <p><strong>Course:</strong> {SP_OS_DATA.owner.course}</p>
        <p><strong>College:</strong> {SP_OS_DATA.owner.college}</p>
        <p><strong>City:</strong> {SP_OS_DATA.owner.city}</p>
      </div>
      <div className="win95-raised p-2">
        <p className="font-bold text-[#000080] mb-1">Installed Programs (Skills)</p>
        <ul className="space-y-0.5 text-[11px]">
          {SP_OS_DATA.skills.map((s) => (
            <li key={s.name}>
              • {s.name} ({s.category})
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

/* 4. ABOUT ME (Help-file style) */
export const AboutMeApp: React.FC<{ onClickSound?: () => void }> = ({
  onClickSound,
}) => {
  const [section, setSection] = useState<'education' | 'leadership' | 'events'>(
    'education'
  );

  return (
    <div className="flex h-full flex-col text-[12px] text-black">
      <div className="flex items-center gap-2 border-b border-[#808080] pb-2">
        <AboutHelpPixelIcon size={24} />
        <div>
          <h2 className="text-[14px] font-bold text-[#000080]">
            SP OS Help — About {SP_OS_DATA.owner.name}
          </h2>
          <p className="text-[11px] text-[#404040]">{SP_OS_DATA.about}</p>
        </div>
      </div>

      <div className="mt-2 flex gap-1">
        {(['education', 'leadership', 'events'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              onClickSound?.();
              setSection(tab);
            }}
            className={`px-3 py-1 text-[11px] font-bold capitalize ${
              section === tab ? 'win95-btn-pressed bg-[#dfdfdf]' : 'win95-btn'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="win95-sunken mt-2 flex-1 overflow-auto bg-white p-3 space-y-2">
        {section === 'education' &&
          SP_OS_DATA.education.map((e, i) => (
            <div key={i} className="border-b border-[#ececec] pb-2">
              <p className="font-bold text-[#000080]">{e.degree}</p>
              <p className="text-[11px] text-[#404040]">
                {e.institution} • {e.period}
              </p>
              <p className="mt-1">{e.details}</p>
            </div>
          ))}
        {section === 'leadership' &&
          SP_OS_DATA.leadership.map((l, i) => (
            <div key={i} className="border-b border-[#ececec] pb-2">
              <p className="font-bold text-[#000080]">{l.role}</p>
              <p className="text-[11px] text-[#404040]">{l.org}</p>
              <p className="mt-1">{l.summary}</p>
            </div>
          ))}
        {section === 'events' &&
          SP_OS_DATA.events.map((ev, i) => (
            <div key={i} className="border-b border-[#ececec] pb-2">
              <p className="font-bold text-[#000080]">
                {ev.name} ({ev.year})
              </p>
              <p className="mt-1">{ev.note}</p>
            </div>
          ))}
      </div>
    </div>
  );
};

/* 5. TASK MANAGER */
export const TaskManagerApp: React.FC<{
  windows: OSWindowState[];
  onEndTask: (windowId: string) => void;
  onClickSound?: () => void;
}> = ({ windows, onEndTask, onClickSound }) => {
  const [selectedWinId, setSelectedWinId] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col gap-2 text-[11px] text-black">
      <div className="flex items-center gap-2">
        <TaskManagerPixelIcon size={20} />
        <span className="font-bold text-[#000080]">
          SP OS Task Manager — Running Processes &amp; Skills
        </span>
      </div>

      {/* Running Windows */}
      <div className="win95-sunken flex-1 overflow-auto bg-white p-1.5">
        <p className="mb-1 font-bold text-[#404040]">Open Applications:</p>
        {windows.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => {
              onClickSound?.();
              setSelectedWinId(w.id);
            }}
            className={`flex w-full justify-between px-2 py-0.5 text-left ${
              selectedWinId === w.id
                ? 'bg-[#000080] font-bold text-white'
                : 'hover:bg-[#dfdfdf]'
            }`}
          >
            <span>{w.title}</span>
            <span>{w.minimized ? 'Minimized' : 'Running'}</span>
          </button>
        ))}

        <p className="mt-2.5 mb-1 font-bold text-[#404040]">
          Skill Processes (CPU %):
        </p>
        <div className="space-y-1">
          {SP_OS_DATA.skills.map((s) => (
            <div key={s.name} className="flex items-center gap-2">
              <span className="w-36 truncate font-mono-code">{s.name}</span>
              <div className="win95-sunken-grey h-3 flex-1 bg-[#ececec]">
                <div
                  className="h-full bg-[#008000]"
                  style={{ width: `${Math.min(100, s.cpu * 3)}%` }}
                />
              </div>
              <span className="w-8 text-right font-bold">{s.cpu}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={!selectedWinId}
          onClick={() => {
            if (!selectedWinId) return;
            onClickSound?.();
            onEndTask(selectedWinId);
            setSelectedWinId(null);
          }}
          className="win95-btn px-3 py-1 font-bold disabled:opacity-50"
        >
          End Task
        </button>
      </div>
    </div>
  );
};

/* 6. TYPING TEST */
const TYPING_PROMPTS = [
  'Building clean interfaces with React and TypeScript makes the web feel fast and responsive.',
  'Swastik Pandey builds interactive software, financial literacy tools, and retro desktop experiences.',
  'Keep shipping small improvements every day and test your code thoroughly across screen sizes.',
];

export const TypingTestApp: React.FC<{ onClickSound?: () => void }> = ({
  onClickSound,
}) => {
  const [promptIdx, setPromptIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<number>(100);

  const target = TYPING_PROMPTS[promptIdx];
  const bestWpm = getHighScores().typing.bestWpm;

  const handleChange = (val: string) => {
    const now = performance.now();
    const t0 = startTime ?? now;
    if (!startTime && val.length > 0) {
      setStartTime(now);
    }
    setTyped(val);

    let correct = 0;
    for (let i = 0; i < val.length; i += 1) {
      if (val[i] === target[i]) correct += 1;
    }
    setAccuracy(val.length === 0 ? 100 : Math.round((correct / val.length) * 100));

    if (val.length >= target.length) {
      const minutes = Math.max(0.05, (now - t0) / 60000);
      const words = target.split(' ').length;
      const calcWpm = Math.round(words / minutes);
      setWpm(calcWpm);
      recordTypingWpm(calcWpm);
    }
  };

  const resetTest = () => {
    onClickSound?.();
    setPromptIdx((i) => (i + 1) % TYPING_PROMPTS.length);
    setTyped('');
    setStartTime(null);
    setWpm(null);
    setAccuracy(100);
  };

  return (
    <div className="flex h-full flex-col gap-2.5 text-[12px] text-black">
      <div className="flex items-center justify-between">
        <span className="font-bold text-[#000080]">
          SP Typing Speed Test
        </span>
        <span className="text-[11px] font-bold">
          Best: {bestWpm !== null ? `${bestWpm} WPM` : '---'} • Accuracy: {accuracy}%
        </span>
      </div>

      <div className="win95-sunken bg-white p-2.5 font-mono-code text-[13px] leading-relaxed select-text">
        {target.split('').map((ch, i) => {
          const entered = typed[i];
          const cls =
            entered === undefined
              ? 'text-[#808080]'
              : entered === ch
              ? 'bg-[#d4f8d4] text-black'
              : 'bg-[#ffcccc] text-[#cc0000]';
          return (
            <span key={i} className={cls}>
              {ch}
            </span>
          );
        })}
      </div>

      <textarea
        value={typed}
        onChange={(e) => handleChange(e.target.value)}
        disabled={wpm !== null}
        placeholder="Start typing the text above..."
        aria-label="Typing test input"
        className="win95-sunken h-20 resize-none bg-white p-2 font-mono-code text-[12px] focus:outline-none"
      />

      <div className="flex items-center justify-between">
        <div>
          {wpm !== null && (
            <span className="bg-[#000080] px-2 py-0.5 font-bold text-white">
              Score: {wpm} WPM ({accuracy}% accuracy)
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={resetTest}
          className="win95-btn px-3 py-1 font-bold"
        >
          New Prompt
        </button>
      </div>
    </div>
  );
};

/* 7. CONTACT */
export const ContactApp: React.FC<{
  onOpenResume: () => void;
  onClickSound?: () => void;
}> = ({ onOpenResume, onClickSound }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>(
    'idle'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onClickSound?.();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    const endpoint = SP_OS_DATA.owner.formspreeEndpoint;
    if (endpoint.includes('YOUR_FORM_ID')) {
      setStatus('sent');
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      setStatus(res.ok ? 'sent' : 'error');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="flex h-full flex-col gap-2 text-[12px] text-black">
      <div className="flex items-center justify-between border-b border-[#808080] pb-1.5">
        <div className="flex items-center gap-2">
          <ContactMailPixelIcon size={20} />
          <span className="font-bold text-[#000080]">
            Message {SP_OS_DATA.owner.name}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            onClickSound?.();
            onOpenResume();
          }}
          className="win95-btn px-2 py-0.5 text-[11px] font-bold"
        >
          Open Resume.pdf
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-bold">Your Name:</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="win95-sunken mt-0.5 w-full px-1.5 py-0.5"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold">Your Email:</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="win95-sunken mt-0.5 w-full px-1.5 py-0.5"
            />
          </div>
        </div>
        <div className="flex flex-1 flex-col">
          <label className="block text-[11px] font-bold">Message:</label>
          <textarea
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="win95-sunken mt-0.5 flex-1 resize-none p-1.5 focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-[#404040]">
            {status === 'sent'
              ? 'Message queued/sent! Thanks for reaching out.'
              : status === 'error'
              ? 'Could not send right now. Try email directly.'
              : `${SP_OS_DATA.owner.email} • ${SP_OS_DATA.owner.phone}`}
          </span>
          <button
            type="submit"
            disabled={status === 'sending'}
            className="win95-btn px-4 py-1 font-bold"
          >
            {status === 'sending' ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
};

/* 8. RECYCLE BIN EASTER EGG */
const OLD_IDEAS = [
  {
    name: 'Old ideas.txt',
    content: `Discarded Startup Ideas (2024):
1. Uber for borrowing chargers in college hostels
2. AI that automatically attends 8 AM lectures
3. Social network exclusively for black cats`,
  },
  {
    name: 'Old ideas (v2).txt',
    content: `More Old Ideas:
- A portfolio that looks like an actual 1995 PC inside a cozy room...
Wait—we actually built that one!`,
  },
];

export const RecycleBinApp: React.FC<{ onClickSound?: () => void }> = ({
  onClickSound,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [openedIdea, setOpenedIdea] = useState<{
    name: string;
    content: string;
  } | null>(null);

  return (
    <div className="relative h-full text-[12px] text-black">
      <div className="flex flex-wrap gap-4">
        {OLD_IDEAS.map((idea) => (
          <button
            key={idea.name}
            type="button"
            onClick={() => {
              onClickSound?.();
              setSelected(idea.name);
            }}
            onDoubleClick={() => {
              onClickSound?.();
              setOpenedIdea(idea);
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              onClickSound?.();
              setOpenedIdea(idea);
            }}
            className="flex w-[104px] flex-col items-center gap-1 p-1 text-center"
          >
            <NotepadPixelIcon size={32} />
            <span
              className={`px-1 text-[11px] font-bold ${
                selected === idea.name ? 'bg-[#000080] text-white' : 'text-black'
              }`}
            >
              {idea.name}
            </span>
          </button>
        ))}
      </div>

      {openedIdea && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/40 p-2">
          <div className="win95-raised w-[290px] p-[3px]">
            <div className="flex h-[20px] items-center justify-between bg-[#000080] px-1.5 text-white font-bold">
              <span>{openedIdea.name}</span>
              <button
                type="button"
                onClick={() => setOpenedIdea(null)}
                className="win95-btn px-1 text-[10px]"
              >
                ×
              </button>
            </div>
            <pre className="win95-sunken m-2 whitespace-pre-wrap bg-white p-2 font-mono-code text-[11px]">
              {openedIdea.content}
            </pre>
            <div className="flex justify-end px-2 pb-2">
              <button
                type="button"
                onClick={() => setOpenedIdea(null)}
                className="win95-btn px-3 py-0.5 font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { RecycleBinPixelIcon };
