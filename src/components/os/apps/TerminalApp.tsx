import React, { useEffect, useRef, useState } from 'react';
import { SP_OS_DATA } from '../../../data/spOsData';
import { SP_PROJECTS } from '../SPExplorerApp';
import { listDocuments } from '../../../utils/osStorage';
import { CERTIFICATES_LIST } from './CertificatesApp';

type TerminalTheme = 'green' | 'amber' | 'white';

const THEME_CLASSES: Record<TerminalTheme, string> = {
  green: 'text-[#33ff33]',
  amber: 'text-[#ffb000]',
  white: 'text-[#f0f0f0]',
};

const ALL_COMMANDS = [
  'help',
  'about',
  'education',
  'skills',
  'projects',
  'events',
  'achievements',
  'certificates',
  'contact',
  'resume',
  'resume --download',
  'open mudra',
  'open rangpreet',
  'open resume',
  'open certificates',
  'ls',
  'cd',
  'cat',
  'clear',
  'whoami',
  'date',
  'history',
  'theme green',
  'theme amber',
  'theme white',
  'neofetch',
  'sudo hire swastik',
  'exit',
];

interface TerminalAppProps {
  onOpenApp: (appId: string) => void;
  onOpenProjectInBrowser: (projectId: string) => void;
  onCloseWindow: () => void;
  onClickSound?: () => void;
}

