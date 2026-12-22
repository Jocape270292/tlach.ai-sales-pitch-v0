import React, { useEffect, useRef } from "react";
import { Play, X } from "lucide-react";
import { DEMO_VIDEOS, getProfileVideos, type OperationFocus, type VideoId } from "../immersiveEngine";

interface VideoTheaterModalProps {
  open: boolean;
  focus?:OperationFocus;
  activeVideoId: VideoId;
  onSelectVideo: (videoId: VideoId) => void;
  onClose: () => void;
}

export function VideoTheaterModal({
  open, focus,
  activeVideoId,
  onSelectVideo,
  onClose,
}: VideoTheaterModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const enableTracks = () => {
      for (let i = 0; i < videoEl.textTracks.length; i++) {
        videoEl.textTracks[i].mode = "showing";
      }
    };

    videoEl.addEventListener("loadedmetadata", enableTracks);
    enableTracks();
    videoEl.play().catch(() => {});

    return () => {
      videoEl.removeEventListener("loadedmetadata", enableTracks);
    };
  }, [open, activeVideoId]);

  if (!open) return null;

  const activeVideos = DEMO_VIDEOS.filter((v) => getProfileVideos(focus).includes(v.id));
  const activeVideo = activeVideos.find((v) => v.id === activeVideoId) || activeVideos[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div className="bg-[#111111] border border-white/15 rounded-2xl max-w-[1040px] w-full overflow-hidden shadow-2xl max-h-[92dvh] flex flex-col text-white">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 id="video-modal-title" className="text-[16px] sm:text-[18px] font-bold text-white truncate m-0">
              {activeVideo.title}
              <span className="block text-xs font-normal text-white/70">Demo de producto · Caso ilustrativo</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar videos de producto"
            className="w-9 h-9 rounded-lg border border-white/15 text-white/80 hover:text-white hover:bg-white/10 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          <div className="rounded-xl overflow-hidden bg-black aspect-video w-full">
            <video
              key={activeVideo.id}
              ref={videoRef}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain bg-black"
            >
              <source src={activeVideo.src} type="video/mp4" />
              <track
                kind="subtitles"
                src={activeVideo.vtt}
                srcLang="es"
                label="Español"
                default
              />
            </video>
          </div>

          <div
            role="tablist"
            aria-label="Seleccionar video de demostración"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
          >
            {activeVideos.map((vid) => {
              const selected = vid.id === activeVideo.id;
              return (
                <button
                  key={vid.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectVideo(vid.id)}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                    selected
                      ? "bg-[#1F3A5F] border-[#E2C2A6]/60 text-white"
                      : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] font-semibold tabular-nums text-white/70">
                    <span>{vid.duration}</span>
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  </div>
                  <div className="text-[12px] font-bold mt-1 leading-snug truncate">{vid.shortTitle}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
