import React from 'react';

interface IconProps {
  size?: number;
}

/** Original SP OS geometric pixel-art emblem (no Microsoft/Windows logos) */
export const SPLogoPixelIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="1" y="1" width="14" height="14" fill="#000080" />
    <rect x="1" y="1" width="14" height="1" fill="#ffffff" />
    <rect x="1" y="1" width="1" height="14" fill="#ffffff" />
    <rect x="14" y="1" width="1" height="14" fill="#404040" />
    <rect x="1" y="14" width="14" height="1" fill="#404040" />
    {/* Pixel "S" */}
    <rect x="3" y="4" width="4" height="1" fill="#ffff00" />
    <rect x="3" y="5" width="1" height="2" fill="#ffff00" />
    <rect x="3" y="7" width="4" height="1" fill="#ffff00" />
    <rect x="6" y="8" width="1" height="2" fill="#ffff00" />
    <rect x="3" y="10" width="4" height="1" fill="#ffff00" />
    {/* Pixel "P" */}
    <rect x="9" y="4" width="4" height="1" fill="#00ffff" />
    <rect x="9" y="5" width="1" height="6" fill="#00ffff" />
    <rect x="12" y="5" width="1" height="2" fill="#00ffff" />
    <rect x="10" y="7" width="3" height="1" fill="#00ffff" />
  </svg>
);

export const MyProjectsPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Folder tab */}
    <rect x="3" y="6" width="10" height="3" fill="#d4a017" />
    <rect x="3" y="6" width="10" height="1" fill="#ffe680" />
    {/* Folder back */}
    <rect x="2" y="9" width="28" height="18" fill="#c28e0e" />
    {/* Crisp paper sticking out */}
    <rect x="6" y="8" width="18" height="5" fill="#ffffff" />
    <rect x="8" y="10" width="10" height="1" fill="#000080" />
    {/* Folder front */}
    <rect x="2" y="12" width="28" height="15" fill="#f5c542" />
    <rect x="2" y="12" width="28" height="1" fill="#fff099" />
    <rect x="2" y="12" width="1" height="15" fill="#fff099" />
    <rect x="29" y="12" width="1" height="15" fill="#6b4e00" />
    <rect x="2" y="26" width="28" height="1" fill="#6b4e00" />
    {/* Small teal badge */}
    <rect x="18" y="18" width="8" height="5" fill="#008080" />
    <rect x="19" y="19" width="6" height="3" fill="#00ffff" />
  </svg>
);

export const ResumePixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Page shadow */}
    <rect x="7" y="4" width="19" height="25" fill="#404040" />
    {/* Main page */}
    <rect x="6" y="3" width="18" height="25" fill="#ffffff" />
    <rect x="6" y="3" width="14" height="1" fill="#000000" />
    <rect x="6" y="3" width="1" height="25" fill="#000000" />
    <rect x="6" y="27" width="18" height="1" fill="#000000" />
    <rect x="23" y="7" width="1" height="21" fill="#000000" />
    {/* Folded corner */}
    <rect x="20" y="3" width="4" height="4" fill="#c0c0c0" />
    <rect x="20" y="3" width="1" height="4" fill="#000000" />
    <rect x="20" y="7" width="4" height="1" fill="#000000" />
    {/* Header & lines */}
    <rect x="9" y="7" width="8" height="2" fill="#000080" />
    <rect x="9" y="11" width="11" height="1" fill="#808080" />
    <rect x="9" y="14" width="11" height="1" fill="#808080" />
    <rect x="9" y="17" width="9" height="1" fill="#808080" />
    <rect x="9" y="20" width="11" height="1" fill="#808080" />
    <rect x="9" y="23" width="7" height="1" fill="#008080" />
  </svg>
);

