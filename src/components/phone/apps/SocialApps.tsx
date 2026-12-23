import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  ChevronLeft,
  ExternalLink,
  Grid3X3,
  Heart,
  MessageCircle,
  RefreshCw,
  Star,
  UserCheck,
} from 'lucide-react';
import { PHONE_CONFIG } from '../../../data/phoneConfig';
import { GithubIcon, InstagramIcon, LinkedinIcon } from '../../BrandIcons';

export const PhoneInstagramApp: React.FC = () => {
  const [following, setFollowing] = useState(false);
  const [selectedPostIdx, setSelectedPostIdx] = useState<number | null>(null);
  const [likedPosts, setLikedPosts] = useState<Record<number, boolean>>({});

  const highlights = [
    { label: 'Stage', src: '/photos/main.jpg' },
    { label: 'Campus', src: '/photos/photo1.jpeg' },
    { label: 'Tech', src: '/photos/photo2.jpeg' },
    { label: 'Vibes', src: '/photos/photo3.jpeg' },
  ];

  if (selectedPostIdx !== null) {
    const post = PHONE_CONFIG.photos[selectedPostIdx];
    const liked = Boolean(likedPosts[selectedPostIdx]);
    return (
      <div className="flex h-full flex-col overflow-y-auto bg-white text-slate-900">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-2.5 py-2">
          <button
            type="button"
            onClick={() => setSelectedPostIdx(null)}
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-700 hover:text-black cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Posts
          </button>
          <span className="text-[11px] font-bold">
            {PHONE_CONFIG.instagramHandle}
          </span>
          <a
            href={PHONE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-semibold text-sky-600"
          >
            Open ↗
          </a>
        </div>

        <div className="flex items-center gap-2 px-3 py-2">
          <img
            src={PHONE_CONFIG.avatarPhoto}
            alt={PHONE_CONFIG.ownerName}
            className="h-6 w-6 rounded-full object-cover"
          />
          <span className="text-[11px] font-bold">
            {PHONE_CONFIG.instagramHandle}
          </span>
        </div>

        <img
          src={post.src}
          alt={post.caption}
          className="aspect-square w-full object-cover bg-slate-100"
        />

        <div className="flex items-center justify-between px-3 pt-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Like post"
              onClick={() =>
                setLikedPosts((p) => ({
                  ...p,
                  [selectedPostIdx]: !p[selectedPostIdx],
                }))
              }
              className="cursor-pointer"
            >
              <Heart
                className={`h-4 w-4 ${
                  liked ? 'fill-rose-500 text-rose-500' : 'text-slate-800'
                }`}
              />
            </button>
            <MessageCircle className="h-4 w-4 text-slate-800" />
          </div>
          <Bookmark className="h-4 w-4 text-slate-800" />
        </div>

        <div className="px-3 py-1.5 text-[10.5px]">
          <p className="font-bold">
            {liked ? '128 likes' : '127 likes'}
          </p>
          <p className="mt-0.5">
            <span className="font-bold">{PHONE_CONFIG.instagramHandle}</span>{' '}
            {post.caption}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white text-slate-900">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur">
        <div className="flex items-center gap-1.5 min-w-0">
          <InstagramIcon className="h-4 w-4 shrink-0 text-pink-600" />
          <span className="truncate text-[12px] font-bold tracking-tight">
            {PHONE_CONFIG.instagramHandle}
          </span>
        </div>
        <a
          href={PHONE_CONFIG.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 px-2 py-0.5 text-[9.5px] font-semibold text-white shadow-sm hover:opacity-90"
        >
          Open <ExternalLink className="h-2.5 w-2.5" />
        </a>
      </div>

      {/* Real-style IG Profile Header */}
      <div className="px-3 pt-2.5 pb-2">
        <div className="flex items-center gap-3">
          <div className="h-14 w-14 shrink-0 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 p-[2px]">
            <img
              src={PHONE_CONFIG.avatarPhoto}
              alt={PHONE_CONFIG.ownerName}
              className="h-full w-full rounded-full border-2 border-white object-cover"
            />
          </div>
          <div className="grid flex-1 grid-cols-3 text-center">
            <div>
              <p className="text-[12.5px] font-bold">{PHONE_CONFIG.photos.length}</p>
              <p className="text-[9px] text-slate-500">posts</p>
            </div>
            <div>
              <p className="text-[12.5px] font-bold">{following ? '421' : '420'}</p>
              <p className="text-[9px] text-slate-500">followers</p>
            </div>
            <div>
              <p className="text-[12.5px] font-bold">318</p>
              <p className="text-[9px] text-slate-500">following</p>
            </div>
          </div>
        </div>

        {/* Name + Bio */}
        <div className="mt-2">
          <p className="text-[11.5px] font-bold leading-tight">
            {PHONE_CONFIG.ownerName}
          </p>
          <p className="text-[9.5px] font-medium text-slate-400">
            @{PHONE_CONFIG.instagramHandle}
          </p>
          <p className="mt-1 whitespace-pre-line text-[10px] leading-snug text-slate-700">
            {PHONE_CONFIG.instagramBio}
          </p>
        </div>

        {/* Follow + Open Instagram Buttons */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setFollowing((f) => !f)}
            className={`flex items-center justify-center gap-1 rounded-lg py-1 text-[10.5px] font-semibold transition cursor-pointer ${
              following
                ? 'bg-slate-200 text-slate-900'
                : 'bg-[#0095f6] text-white hover:bg-[#1877f2]'
            }`}
          >
            {following && <UserCheck className="h-3 w-3" />}
            {following ? 'Following' : 'Follow'}
          </button>
          <a
            href={PHONE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 rounded-lg bg-slate-100 py-1 text-[10.5px] font-semibold text-slate-900 hover:bg-slate-200"
          >
            Open Instagram <ExternalLink className="h-2.5 w-2.5" />
          </a>
        </div>

        {/* Story Highlights */}
        <div className="mt-3 flex items-center justify-between gap-2 px-1">
          {highlights.map((h) => (
            <div key={h.label} className="flex flex-col items-center gap-0.5">
              <div className="h-10 w-10 rounded-full border border-slate-300 p-[2px]">
                <img
                  src={h.src}
                  alt={h.label}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <span className="text-[8.5px] text-slate-600">{h.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Grid Tab */}
      <div className="flex items-center justify-center border-t border-b border-slate-200 py-1.5 text-slate-900">
        <Grid3X3 className="h-3.5 w-3.5" />
      </div>

      {/* Photo Grid from public/photos/ */}
      <div className="grid grid-cols-3 gap-[2px] bg-slate-100">
        {PHONE_CONFIG.photos.map((photo, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelectedPostIdx(idx)}
            className="aspect-square overflow-hidden bg-slate-200 cursor-pointer"
          >
            <img
              src={photo.src}
              alt={photo.caption}
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
}

export const PhoneGitHubApp: React.FC = () => {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRepos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://api.github.com/users/${PHONE_CONFIG.githubUsername}/repos?sort=updated&per_page=10`
      );
      if (!res.ok) {
        throw new Error(`GitHub API returned ${res.status}`);
      }
      const data = (await res.json()) as GitHubRepo[];
      setRepos(Array.isArray(data) ? data : []);
    } catch {
      setError('Could not load live repositories right now (network or API limit).');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRepos();
  }, [loadRepos]);

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#0d1117] text-slate-100">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#161b22]/95 px-3 py-2 backdrop-blur">
        <div className="flex items-center gap-1.5">
          <GithubIcon className="h-4 w-4 text-white" />
          <span className="text-[12px] font-bold">GitHub</span>
        </div>
        <a
          href={PHONE_CONFIG.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-emerald-500"
        >
          Open GitHub <ExternalLink className="h-2.5 w-2.5" />
        </a>
      </div>

      <div className="p-3 space-y-2.5">
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#161b22] p-2.5">
          <img
            src={PHONE_CONFIG.avatarPhoto}
            alt={PHONE_CONFIG.ownerName}
            className="h-10 w-10 rounded-full object-cover border border-slate-700"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-bold">{PHONE_CONFIG.ownerName}</p>
            <p className="truncate text-[10px] text-slate-400">
              @{PHONE_CONFIG.githubUsername}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Public Repositories
          </span>
          <button
            type="button"
            onClick={loadRepos}
            className="inline-flex items-center gap-1 text-[10px] text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            <RefreshCw className={`h-2.5 w-2.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loading && (
          <div className="space-y-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-14 animate-pulse rounded-xl border border-slate-800 bg-[#161b22]"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-center">
            <AlertCircle className="mx-auto h-5 w-5 text-rose-400" />
            <p className="mt-1 text-[11px] text-rose-200">{error}</p>
            <a
              href={PHONE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1 text-[10px] font-semibold text-white hover:bg-slate-700"
            >
              View on GitHub <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
        )}

        {!loading && !error && repos.length === 0 && (
          <p className="py-4 text-center text-[11px] text-slate-400">
            No public repositories found.
          </p>
        )}

        {!loading &&
          !error &&
          repos.map((repo) => (
            <a
              key={repo.id}
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl border border-slate-800 bg-[#161b22] p-2.5 transition hover:border-slate-600"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-[11.5px] font-bold text-sky-400">
                  {repo.name}
                </p>
                <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] text-amber-300">
                  <Star className="h-2.5 w-2.5 fill-amber-300" />
                  {repo.stargazers_count}
                </span>
              </div>
              {repo.description && (
                <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-slate-300">
                  {repo.description}
                </p>
              )}
              {repo.language && (
                <span className="mt-1.5 inline-block rounded-full bg-slate-800 px-2 py-0.5 text-[9px] font-medium text-slate-300">
                  {repo.language}
                </span>
              )}
            </a>
          ))}
      </div>
    </div>
  );
};

export const PhoneLinkedInApp: React.FC = () => {
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#f3f2ef] text-slate-900">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-3 py-2">
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded bg-[#0a66c2] text-white">
            <LinkedinIcon className="h-3.5 w-3.5" />
          </div>
          <span className="text-[12px] font-bold text-[#0a66c2]">LinkedIn</span>
        </div>
        <a
          href={PHONE_CONFIG.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-[#0a66c2] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#004182]"
        >
          Open LinkedIn <ExternalLink className="h-2.5 w-2.5" />
        </a>
      </div>

      {/* Profile Banner + Card */}
      <div className="m-2.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-14 bg-gradient-to-r from-[#0a66c2] via-[#1d4ed8] to-[#0f172a]" />
        <div className="px-3 pb-3">
          <img
            src={PHONE_CONFIG.avatarPhoto}
            alt={PHONE_CONFIG.ownerName}
            className="-mt-7 h-14 w-14 rounded-full border-[3px] border-white object-cover shadow"
          />
          <h3 className="mt-1.5 text-[14px] font-bold leading-tight">
            {PHONE_CONFIG.ownerName}
          </h3>
          <p className="mt-0.5 text-[10.5px] leading-snug text-slate-600">
            {PHONE_CONFIG.linkedinHeadline}
          </p>
          <p className="mt-1 text-[10px] font-medium text-[#0a66c2]">
            {PHONE_CONFIG.linkedinDisplay}
          </p>

          <a
            href={PHONE_CONFIG.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0a66c2] py-1.5 text-[11px] font-semibold text-white shadow hover:bg-[#004182]"
          >
            Open LinkedIn <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      <div className="mx-2.5 mb-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <p className="text-[11px] font-bold text-slate-800">Highlights</p>
        <ul className="mt-1.5 space-y-1.5 text-[10.5px] text-slate-600">
          <li>• B.Tech in CSBS (2024–2028) — OIST</li>
          <li>• Event Management Head — SAC OIST</li>
          <li>• Head, Technical Club — Venture Verse</li>
        </ul>
      </div>
    </div>
  );
};
