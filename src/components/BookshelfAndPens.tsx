import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Star, X, Quote } from 'lucide-react';
import { PORTFOLIO_DATA, type Book } from '../data/portfolioData';

interface BookshelfAndPensProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const BookshelfAndPens: React.FC<BookshelfAndPensProps> = ({ isOpen, onOpen, onClose }) => {
  const [selectedBook, setSelectedBook] = useState<Book>(PORTFOLIO_DATA.books[0]);

  return (
    <>
      {/* Generated Books + Mesh Pen Cup PNG with Soft Contact Shadow */}
      <button
        type="button"
        onClick={onOpen}
        title="Click to inspect books I've read"
        className="group relative flex flex-col items-center select-none cursor-pointer transition-transform hover:-translate-y-1"
      >
        <img
          src="/assets/room/books.png"
          alt="Vintage hardcover books and pen holder"
          draggable={false}
          className="relative z-10 w-[215px] h-auto object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]"
        />
        <div className="-mt-2 h-3 w-[92%] rounded-full bg-black/55 blur-[4px]" />
      </button>

      {/* Reading Shelf Modal via Portal */}
      {isOpen &&
        createPortal(
          <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-amber-200/20 bg-[#1d1510] p-5 text-amber-50 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-amber-200/10 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-amber-400" />
                <div>
                  <h2 className="font-serif-book text-lg font-bold">Books I&apos;ve Read</h2>
                  <p className="text-xs text-amber-200/60">Select a book to view notes &amp; quotes</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {PORTFOLIO_DATA.books.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBook(b)}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition cursor-pointer ${
                    selectedBook.id === b.id
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-semibold'
                      : 'border-white/10 bg-white/5 text-stone-300 hover:bg-white/10'
                  }`}
                >
                  <span className="h-3 w-2 rounded-xs" style={{ backgroundColor: b.spineColor }} />
                  {b.title}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-amber-200/15 bg-black/30 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                    {selectedBook.genre} • {selectedBook.finishedYear}
                  </span>
                  <h3 className="mt-1.5 font-serif-book text-xl font-bold text-white">
                    {selectedBook.title}
                  </h3>
                  <p className="text-xs text-stone-400">by {selectedBook.author}</p>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-4 w-4 ${
                        idx < selectedBook.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-600'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="mt-3 text-sm text-stone-200 leading-relaxed">{selectedBook.takeaway}</p>

              <div className="mt-3 flex items-start gap-2 rounded-lg border-l-2 border-amber-400 bg-amber-500/10 p-2.5 text-xs italic text-amber-100">
                <Quote className="h-4 w-4 shrink-0 text-amber-400" />
                <span>&ldquo;{selectedBook.quote}&rdquo;</span>
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};