export const PhotosPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Polaroid/photo frame */}
    <rect x="4" y="4" width="24" height="24" fill="#000000" />
    <rect x="5" y="5" width="22" height="22" fill="#ffffff" />
    {/* Landscape inside */}
    <rect x="7" y="7" width="18" height="14" fill="#3399ff" />
    <rect x="20" y="9" width="3" height="3" fill="#ffff00" />
    {/* Mountains */}
    <rect x="7" y="16" width="18" height="5" fill="#008000" />
    <rect x="9" y="14" width="6" height="2" fill="#006600" />
    <rect x="16" y="15" width="7" height="2" fill="#006600" />
    {/* Bottom label stripe */}
    <rect x="9" y="23" width="10" height="2" fill="#808080" />
  </svg>
);

export const SPExplorerPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Pixel globe */}
    <rect x="9" y="4" width="14" height="24" fill="#0066cc" />
    <rect x="6" y="7" width="20" height="18" fill="#0066cc" />
    <rect x="4" y="10" width="24" height="12" fill="#0066cc" />
    {/* Landmasses */}
    <rect x="8" y="8" width="6" height="6" fill="#33cc66" />
    <rect x="16" y="12" width="7" height="8" fill="#33cc66" />
    <rect x="9" y="18" width="5" height="5" fill="#33cc66" />
    {/* Compass / orbital ring */}
    <rect x="4" y="15" width="24" height="2" fill="#ffcc00" />
    <rect x="15" y="3" width="2" height="26" fill="#ffffff" fillOpacity="0.4" />
    {/* Outline highlights */}
    <rect x="9" y="4" width="14" height="1" fill="#99ddff" />
    <rect x="9" y="27" width="14" height="1" fill="#002266" />
  </svg>
);

export const SPTubePixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Retro TV / video player box */}
    <rect x="3" y="6" width="26" height="20" fill="#000000" />
    <rect x="4" y="7" width="24" height="18" fill="#cc0000" />
    <rect x="4" y="7" width="24" height="1" fill="#ff6666" />
    <rect x="4" y="7" width="1" height="18" fill="#ff6666" />
    {/* White play triangle */}
    <rect x="13" y="11" width="2" height="10" fill="#ffffff" />
    <rect x="15" y="12" width="2" height="8" fill="#ffffff" />
    <rect x="17" y="13" width="2" height="6" fill="#ffffff" />
    <rect x="19" y="15" width="2" height="2" fill="#ffffff" />
  </svg>
);

export const RecycleBinPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Lid */}
    <rect x="12" y="4" width="8" height="2" fill="#808080" />
    <rect x="6" y="6" width="20" height="3" fill="#c0c0c0" />
    <rect x="6" y="6" width="20" height="1" fill="#ffffff" />
    <rect x="6" y="8" width="20" height="1" fill="#404040" />
    {/* Bin body */}
    <rect x="8" y="9" width="16" height="18" fill="#a0a0a0" />
    <rect x="8" y="9" width="1" height="18" fill="#ffffff" />
    <rect x="23" y="9" width="1" height="18" fill="#404040" />
    <rect x="8" y="26" width="16" height="1" fill="#404040" />
    {/* Ribs */}
    <rect x="11" y="11" width="2" height="13" fill="#606060" />
    <rect x="15" y="11" width="2" height="13" fill="#606060" />
    <rect x="19" y="11" width="2" height="13" fill="#606060" />
  </svg>
);

export const SettingsPixelIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="6" y="2" width="4" height="12" fill="#808080" />
    <rect x="2" y="6" width="12" height="4" fill="#808080" />
    <rect x="4" y="4" width="8" height="8" fill="#c0c0c0" />
    <rect x="6" y="6" width="4" height="4" fill="#008080" />
  </svg>
);

/** Original Games folder pixel icon */
export const GamesFolderPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="3" y="6" width="10" height="3" fill="#008080" />
    <rect x="2" y="9" width="28" height="18" fill="#006666" />
    <rect x="2" y="12" width="28" height="15" fill="#00a0a0" />
    <rect x="2" y="12" width="28" height="1" fill="#66ffff" />
    <rect x="2" y="26" width="28" height="1" fill="#004040" />
    {/* Mini pixel controller */}
    <rect x="8" y="16" width="16" height="7" fill="#202020" />
    <rect x="10" y="18" width="4" height="1" fill="#ffffff" />
    <rect x="11" y="17" width="2" height="3" fill="#ffffff" />
    <rect x="19" y="17" width="2" height="2" fill="#ff3333" />
    <rect x="21" y="19" width="2" height="2" fill="#ffff00" />
  </svg>
);

