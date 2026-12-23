import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  getDocument,
  listDocuments,
  saveDocument,
  type VirtualDoc,
} from '../../../utils/osStorage';

type PaintTool =
  | 'pencil'
  | 'brush'
  | 'eraser'
  | 'bucket'
  | 'line'
  | 'rect'
  | 'ellipse'
  | 'text'
  | 'picker'
  | 'magnifier';

const PALETTE_28 = [
  '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080',
  '#808040', '#004040', '#0080ff', '#004080', '#4000ff', '#804000',
  '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff',
  '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040',
];

const CANVAS_W = 480;
const CANVAS_H = 320;

interface PaintAppProps {
  launchFileName?: { name: string; nonce: number } | null;
  onClickSound?: () => void;
}

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b, 255];
}

function rgbaToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

export const PaintApp: React.FC<PaintAppProps> = ({
  launchFileName,
  onClickSound,
}) => {
  const [tool, setTool] = useState<PaintTool>('pencil');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [lineWidth, setLineWidth] = useState<1 | 3 | 5 | 8>(3);
  const [zoom, setZoom] = useState<1 | 2 | 4>(1);
  const [openMenu, setOpenMenu] = useState<'file' | 'image' | 'help' | null>(null);
  const [dialogMode, setDialogMode] = useState<'open' | 'saveAs' | 'about' | null>(
    null
  );
  const [docsList, setDocsList] = useState<VirtualDoc[]>([]);
  const [saveAsName, setSaveAsName] = useState('drawing.png');
  const [notice, setNotice] = useState<string | null>(null);

  const [textInputPos, setTextInputPos] = useState<{ x: number; y: number } | null>(
    null
  );
  const [textDraft, setTextDraft] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const historyIdxRef = useRef<number>(-1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const drawSessionRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    snapshot: ImageData | null;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    snapshot: null,
  });

  const lastNonceRef = useRef<number>(0);

  const syncUndoFlags = () => {
    setCanUndo(historyIdxRef.current > 0);
    setCanRedo(historyIdxRef.current < historyRef.current.length - 1);
  };

  const pushSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const trimmed = historyRef.current.slice(0, historyIdxRef.current + 1);
    trimmed.push(snap);
    if (trimmed.length > 26) trimmed.shift();
    historyRef.current = trimmed;
    historyIdxRef.current = trimmed.length - 1;
    syncUndoFlags();
  }, []);

  const clearCanvas = useCallback(
    (fill = '#ffffff', record = true) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (record) pushSnapshot();
    },
    [pushSnapshot]
  );

  // Initialize blank white canvas
  useEffect(() => {
    clearCanvas('#ffffff', true);
  }, [clearCanvas]);

  const loadDataUrl = useCallback(
    (dataUrl: string) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        pushSnapshot();
      };
      img.src = dataUrl;
    },
    [pushSnapshot]
  );

  // Load image if launched from File Explorer
  useEffect(() => {
    if (!launchFileName || launchFileName.nonce === lastNonceRef.current) return;
    lastNonceRef.current = launchFileName.nonce;
    const doc = getDocument(launchFileName.name);
    if (doc && doc.type === 'image') {
      loadDataUrl(doc.content);
      setSaveAsName(doc.name);
    }
  }, [launchFileName, loadDataUrl]);

  const handleUndo = () => {
    if (historyIdxRef.current <= 0) return;
    onClickSound?.();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    historyIdxRef.current -= 1;
    ctx.putImageData(historyRef.current[historyIdxRef.current], 0, 0);
    syncUndoFlags();
  };

  const handleRedo = () => {
    if (historyIdxRef.current >= historyRef.current.length - 1) return;
    onClickSound?.();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    historyIdxRef.current += 1;
    ctx.putImageData(historyRef.current[historyIdxRef.current], 0, 0);
    syncUndoFlags();
  };

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    return {
      x: Math.max(0, Math.min(canvas.width - 1, x)),
      y: Math.max(0, Math.min(canvas.height - 1, y)),
    };
  };

  const floodFill = (startX: number, startY: number, fillHex: string) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = img.data;
    const w = canvas.width;
    const h = canvas.height;

    const idx0 = (startY * w + startX) * 4;
    const targetR = data[idx0];
    const targetG = data[idx0 + 1];
    const targetB = data[idx0 + 2];
    const [fillR, fillG, fillB, fillA] = hexToRgba(fillHex);

    if (targetR === fillR && targetG === fillG && targetB === fillB) return;

    const match = (i: number) =>
      Math.abs(data[i] - targetR) <= 8 &&
      Math.abs(data[i + 1] - targetG) <= 8 &&
      Math.abs(data[i + 2] - targetB) <= 8;

    const stack = [startX, startY];
    const visited = new Uint8Array(w * h);

    while (stack.length > 0) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      const p = y * w + x;
      if (visited[p]) continue;
      visited[p] = 1;
      const di = p * 4;
      if (!match(di)) continue;
      data[di] = fillR;
      data[di + 1] = fillG;
      data[di + 2] = fillB;
      data[di + 3] = fillA;

      if (x > 0) stack.push(x - 1, y);
      if (x < w - 1) stack.push(x + 1, y);
      if (y > 0) stack.push(x, y - 1);
      if (y < h - 1) stack.push(x, y + 1);
    }

    ctx.putImageData(img, 0, 0);
    pushSnapshot();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const { x, y } = getCanvasCoords(e);

    if (tool === 'magnifier') {
      onClickSound?.();
      setZoom((z) => (z === 1 ? 2 : z === 2 ? 4 : 1));
      return;
    }

    if (tool === 'picker') {
      const pixel = ctx.getImageData(x, y, 1, 1).data;
      setFgColor(rgbaToHex(pixel[0], pixel[1], pixel[2]));
      setTool('pencil');
      return;
    }

    if (tool === 'bucket') {
      onClickSound?.();
      floodFill(x, y, e.button === 2 ? bgColor : fgColor);
      return;
    }

    if (tool === 'text') {
      setTextInputPos({ x, y });
      setTextDraft('');
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    drawSessionRef.current = {
      active: true,
      startX: x,
      startY: y,
      lastX: x,
      lastY: y,
      snapshot: ctx.getImageData(0, 0, canvas.width, canvas.height),
    };

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      ctx.beginPath();
      ctx.fillStyle = tool === 'eraser' ? bgColor : fgColor;
      const size = tool === 'pencil' ? 1 : lineWidth;
      ctx.fillRect(x - Math.floor(size / 2), y - Math.floor(size / 2), size, size);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const session = drawSessionRef.current;
    if (!session.active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const { x, y } = getCanvasCoords(e);

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      ctx.strokeStyle = tool === 'eraser' ? bgColor : fgColor;
      ctx.lineWidth = tool === 'pencil' ? 1 : lineWidth;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(session.lastX, session.lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
      session.lastX = x;
      session.lastY = y;
      return;
    }

    if (session.snapshot) {
      ctx.putImageData(session.snapshot, 0, 0);
      ctx.strokeStyle = fgColor;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();

      if (tool === 'line') {
        ctx.moveTo(session.startX, session.startY);
        ctx.lineTo(x, y);
      } else if (tool === 'rect') {
        ctx.rect(
          session.startX,
          session.startY,
          x - session.startX,
          y - session.startY
        );
      } else if (tool === 'ellipse') {
        const rx = Math.abs(x - session.startX) / 2;
        const ry = Math.abs(y - session.startY) / 2;
        const cx = (session.startX + x) / 2;
        const cy = (session.startY + y) / 2;
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      }
      ctx.stroke();
    }
  };

  const handlePointerUp = () => {
    if (!drawSessionRef.current.active) return;
    drawSessionRef.current.active = false;
    drawSessionRef.current.snapshot = null;
    pushSnapshot();
  };

  const commitText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInputPos || !textDraft.trim()) {
      setTextInputPos(null);
      return;
    }
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.fillStyle = fgColor;
      ctx.font = `${12 + lineWidth * 2}px Tahoma, sans-serif`;
      ctx.fillText(textDraft, textInputPos.x, textInputPos.y + 12);
      pushSnapshot();
    }
    setTextInputPos(null);
    setTextDraft('');
  };

  const transformImage = (mode: 'flipH' | 'flipV' | 'rotate90') => {
    onClickSound?.();
    setOpenMenu(null);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const tmp = document.createElement('canvas');
    tmp.width = canvas.width;
    tmp.height = canvas.height;
    tmp.getContext('2d')?.drawImage(canvas, 0, 0);

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    if (mode === 'flipH') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(tmp, 0, 0);
    } else if (mode === 'flipV') {
      ctx.translate(0, canvas.height);
      ctx.scale(1, -1);
      ctx.drawImage(tmp, 0, 0);
    } else {
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(tmp, -canvas.width / 2, -canvas.height / 2);
    }
    ctx.restore();
    pushSnapshot();
  };

  const handleSaveToDocs = (e: React.FormEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas || !saveAsName.trim()) return;
    const clean = saveAsName.trim();
    const finalName = clean.toLowerCase().endsWith('.png') ? clean : `${clean}.png`;
    const dataUrl = canvas.toDataURL('image/png');
    const res = saveDocument(finalName, 'image', dataUrl);
    if (!res.ok && res.error) {
      setNotice(res.error);
    } else {
      setNotice(`Saved ${finalName} to My Documents.`);
    }
    setDialogMode(null);
  };

  const handleDownloadPng = () => {
    onClickSound?.();
    setOpenMenu(null);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = saveAsName.endsWith('.png') ? saveAsName : `${saveAsName}.png`;
    a.click();
  };

  const TOOLS: Array<{ id: PaintTool; label: string; icon: string }> = [
    { id: 'pencil', label: 'Pencil', icon: '✎' },
    { id: 'brush', label: 'Brush', icon: '🖌' },
    { id: 'eraser', label: 'Eraser', icon: '⌫' },
    { id: 'bucket', label: 'Fill Bucket', icon: '🪣' },
    { id: 'line', label: 'Line', icon: '╱' },
    { id: 'rect', label: 'Rectangle', icon: '▭' },
    { id: 'ellipse', label: 'Ellipse', icon: '◯' },
    { id: 'text', label: 'Text', icon: 'A' },
    { id: 'picker', label: 'Color Picker', icon: '💧' },
    { id: 'magnifier', label: 'Magnifier', icon: '🔍' },
  ];

  return (
    <div
      className="relative flex h-full flex-col bg-[#c0c0c0] text-black select-none"
      onClick={() => setOpenMenu(null)}
    >
      {/* Menu Bar: File, Image, Help */}
      <div className="relative flex h-[20px] shrink-0 items-center justify-between border-b border-[#808080] bg-[#c0c0c0] px-1 text-[12px]">
        <div className="flex items-center gap-0.5">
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
                className="win95-raised absolute left-0 top-full z-50 w-[180px] p-[2px]"
              >
                <button
                  type="button"
                  onClick={() => {
                    clearCanvas('#ffffff', true);
                    setOpenMenu(null);
                  }}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  New
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDocsList(listDocuments().filter((d) => d.type === 'image'));
                    setOpenMenu(null);
                    setDialogMode('open');
                  }}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Open from My Documents...
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setDialogMode('saveAs');
                  }}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Save to My Documents...
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Download as PNG
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClickSound?.();
                setOpenMenu((m) => (m === 'image' ? null : 'image'));
              }}
              className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white"
            >
              <span className="underline">I</span>mage
            </button>
            {openMenu === 'image' && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="win95-raised absolute left-0 top-full z-50 w-[150px] p-[2px]"
              >
                <button
                  type="button"
                  onClick={() => {
                    clearCanvas(bgColor, true);
                    setOpenMenu(null);
                  }}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Clear Image
                </button>
                <button
                  type="button"
                  onClick={() => transformImage('flipH')}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Flip Horizontal
                </button>
                <button
                  type="button"
                  onClick={() => transformImage('flipV')}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Flip Vertical
                </button>
                <button
                  type="button"
                  onClick={() => transformImage('rotate90')}
                  className="block w-full px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
                >
                  Rotate 90°
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu(null);
              setDialogMode('about');
            }}
            className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white"
          >
            <span className="underline">H</span>elp
          </button>
        </div>

        <div className="flex items-center gap-1 pr-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="win95-btn px-2 py-[1px] text-[11px] disabled:opacity-50"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className="win95-btn px-2 py-[1px] text-[11px] disabled:opacity-50"
          >
            Redo
          </button>
          <span className="ml-1 text-[11px] font-bold">{zoom}x</span>
        </div>
      </div>

      {/* Main Workspace: Left Toolbox + Canvas */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Toolbox */}
        <div className="flex w-[64px] shrink-0 flex-col items-center gap-1.5 border-r border-[#808080] bg-[#c0c0c0] p-1.5">
          <div className="grid grid-cols-2 gap-[3px]">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.label}
                aria-label={t.label}
                onClick={() => {
                  onClickSound?.();
                  setTool(t.id);
                }}
                className={`flex h-[24px] w-[24px] items-center justify-center text-[12px] ${
                  tool === t.id ? 'win95-btn-pressed bg-[#dfdfdf]' : 'win95-btn'
                }`}
              >
                {t.icon}
              </button>
            ))}
          </div>

          {/* Line Width Selector */}
          <div className="win95-sunken-grey mt-1 w-full p-1 space-y-1">
            {([1, 3, 5, 8] as const).map((w) => (
              <button
                key={w}
                type="button"
                aria-label={`Line width ${w}px`}
                onClick={() => {
                  onClickSound?.();
                  setLineWidth(w);
                }}
                className={`flex h-[14px] w-full items-center justify-center px-1 ${
                  lineWidth === w ? 'bg-[#000080]' : 'hover:bg-[#dfdfdf]'
                }`}
              >
                <span
                  className="block w-full"
                  style={{
                    height: w,
                    backgroundColor: lineWidth === w ? '#ffffff' : '#000000',
                  }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Canvas Viewport */}
        <div className="win95-sunken relative flex-1 overflow-auto bg-[#808080] p-2">
          <div
            className="relative inline-block border border-black bg-white"
            style={{
              width: CANVAS_W * zoom,
              height: CANVAS_H * zoom,
            }}
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              style={{
                width: CANVAS_W * zoom,
                height: CANVAS_H * zoom,
                imageRendering: 'pixelated',
              }}
              className="block touch-none"
            />

            {textInputPos && (
              <form
                onSubmit={commitText}
                style={{
                  left: textInputPos.x * zoom,
                  top: textInputPos.y * zoom,
                }}
                className="absolute z-20 flex gap-1 bg-white p-0.5 border border-dashed border-[#000080]"
              >
                <input
                  type="text"
                  value={textDraft}
                  onChange={(e) => setTextDraft(e.target.value)}
                  autoFocus
                  placeholder="Type..."
                  className="w-28 px-1 text-[12px] text-black focus:outline-none"
                />
                <button type="submit" className="win95-btn px-1.5 text-[10px]">
                  OK
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom 28-Color Palette + FG/BG Swatches */}
      <div className="flex shrink-0 items-center gap-2 border-t border-white bg-[#c0c0c0] p-1.5">
        {/* FG / BG Active Swatches */}
        <div className="win95-sunken-grey relative h-[28px] w-[28px] shrink-0">
          <div
            title={`Background: ${bgColor}`}
            style={{ backgroundColor: bgColor }}
            className="absolute bottom-[3px] right-[3px] h-[14px] w-[14px] border border-black"
          />
          <div
            title={`Foreground: ${fgColor}`}
            style={{ backgroundColor: fgColor }}
            className="absolute left-[3px] top-[3px] z-10 h-[14px] w-[14px] border border-black"
          />
        </div>

        {/* 28 Colors Grid (14x2) */}
        <div className="grid grid-cols-14 gap-[2px]">
          {PALETTE_28.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Color ${color}`}
              onClick={() => {
                onClickSound?.();
                setFgColor(color);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                onClickSound?.();
                setBgColor(color);
              }}
              style={{ backgroundColor: color }}
              className="win95-sunken-grey h-[13px] w-[14px]"
            />
          ))}
        </div>

        <span className="ml-auto truncate text-[11px] text-[#404040]">
          {notice || 'Left-click: FG • Right-click: BG'}
        </span>
      </div>

      {/* Retro Dialogs */}
      {dialogMode === 'open' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="win95-raised w-[300px] p-[3px]">
            <div className="flex h-[20px] items-center bg-[#000080] px-1.5 text-white font-bold">
              Open Image from My Documents
            </div>
            <div className="p-3">
              <div className="win95-sunken max-h-[140px] overflow-auto bg-white p-1">
                {docsList.length === 0 ? (
                  <p className="p-2 text-[11px] text-[#808080]">No PNG drawings saved.</p>
                ) : (
                  docsList.map((d) => (
                    <button
                      key={d.name}
                      type="button"
                      onClick={() => {
                        loadDataUrl(d.content);
                        setSaveAsName(d.name);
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
            onSubmit={handleSaveToDocs}
            className="win95-raised w-[280px] p-[3px]"
          >
            <div className="flex h-[20px] items-center bg-[#000080] px-1.5 text-white font-bold">
              Save Drawing to My Documents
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

      {dialogMode === 'about' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="win95-raised w-[260px] p-[3px]">
            <div className="flex h-[20px] items-center bg-[#000080] px-1.5 text-white font-bold">
              About Paint
            </div>
            <div className="p-3 text-[12px]">
              <p className="font-bold">SP OS Paint 1.0</p>
              <p className="mt-1 text-[11px] text-[#404040]">
                Pixel-art &amp; drawing studio with 28-color palette and My Documents saving.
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
