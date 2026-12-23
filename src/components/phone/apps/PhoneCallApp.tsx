import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mail, MessageCircle, Phone, PhoneOff } from 'lucide-react';
import { PHONE_CONFIG } from '../../../data/phoneConfig';
import { playCallEndBeep, startRingtone, stopRingtone } from '../../../utils/phoneSound';
import { LinkedinIcon } from '../../BrandIcons';

type CallPhase = 'dialer' | 'ringing' | 'connected' | 'ended';

export const PhoneCallApp: React.FC = () => {
  const [phase, setPhase] = useState<CallPhase>('dialer');
  const [callSeconds, setCallSeconds] = useState(0);

  const ringTimerRef = useRef<number | null>(null);
  const callClockRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mountedRef = useRef(true);

  const stopAllCallAudio = useCallback(() => {
    stopRingtone();
    if (ringTimerRef.current !== null) {
      window.clearTimeout(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    if (callClockRef.current !== null) {
      window.clearInterval(callClockRef.current);
      callClockRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopAllCallAudio();
    };
  }, [stopAllCallAudio]);

  const finishCallWithActions = useCallback(() => {
    stopAllCallAudio();
    if (!mountedRef.current) return;
    playCallEndBeep();
    setPhase('ended');
  }, [stopAllCallAudio]);

  const speakFallbackScript = useCallback(() => {
    const connectedAt = Date.now();
    const finishAfterMinDuration = () => {
      const elapsed = Date.now() - connectedAt;
      const waitMs = Math.max(0, 3500 - elapsed);
      if (waitMs === 0) {
        if (mountedRef.current) finishCallWithActions();
      } else {
        ringTimerRef.current = window.setTimeout(() => {
          if (mountedRef.current) finishCallWithActions();
        }, waitMs);
      }
    };

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      finishAfterMinDuration();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(PHONE_CONFIG.callFallbackScript);
    const voices = window.speechSynthesis.getVoices();
    const englishVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? voices[0];
    if (englishVoice) utter.voice = englishVoice;
    utter.lang = 'en-US';
    utter.rate = 1.0;
    utter.onend = () => {
      finishAfterMinDuration();
    };
    utter.onerror = () => {
      finishAfterMinDuration();
    };
    window.speechSynthesis.speak(utter);
  }, [finishCallWithActions]);

  const startVoicePayload = useCallback(() => {
    if (!mountedRef.current) return;
    setPhase('connected');
    setCallSeconds(0);
    callClockRef.current = window.setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);

    const probe = document.createElement('audio');
    const candidates = PHONE_CONFIG.callAudioSources.filter((item) => {
      const support = probe.canPlayType(item.mime);
      return support === 'probably' || support === 'maybe';
    });

    const tryNextSource = (index: number) => {
      if (!mountedRef.current) return;
      if (index >= candidates.length) {
        audioRef.current = null;
        speakFallbackScript();
        return;
      }

      const audio = new Audio(candidates[index].src);
      audioRef.current = audio;
      let advanced = false;
      const advance = () => {
        if (advanced || !mountedRef.current) return;
        advanced = true;
        audio.pause();
        tryNextSource(index + 1);
      };

      audio.onended = () => {
        if (mountedRef.current) finishCallWithActions();
      };
      audio.onerror = advance;
      audio.play().catch(advance);
    };

    tryNextSource(0);
  }, [finishCallWithActions, speakFallbackScript]);

  const handleStartCall = () => {
    stopAllCallAudio();
    setPhase('ringing');
    setCallSeconds(0);
    startRingtone();

    ringTimerRef.current = window.setTimeout(() => {
      stopRingtone();
      if (mountedRef.current) {
        startVoicePayload();
      }
    }, 5000);
  };

  const handleHangUp = () => {
    stopAllCallAudio();
    playCallEndBeep();
    setPhase('ended');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const waClean = PHONE_CONFIG.whatsappNumber.replace(/[^\d]/g, '');
  const waHref = waClean ? `https://wa.me/${waClean}` : 'https://wa.me/';
  const mailHref = PHONE_CONFIG.emailAddress.includes('[')
    ? 'mailto:'
    : `mailto:${PHONE_CONFIG.emailAddress}`;

  return (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-slate-900 via-slate-950 to-black p-4 text-white">
      {phase === 'dialer' && (
        <>
          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Contacts
            </p>
            <div className="mt-5 flex flex-col items-center">
              <img
                src={PHONE_CONFIG.avatarPhoto}
                alt="Swastik"
                className="h-20 w-20 rounded-full border-2 border-emerald-400/60 object-cover shadow-xl"
              />
              <h3 className="mt-3 text-[18px] font-bold">Swastik</h3>
              <p className="text-[11px] text-slate-400">
                Web Dev • Events • Robotics
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center pb-4">
            <button
              type="button"
              onClick={handleStartCall}
              aria-label="Call Swastik"
              className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_24px_rgba(16,185,129,0.5)] transition hover:scale-105 hover:bg-emerald-400 active:scale-95 cursor-pointer"
            >
              <Phone className="h-6 w-6" />
            </button>
            <span className="mt-2 text-[11px] font-medium text-emerald-300">
              Tap to Call Swastik
            </span>
          </div>
        </>
      )}

      {(phase === 'ringing' || phase === 'connected') && (
        <>
          <div className="mt-6 flex flex-col items-center text-center">
            <div className="relative">
              {phase === 'ringing' && (
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/35" />
              )}
              <img
                src={PHONE_CONFIG.avatarPhoto}
                alt="Swastik"
                className="relative h-20 w-20 rounded-full border-2 border-white/30 object-cover shadow-xl"
              />
            </div>
            <h3 className="mt-4 text-[18px] font-bold">Swastik</h3>
            <p className="mt-1 text-[12px] text-emerald-300">
              {phase === 'ringing'
                ? 'Swastik is calling...'
                : `Connected • ${formatTimer(callSeconds)}`}
            </p>
          </div>

          <div className="flex flex-col items-center pb-4">
            <button
              type="button"
              onClick={handleHangUp}
              aria-label="Hang up"
              className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-white shadow-[0_0_24px_rgba(225,29,72,0.5)] transition hover:scale-105 hover:bg-rose-500 active:scale-95 cursor-pointer"
            >
              <PhoneOff className="h-6 w-6" />
            </button>
            <span className="mt-2 text-[11px] text-slate-400">Hang Up</span>
          </div>
        </>
      )}

      {phase === 'ended' && (
        <>
          <div className="mt-2 flex flex-col items-center text-center">
            <img
              src={PHONE_CONFIG.avatarPhoto}
              alt="Swastik"
              className="h-14 w-14 rounded-full border border-white/20 object-cover"
            />
            <h3 className="mt-2 text-[15px] font-bold">Call Ended</h3>
            <p className="text-[10.5px] text-slate-400">
              Connect with Swastik directly:
            </p>
          </div>

          <div className="space-y-2.5">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-[12px] font-semibold text-white shadow transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp ({PHONE_CONFIG.whatsappNumber})
            </a>
            <a
              href={PHONE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0a66c2] py-2.5 text-[12px] font-semibold text-white shadow transition hover:bg-[#004182]"
            >
              <LinkedinIcon className="h-4 w-4" />
              LinkedIn
            </a>
            <a
              href={mailHref}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 py-2.5 text-[12px] font-semibold text-white shadow transition hover:bg-slate-700"
            >
              <Mail className="h-4 w-4" />
              Mail ({PHONE_CONFIG.emailAddress})
            </a>
          </div>

          <button
            type="button"
            onClick={() => setPhase('dialer')}
            className="w-full rounded-lg border border-white/15 py-1.5 text-[11px] text-slate-300 hover:bg-white/10 cursor-pointer"
          >
            Back to Dialer
          </button>
        </>
      )}
    </div>
  );
};