/** Original Accessories folder pixel icon */
export const AccessoriesPixelIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="4" width="12" height="10" fill="#804000" />
    <rect x="3" y="5" width="10" height="8" fill="#c08040" />
    <rect x="6" y="2" width="4" height="2" fill="#404040" />
    <rect x="6" y="7" width="4" height="2" fill="#ffff00" />
  </svg>
);

/** Original Solitaire card pixel icon (no MS card backs) */
export const SolitairePixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Back teal card */}
    <rect x="4" y="4" width="16" height="22" fill="#000000" />
    <rect x="5" y="5" width="14" height="20" fill="#ffffff" />
    <rect x="7" y="7" width="10" height="16" fill="#008080" />
    <rect x="9" y="9" width="6" height="12" fill="#00cccc" />
    {/* Front SP card */}
    <rect x="12" y="7" width="16" height="22" fill="#000000" />
    <rect x="13" y="8" width="14" height="20" fill="#ffffff" />
    {/* Red diamond */}
    <rect x="19" y="13" width="2" height="2" fill="#cc0000" />
    <rect x="17" y="15" width="6" height="4" fill="#cc0000" />
    <rect x="19" y="19" width="2" height="2" fill="#cc0000" />
    <rect x="15" y="10" width="2" height="2" fill="#cc0000" />
  </svg>
);

/** Original Minesweeper pixel icon */
export const MinesweeperPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Raised tile */}
    <rect x="3" y="3" width="26" height="26" fill="#c0c0c0" />
    <rect x="3" y="3" width="26" height="2" fill="#ffffff" />
    <rect x="3" y="3" width="2" height="26" fill="#ffffff" />
    <rect x="27" y="3" width="2" height="26" fill="#808080" />
    <rect x="3" y="27" width="26" height="2" fill="#808080" />
    {/* Spikes */}
    <rect x="15" y="6" width="2" height="20" fill="#000000" />
    <rect x="6" y="15" width="20" height="2" fill="#000000" />
    <rect x="9" y="9" width="14" height="14" fill="#000000" />
    <rect x="11" y="11" width="10" height="10" fill="#202020" />
    {/* Specular highlight */}
    <rect x="12" y="12" width="3" height="3" fill="#ffffff" />
    {/* Small red flag corner */}
    <rect x="20" y="7" width="5" height="4" fill="#ff0000" />
    <rect x="19" y="7" width="1" height="8" fill="#000000" />
  </svg>
);

/** Original Sudoku 3x3 pixel icon */
export const SudokuPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="4" y="4" width="24" height="24" fill="#000000" />
    <rect x="5" y="5" width="22" height="22" fill="#ffffff" />
    <rect x="12" y="5" width="1" height="22" fill="#000080" />
    <rect x="19" y="5" width="1" height="22" fill="#000080" />
    <rect x="5" y="12" width="22" height="1" fill="#000080" />
    <rect x="5" y="19" width="22" height="1" fill="#000080" />
    <rect x="7" y="7" width="3" height="3" fill="#000080" />
    <rect x="14" y="14" width="4" height="4" fill="#008080" />
    <rect x="22" y="21" width="3" height="4" fill="#cc0000" />
  </svg>
);

/** Original Notepad pixel icon */
export const NotepadPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="6" y="4" width="20" height="24" fill="#000000" />
    <rect x="7" y="5" width="18" height="22" fill="#ffffcc" />
    <rect x="7" y="5" width="18" height="4" fill="#008080" />
    <rect x="9" y="12" width="12" height="1" fill="#000080" />
    <rect x="9" y="15" width="14" height="1" fill="#808080" />
    <rect x="9" y="18" width="10" height="1" fill="#808080" />
    <rect x="9" y="21" width="13" height="1" fill="#808080" />
  </svg>
);

