import React from 'react';
import {
  AboutHelpPixelIcon,
  CalculatorPixelIcon,
  CalendarPixelIcon,
  CertificatesPixelIcon,
  ClockPixelIcon,
  ContactMailPixelIcon,
  GamesFolderPixelIcon,
  HighScoresPixelIcon,
  MinesweeperPixelIcon,
  MyComputerPixelIcon,
  MyProjectsPixelIcon,
  NotepadPixelIcon,
  PaintPixelIcon,
  PhotosPixelIcon,
  RecycleBinPixelIcon,
  ResumePdfPixelIcon,
  SettingsPixelIcon,
  SolitairePixelIcon,
  SPExplorerPixelIcon,
  SPTubePixelIcon,
  SudokuPixelIcon,
  TaskManagerPixelIcon,
  TerminalPixelIcon,
  TypingTestPixelIcon,
} from './pixelIcons';
import { SPExplorerApp } from './SPExplorerApp';
import { SPTubeApp } from './SPTubeApp';
import { MyProjectsApp } from './MyProjectsApp';
import { GamesFolderApp } from './games/GamesFolderApp';
import { SolitaireApp } from './games/SolitaireApp';
import { MinesweeperApp } from './games/MinesweeperApp';
import { SudokuApp } from './games/SudokuApp';
import { HighScoresApp } from './games/HighScoresApp';
import { NotepadApp } from './accessories/NotepadApp';
import { PaintApp } from './accessories/PaintApp';
import { TerminalApp } from './apps/TerminalApp';
import { CalculatorApp } from './apps/CalculatorApp';
import { ResumeViewerApp } from './apps/ResumeViewerApp';
import { CertificatesApp } from './apps/CertificatesApp';
import { SettingsApp } from './apps/SettingsApp';
import {
  AboutMeApp,
  CalendarApp,
  ClockApp,
  ContactApp,
  MyComputerApp,
  RecycleBinApp,
  TaskManagerApp,
  TypingTestApp,
} from './apps/MoreApps';
import type { OSWindowState } from './OSWindow';
import type { DisplaySettings } from '../../utils/osStorage';

export interface OSAppContext {
  crtEnabled: boolean;
  onToggleCrt: () => void;
  muted: boolean;
  onToggleMute: () => void;
  displaySettings: DisplaySettings;
  onChangeDisplaySettings: (next: DisplaySettings) => void;
  onTriggerScreensaver: () => void;
  onReplayBoot: () => void;
  isWindowVisible: boolean;
  onClickSound: () => void;
  onOpenApp: (appId: string) => void;
  onCloseWindow: () => void;
  onEndTask: (windowId: string) => void;
  openWindows: OSWindowState[];
  onOpenProjectInBrowser: (projectId: string) => void;
  onOpenDocument: (name: string, type: 'text' | 'image') => void;
  launchProjectRequest: { projectId: string; nonce: number } | null;
  launchDocRequest: { name: string; type: 'text' | 'image'; nonce: number } | null;
}

export interface OSAppDefinition {
  id: string;
  title: string;
  icon: React.ReactNode;
  desktopIcon: React.ReactNode;
  defaultSize: { width: number; height: number };
  showOnDesktop?: boolean;
  noPadding?: boolean;
  hideMenuBar?: boolean;
  component: React.FC<OSAppContext>;
}

