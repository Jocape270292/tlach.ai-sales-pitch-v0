import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCheck,
  FileText,
  HelpCircle,
  Lock,
  Maximize2,
  Play,
  Receipt,
  RotateCcw,
  Send,
} from "lucide-react";
import { formatMxn } from "../deckEconomics";
import {
  type ChatBubbleButton,
  type ChatMessage,
  type EvidenceKind,
  FAQ_MENU_OPTIONS,
  type PlayableStage,
  type VideoId,
} from "../immersiveEngine";

import leakPhoto from "../assets/images/fuga_fregadero_evidencia_1797823390353.jpg";

interface WhatsAppPhoneProps {
  messages: ChatMessage[];
  propertyName: string;
  monthlyRent: number;
  isTyping: boolean;
  islandStatus: string;
  askedFaqIds: string[];
  fillMobile?: boolean;
  onPlayNextStage: (targetStage: PlayableStage) => void;
  onApproveVisit: (messageId: string) => void;
  onSelectFaq: (id: string, prompt: string) => void;
  onSendText: (text: string) => void;
  onOpenFaqMenu: () => void;
  onPlayVideo: (videoId: VideoId) => void;
  onOpenCartera: () => void;
  onOpenEvidence: (kind: EvidenceKind) => void;
  onOpenRegister: () => void;
  onReset: () => void;
}

const QUICK_CHIPS = [
  { label: "¿Qué quieres saber?", kind: "faq_menu" as const },
  { label: "Adelanto sin costo", kind: "text" as const, text: "¿Cómo funciona el adelanto de comisiones?" },
  { label: "¿Sin aval ni fianza?", kind: "text" as const, text: "¿Piden fianza, aval o póliza jurídica?" },
  { label: "Tu Renta vs. Pro", kind: "text" as const, text: "¿Cuál es la diferencia práctica entre Tu Renta y Tu Renta Pro?" },
  { label: "10% kickback", kind: "text" as const, text: "¿Cuánto gano de kickback con Pro?" },
] as const;

