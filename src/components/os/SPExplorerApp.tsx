import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Globe, Home, RefreshCw, RotateCcw, RotateCw, Square, X } from 'lucide-react';
import { SPExplorerPixelIcon } from './pixelIcons';

export interface ProjectEntry {
  id: string;
  name: string;
  url: string;
  description: string;
  impactBadge: string;
  githubUrl: string;
}

// Easy-to-edit list of live projects
export const SP_PROJECTS: ProjectEntry[] = [
  {
    id: 'mudra',
    name: 'Mudra',
    url: 'https://mudra-new.vercel.app/',
    description:
      'A platform that teaches students how the stock market works and how to save and invest their funds.',
    impactBadge: 'Used by 137 students over 7 days',
    githubUrl: '',
  },
  {
    id: 'rangpreet',
    name: 'RANGpreet',
    url: 'https://rangpreett.netlify.app/',
    description:
      'Marketplace for authentic Madhya Pradesh artisans and handicrafts, with Kala Mandi, Diwar-e-Kala and Zid-e-Dil sections.',
    impactBadge: '',
    githubUrl: '',
  },
];

const HOME_URL = 'sp://home';
const GITHUB_PROFILE_URL = 'https://github.com/swastikpandey2901-ux';
const LINKEDIN_PROFILE_URL = 'https://www.linkedin.com/in/swastikpandey2901';

// Hosts known to send CSP frame-ancestors 'none' / X-Frame-Options: DENY
const BLOCKED_EMBED_HOSTS = new Set(['github.com', 'www.github.com']);

function isKnownBlockedHost(url: string): boolean {
  try {
    return BLOCKED_EMBED_HOSTS.has(new URL(url).hostname.toLowerCase());
  } catch {
    return false;
  }
}

interface BrowserTab {
  id: string;
  title: string;
  history: string[];
  historyIndex: number;
  status: 'idle' | 'loading' | 'done' | 'blocked';
  reloadNonce: number;
}

interface SPExplorerAppProps {
  launchProjectRequest?: { projectId: string; nonce: number } | null;
  onClickSound?: () => void;
}

