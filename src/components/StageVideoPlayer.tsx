import React, { useEffect, useRef, useState } from "react";
import { Maximize2, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import type { DemoVideo } from "../immersiveEngine";

export interface VideoTimelineMarker {
  id: string;
  atSec: number;
  label: string;
}

interface StageVideoPlayerProps {
  video: DemoVideo;
  autoPlay?: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  syncMarkers?: readonly VideoTimelineMarker[];
  onVideoTime?: (currentTimeSec: number, durationSec: number) => void;
  onVideoReplay?: () => void;
  onExpand?: () => void;
}

function parseDurationSec(duration: string): number {
  const parts = duration.split(":").map(Number);
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 30;
}

export function StageVideoPlayer({
  video,
  autoPlay = true,
  soundEnabled = true,
  onToggleSound,
  syncMarkers = [],
  onVideoTime,
  onVideoReplay,
  onExpand,
}: StageVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onVideoTimeRef = useRef(onVideoTime);
  onVideoTimeRef.current = onVideoTime;

  const [isPlaying, setIsPlaying] = useState(false);
  const [localSoundEnabled, setLocalSoundEnabled] = useState(soundEnabled);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [durationSec, setDurationSec] = useState(() => parseDurationSec(video.duration));

  const effectiveSound = onToggleSound ? soundEnabled : localSoundEnabled;
  const isMuted = !effectiveSound;

  // Keep DOM muted property synced with user's sound preference
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const fallbackDur = parseDurationSec(video.duration);
    setCurrentSec(0);
    setDurationSec(fallbackDur);
    setIsPlaying(false);
    setAutoplayBlocked(false);

    const enableTracks = () => {
      for (let i = 0; i < el.textTracks.length; i++) {
        el.textTracks[i].mode = "showing";
      }
      if (el.duration && Number.isFinite(el.duration)) {
        setDurationSec(el.duration);
      }
    };

    const emitTime = () => {
      const dur = el.duration && Number.isFinite(el.duration) ? el.duration : fallbackDur;
      setCurrentSec(el.currentTime);
      setDurationSec(dur);
      if (el.offsetParent !== null) {
        onVideoTimeRef.current?.(el.currentTime, dur);
      }
    };

    const onPlay = () => {
      setIsPlaying(true);
      setAutoplayBlocked(false);
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      const dur = el.duration && Number.isFinite(el.duration) ? el.duration : fallbackDur;
      setCurrentSec(dur);
      if (el.offsetParent !== null) {
        onVideoTimeRef.current?.(dur, dur);
      }
    };

    el.addEventListener("loadedmetadata", enableTracks);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onEnded);
    el.addEventListener("timeupdate", emitTime);
    el.addEventListener("seeked", emitTime);
    enableTracks();

    // Always try playing WITH VOICE first (never silently auto-mute behind the user's back)
    if (autoPlay && el.offsetParent !== null) {
      el.muted = isMuted;
      el.play().catch(() => {
        setAutoplayBlocked(true);
        setIsPlaying(false);
      });
    }

    return () => {
      el.removeEventListener("loadedmetadata", enableTracks);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnded);
      el.removeEventListener("timeupdate", emitTime);
      el.removeEventListener("seeked", emitTime);
    };
  }, [video.id, video.duration, autoPlay]);

  const progress = durationSec > 0 ? Math.min(100, (currentSec / durationSec) * 100) : 0;

  const handleTogglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.muted = isMuted;
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !isMuted;
    el.muted = nextMuted;
    if (onToggleSound) {
      onToggleSound();
    } else {
      setLocalSoundEnabled(!nextMuted);
    }
    if (el.paused) {
      el.play().catch(() => {});
    }
  };

  const handleReplay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    setCurrentSec(0);
    el.muted = isMuted;
    onVideoReplay?.();
    el.play().catch(() => {});
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const dur = el.duration && Number.isFinite(el.duration) ? el.duration : durationSec;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const nextSec = ratio * dur;
    el.currentTime = nextSec;
    setCurrentSec(nextSec);
    if (el.offsetParent !== null) {
      onVideoTimeRef.current?.(nextSec, dur);
    }
  };

  const handleJumpToMarker = (e: React.MouseEvent, sec: number) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const dur = el.duration && Number.isFinite(el.duration) ? el.duration : durationSec;
    el.currentTime = sec;
    setCurrentSec(sec);
    if (el.offsetParent !== null) {
      onVideoTimeRef.current?.(sec, dur);
    }
    if (el.paused) {
      el.muted = isMuted;
      el.play().catch(() => {});
    }
  };

  return (
    <div className="group relative rounded-2xl overflow-hidden bg-[#0B1220] aspect-video w-full shadow-[0_24px_56px_rgba(15,23,42,0.16)]">
      <video
        key={video.id}
        ref={videoRef}
        playsInline
        muted={isMuted}
        preload="metadata"
        onClick={handleTogglePlay}
        className="w-full h-full object-contain bg-[#0B1220] cursor-pointer"
      >
        <source src={video.src} type="video/mp4" />
        <track
          kind="subtitles"
          src={video.vtt}
          srcLang="es"
          label="Español"
          default
        />
      </video>

      {/* Top Quiet Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 flex items-center justify-between gap-2 bg-gradient-to-b from-black/55 via-black/10 to-transparent">
        <span className="pointer-events-auto inline-flex items-center px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-md text-[11px] font-semibold tabular-nums text-[#4ADE80]">
          {video.duration}
        </span>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? "Activar voz del video" : "Silenciar video"}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-black/55 hover:bg-black/75 backdrop-blur-md text-[11px] font-semibold text-white cursor-pointer transition-colors"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
                <span>Sin voz</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#4ADE80]" aria-hidden="true" />
                <span>Con voz</span>
              </>
            )}
          </button>

          {onExpand && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExpand();
              }}
              aria-label="Abrir galería completa de videos"
              className="w-7 h-7 rounded-lg bg-black/55 hover:bg-black/75 backdrop-blur-md text-white/90 flex items-center justify-center cursor-pointer transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Center Play Overlay when paused or awaiting first click for unmuted audio */}
      {!isPlaying && (
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label="Reproducir video con voz"
          className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/30 transition-colors cursor-pointer"
        >
          {autoplayBlocked ? (
            <span className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-white text-[#111111] text-[14px] font-bold shadow-2xl">
              <Volume2 className="w-4 h-4 text-[#1F3A5F]" aria-hidden="true" />
              <span>Reproducir con voz</span>
            </span>
          ) : (
            <span className="w-14 h-14 rounded-full bg-white/95 text-[#111111] shadow-xl flex items-center justify-center">
              <Play className="w-6 h-6 fill-current ml-0.5" aria-hidden="true" />
            </span>
          )}
        </button>
      )}

      {/* Bottom Scrubber with Sync Beat Ticks */}
      <div className="absolute inset-x-0 bottom-0 px-3 pb-2.5 pt-7 bg-gradient-to-t from-black/75 via-black/30 to-transparent">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleTogglePlay();
            }}
            aria-label={isPlaying ? "Pausar video" : "Reproducir video"}
            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
            )}
          </button>

          <div
            role="slider"
            aria-label="Progreso del video"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            tabIndex={0}
            onClick={handleSeek}
            className="relative flex-1 h-4 flex items-center cursor-pointer"
          >
            <div className="w-full h-1 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-[#4ADE80] transition-[width] duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>

            {syncMarkers.map((marker) => {
              const leftPct =
                durationSec > 0 ? Math.min(98, Math.max(2, (marker.atSec / durationSec) * 100)) : 0;
              const reached = currentSec >= marker.atSec;
              return (
                <button
                  key={marker.id}
                  type="button"
                  title={marker.label}
                  aria-label={`Saltar a ${marker.label}`}
                  onClick={(e) => handleJumpToMarker(e, marker.atSec)}
                  style={{ left: `${leftPct}%` }}
                  className={`absolute -translate-x-1/2 w-2.5 h-2.5 rounded-full border transition-transform hover:scale-125 cursor-pointer ${
                    reached
                      ? "bg-[#4ADE80] border-[#0B1220]"
                      : "bg-white/80 border-[#0B1220]"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="Repetir video"
            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