export function WhatsAppPhone({
  messages,
  propertyName,
  monthlyRent,
  isTyping,
  islandStatus,
  askedFaqIds,
  fillMobile = false,
  onPlayNextStage,
  onApproveVisit,
  onSelectFaq,
  onSendText,
  onOpenFaqMenu,
  onPlayVideo,
  onOpenCartera,
  onOpenEvidence,
  onOpenRegister,
  onReset,
}: WhatsAppPhoneProps) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    setDraft("");
    onSendText(clean);
  };

  const handleBubbleButton = (btn: ChatBubbleButton, messageId: string) => {
    if (btn.kind === "play_next" && btn.nextStage) {
      onPlayNextStage(btn.nextStage);
    } else if (btn.kind === "approve_visit") {
      onApproveVisit(messageId);
    } else if (btn.kind === "play_video" && btn.videoId) {
      onPlayVideo(btn.videoId);
    } else if (btn.kind === "scroll_cartera") {
      onOpenCartera();
    } else if (btn.kind === "open_booking") {
      onOpenRegister();
    } else if (btn.kind === "open_faq_menu") {
      onOpenFaqMenu();
    }
  };

  const nowTime = new Date().toLocaleTimeString("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const phoneBody = (
    <div
      className={`flex flex-col h-full w-full overflow-hidden bg-[#EFEAE2] ${
        fillMobile ? "" : "rounded-[42px]"
      }`}
    >
      {/* iOS Status Bar + Dynamic Island (Desktop iPhone Frame) */}
      {!fillMobile && (
        <div className="bg-[#075E54] text-white px-5 pt-2.5 pb-1 flex items-center justify-between text-[11px] font-semibold tracking-tight select-none shrink-0">
          <span className="font-mono tabular-nums">{nowTime}</span>
          <div className="bg-black text-white/95 rounded-full px-3 py-1 flex items-center gap-1.5 text-[10.5px] font-medium max-w-[196px] shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] shrink-0" aria-hidden="true" />
            <span className="truncate">{isTyping ? "Tlachito escribiendo..." : islandStatus}</span>
          </div>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="text-[10px]">5G</span>
            <span className="inline-flex items-center w-5 h-2.5 rounded-[3px] border border-white/80 p-[1px]">
              <span className="block w-full h-full bg-[#25D366] rounded-[1px]" />
            </span>
          </div>
        </div>
      )}

      {/* WhatsApp Contact Header */}
      <div className="bg-[#075E54] text-white px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0 border-b border-black/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-full bg-[#EFEAE2] text-[#075E54] font-extrabold text-[13px] flex items-center justify-center shrink-0 tracking-tight"
            aria-hidden="true"
          >
            tl
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[14.5px] font-bold leading-tight truncate">
                Tlachito · {propertyName}
              </span>
              <span
                className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#25D366] text-[#075E54] shrink-0"
                title="Cuenta verificada"
                aria-label="Cuenta verificada"
              >
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            </div>
            <p className="text-[11.5px] text-white/85 leading-tight truncate m-0">
              {isTyping ? "escribiendo…" : `en línea · Renta ${formatMxn(monthlyRent)}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenFaqMenu}
            title="¿Qué quieres saber?"
            aria-label="Mostrar menú de preguntas frecuentes en WhatsApp"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/90 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reiniciar conversación"
            aria-label="Reiniciar conversación con Tlachito"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/90 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Scrollable Chat Feed */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className="wa-wallpaper flex-1 min-h-0 overflow-y-auto px-3 py-3 flex flex-col gap-2"
      >
        <div className="self-center max-w-[94%] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFEECD] text-[#54656F] text-[11px] leading-snug text-center shadow-2xs mb-0.5">
          <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Demo jugable · Toca el botón verde o cualquier Check, recibo o foto</span>
        </div>

        {messages.map((msg) => {
          if (msg.side === "divider") {
            return (
              <div
                key={msg.id}
                className="self-center mt-1 mb-0.5 px-2.5 py-1 rounded-md bg-white/95 text-[#54656F] text-[10px] font-semibold uppercase tracking-wider shadow-2xs"
              >
                {msg.text}
              </div>
            );
          }

          const isOut = msg.side === "out";
          const hasFooterControls = Boolean(msg.menuKind || msg.primaryAction || msg.secondaryAction);
          const isPlayableActive =
            (msg.primaryAction?.kind === "play_next" && !msg.consumed) ||
            (msg.primaryAction?.kind === "approve_visit" && !msg.visitApproved) ||
            msg.primaryAction?.kind === "open_booking";

          return (
            <div
              key={msg.id}
              className={`wa-bubble-in relative max-w-[93%] rounded-xl text-[13px] leading-[1.42] text-[#111B21] shadow-[0_1px_1px_rgba(11,20,26,0.13)] whitespace-pre-line break-words ${
                isOut
                  ? "self-end bg-[#D9FDD3] rounded-tr-xs px-3 pt-2 pb-1.5"
                  : `self-start bg-white rounded-tl-xs px-3 pt-2 ${hasFooterControls ? "pb-0" : "pb-1.5"}`
              }`}
            >
              {/* Rich Photo Evidence Attachment */}
              {msg.attachment?.kind === "leak_photo" && (
                <button
                  type="button"
                  onClick={() => onOpenEvidence("leak_photo")}
                  aria-label="Ampliar foto de evidencia de fuga bajo el fregadero"
                  className="group relative block w-full mb-2 rounded-lg overflow-hidden bg-[#0F172A] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#008069]"
                >
                  <img
                    src={leakPhoto}
                    alt="Foto de fuga bajo el fregadero enviada por Daniela"
                    referrerPolicy="no-referrer"
                    className="w-full h-[156px] object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-2.5 py-2 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold leading-tight truncate">{msg.attachment.title}</div>
                      <div className="text-[10px] text-white/85 truncate">{msg.attachment.meta}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-black/50 px-2 py-0.5 rounded shrink-0">
                      <Maximize2 className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Ver</span>
                    </span>
                  </div>
                </button>
              )}

              <p className="m-0">{msg.text}</p>

              {/* Rich PDF / Payment Receipt Document Attachment */}
              {(msg.attachment?.kind === "check_pdf" || msg.attachment?.kind === "receipt_pdf") && (
                <button
                  type="button"
                  onClick={() => onOpenEvidence(msg.attachment!.kind)}
                  aria-label={`Abrir vista previa de ${msg.attachment.title}`}
                  className="mt-2 w-full text-left p-2.5 rounded-lg bg-[#F0F2F5] hover:bg-[#E7ECEF] border border-black/8 transition-colors flex items-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#008069]"
                >
                  <div
                    className={`w-9 h-10 rounded-md flex flex-col items-center justify-center shrink-0 text-white ${
                      msg.attachment.kind === "check_pdf" ? "bg-[#B91C1C]" : "bg-[#008069]"
                    }`}
                  >
                    {msg.attachment.kind === "check_pdf" ? (
                      <FileText className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Receipt className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span className="text-[8px] font-bold uppercase tracking-wider leading-none mt-0.5">PDF</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-bold text-[#111B21] truncate">{msg.attachment.title}</div>
                    <div className="text-[11px] text-[#54656F] truncate">{msg.attachment.subtitle}</div>
                    <div className="text-[10.5px] font-semibold text-[#007A63] truncate mt-0.5 tabular-nums">
                      {msg.attachment.meta} · Tocar para abrir
                    </div>
                  </div>
                </button>
              )}

              {msg.cardTitle && (
                <div className="mt-2 p-2.5 rounded-lg bg-[#F0F2F5] border border-black/5">
                  <div className="text-[11.5px] font-bold text-[#007A63] mb-1">{msg.cardTitle}</div>
                  <ul className="m-0 p-0 list-none space-y-0.5">
                    {(msg.cardLines || []).map((line, idx) => (
                      <li key={idx} className="text-[11.5px] text-[#3B4A54] pl-3 relative tabular-nums">
                        <span className="absolute left-0 text-[#00A884] font-bold" aria-hidden="true">
                          •
                        </span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-[#54656F] select-none font-mono tabular-nums">
                <span>{msg.time}</span>
                {isOut && <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" aria-hidden="true" />}
              </div>

              {/* Interactive FAQ Menu inside WhatsApp Bubble */}
              {msg.menuKind === "faq" && (
                <div
                  role="group"
                  aria-label="¿Qué quieres saber?"
                  className="-mx-3 mt-1.5 border-t border-black/8 overflow-hidden rounded-b-xl bg-[#FAFBFA]"
                >
                  <div className="px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#007A63] border-b border-black/6">
                    ¿Qué quieres saber?
                  </div>
                  <div className="divide-y divide-black/6">
                    {FAQ_MENU_OPTIONS.map((opt) => {
                      const asked = askedFaqIds.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onSelectFaq(opt.id, opt.prompt)}
                          className="w-full px-3 py-2.5 text-left text-[12px] font-semibold text-[#111B21] hover:bg-[#EAF6F3] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="leading-snug">{opt.label}</span>
                          {asked ? (
                            <Check className="w-3.5 h-3.5 text-[#008069] shrink-0" aria-label="Respondida" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5 text-[#008069] shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Playable Primary & Secondary Interactive Buttons */}
              {(msg.primaryAction || msg.secondaryAction) && (
                <div className="-mx-3 mt-1.5 border-t border-black/8 overflow-hidden rounded-b-xl">
                  {msg.primaryAction && (
                    <div className={isPlayableActive ? "p-2 bg-[#F0FDF4]" : ""}>
                      <button
                        type="button"
                        disabled={
                          (msg.primaryAction.kind === "approve_visit" && Boolean(msg.visitApproved)) ||
                          (msg.primaryAction.kind === "play_next" && Boolean(msg.consumed))
                        }
                        onClick={() => handleBubbleButton(msg.primaryAction!, msg.id)}
                        className={`w-full px-3 py-2.5 text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default ${
                          msg.primaryAction.kind === "approve_visit" && msg.visitApproved
                            ? "text-[#166534] bg-[#DCFCE7]"
                            : msg.primaryAction.kind === "play_next" && msg.consumed
                              ? "text-[#166534] bg-[#F8FAFC] font-semibold py-2 text-[11.5px]"
                              : isPlayableActive
                                ? "rounded-lg bg-[#008069] hover:bg-[#016B58] text-white shadow-xs"
                                : "text-[#007A63] bg-white hover:bg-[#F0F7F5]"
                        }`}
                      >
                        {msg.primaryAction.kind === "approve_visit" && msg.visitApproved ? (
                          <>
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>Visita aprobada (por atender)</span>
                          </>
                        ) : msg.primaryAction.kind === "play_next" && msg.consumed ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Listo · {msg.primaryAction.label.replace(/\s*→$/, "")}</span>
                          </>
                        ) : (
                          <>
                            {msg.primaryAction.kind === "play_video" && (
                              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            )}
                            <span>{msg.primaryAction.label}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {msg.secondaryAction && (
                    <button
                      type="button"
                      onClick={() => handleBubbleButton(msg.secondaryAction!, msg.id)}
                      className="w-full px-3 py-2 text-[11.5px] font-semibold text-[#3B4A54] bg-white hover:bg-[#F5F6F6] border-t border-black/6 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {msg.secondaryAction.kind === "play_video" && (
                        <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                      )}
                      <span>{msg.secondaryAction.label}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div
            aria-label="Tlachito está escribiendo"
            className="self-start bg-white rounded-xl rounded-tl-xs px-3.5 py-2.5 shadow-[0_1px_1px_rgba(11,20,26,0.13)] flex items-center gap-1"
          >
            <span className="wa-typing-dot" />
            <span className="wa-typing-dot" />
            <span className="wa-typing-dot" />
          </div>
        )}
      </div>

      {/* Quick Objection Chips */}
      <div
        role="region"
        aria-label="Accesos rápidos de WhatsApp"
        className="bg-[#EFEAE2] border-t border-black/6 px-2.5 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0"
      >
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => {
              if (chip.kind === "faq_menu") onOpenFaqMenu();
              else onSendText(chip.text);
            }}
            className="px-2.5 py-1 rounded-full bg-white hover:bg-[#E7F5F2] border border-[#008069]/25 text-[#075E54] text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Interactive WhatsApp Composer */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#F0F2F5] px-2.5 py-2 flex items-center gap-2 border-t border-black/6 shrink-0"
      >
        <label htmlFor="wa-composer-input" className="sr-only">
          Escribe un mensaje a Tlachito
        </label>
        <input
          id="wa-composer-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Pregúntale lo que quieras a Tlachito…"
          className="flex-1 h-9 px-3.5 rounded-full bg-white border border-black/10 text-[13px] text-[#111B21] placeholder:text-[#667781] focus-visible:outline-2 focus-visible:outline-[#008069]"
        />
        <button
          type="submit"
          aria-label="Enviar mensaje a Tlachito"
          className="w-9 h-9 rounded-full bg-[#008069] hover:bg-[#016B58] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {!fillMobile && (
        <div className="bg-[#F0F2F5] pb-2 pt-0.5 flex justify-center shrink-0" aria-hidden="true">
          <div className="w-28 h-1 rounded-full bg-black/25" />
        </div>
      )}
    </div>
  );

  if (fillMobile) {
    return (
      <section aria-label="Simulador interactivo de Tlachito en WhatsApp" className="w-full h-full flex flex-col">
        {phoneBody}
      </section>
    );
  }

  return (
    <section
      aria-label="Simulador interactivo de Tlachito en WhatsApp"
      className="relative w-full max-w-[420px] h-full max-h-[750px] mx-auto"
    >
      <div className="w-full h-full rounded-[50px] p-[9px] bg-gradient-to-b from-[#45433F] via-[#252422] to-[#1A1918] shadow-[0_28px_68px_rgba(15,23,42,0.24),0_2px_8px_rgba(15,23,42,0.12)] ring-1 ring-white/15">
        <div className="w-full h-full rounded-[42px] overflow-hidden bg-black">{phoneBody}</div>
      </div>
    </section>
  );
}