/** Original Paint palette pixel icon */
export const PaintPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="5" y="6" width="22" height="18" fill="#000000" />
    <rect x="6" y="7" width="20" height="16" fill="#e6d2aa" />
    <rect x="8" y="9" width="4" height="4" fill="#ff0000" />
    <rect x="14" y="9" width="4" height="4" fill="#00aa00" />
    <rect x="20" y="10" width="4" height="4" fill="#0000ff" />
    <rect x="9" y="15" width="4" height="4" fill="#ffff00" />
    <rect x="16" y="17" width="3" height="3" fill="#000000" />
    {/* Brush */}
    <rect x="18" y="14" width="10" height="2" fill="#804000" />
    <rect x="26" y="12" width="3" height="4" fill="#c0c0c0" />
  </svg>
);

/** Original High Scores trophy pixel icon */
export const HighScoresPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="9" y="5" width="14" height="11" fill="#ffcc00" />
    <rect x="6" y="7" width="3" height="6" fill="#cc9900" />
    <rect x="23" y="7" width="3" height="6" fill="#cc9900" />
    <rect x="14" y="16" width="4" height="5" fill="#cc9900" />
    <rect x="10" y="21" width="12" height="5" fill="#804000" />
    <rect x="11" y="7" width="3" height="5" fill="#ffff99" />
  </svg>
);

export const TerminalPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="5" width="26" height="22" fill="#000000" />
    <rect x="4" y="6" width="24" height="4" fill="#000080" />
    <rect x="5" y="11" width="22" height="15" fill="#081408" />
    <rect x="7" y="14" width="2" height="2" fill="#33ff33" />
    <rect x="9" y="16" width="2" height="2" fill="#33ff33" />
    <rect x="7" y="18" width="2" height="2" fill="#33ff33" />
    <rect x="13" y="18" width="6" height="2" fill="#33ff33" />
  </svg>
);

export const CalculatorPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="6" y="3" width="20" height="26" fill="#000000" />
    <rect x="7" y="4" width="18" height="24" fill="#c0c0c0" />
    <rect x="9" y="6" width="14" height="5" fill="#004040" />
    <rect x="9" y="13" width="3" height="3" fill="#000080" />
    <rect x="14" y="13" width="3" height="3" fill="#000080" />
    <rect x="19" y="13" width="4" height="3" fill="#cc0000" />
    <rect x="9" y="18" width="3" height="3" fill="#ffffff" />
    <rect x="14" y="18" width="3" height="3" fill="#ffffff" />
    <rect x="19" y="18" width="4" height="3" fill="#808080" />
    <rect x="9" y="23" width="8" height="3" fill="#ffffff" />
    <rect x="19" y="23" width="4" height="3" fill="#000080" />
  </svg>
);

export const ResumePdfPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="6" y="3" width="19" height="26" fill="#000000" />
    <rect x="7" y="4" width="17" height="24" fill="#ffffff" />
    <rect x="7" y="4" width="17" height="7" fill="#cc0000" />
    <rect x="10" y="6" width="11" height="3" fill="#ffffff" />
    <rect x="10" y="14" width="11" height="1" fill="#404040" />
    <rect x="10" y="17" width="11" height="1" fill="#404040" />
    <rect x="10" y="20" width="8" height="1" fill="#404040" />
    <rect x="10" y="23" width="10" height="2" fill="#000080" />
  </svg>
);

export const CertificatesPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="6" width="26" height="19" fill="#000000" />
    <rect x="4" y="7" width="24" height="17" fill="#fff8dc" />
    <rect x="6" y="9" width="20" height="13" fill="none" stroke="#b8860b" strokeWidth="1" />
    <rect x="8" y="11" width="12" height="2" fill="#000080" />
    <rect x="8" y="15" width="10" height="1" fill="#808080" />
    <rect x="20" y="15" width="5" height="5" fill="#ffcc00" />
    <rect x="21" y="20" width="1" height="7" fill="#cc0000" />
    <rect x="23" y="20" width="1" height="7" fill="#cc0000" />
  </svg>
);

