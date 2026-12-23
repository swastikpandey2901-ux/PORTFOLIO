import React, { useState } from 'react';
import {
  CertificatesPixelIcon,
  MyProjectsPixelIcon,
  NotepadPixelIcon,
  PaintPixelIcon,
  PhotosPixelIcon,
  SPExplorerPixelIcon,
} from './pixelIcons';
import { SP_PROJECTS } from './SPExplorerApp';
import { listDocuments } from '../../utils/osStorage';

type ExplorerFolder = 'projects' | 'documents' | 'photos';

interface MyProjectsAppProps {
  initialFolder?: ExplorerFolder;
  onOpenProjectInBrowser: (projectId: string) => void;
  onOpenDocument: (name: string, type: 'text' | 'image') => void;
  onOpenApp?: (appId: string) => void;
  onClickSound?: () => void;
}

const FOLDERS: Array<{
  id: ExplorerFolder;
  label: string;
  path: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'projects',
    label: 'My Projects',
    path: 'C:\\SP OS\\My Projects',
    icon: <MyProjectsPixelIcon size={16} />,
  },
  {
    id: 'documents',
    label: 'My Documents',
    path: 'C:\\SP OS\\My Documents',
    icon: <NotepadPixelIcon size={16} />,
  },
  {
    id: 'photos',
    label: 'Photos',
    path: 'C:\\SP OS\\Photos',
    icon: <PhotosPixelIcon size={16} />,
  },
];

const ROOM_PHOTOS = [
  { name: 'main.jpg', src: '/photos/main.jpg', label: 'Framed Portrait' },
  { name: 'photo1.jpeg', src: '/photos/photo1.jpeg', label: 'Polaroid 1' },
  { name: 'photo2.jpeg', src: '/photos/photo2.jpeg', label: 'Polaroid 2' },
  { name: 'photo3.jpeg', src: '/photos/photo3.jpeg', label: 'Polaroid 3' },
];