function getTitleForUrl(url: string): string {
  if (url === HOME_URL) return 'SP Home';
  const proj = SP_PROJECTS.find((p) => p.url === url);
  if (proj) return proj.name;
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function getProjectByUrl(url: string): ProjectEntry | undefined {
  return SP_PROJECTS.find((p) => p.url === url);
}

export const SPExplorerApp: React.FC<SPExplorerAppProps> = ({
  launchProjectRequest,
  onClickSound,
}) => {
  const [tabs, setTabs] = useState<BrowserTab[]>([
    {
      id: 'tab-home',
      title: 'SP Home',
      history: [HOME_URL],
      historyIndex: 0,
      status: 'done',
      reloadNonce: 0,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-home');
  const [addressInput, setAddressInput] = useState<string>(HOME_URL);

  const timeoutMapRef = useRef<Record<string, number>>({});
  const lastLaunchNonceRef = useRef<number>(0);

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const currentUrl = activeTab
    ? activeTab.history[activeTab.historyIndex] ?? HOME_URL
    : HOME_URL;
  const activeProject = getProjectByUrl(currentUrl);

  const clearTabTimeout = useCallback((tabId: string) => {
    const tId = timeoutMapRef.current[tabId];
    if (tId) {
      window.clearTimeout(tId);
      delete timeoutMapRef.current[tabId];
    }
  }, []);

  const startLoadTimer = useCallback(
    (tabId: string, url: string) => {
      clearTabTimeout(tabId);
      if (url === HOME_URL) return;
      timeoutMapRef.current[tabId] = window.setTimeout(() => {
        setTabs((prev) =>
          prev.map((t) =>
            t.id === tabId && t.status === 'loading'
              ? { ...t, status: 'blocked' }
              : t
          )
        );
      }, 6000);
    },
    [clearTabTimeout]
  );

  useEffect(() => {
    return () => {
      Object.values(timeoutMapRef.current).forEach((id) =>
        window.clearTimeout(id)
      );
    };
  }, []);

  // Sync address bar when switching tabs or navigating
  useEffect(() => {
    setAddressInput(currentUrl);
  }, [currentUrl]);

  const navigateTab = useCallback(
    (tabId: string, rawUrl: string) => {
      const url = rawUrl.trim() || HOME_URL;
      const isHome = url === HOME_URL;
      const knownBlocked = !isHome && isKnownBlockedHost(url);
      setTabs((prev) =>
        prev.map((t) => {
          if (t.id !== tabId) return t;
          const nextHistory = t.history.slice(0, t.historyIndex + 1);
          nextHistory.push(url);
          return {
            ...t,
            title: getTitleForUrl(url),
            history: nextHistory,
            historyIndex: nextHistory.length - 1,
            status: isHome ? 'done' : knownBlocked ? 'blocked' : 'loading',
            reloadNonce: t.reloadNonce + 1,
          };
        })
      );
      if (isHome || knownBlocked) {
        clearTabTimeout(tabId);
      } else {
        startLoadTimer(tabId, url);
      }
    },
    [clearTabTimeout, startLoadTimer]
  );

  const openOrSwitchToUrl = useCallback(
    (url: string) => {
      onClickSound?.();
      const existing = tabs.find(
        (t) => t.history[t.historyIndex] === url
      );
      if (existing) {
        setActiveTabId(existing.id);
        return;
      }
      const newId = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const isHome = url === HOME_URL;
      const knownBlocked = !isHome && isKnownBlockedHost(url);
      const newTab: BrowserTab = {
        id: newId,
        title: getTitleForUrl(url),
        history: [url],
        historyIndex: 0,
        status: isHome ? 'done' : knownBlocked ? 'blocked' : 'loading',
        reloadNonce: 0,
      };
      setTabs((prev) => [...prev, newTab]);
      setActiveTabId(newId);
      if (!isHome && !knownBlocked) {
        startLoadTimer(newId, url);
      }
    },
    [onClickSound, startLoadTimer, tabs]
  );

  // Handle cross-app launch from My Projects folder
  useEffect(() => {
    if (
      !launchProjectRequest ||
      launchProjectRequest.nonce === lastLaunchNonceRef.current
    ) {
      return;
    }
    lastLaunchNonceRef.current = launchProjectRequest.nonce;
    const proj = SP_PROJECTS.find((p) => p.id === launchProjectRequest.projectId);
    if (proj) {
      openOrSwitchToUrl(proj.url);
    }
  }, [launchProjectRequest, openOrSwitchToUrl]);

  const closeTab = (tabId: string) => {
    onClickSound?.();
    clearTabTimeout(tabId);
    setTabs((prev) => {
      if (prev.length <= 1) {
        // Reset last tab to SP Home
        return [
          {
            id: 'tab-home',
            title: 'SP Home',
            history: [HOME_URL],
            historyIndex: 0,
            status: 'done',
            reloadNonce: 0,
          },
        ];
      }
      const idx = prev.findIndex((t) => t.id === tabId);
      const next = prev.filter((t) => t.id !== tabId);
      if (activeTabId === tabId) {
        const fallback = next[Math.max(0, idx - 1)] ?? next[0];
        setActiveTabId(fallback.id);
      }
      return next;
    });
  };

  const handleBack = () => {
    if (!activeTab || activeTab.historyIndex <= 0) return;
    onClickSound?.();
    const nextIdx = activeTab.historyIndex - 1;
    const targetUrl = activeTab.history[nextIdx];
    const isHome = targetUrl === HOME_URL;
    const knownBlocked = !isHome && isKnownBlockedHost(targetUrl);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? {
              ...t,
              historyIndex: nextIdx,
              title: getTitleForUrl(targetUrl),
              status: isHome ? 'done' : knownBlocked ? 'blocked' : 'loading',
              reloadNonce: t.reloadNonce + 1,
            }
          : t
      )
    );
    if (isHome || knownBlocked) clearTabTimeout(activeTab.id);
    else startLoadTimer(activeTab.id, targetUrl);
  };

  const handleForward = () => {
    if (!activeTab || activeTab.historyIndex >= activeTab.history.length - 1) {
      return;
    }
    onClickSound?.();
    const nextIdx = activeTab.historyIndex + 1;
    const targetUrl = activeTab.history[nextIdx];
    const isHome = targetUrl === HOME_URL;
    const knownBlocked = !isHome && isKnownBlockedHost(targetUrl);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? {
              ...t,
              historyIndex: nextIdx,
              title: getTitleForUrl(targetUrl),
              status: isHome ? 'done' : knownBlocked ? 'blocked' : 'loading',
              reloadNonce: t.reloadNonce + 1,
            }
          : t
      )
    );
    if (isHome || knownBlocked) clearTabTimeout(activeTab.id);
    else startLoadTimer(activeTab.id, targetUrl);
  };

  const handleRefresh = () => {
    if (!activeTab) return;
    onClickSound?.();
    const isHome = currentUrl === HOME_URL;
    const knownBlocked = !isHome && isKnownBlockedHost(currentUrl);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? {
              ...t,
              status: isHome ? 'done' : knownBlocked ? 'blocked' : 'loading',
              reloadNonce: t.reloadNonce + 1,
            }
          : t
      )
    );
    if (!isHome && !knownBlocked) startLoadTimer(activeTab.id, currentUrl);
  };

  const handleStop = () => {
    if (!activeTab) return;
    onClickSound?.();
    clearTabTimeout(activeTab.id);
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id && t.status === 'loading'
          ? { ...t, status: 'blocked' }
          : t
      )
    );
  };

  const handleHome = () => {
    if (!activeTab) return;
    onClickSound?.();
    navigateTab(activeTab.id, HOME_URL);
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTab) return;
    let url = addressInput.trim();
    if (!url) url = HOME_URL;
    if (url !== HOME_URL && !/^https?:\/\//i.test(url)) {
      url = `https://${url}`;
    }
    navigateTab(activeTab.id, url);
  };

  const canBack = Boolean(activeTab && activeTab.historyIndex > 0);
  const canForward = Boolean(
    activeTab && activeTab.historyIndex < activeTab.history.length - 1
  );

  return (
    <div
      className={`flex h-full flex-col bg-[#c0c0c0] text-black ${
        activeTab?.status === 'loading' ? 'os-loading' : ''
      }`}
    >
      {/* Toolbar: Back, Forward, Refresh, Home, Stop */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#808080] px-1.5 py-1">
        <button
          type="button"
          onClick={handleBack}
          disabled={!canBack}
          className="win95-btn flex items-center gap-1 px-2 py-0.5 text-[11px] disabled:opacity-50"
          title="Back"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Back</span>
        </button>
        <button
          type="button"
          onClick={handleForward}
          disabled={!canForward}
          className="win95-btn flex items-center gap-1 px-2 py-0.5 text-[11px] disabled:opacity-50"
          title="Forward"
        >
          <RotateCw className="h-3 w-3" />
          <span>Forward</span>
        </button>
        <button
          type="button"
          onClick={handleRefresh}
          className="win95-btn flex items-center gap-1 px-2 py-0.5 text-[11px]"
          title="Refresh"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Refresh</span>
        </button>
        <button
          type="button"
          onClick={handleStop}
          disabled={activeTab?.status !== 'loading'}
          className="win95-btn flex items-center gap-1 px-2 py-0.5 text-[11px] disabled:opacity-50"
          title="Stop"
        >
          <Square className="h-3 w-3" />
          <span>Stop</span>
        </button>
        <button
          type="button"
          onClick={handleHome}
          className="win95-btn flex items-center gap-1 px-2 py-0.5 text-[11px]"
          title="SP Home"
        >
          <Home className="h-3 w-3" />
          <span>Home</span>
        </button>
      </div>

      {/* Address Bar */}
      <form
        onSubmit={handleAddressSubmit}
        className="flex items-center gap-1.5 border-b border-[#808080] px-1.5 py-1 text-[11px]"
      >
        <span className="shrink-0 font-bold">Address:</span>
        <input
          type="text"
          value={addressInput}
          onChange={(e) => setAddressInput(e.target.value)}
          aria-label="Browser address bar"
          className="win95-sunken flex-1 px-1.5 py-0.5 text-[11px] text-black focus:outline-none"
        />
        <button type="submit" className="win95-btn px-2.5 py-0.5 text-[11px] font-bold">
          Go
        </button>
      </form>

      {/* Bookmarks Row */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#808080] px-1.5 py-1 text-[11px]">
        <span className="mr-1 font-bold text-[#404040]">Bookmarks:</span>
        <button
          type="button"
          onClick={() => openOrSwitchToUrl(HOME_URL)}
          className="win95-btn px-2 py-0.5 text-[11px]"
        >
          SP Home
        </button>
        {SP_PROJECTS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => openOrSwitchToUrl(p.url)}
            className="win95-btn px-2 py-0.5 text-[11px]"
          >
            {p.name}
          </button>
        ))}
        <a
          href={GITHUB_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="win95-btn inline-flex items-center gap-1 px-2 py-0.5 text-[11px]"
        >
          <span>GitHub</span>
          <ExternalLink className="h-2.5 w-2.5" />
        </a>
        <a
          href={LINKEDIN_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="win95-btn inline-flex items-center gap-1 px-2 py-0.5 text-[11px]"
        >
          <span>LinkedIn</span>
          <ExternalLink className="h-2.5 w-2.5" />
        </a>
      </div>

      {/* Slim Project Info Bar (impact badge & View source on GitHub when available) */}
      {activeProject &&
        (activeProject.impactBadge.trim() || activeProject.githubUrl.trim()) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#808080] bg-[#dfdfdf] px-2 py-1 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              {activeProject.impactBadge.trim() && (
                <span className="bg-[#000080] px-1.5 py-0.5 font-bold text-white">
                  {activeProject.impactBadge}
                </span>
              )}
            </div>
            {activeProject.githubUrl.trim() && (
              <a
                href={activeProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="win95-btn inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold"
              >
                <span>View source on GitHub</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            )}
          </div>
        )}

      {/* Tabs Bar */}
      <div className="flex items-center gap-1 border-b border-[#808080] bg-[#c0c0c0] px-1.5 pt-1">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab?.id;
          return (
            <div
              key={tab.id}
              className={`flex items-center gap-1.5 px-2 py-0.5 text-[11px] ${
                isActive ? 'win95-btn-pressed bg-white font-bold' : 'win95-btn'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onClickSound?.();
                  setActiveTabId(tab.id);
                }}
                className="max-w-[110px] truncate text-left"
              >
                {tab.title}
              </button>
              <button
                type="button"
                aria-label={`Close ${tab.title} tab`}
                onClick={() => closeTab(tab.id)}
                className="hover:bg-[#000080] hover:text-white p-[1px]"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          );
        })}
        <button
          type="button"
          aria-label="New tab"
          onClick={() => openOrSwitchToUrl(HOME_URL)}
          className="win95-btn px-1.5 py-0.5 text-[11px] font-bold"
        >
          +
        </button>
      </div>

      {/* Browser Viewport (Sunken White Content Area) */}
      <div className="win95-sunken relative flex-1 overflow-auto bg-white">
        {tabs.map((tab) => {
          const isCurrent = tab.id === activeTab?.id;
          const url = tab.history[tab.historyIndex] ?? HOME_URL;

          if (url === HOME_URL) {
            return (
              <div
                key={tab.id}
                className={`${isCurrent ? 'block' : 'hidden'} p-4 text-black`}
              >
                <div className="flex items-center gap-2 border-b-2 border-[#000080] pb-2">
                  <SPExplorerPixelIcon size={28} />
                  <div>
                    <h2 className="text-[16px] font-bold text-[#000080]">
                      SP Home
                    </h2>
                    <p className="text-[11px] text-[#404040]">
                      Swastik Pandey — Live Web Projects &amp; Links
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SP_PROJECTS.map((proj) => (
                    <div
                      key={proj.id}
                      className="win95-raised flex flex-col justify-between p-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-[14px] font-bold text-[#000080]">
                            {proj.name}
                          </h3>
                          <span className="bg-[#008080] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            LIVE
                          </span>
                        </div>
                        {proj.description && (
                          <p className="mt-1 text-[11px] text-[#404040] os-cursor-text">
                            {proj.description}
                          </p>
                        )}
                        {proj.impactBadge && (
                          <p className="mt-1.5 text-[10px] font-bold text-[#000080]">
                            {proj.impactBadge}
                          </p>
                        )}
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigateTab(tab.id, proj.url)}
                          className="win95-btn px-3 py-1 text-[11px] font-bold"
                        >
                          Open in SP Explorer
                        </button>
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="win95-btn inline-flex items-center gap-1 px-2 py-1 text-[11px]"
                        >
                          <span>New Tab</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#c0c0c0] pt-3">
                  <a
                    href={GITHUB_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="win95-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-bold"
                  >
                    <Globe className="h-3.5 w-3.5 text-[#000080]" />
                    <span>GitHub Profile</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={LINKEDIN_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="win95-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-bold"
                  >
                    <Globe className="h-3.5 w-3.5 text-[#000080]" />
                    <span>LinkedIn (swastikpandey2901)</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            );
          }

          if (tab.status === 'blocked') {
            return (
              <div
                key={tab.id}
                className={`${
                  isCurrent ? 'flex' : 'hidden'
                } h-full flex-col items-center justify-center p-6 text-center text-black`}
              >
                <div className="win95-raised max-w-md p-4">
                  <h3 className="text-[14px] font-bold text-[#000080]">
                    This page can&apos;t be displayed here
                  </h3>
                  <p className="mt-1.5 text-[12px] text-[#404040]">
                    The site <span className="font-bold">{url}</span> blocked
                    embedding or took too long to respond.
                  </p>
                  <div className="mt-3 flex justify-center gap-2">
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="win95-btn inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-bold"
                    >
                      <span>Open in new tab</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => navigateTab(tab.id, HOME_URL)}
                      className="win95-btn px-3 py-1 text-[12px]"
                    >
                      Back to SP Home
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div
              key={`${tab.id}-${tab.reloadNonce}`}
              className={`${isCurrent ? 'block' : 'hidden'} relative h-full w-full`}
            >
              {tab.status === 'loading' && (
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-[#ffffcc] px-2 py-0.5 text-[11px] text-black border-b border-[#808080]">
                  Loading {url}...
                </div>
              )}
              <iframe
                src={url}
                title={tab.title}
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                onLoad={(e) => {
                  clearTabTimeout(tab.id);
                  let blockedBlank = false;
                  try {
                    const href = e.currentTarget.contentWindow?.location?.href;
                    if (href === 'about:blank') blockedBlank = true;
                  } catch {
                    // Cross-origin frame loaded
                  }
                  setTabs((prev) =>
                    prev.map((t) =>
                      t.id === tab.id
                        ? { ...t, status: blockedBlank ? 'blocked' : 'done' }
                        : t
                    )
                  );
                }}
                onError={() => {
                  clearTabTimeout(tab.id);
                  setTabs((prev) =>
                    prev.map((t) =>
                      t.id === tab.id ? { ...t, status: 'blocked' } : t
                    )
                  );
                }}
                className="h-full w-full border-0 bg-white"
              />
            </div>
          );
        })}
      </div>

      {/* Browser Status Bar */}
      <div className="mt-[2px] flex h-[18px] items-center justify-between gap-1 text-[11px] text-black">
        <div className="win95-sunken-grey flex-1 truncate px-1.5 py-[1px]">
          {activeTab?.status === 'loading'
            ? 'Loading...'
            : activeTab?.status === 'blocked'
            ? "This page can't be displayed here"
            : 'Done'}
        </div>
        <div className="win95-sunken-grey w-28 truncate px-1.5 py-[1px]">
          {activeProject ? activeProject.name : 'SP Explorer'}
        </div>
      </div>
    </div>
  );
};
