import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, ZoomIn, ZoomOut } from 'lucide-react';
import { CertificatesPixelIcon } from '../pixelIcons';

export interface CertificateItem {
  id: string;
  title: string;
  event: string;
  year: string;
  position: string;
  fileName: string; // e.g. /certificates/cert1.png or .pdf
  category: 'Winning' | 'Others';
}

const certUrl = (file: string) => encodeURI(`/album/certificate/${file}`);

// Easy-to-edit list of certificates (from public/album/certificate/)
export const CERTIFICATES_LIST: CertificateItem[] = [
  {
    id: 'cert-shark-tank',
    title: 'Winner — Shark Tank, JUET',
    event: 'Shark Tank, JUET',
    year: '2025',
    position: '1st Place',
    fileName: certUrl('winner shark tank.jpeg'),
    category: 'Winning',
  },
  {
    id: 'cert-speakathon',
    title: 'Winner — Speakathon',
    event: 'Speakathon, OIST Bhopal',
    year: '2025',
    position: '1st Place',
    fileName: certUrl('winner speakathon.jpeg'),
    category: 'Winning',
  },
  {
    id: 'cert-innovex',
    title: 'Runner-up — Innovex',
    event: 'Innovex',
    year: '2025',
    position: 'Runner-up',
    fileName: certUrl('runner up innovex.jpeg'),
    category: 'Winning',
  },
  {
    id: 'cert-extempore',
    title: 'Runner-up — Extempore',
    event: 'National Science Day',
    year: '2025',
    position: '2nd Place',
    fileName: certUrl('runner up extempore.jpeg'),
    category: 'Winning',
  },
  {
    id: 'cert-ppt-science',
    title: 'Runner-up — PPT Presentation',
    event: 'National Science Day',
    year: '2025',
    position: 'Runner-up',
    fileName: certUrl('runner up ppt science day.jpeg'),
    category: 'Winning',
  },
  {
    id: 'cert-merit',
    title: 'Certificate of Merit',
    event: 'OIST Bhopal',
    year: '2025',
    position: 'Merit',
    fileName: certUrl('certificate of merit.jpeg'),
    category: 'Others',
  },
  {
    id: 'cert-appreciation',
    title: 'Certificate of Appreciation',
    event: 'OIST Bhopal',
    year: '2025',
    position: 'Appreciation',
    fileName: certUrl('certificate of apreciation.jpeg'),
    category: 'Others',
  },
  {
    id: 'cert-hackathon',
    title: 'Hackathon Participation',
    event: 'Hackathon',
    year: '2025',
    position: 'Participant',
    fileName: certUrl('hachathon participation.jpeg'),
    category: 'Others',
  },
  {
    id: 'cert-mock-parliament',
    title: 'Mock Parliament',
    event: 'Mock Parliament',
    year: '2025',
    position: 'Participant',
    fileName: certUrl('mock parliament.jpeg'),
    category: 'Others',
  },
  {
    id: 'cert-inaugural',
    title: 'Inaugural Ceremony',
    event: 'OIST Bhopal',
    year: '2024',
    position: 'Organizer',
    fileName: certUrl('innaugral ceremony.jpeg'),
    category: 'Others',
  },
  {
    id: 'cert-inaugural-part',
    title: 'Inaugural Participation',
    event: 'OIST Bhopal',
    year: '2024',
    position: 'Participant',
    fileName: certUrl('particiaption innaugral.jpeg'),
    category: 'Others',
  },
];