export const OS_APPS: OSAppDefinition[] = [
  {
    id: 'projects',
    title: 'My Projects',
    icon: <MyProjectsPixelIcon size={16} />,
    desktopIcon: <MyProjectsPixelIcon size={32} />,
    defaultSize: { width: 540, height: 360 },
    showOnDesktop: true,
    noPadding: true,
    component: ({ onOpenProjectInBrowser, onOpenDocument, onOpenApp, onClickSound }) => (
      <MyProjectsApp
        initialFolder="projects"
        onOpenProjectInBrowser={onOpenProjectInBrowser}
        onOpenDocument={onOpenDocument}
        onOpenApp={onOpenApp}
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'documents',
    title: 'My Documents',
    icon: <NotepadPixelIcon size={16} />,
    desktopIcon: <NotepadPixelIcon size={32} />,
    defaultSize: { width: 540, height: 360 },
    showOnDesktop: false,
    noPadding: true,
    component: ({ onOpenProjectInBrowser, onOpenDocument, onOpenApp, onClickSound }) => (
      <MyProjectsApp
        initialFolder="documents"
        onOpenProjectInBrowser={onOpenProjectInBrowser}
        onOpenDocument={onOpenDocument}
        onOpenApp={onOpenApp}
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'photos',
    title: 'Photos',
    icon: <PhotosPixelIcon size={16} />,
    desktopIcon: <PhotosPixelIcon size={32} />,
    defaultSize: { width: 500, height: 330 },
    showOnDesktop: true,
    noPadding: true,
    component: ({ onOpenProjectInBrowser, onOpenDocument, onOpenApp, onClickSound }) => (
      <MyProjectsApp
        initialFolder="photos"
        onOpenProjectInBrowser={onOpenProjectInBrowser}
        onOpenDocument={onOpenDocument}
        onOpenApp={onOpenApp}
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'sp-explorer',
    title: 'SP Explorer',
    icon: <SPExplorerPixelIcon size={16} />,
    desktopIcon: <SPExplorerPixelIcon size={32} />,
    defaultSize: { width: 720, height: 480 },
    showOnDesktop: true,
    noPadding: true,
    component: ({ launchProjectRequest, onClickSound }) => (
      <SPExplorerApp
        launchProjectRequest={launchProjectRequest}
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'sptube',
    title: 'SPTube',
    icon: <SPTubePixelIcon size={16} />,
    desktopIcon: <SPTubePixelIcon size={32} />,
    defaultSize: { width: 680, height: 440 },
    showOnDesktop: true,
    noPadding: true,
    component: ({ isWindowVisible, onClickSound }) => (
      <SPTubeApp isVisible={isWindowVisible} onClickSound={onClickSound} />
    ),
  },
  {
    id: 'games',
    title: 'Games',
    icon: <GamesFolderPixelIcon size={16} />,
    desktopIcon: <GamesFolderPixelIcon size={32} />,
    defaultSize: { width: 460, height: 290 },
    showOnDesktop: true,
    noPadding: true,
    component: ({ onOpenApp, onClickSound }) => (
      <GamesFolderApp onOpenApp={onOpenApp} onClickSound={onClickSound} />
    ),
  },
  {
    id: 'resume-pdf',
    title: 'Resume.pdf',
    icon: <ResumePdfPixelIcon size={16} />,
    desktopIcon: <ResumePdfPixelIcon size={32} />,
    defaultSize: { width: 640, height: 480 },
    showOnDesktop: true,
    noPadding: true,
    component: ({ onClickSound }) => (
      <ResumeViewerApp onClickSound={onClickSound} />
    ),
  },
  {
    id: 'certificates',
    title: 'Certificates',
    icon: <CertificatesPixelIcon size={16} />,
    desktopIcon: <CertificatesPixelIcon size={32} />,
    defaultSize: { width: 560, height: 390 },
    showOnDesktop: true,
    noPadding: true,
    component: ({ onClickSound }) => (
      <CertificatesApp onClickSound={onClickSound} />
    ),
  },
  {
    id: 'recycle-bin',
    title: 'Recycle Bin',
    icon: <RecycleBinPixelIcon size={16} />,
    desktopIcon: <RecycleBinPixelIcon size={32} />,
    defaultSize: { width: 400, height: 280 },
    showOnDesktop: true,
    component: ({ onClickSound }) => (
      <RecycleBinApp onClickSound={onClickSound} />
    ),
  },
  {
    id: 'terminal',
    title: 'Terminal',
    icon: <TerminalPixelIcon size={16} />,
    desktopIcon: <TerminalPixelIcon size={32} />,
    defaultSize: { width: 620, height: 400 },
    showOnDesktop: false,
    noPadding: true,
    component: ({ onOpenApp, onOpenProjectInBrowser, onCloseWindow, onClickSound }) => (
      <TerminalApp
        onOpenApp={onOpenApp}
        onOpenProjectInBrowser={onOpenProjectInBrowser}
        onCloseWindow={onCloseWindow}
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'calculator',
    title: 'Calculator',
    icon: <CalculatorPixelIcon size={16} />,
    desktopIcon: <CalculatorPixelIcon size={32} />,
    defaultSize: { width: 400, height: 340 },
    showOnDesktop: false,
    noPadding: true,
    hideMenuBar: true,
    component: ({ isWindowVisible, onClickSound }) => (
      <CalculatorApp isVisible={isWindowVisible} onClickSound={onClickSound} />
    ),
  },
  {
    id: 'calendar',
    title: 'Calendar',
    icon: <CalendarPixelIcon size={16} />,
    desktopIcon: <CalendarPixelIcon size={32} />,
    defaultSize: { width: 480, height: 320 },
    showOnDesktop: false,
    component: ({ onClickSound }) => <CalendarApp onClickSound={onClickSound} />,
  },
  {
    id: 'clock',
    title: 'Clock',
    icon: <ClockPixelIcon size={16} />,
    desktopIcon: <ClockPixelIcon size={32} />,
    defaultSize: { width: 320, height: 300 },
    showOnDesktop: false,
    component: ({ onTriggerScreensaver, onClickSound }) => (
      <ClockApp
        onTestScreensaver={onTriggerScreensaver}
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'my-computer',
    title: 'My Computer',
    icon: <MyComputerPixelIcon size={16} />,
    desktopIcon: <MyComputerPixelIcon size={32} />,
    defaultSize: { width: 500, height: 330 },
    showOnDesktop: false,
    component: () => <MyComputerApp />,
  },
  {
    id: 'about-me',
    title: 'About Me',
    icon: <AboutHelpPixelIcon size={16} />,
    desktopIcon: <AboutHelpPixelIcon size={32} />,
    defaultSize: { width: 500, height: 350 },
    showOnDesktop: false,
    component: ({ onClickSound }) => <AboutMeApp onClickSound={onClickSound} />,
  },
  {
    id: 'task-manager',
    title: 'Task Manager',
    icon: <TaskManagerPixelIcon size={16} />,
    desktopIcon: <TaskManagerPixelIcon size={32} />,
    defaultSize: { width: 460, height: 360 },
    showOnDesktop: false,
    component: ({ openWindows, onEndTask, onClickSound }) => (
      <TaskManagerApp
        windows={openWindows}
        onEndTask={onEndTask}
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'typing-test',
    title: 'Typing Test',
    icon: <TypingTestPixelIcon size={16} />,
    desktopIcon: <TypingTestPixelIcon size={32} />,
    defaultSize: { width: 520, height: 330 },
    showOnDesktop: false,
    component: ({ onClickSound }) => (
      <TypingTestApp onClickSound={onClickSound} />
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    icon: <ContactMailPixelIcon size={16} />,
    desktopIcon: <ContactMailPixelIcon size={32} />,
    defaultSize: { width: 460, height: 350 },
    showOnDesktop: false,
    component: ({ onOpenApp, onClickSound }) => (
      <ContactApp
        onOpenResume={() => onOpenApp('resume-pdf')}
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'solitaire',
    title: 'Solitaire',
    icon: <SolitairePixelIcon size={16} />,
    desktopIcon: <SolitairePixelIcon size={32} />,
    defaultSize: { width: 600, height: 450 },
    showOnDesktop: false,
    noPadding: true,
    hideMenuBar: true,
    component: ({ isWindowVisible, onClickSound }) => (
      <SolitaireApp isVisible={isWindowVisible} onClickSound={onClickSound} />
    ),
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper',
    icon: <MinesweeperPixelIcon size={16} />,
    desktopIcon: <MinesweeperPixelIcon size={32} />,
    defaultSize: { width: 420, height: 360 },
    showOnDesktop: false,
    noPadding: true,
    hideMenuBar: true,
    component: ({ isWindowVisible, onClickSound }) => (
      <MinesweeperApp isVisible={isWindowVisible} onClickSound={onClickSound} />
    ),
  },
  {
    id: 'sudoku',
    title: 'Sudoku',
    icon: <SudokuPixelIcon size={16} />,
    desktopIcon: <SudokuPixelIcon size={32} />,
    defaultSize: { width: 540, height: 390 },
    showOnDesktop: false,
    noPadding: true,
    hideMenuBar: true,
    component: ({ isWindowVisible, onClickSound }) => (
      <SudokuApp isVisible={isWindowVisible} onClickSound={onClickSound} />
    ),
  },
  {
    id: 'high-scores',
    title: 'High Scores',
    icon: <HighScoresPixelIcon size={16} />,
    desktopIcon: <HighScoresPixelIcon size={32} />,
    defaultSize: { width: 520, height: 340 },
    showOnDesktop: false,
    component: ({ onClickSound }) => (
      <HighScoresApp onClickSound={onClickSound} />
    ),
  },
  {
    id: 'notepad',
    title: 'Notepad',
    icon: <NotepadPixelIcon size={16} />,
    desktopIcon: <NotepadPixelIcon size={32} />,
    defaultSize: { width: 520, height: 370 },
    showOnDesktop: false,
    noPadding: true,
    hideMenuBar: true,
    component: ({ launchDocRequest, onCloseWindow, onClickSound }) => (
      <NotepadApp
        launchFileName={
          launchDocRequest?.type === 'text' ? launchDocRequest : null
        }
        onCloseWindow={onCloseWindow}
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'paint',
    title: 'Paint',
    icon: <PaintPixelIcon size={16} />,
    desktopIcon: <PaintPixelIcon size={32} />,
    defaultSize: { width: 610, height: 460 },
    showOnDesktop: false,
    noPadding: true,
    hideMenuBar: true,
    component: ({ launchDocRequest, onClickSound }) => (
      <PaintApp
        launchFileName={
          launchDocRequest?.type === 'image' ? launchDocRequest : null
        }
        onClickSound={onClickSound}
      />
    ),
  },
  {
    id: 'properties',
    title: 'Settings',
    icon: <SettingsPixelIcon size={16} />,
    desktopIcon: <SettingsPixelIcon size={32} />,
    defaultSize: { width: 470, height: 370 },
    showOnDesktop: false,
    component: ({
      crtEnabled,
      onToggleCrt,
      muted,
      onToggleMute,
      displaySettings,
      onChangeDisplaySettings,
      onTriggerScreensaver,
      onReplayBoot,
      onClickSound,
    }) => (
      <SettingsApp
        crtEnabled={crtEnabled}
        onToggleCrt={onToggleCrt}
        muted={muted}
        onToggleMute={onToggleMute}
        displaySettings={displaySettings}
        onChangeDisplaySettings={onChangeDisplaySettings}
        onTriggerScreensaver={onTriggerScreensaver}
        onReplayBoot={onReplayBoot}
        onClickSound={onClickSound}
      />
    ),
  },
];

export const OS_APPS_BY_ID: Record<string, OSAppDefinition> = Object.fromEntries(
  OS_APPS.map((app) => [app.id, app])
);
