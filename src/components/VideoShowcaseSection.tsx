import React from "react";
import { Play } from "lucide-react";
import { DEMO_VIDEOS, TOTAL_VIDEO_DURATION, type VideoId } from "../immersiveEngine";

interface VideoShowcaseSectionProps {
  activeVideoId: VideoId;
  autoPlayOnSelect: boolean;
  onSelectVideo: (videoId: VideoId) => void;
}

export function VideoShowcaseSection({
  activeVideoId,
  autoPlayOnSelect,
  onSelectVideo,
}: VideoShowcaseSectionProps) {
  const activeVideo = DEMO_VIDEOS.find((v) => v.id === activeVideoId) || DEMO_VIDEOS[0];

  return (
    <section
      id="videos"
      aria-label="Videos reales de producto tlach.ai"
      className="scroll-mt-16 bg-white border-y border-[#E4E7EC] py-12 lg:py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-[1060px] mx-auto">
        {/* Centered Header */}
        <div className="text-center max-w-[680px] mx-auto">
          <p className="text-[12.5px] font-semibold text-[#1F3A5F] m-0">
            Producto real · 6 demos grabados · {TOTAL_VIDEO_DURATION} en total
          </p>
          <h2 className="text-[26px] sm:text-[34px] font-extrabold tracking-tight text-[#0F172A] leading-[1.12] mt-1.5 text-balance">
            Míralo funcionando en vivo, paso a paso.
          </h2>
          <p className="text-[14.5px] text-[#475569] leading-relaxed mt-2 m-0">
            Sin pantallas simuladas: recorre el producto real con subtítulos en español de la colocación al modelo de
            alianza comercial.
          </p>
        </div>

        {/* Active Video Meta Bar */}
        <div className="mt-6 max-w-[860px] mx-auto flex flex-wrap items-baseline justify-between gap-2 pb-2.5">
          <div className="min-w-0">
            <h3 className="text-[16px] sm:text-[18px] font-bold text-[#0F172A] tracking-tight m-0">
              {activeVideo.title}
            </h3>
            <p className="text-[13px] text-[#64748B] m-0 mt-0.5">{activeVideo.summary}</p>
          </div>
          <span className="text-[12.5px] font-mono tabular-nums font-semibold text-[#1F3A5F] whitespace-nowrap shrink-0">
            Duración {activeVideo.duration}
          </span>
        </div>

        {/* Large Centered 16:9 Product Video Player */}
        <div className="max-w-[860px] mx-auto rounded-2xl overflow-hidden bg-[#0B0F17] aspect-video shadow-[0_24px_60px_rgba(15,23,42,0.16)] ring-1 ring-black/10">
          <video
            key={activeVideo.src}
            src={activeVideo.src}
            controls
            autoPlay={autoPlayOnSelect}
            playsInline
            preload="metadata"
            className="w-full h-full object-contain"
          >
            <track
              key={activeVideo.vtt}
              kind="subtitles"
              src={activeVideo.vtt}
              srcLang="es"
              label="Español"
              default
            />
          </video>
        </div>

        {/* Clean 6-Clip Selector Grid Beneath Player */}
        <div
          role="tablist"
          aria-label="Seleccionar video de demostración"
          className="mt-4 max-w-[860px] mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
        >
          {DEMO_VIDEOS.map((vid) => {
            const isCurrent = vid.id === activeVideo.id;
            return (
              <button
                key={vid.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => onSelectVideo(vid.id)}
                className={`text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-1.5 ${
                  isCurrent
                    ? "bg-[#1F3A5F] text-white border-[#1F3A5F]"
                    : "bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:border-[#94A3B8] hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <Play
                    className={`w-3 h-3 fill-current shrink-0 ${isCurrent ? "text-[#E2C2A6]" : "text-[#64748B]"}`}
                    aria-hidden="true"
                  />
                  <span
                    className={`font-mono tabular-nums text-[11px] font-semibold ${
                      isCurrent ? "text-[#E2C2A6]" : "text-[#64748B]"
                    }`}
                  >
                    {vid.duration}
                  </span>
                </div>
                <span className="text-[12.5px] font-semibold leading-snug line-clamp-2">{vid.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
