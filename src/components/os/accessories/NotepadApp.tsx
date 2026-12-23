import React, { useEffect, useRef, useState } from 'react';
import {
  getDocument,
  listDocuments,
  saveDocument,
  type VirtualDoc,
} from '../../../utils/osStorage';

interface NotepadAppProps {
  launchFileName?: { name: string; nonce: number } | null;
  onCloseWindow: () => void;
  onClickSound?: () => void;
}

type OpenMenu = 'file' | 'edit' | 'format' | 'help' | null;

export const NotepadApp: React.FC<NotepadAppProps> = ({
  launchFileName,
  onCloseWindow,
  onClickSound,
}) => {
  const [fileName, setFileName] = useState<string>('Untitled.txt');
  const [text, setText] = useState<string>('');
  const [savedText, setSavedText] = useState<string>('');
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [wordWrap, setWordWrap] = useState(true);
  const [fontSize, setFontSize] = useState<12 | 14 | 16>(13 as 12);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);

  const [dialogMode, setDialogMode] = useState<
    'open' | 'saveAs' | 'find' | 'unsaved' | 'about' | null
  >(null);
  const [pendingAction, setPendingAction] = useState<'new' | 'open' | 'exit' | null>(
    null
  );
  const [docsList, setDocsList] = useState<VirtualDoc[]>([]);
  const [saveAsName, setSaveAsName] = useState('note.txt');
  const [findQuery, setFindQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastNonceRef = useRef<number>(0);

  const isDirty = text !== savedText;

  // Load file if launched from File Explorer
  useEffect(() => {
    if (!launchFileName || launchFileName.nonce === lastNonceRef.current) return;
    lastNonceRef.current = launchFileName.nonce;
    const doc = getDocument(launchFileName.name);
    if (doc && doc.type === 'text') {
      setFileName(doc.name);
      setText(doc.content);
      setSavedText(doc.content);
      setUndoStack([]);
    }
  }, [launchFileName]);

  const performNew = () => {
    setFileName('Untitled.txt');
    setText('');
    setSavedText('');
    setUndoStack([]);
    setNotice(null);
  };

  const performOpenDialog = () => {
    setDocsList(listDocuments().filter((d) => d.type === 'text'));
    setDialogMode('open');
  };

  const guardUnsaved = (action: 'new' | 'open' | 'exit') => {
    if (!isDirty) {
      if (action === 'new') performNew();
      else if (action === 'open') performOpenDialog();
      else onCloseWindow();
      return;
    }
    setPendingAction(action);
    setDialogMode('unsaved');
  };

  const handleSave = () => {
    onClickSound?.();
    setOpenMenu(null);
    if (fileName === 'Untitled.txt') {
      setSaveAsName('note.txt');
      setDialogMode('saveAs');
      return;
    }
    const res = saveDocument(fileName, 'text', text);
    if (!res.ok && res.error) {
      setNotice(res.error);
    } else {
      setSavedText(text);
      setNotice(`Saved ${fileName} to My Documents.`);
    }
  };

  const handleSaveAsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = saveAsName.trim();
    if (!clean) return;
    const finalName = clean.toLowerCase().endsWith('.txt') ? clean : `${clean}.txt`;
    const res = saveDocument(finalName, 'text', text);
    if (!res.ok && res.error) {
      setNotice(res.error);
    } else {
      setFileName(finalName);
      setSavedText(text);
      setNotice(`Saved ${finalName} to My Documents.`);
    }
    setDialogMode(null);
  };

  const handleDownloadTxt = () => {
    onClickSound?.();
    setOpenMenu(null);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFind = (e: React.FormEvent) => {
    e.preventDefault();
    if (!findQuery || !textareaRef.current) return;
    const el = textareaRef.current;
    const start = el.selectionEnd ?? 0;
    let idx = text.toLowerCase().indexOf(findQuery.toLowerCase(), start);
    if (idx === -1) {
      idx = text.toLowerCase().indexOf(findQuery.toLowerCase(), 0);
    }
    if (idx >= 0) {
      el.focus();
      el.setSelectionRange(idx, idx + findQuery.length);
      setNotice(null);
    } else {
      setNotice(`Cannot find "${findQuery}".`);
    }
  };

  const handleEditAction = async (
    action: 'undo' | 'cut' | 'copy' | 'paste' | 'selectAll'
  ) => {
    onClickSound?.();
    setOpenMenu(null);
    const el = textareaRef.current;
    if (!el) return;

    if (action === 'undo') {
      if (undoStack.length > 0) {
        const prev = undoStack[undoStack.length - 1];
        setUndoStack((s) => s.slice(0, -1));
        setText(prev);
      }
      return;
    }

    if (action === 'selectAll') {
      el.focus();
      el.select();
      return;
    }

    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const selected = text.slice(start, end);

    if (action === 'copy') {
      try {
        await navigator.clipboard.writeText(selected);
      } catch {
        // Ignore clipboard permission denial
      }
      return;
    }

    if (action === 'cut') {
      try {
        await navigator.clipboard.writeText(selected);
      } catch {
        // Ignore clipboard permission denial
      }
      setUndoStack((s) => [...s.slice(-24), text]);
      setText(text.slice(0, start) + text.slice(end));
      return;
    }

    if (action === 'paste') {
      try {
        const clip = await navigator.clipboard.readText();
        setUndoStack((s) => [...s.slice(-24), text]);
        setText(text.slice(0, start) + clip + text.slice(end));
      } catch {
        setNotice('Use Ctrl+V to paste from clipboard.');
      }
    }
  };

  return (
    <div
      className="relative flex h-full flex-col bg-[#c0c0c0] text-black select-none"
      onClick={() => setOpenMenu(null)}
    >
      {/* Menu Bar: File, Edit, Format, Help */}
      <div className="relative flex h-[20px] shrink-0 items-center gap-0.5 border-b border-[#808080] bg-[#c0c0c0] px-1 text-[12px]">
        {/* File */}
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClickSound?.();
              setOpenMenu((m) => (m === 'file' ? null : 'file'));
            }}
            className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white"
          >
            <span className="underline">F</span>ile
          </button>
          {openMenu === 'file' && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="win95-raised absolute left-0 top-full z-50 w-[160px] p-[2px]"
            >
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  guardUnsaved('new');
                }}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                New
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  guardUnsaved('open');
                }}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Open...
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setSaveAsName(fileName === 'Untitled.txt' ? 'note.txt' : fileName);
                  setDialogMode('saveAs');
                }}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Save As...
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Download as .txt
              </button>
              <div className="my-1 border-t border-[#808080]" />
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  guardUnsaved('exit');
                }}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Exit
              </button>
            </div>
          )}
        </div>

        {/* Edit */}
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClickSound?.();
              setOpenMenu((m) => (m === 'edit' ? null : 'edit'));
            }}
            className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white"
          >
            <span className="underline">E</span>dit
          </button>
          {openMenu === 'edit' && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="win95-raised absolute left-0 top-full z-50 w-[140px] p-[2px]"
            >
              <button
                type="button"
                onClick={() => void handleEditAction('undo')}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Undo
              </button>
              <div className="my-1 border-t border-[#808080]" />
              <button
                type="button"
                onClick={() => void handleEditAction('cut')}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Cut
              </button>
              <button
                type="button"
                onClick={() => void handleEditAction('copy')}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => void handleEditAction('paste')}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Paste
              </button>
              <div className="my-1 border-t border-[#808080]" />
              <button
                type="button"
                onClick={() => void handleEditAction('selectAll')}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setDialogMode('find');
                }}
                className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                Find...
              </button>
            </div>
          )}
        </div>

        {/* Format */}
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClickSound?.();
              setOpenMenu((m) => (m === 'format' ? null : 'format'));
            }}
            className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white"
          >
            F<span className="underline">o</span>rmat
          </button>
          {openMenu === 'format' && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="win95-raised absolute left-0 top-full z-50 w-[150px] p-[2px]"
            >
              <button
                type="button"
                onClick={() => {
                  setWordWrap((v) => !v);
                  setOpenMenu(null);
                }}
                className="flex w-full justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                <span>Word Wrap</span>
                {wordWrap && <span>✓</span>}
              </button>
              <div className="my-1 border-t border-[#808080]" />
              {([12, 14, 16] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    setFontSize(sz);
                    setOpenMenu(null);
                  }}
                  className="flex w-full justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  <span>Font Size {sz}px</span>
                  {fontSize === sz && <span>✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Help */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClickSound?.();
            setOpenMenu(null);
            setDialogMode('about');
          }}
          className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white"
        >
          <span className="underline">H</span>elp
        </button>

        <span className="ml-auto pr-1 text-[11px] font-bold text-[#404040]">
          {fileName}
          {isDirty ? ' *' : ''}
        </span>
      </div>

      {/* Text Editor Area */}
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => {
          setUndoStack((s) => [...s.slice(-24), text]);
          setText(e.target.value);
          setNotice(null);
        }}
        wrap={wordWrap ? 'soft' : 'off'}
        spellCheck={false}
        style={{ fontSize }}
        aria-label="Notepad editor"
        className="win95-sunken flex-1 resize-none bg-white p-2 font-mono-code text-black focus:outline-none select-text"
      />

      {/* Status Bar */}
      <div className="mt-[2px] flex h-[18px] shrink-0 items-center justify-between gap-1 text-[11px]">
        <div className="win95-sunken-grey flex-1 truncate px-1.5">
          {notice || (isDirty ? 'Unsaved changes' : 'Ready')}
        </div>
        <div className="win95-sunken-grey w-24 truncate px-1.5">
          {text.length} chars
        </div>
      </div>

      {/* Retro Dialogs */}
      {dialogMode === 'open' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="win95-raised w-[300px] p-[3px]">
            <div className="flex h-[20px] items-center bg-[#000080] px-1.5 text-white font-bold">
              Open from My Documents
            </div>
            <div className="p-3">
              <div className="win95-sunken max-h-[150px] overflow-auto bg-white p-1">
                {docsList.length === 0 ? (
                  <p className="p-2 text-[11px] text-[#808080]">No text files.</p>
                ) : (
                  docsList.map((d) => (
                    <button
                      key={d.name}
                      type="button"
                      onClick={() => {
                        setFileName(d.name);
                        setText(d.content);
                        setSavedText(d.content);
                        setUndoStack([]);
                        setDialogMode(null);
                      }}
                      className="block w-full px-2 py-1 text-left text-[12px] hover:bg-[#000080] hover:text-white"
                    >
                      {d.name}
                    </button>
                  ))
                )}
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setDialogMode(null)}
                  className="win95-btn px-4 py-0.5"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {dialogMode === 'saveAs' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40">
          <form
            onSubmit={handleSaveAsSubmit}
            className="win95-raised w-[280px] p-[3px]"
          >
            <div className="flex h-[20px] items-center bg-[#000080] px-1.5 text-white font-bold">
              Save As (My Documents)
            </div>
            <div className="p-3">
              <label className="block text-[11px] font-bold">File name:</label>
              <input
                type="text"
                value={saveAsName}
                onChange={(e) => setSaveAsName(e.target.value)}
                autoFocus
                className="win95-sunken mt-1 w-full px-2 py-0.5 text-[12px]"
              />
              <div className="mt-3 flex justify-end gap-2">
                <button type="submit" className="win95-btn px-4 py-0.5 font-bold">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setDialogMode(null)}
                  className="win95-btn px-3 py-0.5"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {dialogMode === 'find' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40">
          <form onSubmit={handleFind} className="win95-raised w-[260px] p-[3px]">
            <div className="flex h-[20px] items-center bg-[#000080] px-1.5 text-white font-bold">
              Find
            </div>
            <div className="p-3">
              <label className="block text-[11px] font-bold">Find what:</label>
              <input
                type="text"
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                autoFocus
                className="win95-sunken mt-1 w-full px-2 py-0.5 text-[12px]"
              />
              <div className="mt-3 flex justify-end gap-2">
                <button type="submit" className="win95-btn px-3 py-0.5 font-bold">
                  Find Next
                </button>
                <button
                  type="button"
                  onClick={() => setDialogMode(null)}
                  className="win95-btn px-3 py-0.5"
                >
                  Close
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {dialogMode === 'unsaved' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="win95-raised w-[290px] p-[3px]">
            <div className="flex h-[20px] items-center bg-[#000080] px-1.5 text-white font-bold">
              Notepad
            </div>
            <div className="p-3 text-[12px]">
              <p>
                The text in <strong>{fileName}</strong> has changed. Discard
                unsaved changes?
              </p>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const act = pendingAction;
                    setDialogMode(null);
                    if (act === 'new') performNew();
                    else if (act === 'open') performOpenDialog();
                    else if (act === 'exit') onCloseWindow();
                  }}
                  className="win95-btn px-3 py-0.5 font-bold"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={() => setDialogMode(null)}
                  className="win95-btn px-3 py-0.5"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {dialogMode === 'about' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="win95-raised w-[260px] p-[3px]">
            <div className="flex h-[20px] items-center bg-[#000080] px-1.5 text-white font-bold">
              About Notepad
            </div>
            <div className="p-3 text-[12px]">
              <p className="font-bold">SP OS Notepad 1.0</p>
              <p className="mt-1 text-[11px] text-[#404040]">
                Saves plain text files directly to virtual My Documents.
              </p>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setDialogMode(null)}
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
