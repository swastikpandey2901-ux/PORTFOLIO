import React, { useEffect, useState } from 'react';
import { Download, ZoomIn, ZoomOut } from 'lucide-react';
import { SP_OS_DATA } from '../../../data/spOsData';
import { ResumePdfPixelIcon } from '../pixelIcons';

export const ResumeViewerApp: React.FC<{ onClickSound?: () => void }> = ({
  onClickSound,
}) => {
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [fileExists, setFileExists] = useState<boolean | null>(null);

  const pdfUrl = SP_OS_DATA.owner.resumeFile;

  useEffect(() => {
    let active = true;
    fetch(pdfUrl, { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const ct = res.headers.get('content-type') || '';
        setFileExists(res.ok && !ct.includes('text/html'));
      })
      .catch(() => {
        if (active) setFileExists(false);
      });
    return () => {
      active = false;
    };
  }, [pdfUrl]);

  const handleDownload = () => {
    onClickSound?.();
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = 'Swastik_Pandey_Resume_final.pdf';
    a.click();
  };

  return (
    <div className="flex h-full flex-col bg-[#c0c0c0] text-black select-none">
      {/* Retro PDF Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-[#808080] px-2 py-1 text-[11px]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              setZoom((z) => Math.max(50, z - 15));
            }}
            className="win95-btn flex items-center gap-1 px-2 py-0.5"
          >
            <ZoomOut className="h-3 w-3" />
            <span>-</span>
          </button>
          <span className="win95-sunken-grey px-2 py-0.5 font-bold">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              setZoom((z) => Math.min(200, z + 15));
            }}
            className="win95-btn flex items-center gap-1 px-2 py-0.5"
          >
            <ZoomIn className="h-3 w-3" />
            <span>+</span>
          </button>

          <div className="mx-1 h-4 w-px bg-[#808080]" />

          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              setPage((p) => Math.max(1, p - 1));
            }}
            className="win95-btn px-2 py-0.5"
          >
            Prev
          </button>
          <span className="px-1 font-bold">Page {page}</span>
          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              setPage((p) => p + 1);
            }}
            className="win95-btn px-2 py-0.5"
          >
            Next
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="win95-btn flex items-center gap-1 px-2.5 py-0.5 font-bold text-[#000080]"
        >
          <Download className="h-3 w-3" />
          <span>Download</span>
        </button>
      </div>

      {/* Viewer Body */}
      <div className="win95-sunken flex-1 overflow-auto bg-[#808080] p-2">
        {fileExists === false ? (
          <div className="flex h-full flex-col items-center justify-center bg-white p-6 text-center">
            <ResumePdfPixelIcon size={32} />
            <h3 className="mt-2 text-[14px] font-bold text-[#000080]">
              Swastik_Pandey_Resume_final.pdf
            </h3>
            <p className="mt-1 max-w-sm text-[12px] text-[#404040]">
              Place your PDF at{' '}
              <code className="bg-[#ececec] px-1">
                public/Swastik_Pandey_Resume_final.pdf
              </code>{' '}
              to preview it here.
            </p>
            <button
              type="button"
              onClick={handleDownload}
              className="win95-btn mt-3 flex items-center gap-1.5 px-3 py-1 text-[12px] font-bold"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        ) : (
          <iframe
            src={`${pdfUrl}#page=${page}&zoom=${zoom}`}
            title="Swastik Pandey Resume PDF"
            className="h-full w-full border-0 bg-white"
          />
        )}
      </div>
    </div>
  );
};