export const CertificatesApp: React.FC<{ onClickSound?: () => void }> = ({
  onClickSound,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [fileAvailable, setFileAvailable] = useState<boolean>(false);

  const previewCert =
    previewIdx !== null ? CERTIFICATES_LIST[previewIdx] ?? null : null;

  useEffect(() => {
    if (!previewCert) return;
    let active = true;
    fetch(previewCert.fileName, { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const ct = res.headers.get('content-type') || '';
        setFileAvailable(res.ok && !ct.includes('text/html'));
      })
      .catch(() => {
        if (active) setFileAvailable(false);
      });
    return () => {
      active = false;
    };
  }, [previewCert]);

  const openPreview = (id: string) => {
    onClickSound?.();
    const idx = CERTIFICATES_LIST.findIndex((c) => c.id === id);
    if (idx >= 0) {
      setZoom(1);
      setFileAvailable(false);
      setPreviewIdx(idx);
    }
  };

  const groups: Array<'Winning' | 'Others'> = ['Winning', 'Others'];

  return (
    <div className="relative flex h-full flex-col bg-[#c0c0c0] text-black select-none">
      <div className="flex items-center gap-1.5 border-b border-[#808080] px-1.5 py-1 text-[11px]">
        <span className="font-bold">Address:</span>
        <div className="win95-sunken flex-1 px-2 py-0.5 font-bold">
          C:\SP OS\Certificates
        </div>
      </div>

      <div
        onClick={() => setSelectedId(null)}
        className="win95-sunken flex-1 overflow-auto bg-white p-3"
      >
        {groups.map((grp) => {
          const items = CERTIFICATES_LIST.filter((c) => c.category === grp);
          return (
            <div key={grp} className="mb-4">
              <h3 className="border-b border-[#c0c0c0] pb-1 text-[12px] font-bold text-[#000080]">
                {grp} ({items.length})
              </h3>
              <div className="mt-2 flex flex-wrap gap-4">
                {items.map((cert) => {
                  const selected = selectedId === cert.id;
                  return (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClickSound?.();
                        setSelectedId(cert.id);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        openPreview(cert.id);
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openPreview(cert.id);
                      }}
                      className="flex w-[112px] flex-col items-center gap-1 p-1.5 text-center"
                    >
                      <div className={selected ? 'brightness-75 contrast-125' : ''}>
                        <CertificatesPixelIcon size={32} />
                      </div>
                      <span
                        className={`px-1 text-[11px] font-bold ${
                          selected
                            ? 'bg-[#000080] text-white outline-1 outline-dotted outline-[#ffff00]'
                            : 'text-black'
                        }`}
                      >
                        {cert.title}
                      </span>
                      <span className="text-[10px] text-[#404040]">
                        {cert.position} • {cert.year}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Certificate Preview Modal */}
      {previewCert && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="win95-raised flex h-full w-full flex-col p-[3px]">
            <div className="flex h-[20px] items-center justify-between bg-[#000080] px-1.5 text-white">
              <span className="truncate text-[12px] font-bold">
                {previewCert.title} — {previewCert.event} ({previewCert.year})
              </span>
              <button
                type="button"
                onClick={() => setPreviewIdx(null)}
                className="win95-btn px-1.5 text-[11px] font-bold leading-none"
              >
                ×
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-[#808080] bg-[#c0c0c0] px-2 py-1 text-[11px]">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewIdx((i) =>
                      i === null
                        ? 0
                        : (i - 1 + CERTIFICATES_LIST.length) %
                          CERTIFICATES_LIST.length
                    )
                  }
                  className="win95-btn flex items-center gap-0.5 px-2 py-0.5"
                >
                  <ChevronLeft className="h-3 w-3" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewIdx((i) =>
                      i === null ? 0 : (i + 1) % CERTIFICATES_LIST.length
                    )
                  }
                  className="win95-btn flex items-center gap-0.5 px-2 py-0.5"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                  className="win95-btn px-1.5 py-0.5"
                >
                  <ZoomOut className="h-3 w-3" />
                </button>
                <span className="font-bold">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2, z + 0.25))}
                  className="win95-btn px-1.5 py-0.5"
                >
                  <ZoomIn className="h-3 w-3" />
                </button>
              </div>

              <a
                href={previewCert.fileName}
                download
                className="win95-btn inline-flex items-center gap-1 px-2 py-0.5 font-bold"
              >
                <Download className="h-3 w-3" />
                <span>Download</span>
              </a>
            </div>

            <div className="win95-sunken flex flex-1 items-center justify-center overflow-auto bg-[#808080] p-3">
              {!fileAvailable ? (
                <div className="win95-raised max-w-sm bg-white p-4 text-center">
                  <CertificatesPixelIcon size={32} />
                  <p className="mt-2 text-[13px] font-bold text-[#000080]">
                    {previewCert.title}
                  </p>
                  <p className="mt-1 text-[11px] text-[#404040]">
                    {previewCert.event} • {previewCert.year} • {previewCert.position}
                  </p>
                  <p className="mt-2 text-[11px] text-[#808080]">
                    Certificate file not found at{' '}
                    <code>public{previewCert.fileName}</code>.
                  </p>
                </div>
              ) : previewCert.fileName.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={previewCert.fileName}
                  title={previewCert.title}
                  className="h-full w-full border-0 bg-white"
                />
              ) : (
                <img
                  src={previewCert.fileName}
                  alt={previewCert.title}
                  style={{ transform: `scale(${zoom})` }}
                  className="max-h-full max-w-full object-contain transition-transform"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
