import React, { useCallback, useEffect, useState } from 'react';

interface CalculatorAppProps {
  isVisible: boolean;
  onClickSound?: () => void;
}

export const CalculatorApp: React.FC<CalculatorAppProps> = ({
  isVisible,
  onClickSound,
}) => {
  const [display, setDisplay] = useState('0');
  const [prevVal, setPrevVal] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [freshEntry, setFreshEntry] = useState(true);
  const [memory, setMemory] = useState<number>(0);
  const [history, setHistory] = useState<string[]>([]);
  const [scientific, setScientific] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);

  const inputDigit = useCallback(
    (d: string) => {
      onClickSound?.();
      setDisplay((curr) => {
        if (freshEntry) {
          setFreshEntry(false);
          return d === '.' ? '0.' : d;
        }
        if (d === '.' && curr.includes('.')) return curr;
        return curr === '0' && d !== '.' ? d : curr + d;
      });
    },
    [freshEntry, onClickSound]
  );

  const compute = (a: number, b: number, operator: string): number => {
    switch (operator) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '/':
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  };

  const handleOperator = useCallback(
    (nextOp: string) => {
      onClickSound?.();
      const val = Number(display);
      if (prevVal !== null && op && !freshEntry) {
        const res = compute(prevVal, val, op);
        const resStr = Number.isNaN(res) ? 'Error' : String(Number(res.toFixed(10)));
        setHistory((h) => [`${prevVal} ${op} ${val} = ${resStr}`, ...h].slice(0, 10));
        setDisplay(resStr);
        setPrevVal(Number.isNaN(res) ? null : res);
      } else {
        setPrevVal(val);
      }
      setOp(nextOp);
      setFreshEntry(true);
    },
    [display, freshEntry, onClickSound, op, prevVal]
  );

  const handleEquals = useCallback(() => {
    if (prevVal === null || !op) return;
    onClickSound?.();
    const val = Number(display);
    const res = compute(prevVal, val, op);
    const resStr = Number.isNaN(res) ? 'Error' : String(Number(res.toFixed(10)));
    setHistory((h) => [`${prevVal} ${op} ${val} = ${resStr}`, ...h].slice(0, 10));
    setDisplay(resStr);
    setPrevVal(null);
    setOp(null);
    setFreshEntry(true);
  }, [display, onClickSound, op, prevVal]);

  const handleClear = useCallback(() => {
    onClickSound?.();
    setDisplay('0');
    setPrevVal(null);
    setOp(null);
    setFreshEntry(true);
  }, [onClickSound]);

  const applyScientific = (fn: 'sin' | 'cos' | 'tan' | 'sqrt' | 'sq' | 'log' | 'ln' | 'pi') => {
    onClickSound?.();
    if (fn === 'pi') {
      setDisplay(String(Number(Math.PI.toFixed(8))));
      setFreshEntry(true);
      return;
    }
    const v = Number(display);
    let res = v;
    if (fn === 'sin') res = Math.sin(v);
    else if (fn === 'cos') res = Math.cos(v);
    else if (fn === 'tan') res = Math.tan(v);
    else if (fn === 'sqrt') res = v < 0 ? NaN : Math.sqrt(v);
    else if (fn === 'sq') res = v * v;
    else if (fn === 'log') res = v <= 0 ? NaN : Math.log10(v);
    else if (fn === 'ln') res = v <= 0 ? NaN : Math.log(v);

    const resStr = Number.isNaN(res) ? 'Error' : String(Number(res.toFixed(8)));
    setHistory((h) => [`${fn}(${v}) = ${resStr}`, ...h].slice(0, 10));
    setDisplay(resStr);
    setFreshEntry(true);
  };

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') {
        return;
      }
      if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        inputDigit(e.key);
      } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        handleOperator(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Escape') {
        handleClear();
      } else if (e.key === 'Backspace') {
        setDisplay((c) => (c.length <= 1 ? '0' : c.slice(0, -1)));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClear, handleEquals, handleOperator, inputDigit, isVisible]);

  return (
    <div
      className="relative flex h-full flex-col bg-[#c0c0c0] text-black select-none"
      onClick={() => setViewMenuOpen(false)}
    >
      {/* Menu Bar */}
      <div className="relative flex h-[20px] shrink-0 items-center gap-1 border-b border-[#808080] px-1 text-[12px]">
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClickSound?.();
              setViewMenuOpen((v) => !v);
            }}
            className="px-1.5 py-[1px] hover:bg-[#000080] hover:text-white"
          >
            <span className="underline">V</span>iew
          </button>
          {viewMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="win95-raised absolute left-0 top-full z-50 w-[130px] p-[2px]"
            >
              <button
                type="button"
                onClick={() => {
                  setScientific(false);
                  setViewMenuOpen(false);
                }}
                className="flex w-full justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                <span>Standard</span>
                {!scientific && <span>✓</span>}
              </button>
              <button
                type="button"
                onClick={() => {
                  setScientific(true);
                  setViewMenuOpen(false);
                }}
                className="flex w-full justify-between px-3 py-1 text-left hover:bg-[#000080] hover:text-white"
              >
                <span>Scientific</span>
                {scientific && <span>✓</span>}
              </button>
            </div>
          )}
        </div>
        <span className="ml-auto pr-1 text-[11px] text-[#404040]">
          M: {memory}
        </span>
      </div>

      {/* Calculator Body + History */}
      <div className="flex flex-1 gap-2 overflow-auto p-2.5">
        <div className="flex flex-1 flex-col gap-2">
          {/* LCD Display */}
          <div
            aria-label="Calculator display"
            className="win95-sunken bg-white px-2.5 py-1.5 text-right font-mono-code text-[18px] font-bold text-black"
          >
            {display}
          </div>

          {/* Memory Row */}
          <div className="grid grid-cols-5 gap-1 text-[11px]">
            <button
              type="button"
              onClick={() => {
                onClickSound?.();
                setMemory(0);
              }}
              className="win95-btn py-1 font-bold text-[#800000]"
            >
              MC
            </button>
            <button
              type="button"
              onClick={() => {
                onClickSound?.();
                setDisplay(String(memory));
                setFreshEntry(true);
              }}
              className="win95-btn py-1 font-bold text-[#800000]"
            >
              MR
            </button>
            <button
              type="button"
              onClick={() => {
                onClickSound?.();
                setMemory(Number(display) || 0);
              }}
              className="win95-btn py-1 font-bold text-[#800000]"
            >
              MS
            </button>
            <button
              type="button"
              onClick={() => {
                onClickSound?.();
                setMemory((m) => m + (Number(display) || 0));
              }}
              className="win95-btn py-1 font-bold text-[#800000]"
            >
              M+
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="win95-btn py-1 font-bold text-[#cc0000]"
            >
              C
            </button>
          </div>

          {/* Scientific Row */}
          {scientific && (
            <div className="grid grid-cols-4 gap-1 text-[11px]">
              {(
                [
                  ['sin', 'sin'],
                  ['cos', 'cos'],
                  ['tan', 'tan'],
                  ['sqrt', '√'],
                  ['sq', 'x²'],
                  ['log', 'log'],
                  ['ln', 'ln'],
                  ['pi', 'π'],
                ] as const
              ).map(([fn, label]) => (
                <button
                  key={fn}
                  type="button"
                  onClick={() => applyScientific(fn)}
                  className="win95-btn py-1 font-bold text-[#000080]"
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {/* Main Keypad */}
          <div className="grid flex-1 grid-cols-4 gap-1 text-[13px] font-bold">
            {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+'].map(
              (key) => {
                const isOp = ['/', '*', '-', '+', '='].includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      if (key === '=') handleEquals();
                      else if (isOp) handleOperator(key);
                      else inputDigit(key);
                    }}
                    className={`win95-btn py-1.5 ${
                      isOp ? 'text-[#cc0000]' : 'text-[#000080]'
                    }`}
                  >
                    {key}
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* History Tape */}
        <div className="win95-sunken hidden sm:flex w-[125px] flex-col bg-white p-1.5 text-[11px]">
          <span className="border-b border-[#c0c0c0] pb-0.5 font-bold text-[#000080]">
            History
          </span>
          <div className="mt-1 flex-1 space-y-1 overflow-auto font-mono-code text-[10px]">
            {history.length === 0 ? (
              <p className="text-[#808080]">No entries</p>
            ) : (
              history.map((h, i) => <div key={i}>{h}</div>)
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