export const TerminalApp: React.FC<TerminalAppProps> = ({
  onOpenApp,
  onOpenProjectInBrowser,
  onCloseWindow,
  onClickSound,
}) => {
  const [lines, setLines] = useState<string[]>([
    `SP OS Command Prompt [Version 1.0]`,
    `Welcome, ${SP_OS_DATA.owner.name}! Type "help" to see available commands.`,
    '',
  ]);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [cwd, setCwd] = useState<string>('~');
  const [theme, setTheme] = useState<TerminalTheme>('green');

  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [lines]);

  const appendLines = (next: string[]) => {
    setLines((prev) => [...prev, ...next]);
  };

  const triggerResumeDownload = () => {
    const a = document.createElement('a');
    a.href = SP_OS_DATA.owner.resumeFile;
    a.download = 'Swastik_Pandey_Resume_final.pdf';
    a.click();
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    const promptLine = `C:\\SP_OS\\${cwd}> ${trimmed}`;
    if (!trimmed) {
      appendLines([promptLine]);
      return;
    }

    onClickSound?.();
    const nextHist = [...cmdHistory, trimmed];
    setCmdHistory(nextHist);
    setHistoryIdx(-1);

    const lower = trimmed.toLowerCase();
    const [cmd, ...rest] = lower.split(/\s+/);
    const arg = rest.join(' ');

    if (cmd === 'clear' || cmd === 'cls') {
      setLines([]);
      return;
    }

    if (cmd === 'exit') {
      onCloseWindow();
      return;
    }

    if (lower === 'sudo hire swastik') {
      appendLines([
        promptLine,
        '[sudo] password for recruiter: ********',
        'Access granted! Swastik Pandey has been hired! 🎉',
        'Offer letter queued in C:\\SP OS\\My Documents.',
      ]);
      return;
    }

    if (cmd === 'neofetch') {
      appendLines([
        promptLine,
        '  +-----------+   swastik@sp-os',
        '  |  SP  OS   |   -------------',
        `  |   95.1    |   Host: ${SP_OS_DATA.owner.name}`,
        `  +-----------+   Course: ${SP_OS_DATA.owner.course}`,
        `                  College: ${SP_OS_DATA.owner.college}`,
        `                  Shell: SP-Prompt 1.0`,
        `                  Theme: ${theme}`,
      ]);
      return;
    }

    if (cmd === 'help') {
      appendLines([
        promptLine,
        'Available commands:',
        '  about, education, skills, projects, events, achievements',
        '  certificates, contact, resume, resume --download',
        '  open mudra | open rangpreet | open resume | open certificates',
        '  ls, cd <dir>, cat <file>, clear, whoami, date, history',
        '  theme <green|amber|white>, neofetch, exit',
      ]);
      return;
    }

    if (cmd === 'about') {
      appendLines([
        promptLine,
        `${SP_OS_DATA.owner.name} — ${SP_OS_DATA.owner.role}`,
        SP_OS_DATA.about,
      ]);
      return;
    }

    if (cmd === 'education') {
      appendLines([
        promptLine,
        ...SP_OS_DATA.education.map(
          (e) => `* ${e.degree} — ${e.institution} (${e.period})\n  ${e.details}`
        ),
      ]);
      return;
    }

    if (cmd === 'skills') {
      appendLines([
        promptLine,
        'Installed Skills:',
        ...SP_OS_DATA.skills.map((s) => `  - ${s.name} [${s.category}]`),
      ]);
      return;
    }

    if (cmd === 'projects') {
      appendLines([
        promptLine,
        ...SP_PROJECTS.map(
          (p, i) =>
            `${i + 1}. ${p.name} (${p.url})\n   ${p.description}\n   Tip: run "open ${p.id}"`
        ),
      ]);
      return;
    }

    if (cmd === 'events') {
      appendLines([
        promptLine,
        ...SP_OS_DATA.events.map((ev) => `* ${ev.name} (${ev.year}) — ${ev.note}`),
      ]);
      return;
    }

    if (cmd === 'achievements') {
      appendLines([
        promptLine,
        ...SP_OS_DATA.achievements.map((a) => `* ${a}`),
      ]);
      return;
    }

    if (cmd === 'certificates') {
      appendLines([
        promptLine,
        ...CERTIFICATES_LIST.map(
          (c) => `[${c.category}] ${c.title} — ${c.event} (${c.year}, ${c.position})`
        ),
        'Tip: run "open certificates" to preview.',
      ]);
      return;
    }

    if (cmd === 'contact') {
      appendLines([
        promptLine,
        `Phone:    ${SP_OS_DATA.owner.phone}`,
        `Email:    ${SP_OS_DATA.owner.email}`,
        `LinkedIn: ${SP_OS_DATA.owner.linkedin}`,
        `GitHub:   ${SP_OS_DATA.owner.github}`,
      ]);
      return;
    }

    if (lower === 'resume --download') {
      triggerResumeDownload();
      appendLines([promptLine, `Downloading ${SP_OS_DATA.owner.resumeFile}...`]);
      return;
    }

    if (cmd === 'resume') {
      appendLines([
        promptLine,
        `Resume file: ${SP_OS_DATA.owner.resumeFile}`,
        'Run "open resume" to view or "resume --download" to download PDF.',
      ]);
      return;
    }

    if (cmd === 'open') {
      if (arg === 'mudra') {
        onOpenProjectInBrowser('mudra');
        appendLines([promptLine, 'Launching Mudra in SP Explorer...']);
      } else if (arg === 'rangpreet') {
        onOpenProjectInBrowser('rangpreet');
        appendLines([promptLine, 'Launching RANGpreet in SP Explorer...']);
      } else if (arg === 'resume') {
        onOpenApp('resume-pdf');
        appendLines([promptLine, 'Opening Resume.pdf...']);
      } else if (arg === 'certificates') {
        onOpenApp('certificates');
        appendLines([promptLine, 'Opening Certificates folder...']);
      } else {
        appendLines([
          promptLine,
          'Usage: open <mudra | rangpreet | resume | certificates>',
        ]);
      }
      return;
    }

    if (cmd === 'ls' || cmd === 'dir') {
      const docs = listDocuments().map((d) => d.name);
      appendLines([
        promptLine,
        'Directory of C:\\SP OS\\Documents:',
        `  projects/   certificates/   Resume.pdf   ${docs.join('   ')}`,
      ]);
      return;
    }

    if (cmd === 'cd') {
      const nextDir = arg || '~';
      setCwd(nextDir);
      appendLines([promptLine]);
      return;
    }

    if (cmd === 'cat') {
      if (!arg) {
        appendLines([promptLine, 'Usage: cat <filename> (e.g. cat README.txt)']);
        return;
      }
      const doc = listDocuments().find(
        (d) => d.name.toLowerCase() === arg.toLowerCase()
      );
      if (!doc) {
        appendLines([promptLine, `cat: ${arg}: No such file in My Documents`]);
      } else if (doc.type === 'image') {
        appendLines([promptLine, `[Binary PNG image: ${doc.name}]`]);
      } else {
        appendLines([promptLine, ...doc.content.split('\n')]);
      }
      return;
    }

    if (cmd === 'whoami') {
      appendLines([
        promptLine,
        `${SP_OS_DATA.owner.username} (${SP_OS_DATA.owner.name})`,
      ]);
      return;
    }

    if (cmd === 'date') {
      appendLines([promptLine, new Date().toString()]);
      return;
    }

    if (cmd === 'history') {
      appendLines([
        promptLine,
        ...nextHist.map((h, i) => `  ${i + 1}  ${h}`),
      ]);
      return;
    }

    if (cmd === 'theme') {
      if (arg === 'green' || arg === 'amber' || arg === 'white') {
        setTheme(arg);
        appendLines([promptLine, `Terminal color set to ${arg}.`]);
      } else {
        appendLines([promptLine, 'Usage: theme <green | amber | white>']);
      }
      return;
    }

    appendLines([
      promptLine,
      `'${trimmed}' is not recognized. Type "help" for available commands.`,
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx =
        historyIdx === -1 ? cmdHistory.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      if (historyIdx >= cmdHistory.length - 1) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = ALL_COMMANDS.find((c) => c.startsWith(q));
      if (match) setInput(match);
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className={`flex h-full flex-col overflow-auto bg-[#000000] p-2.5 font-mono-code text-[12px] leading-relaxed select-text ${THEME_CLASSES[theme]}`}
    >
      <div className="whitespace-pre-wrap">
        {lines.map((line, i) => (
          <div key={i}>{line || '\u00A0'}</div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const val = input;
          setInput('');
          runCommand(val);
        }}
        className="mt-1 flex items-center gap-1"
      >
        <span className="shrink-0">C:\SP_OS\{cwd}&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          aria-label="Terminal command input"
          className={`flex-1 bg-transparent font-mono-code text-[12px] focus:outline-none caret-current ${THEME_CLASSES[theme]}`}
        />
        <span className="inline-block h-3.5 w-2 bg-current animate-pulse" />
      </form>
      <div ref={bottomRef} />
    </div>
  );
};
