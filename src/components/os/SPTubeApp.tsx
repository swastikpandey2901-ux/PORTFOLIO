import React, { useEffect, useRef, useState } from 'react';
import { Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { SPTubePixelIcon } from './pixelIcons';

export interface SPTubeVideo {
  id: string;
  title: string;
  file: string;
  poster: string;
  duration: string;
  description: string;
}

// Easy-to-edit list of videos in public/VIDEO/
export const SPTUBE_VIDEOS: SPTubeVideo[] = [
  {
    id: 'vid-mudra',
    title: 'Mudra',
    file: '/VIDEO/MUDRA.mp4',
    poster: '',
    duration: '2:37',
    description:
      'A platform that teaches students how the stock market works and how to save and invest their funds.',
  },
  {
    id: 'vid-rangpreet',
    title: 'RANGpreet',
    file: '/VIDEO/RANGPREET.mp4',
    poster: '',
    duration: '1:50',
    description:
      'Marketplace for authentic Madhya Pradesh artisans and handicrafts, with Kala Mandi, Diwar-e-Kala and Zid-e-Dil sections.',
  },
];

const VideoSnippetThumb: React.FC<{
  src: string;
  previewTime?: number;
}> = ({ src, previewTime = 3 }) => {
  const thumbRef = useRef<HTMLVideoElement | null>(null);

  return (
    <video
      ref={thumbRef}
      src={`${src}#t=${previewTime}`}
      preload="metadata"
      muted
      playsInline
      onLoadedMetadata={(e) => {
        if (e.currentTarget.duration > previewTime) {
          e.currentTarget.currentTime = previewTime;
        }
      }}
      onMouseEnter={(e) => {
        void e.currentTarget.play().catch(() => {});
      }}
      onMouseLeave={(e) => {
        e.currentTarget.pause();
        e.currentTarget.currentTime = previewTime;
      }}
      className="h-full w-full object-cover bg-black"
    />
  );
};

interface SPTubeAppProps {
  isVisible: boolean;
  onClickSound?: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const SPTubeApp: React.FC<SPTubeAppProps> = ({
  isVisible,
  onClickSound,
}) => {
  const [selectedVideo, setSelectedVideo] = useState<SPTubeVideo | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);

  // Pause immediately when window is closed, minimized, or room is exited
  useEffect(() => {
    if (!isVisible && videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, [isVisible]);

  useEffect(() => {
    return () => {
      videoRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = videoMuted ? 0 : volume;
    }
  }, [videoMuted, volume, selectedVideo]);

  const openVideo = (vid: SPTubeVideo) => {
    onClickSound?.();
    setSelectedVideo(vid);
    setVideoError(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  };

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el || videoError) return;
    onClickSound?.();
    if (el.paused) {
      void el
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
    }
    setCurrentTime(val);
  };

  const handleFullscreen = () => {
    onClickSound?.();
    const el = playerContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  };

  const upNext = selectedVideo
    ? SPTUBE_VIDEOS.filter((v) => v.id !== selectedVideo.id)
    : [];

  return (
    <div className="flex h-full flex-col bg-[#c0c0c0] text-black">
      {/* SPTube Retro Header Bar */}
      <div className="flex items-center justify-between border-b border-[#808080] bg-[#c0c0c0] px-2 py-1">
        <div className="flex items-center gap-2">
          <SPTubePixelIcon size={20} />
          <span className="text-[13px] font-bold text-[#800000]">SPTube</span>
          <span className="text-[11px] text-[#404040]">
            — Personal Video Channel
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              videoRef.current?.pause();
              setIsPlaying(false);
              setSelectedVideo(null);
            }}
            className="win95-btn px-2.5 py-0.5 text-[11px] font-bold"
          >
            Home Grid
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="win95-sunken flex-1 overflow-auto bg-white p-3">
        {!selectedVideo ? (
          <div>
            <h2 className="border-b border-[#c0c0c0] pb-1.5 text-[13px] font-bold text-[#000080]">
              Featured Videos ({SPTUBE_VIDEOS.length})
            </h2>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SPTUBE_VIDEOS.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => openVideo(vid)}
                  className="win95-raised flex flex-col p-1.5 text-left hover:bg-[#dfdfdf]"
                >
                  <div className="relative aspect-video w-full overflow-hidden border border-black bg-black">
                    <VideoSnippetThumb src={vid.file} previewTime={4} />
                    <span className="pointer-events-none absolute bottom-1 right-1 bg-black px-1 py-0.5 text-[10px] font-bold text-white">
                      {vid.duration}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[12px] font-bold text-[#000080]">
                    {vid.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-[#404040]">
                    {vid.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Video Player Column */}
            <div className="flex-1 min-w-0">
              <div
                ref={playerContainerRef}
                className="win95-raised bg-[#c0c0c0] p-1.5"
              >
                <div className="relative aspect-video w-full overflow-hidden border border-black bg-black">
                  <video
                    ref={videoRef}
                    src={selectedVideo.file}
                    preload="metadata"
                    playsInline
                    onTimeUpdate={(e) =>
                      setCurrentTime(e.currentTarget.currentTime)
                    }
                    onLoadedMetadata={(e) => {
                      setDuration(e.currentTarget.duration);
                      setVideoError(false);
                    }}
                    onEnded={() => setIsPlaying(false)}
                    onError={() => {
                      setVideoError(true);
                      setIsPlaying(false);
                    }}
                    className="h-full w-full object-contain bg-black"
                  />
                  {videoError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-3 text-center text-white">
                      <p className="text-[12px] font-bold text-[#ffff00]">
                        Video file not found
                      </p>
                      <p className="mt-1 text-[11px] text-[#c0c0c0]">
                        Place <code className="text-white">{selectedVideo.file}</code> inside{' '}
                        <code className="text-white">public/VIDEO/</code> to play.
                      </p>
                    </div>
                  )}
                </div>

                {/* Custom Retro Controls */}
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    onClick={togglePlay}
                    className="win95-btn flex items-center gap-1 px-2 py-0.5 font-bold"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3 w-3" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <input
                    type="range"
                    aria-label="Seek video"
                    min={0}
                    max={duration || 100}
                    step={0.1}
                    value={currentTime}
                    onChange={handleSeek}
                    className="flex-1 min-w-[80px] accent-[#000080]"
                  />

                  <span className="tabular-nums text-[10px] text-black">
                    {formatTime(currentTime)} /{' '}
                    {duration ? formatTime(duration) : selectedVideo.duration}
                  </span>

                  <button
                    type="button"
                    aria-label={videoMuted ? 'Unmute video' : 'Mute video'}
                    onClick={() => setVideoMuted((m) => !m)}
                    className="win95-btn p-1"
                  >
                    {videoMuted ? (
                      <VolumeX className="h-3 w-3 text-[#800000]" />
                    ) : (
                      <Volume2 className="h-3 w-3" />
                    )}
                  </button>

                  <input
                    type="range"
                    aria-label="Video volume"
                    min={0}
                    max={1}
                    step={0.05}
                    value={videoMuted ? 0 : volume}
                    onChange={(e) => {
                      setVideoMuted(false);
                      setVolume(Number(e.target.value));
                    }}
                    className="w-14 accent-[#000080]"
                  />

                  <button
                    type="button"
                    aria-label="Fullscreen"
                    onClick={handleFullscreen}
                    className="win95-btn p-1"
                    title="Fullscreen"
                  >
                    <Maximize className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <h3 className="mt-2.5 text-[14px] font-bold text-[#000080]">
                {selectedVideo.title}
              </h3>
              <p className="mt-1 text-[12px] text-black os-cursor-text">
                {selectedVideo.description}
              </p>
            </div>

            {/* Up Next List */}
            <div className="w-full lg:w-[210px] shrink-0">
              <div className="win95-raised p-2">
                <h4 className="border-b border-[#808080] pb-1 text-[12px] font-bold text-[#000080]">
                  Up next
                </h4>
                <div className="mt-2 space-y-2">
                  {upNext.map((vid) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => openVideo(vid)}
                      className="flex w-full gap-2 border border-transparent p-1 text-left hover:border-[#000080] hover:bg-[#dfdfdf]"
                    >
                      <div className="h-11 w-16 shrink-0 overflow-hidden border border-black bg-black">
                        <VideoSnippetThumb src={vid.file} previewTime={4} />
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-[11px] font-bold text-black">
                          {vid.title}
                        </p>
                        <p className="text-[10px] text-[#404040]">
                          {vid.duration}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