export const MyProjectsApp: React.FC<MyProjectsAppProps> = ({
  initialFolder = 'projects',
  onOpenProjectInBrowser,
  onOpenDocument,
  onOpenApp,
  onClickSound,
}) => {
  const [folder, setFolder] = useState<ExplorerFolder>(initialFolder);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [previewPhotoIdx, setPreviewPhotoIdx] = useState<number | null>(null);

  const activeFolderMeta = FOLDERS.find((f) => f.id === folder) ?? FOLDERS[0];
  const docs = folder === 'documents' ? listDocuments() : [];

  return (
    <div className="flex h-full flex-col bg-[#c0c0c0] text-black">
      {/* Address Path Bar */}
      <div className="flex items-center gap-1.5 border-b border-[#808080] px-1.5 py-1 text-[11px]">
        <span className="font-bold">Address:</span>
        <div className="win95-sunken flex-1 px-2 py-0.5 text-[11px] font-bold text-black">
          {activeFolderMeta.path}
        </div>
      </div>

      {/* Split Pane: Folder Tree (Left) + Folder Contents (Right) */}
      <div className="flex flex-1 gap-1.5 overflow-hidden p-1.5">
        {/* Left Folder Tree */}
        <div className="win95-sunken w-[148px] shrink-0 overflow-auto bg-white p-1.5">
          <p className="text-[11px] font-bold text-[#404040]">SP OS (C:)</p>
          <div className="mt-1 space-y-0.5 pl-2">
            {FOLDERS.map((f) => {
              const active = f.id === folder;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    setFolder(f.id);
                    setSelectedItemId(null);
                  }}
                  className={`flex w-full items-center gap-1.5 px-1.5 py-1 text-left text-[11px] ${
                    active
                      ? 'bg-[#000080] font-bold text-white'
                      : 'text-black hover:bg-[#dfdfdf]'
                  }`}
                >
                  {f.icon}
                  <span className="truncate">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Content Pane */}
        <div
          onClick={() => setSelectedItemId(null)}
          className="win95-sunken flex-1 overflow-auto bg-white p-3"
        >
          {folder === 'projects' && (
            <div>
              <p className="mb-2.5 text-[11px] text-[#404040]">
                Double-click or tap a project to launch it live in SP Explorer:
              </p>
              <div className="flex flex-wrap gap-4">
                {SP_PROJECTS.map((proj) => {
                  const selected = selectedItemId === proj.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClickSound?.();
                        setSelectedItemId(proj.id);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        onOpenProjectInBrowser(proj.id);
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onOpenProjectInBrowser(proj.id);
                      }}
                      className="flex w-[96px] flex-col items-center gap-1 p-1.5 text-center"
                    >
                      <div className={selected ? 'brightness-75 contrast-125' : ''}>
                        <SPExplorerPixelIcon size={32} />
                      </div>
                      <span
                        className={`px-1 text-[11px] font-bold ${
                          selected
                            ? 'bg-[#000080] text-white outline-1 outline-dotted outline-[#ffff00]'
                            : 'text-black'
                        }`}
                      >
                        {proj.name}
                      </span>
                      <span className="text-[10px] text-[#404040]">
                        Live App
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {folder === 'documents' && (
            <div>
              <p className="mb-2.5 text-[11px] text-[#404040]">
                Double-click or tap a file to open it in Notepad or Paint:
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClickSound?.();
                    setSelectedItemId('certificates-folder');
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onOpenApp?.('certificates');
                  }}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onOpenApp?.('certificates');
                  }}
                  className="flex w-[104px] flex-col items-center gap-1 p-1.5 text-center"
                >
                  <CertificatesPixelIcon size={32} />
                  <span
                    className={`px-1 text-[11px] font-bold ${
                      selectedItemId === 'certificates-folder'
                        ? 'bg-[#000080] text-white outline-1 outline-dotted outline-[#ffff00]'
                        : 'text-black'
                    }`}
                  >
                    Certificates
                  </span>
                  <span className="text-[10px] text-[#404040]">Folder</span>
                </button>
                {docs.map((doc) => {
                  const selected = selectedItemId === doc.name;
                  return (
                    <button
                      key={doc.name}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClickSound?.();
                        setSelectedItemId(doc.name);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        onOpenDocument(doc.name, doc.type);
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onOpenDocument(doc.name, doc.type);
                      }}
                      className="flex w-[104px] flex-col items-center gap-1 p-1.5 text-center"
                    >
                      <div className={selected ? 'brightness-75 contrast-125' : ''}>
                        {doc.type === 'image' ? (
                          <PaintPixelIcon size={32} />
                        ) : (
                          <NotepadPixelIcon size={32} />
                        )}
                      </div>
                      <span
                        className={`max-w-full truncate px-1 text-[11px] font-bold ${
                          selected
                            ? 'bg-[#000080] text-white outline-1 outline-dotted outline-[#ffff00]'
                            : 'text-black'
                        }`}
                      >
                        {doc.name}
                      </span>
                      <span className="text-[10px] text-[#404040]">
                        {doc.type === 'image' ? 'PNG Image' : 'Text File'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {folder === 'photos' && (
            <div>
              <p className="mb-2.5 text-[11px] text-[#404040]">
                Double-click or tap a photo to view it:
              </p>
              <div className="flex flex-wrap gap-4">
                {ROOM_PHOTOS.map((photo, idx) => {
                  const selected = selectedItemId === photo.name;
                  return (
                    <button
                      key={photo.name}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClickSound?.();
                        setSelectedItemId(photo.name);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        onClickSound?.();
                        setPreviewPhotoIdx(idx);
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onClickSound?.();
                        setPreviewPhotoIdx(idx);
                      }}
                      className="flex w-[104px] flex-col items-center gap-1 p-1.5 text-center"
                    >
                      <div
                        className={`h-[64px] w-[64px] overflow-hidden border border-black bg-[#ececec] ${
                          selected ? 'ring-2 ring-[#000080]' : ''
                        }`}
                      >
                        <img
                          src={photo.src}
                          alt={photo.label}
                          draggable={false}
                          className="h-full w-full object-cover object-[50%_18%]"
                        />
                      </div>
                      <span
                        className={`px-1 text-[11px] font-bold ${
                          selected
                            ? 'bg-[#000080] text-white outline-1 outline-dotted outline-[#ffff00]'
                            : 'text-black'
                        }`}
                      >
                        {photo.name}
                      </span>
                      <span className="text-[10px] text-[#404040]">
                        {photo.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Retro Photo Viewer Modal */}
      {previewPhotoIdx !== null && ROOM_PHOTOS[previewPhotoIdx] && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="win95-raised flex h-full w-full flex-col p-[3px]">
            <div className="flex h-[20px] items-center justify-between bg-[#000080] px-1.5 text-white">
              <span className="truncate text-[12px] font-bold">
                {ROOM_PHOTOS[previewPhotoIdx].name} — {ROOM_PHOTOS[previewPhotoIdx].label}
              </span>
              <button
                type="button"
                onClick={() => setPreviewPhotoIdx(null)}
                className="win95-btn px-1.5 text-[11px] font-bold leading-none"
              >
                ×
              </button>
            </div>
            <div className="flex items-center justify-between border-b border-[#808080] bg-[#c0c0c0] px-2 py-1 text-[11px]">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    setPreviewPhotoIdx((i) =>
                      i === null
                        ? 0
                        : (i - 1 + ROOM_PHOTOS.length) % ROOM_PHOTOS.length
                    );
                  }}
                  className="win95-btn px-2 py-0.5"
                >
                  &lt; Prev
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    setPreviewPhotoIdx((i) =>
                      i === null ? 0 : (i + 1) % ROOM_PHOTOS.length
                    );
                  }}
                  className="win95-btn px-2 py-0.5"
                >
                  Next &gt;
                </button>
              </div>
              <span className="font-bold">
                {previewPhotoIdx + 1} / {ROOM_PHOTOS.length}
              </span>
            </div>
            <div className="win95-sunken flex flex-1 items-center justify-center overflow-auto bg-[#202020] p-2">
              <img
                src={ROOM_PHOTOS[previewPhotoIdx].src}
                alt={ROOM_PHOTOS[previewPhotoIdx].label}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