export const CalendarPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="5" y="5" width="22" height="22" fill="#000000" />
    <rect x="6" y="6" width="20" height="20" fill="#ffffff" />
    <rect x="6" y="6" width="20" height="5" fill="#cc0000" />
    <rect x="9" y="14" width="3" height="3" fill="#000080" />
    <rect x="14" y="14" width="3" height="3" fill="#808080" />
    <rect x="19" y="14" width="3" height="3" fill="#808080" />
    <rect x="9" y="19" width="3" height="3" fill="#808080" />
    <rect x="14" y="19" width="3" height="3" fill="#008080" />
  </svg>
);

export const ClockPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="7" y="5" width="18" height="22" fill="#000000" />
    <rect x="5" y="7" width="22" height="18" fill="#000000" />
    <rect x="7" y="7" width="18" height="18" fill="#ffffff" />
    <rect x="15" y="9" width="2" height="8" fill="#000080" />
    <rect x="15" y="15" width="6" height="2" fill="#cc0000" />
  </svg>
);

export const MyComputerPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="5" y="4" width="22" height="17" fill="#000000" />
    <rect x="6" y="5" width="20" height="15" fill="#c0c0c0" />
    <rect x="8" y="7" width="16" height="11" fill="#008080" />
    <rect x="13" y="21" width="6" height="3" fill="#808080" />
    <rect x="8" y="24" width="16" height="4" fill="#c0c0c0" />
    <rect x="8" y="24" width="16" height="1" fill="#ffffff" />
  </svg>
);

export const AboutHelpPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="5" y="4" width="22" height="24" fill="#000000" />
    <rect x="6" y="5" width="20" height="22" fill="#000080" />
    <rect x="13" y="8" width="6" height="2" fill="#ffff00" />
    <rect x="17" y="10" width="2" height="4" fill="#ffff00" />
    <rect x="14" y="14" width="3" height="4" fill="#ffff00" />
    <rect x="14" y="20" width="3" height="3" fill="#ffff00" />
  </svg>
);

export const TaskManagerPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="4" y="5" width="24" height="22" fill="#000000" />
    <rect x="5" y="6" width="22" height="20" fill="#002200" />
    <rect x="7" y="18" width="3" height="6" fill="#00ff00" />
    <rect x="12" y="13" width="3" height="11" fill="#00ff00" />
    <rect x="17" y="15" width="3" height="9" fill="#00ff00" />
    <rect x="22" y="9" width="3" height="15" fill="#00ff00" />
  </svg>
);

export const TypingTestPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="9" width="26" height="14" fill="#000000" />
    <rect x="4" y="10" width="24" height="12" fill="#c0c0c0" />
    <rect x="6" y="12" width="3" height="3" fill="#ffffff" />
    <rect x="11" y="12" width="3" height="3" fill="#ffffff" />
    <rect x="16" y="12" width="3" height="3" fill="#ffffff" />
    <rect x="21" y="12" width="5" height="3" fill="#ffffff" />
    <rect x="8" y="17" width="14" height="3" fill="#ffffff" />
  </svg>
);

export const ContactMailPixelIcon: React.FC<IconProps> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="4" y="7" width="24" height="18" fill="#000000" />
    <rect x="5" y="8" width="22" height="16" fill="#ffffff" />
    <rect x="6" y="9" width="2" height="2" fill="#000080" />
    <rect x="24" y="9" width="2" height="2" fill="#000080" />
    <rect x="8" y="11" width="2" height="2" fill="#000080" />
    <rect x="22" y="11" width="2" height="2" fill="#000080" />
    <rect x="10" y="13" width="12" height="2" fill="#000080" />
  </svg>
);
