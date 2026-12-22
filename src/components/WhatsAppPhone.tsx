import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  Check,
  CheckCheck,
  ChevronLeft,
  FileText,
  Lock,
  Maximize2,
  Mic,
  Phone,
  Play,
  Plus,
  Receipt,
  RotateCcw,
  SendHorizontal,
  Sticker,
  Video,
} from "lucide-react";
import { TodayInbox } from "./TodayInbox";
import type { OperationFocus } from "../immersiveEngine";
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
  todayMode?: boolean;
  operationFocus?: OperationFocus;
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
  onPlayVideo: (videoId?: VideoId) => void;
  onOpenCartera: () => void;
  onOpenEvidence: (kind: EvidenceKind) => void;
  onOpenRegister: () => void;
  onReset: () => void;
}

/** Authentic Meta Verified blue scalloped seal used on WhatsApp iOS Business accounts */
function MetaVerifiedSeal() {
  return (
    <svg
      viewBox="0 0 22 22"
      className="w-[15px] h-[15px] shrink-0"
      aria-label="Cuenta comercial verificada"
    >
      <path
        fill="#1D9BF0"
        d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816z"
      />
      <path
        fill="#FFFFFF"
        d="M9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"
      />
    </svg>
  );
}

/** Exact iOS Status Bar Signal + Wi-Fi + Battery Vector Glyphs */
function IOSStatusIcons() {
  return (
    <div className="flex items-center gap-[5px] text-[#0A0A0A]" aria-hidden="true">
      {/* 4-bar Cellular Signal */}
      <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor">
        <rect x="0" y="7.6" width="2.7" height="3.4" rx="0.85" />
        <rect x="4.2" y="5.3" width="2.7" height="5.7" rx="0.85" />
        <rect x="8.4" y="2.9" width="2.7" height="8.1" rx="0.85" />
        <rect x="12.6" y="0.5" width="2.7" height="10.5" rx="0.85" />
      </svg>
      {/* Wi-Fi Arc */}
      <svg
        width="14"
        height="11"
        viewBox="0 0 16 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      >
        <path d="M1.4 4.1a9.4 9.4 0 0 1 13.2 0" />
        <path d="M4.1 6.9a5.5 5.5 0 0 1 7.8 0" />
        <circle cx="8" cy="10" r="1.15" fill="currentColor" stroke="none" />
      </svg>
      {/* iOS Battery with Terminal Nub */}
      <div className="flex items-center gap-[1.5px]">
        <div className="w-[23px] h-[11.5px] rounded-[3.4px] border border-[#0A0A0A]/45 p-[1.5px] flex items-center">
          <div className="w-[84%] h-full rounded-[1.5px] bg-[#0A0A0A]" />
        </div>
        <div className="w-[1.5px] h-[4px] rounded-r-[1px] bg-[#0A0A0A]/45" />
      </div>
    </div>
  );
}

export function WhatsAppPhone({
  todayMode=false, operationFocus,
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
  const inputRef = useRef<HTMLInputElement | null>(null);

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

  const hasDraft = draft.trim().length > 0;

  const phoneScreen = (
    <div
      className={`relative flex flex-col h-full w-full overflow-hidden bg-[#EFEAE2] ${
        fillMobile ? "" : "rounded-[48px]"
      }`}
      style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Plus Jakarta Sans", sans-serif',
      }}
    >
      {/* iOS Status Bar + Precision iPhone 18 Pro Max Dynamic Island */}
      {!fillMobile && (
        <div className="bg-[#F6F6F6]/96 backdrop-blur-md text-[#0A0A0A] px-6 pt-[11px] pb-[6px] flex items-center justify-between select-none shrink-0 relative z-10">
          <span className="text-[13.5px] font-semibold tracking-tight tabular-nums w-[54px] pl-0.5">
            {nowTime}
          </span>

          {/* Precision iPhone 18 Pro Max Dynamic Island with Sapphire Front Camera Optics */}
          <div
            title={islandStatus}
            className={`relative bg-[#050507] text-white rounded-full flex items-center shadow-[inset_0_0_0_0.6px_rgba(255,255,255,0.13),0_1px_2px_rgba(0,0,0,0.35)] transition-all duration-300 ${
              isTyping
                ? "px-3.5 h-[26px] max-w-[184px] justify-center gap-1.5"
                : "w-[104px] h-[26px] px-3 justify-between"
            }`}
          >
            {isTyping ? (
              <span className="text-[10.5px] font-medium text-white/92 truncate">
                Tlachito escribiendo…
              </span>
            ) : (
              <>
                {/* Recessed Under-Glass TrueDepth Face ID Sensor */}
                <span
                  aria-hidden="true"
                  className="w-[30px] h-[4px] rounded-full bg-gradient-to-r from-[#0E1118] via-[#1C2230] to-[#0E1118]"
                />
                {/* Sapphire Front Camera Lens Ring with Optical Depth */}
                <span
                  aria-hidden="true"
                  className="w-[12px] h-[12px] rounded-full bg-[#090D18] ring-[1px] ring-white/12 flex items-center justify-center shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]"
                >
                  <span
                    className="w-[6px] h-[6px] rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle at 35% 35%, #5B8CE8 0%, #1F3970 42%, #080E1D 100%)",
                    }}
                  />
                </span>
              </>
            )}
          </div>

          <IOSStatusIcons />
        </div>
      )}

      {todayMode ? <TodayInbox focus={operationFocus}/> : <>
      {/* Exact WhatsApp for iOS Light Navigation Bar */}
      <div className="bg-[#F6F6F6]/96 backdrop-blur-md text-[#111B21] px-2.5 py-[7px] flex items-center justify-between gap-2 shrink-0 border-b border-[#DCDCE0] relative z-10">
        <div className="flex items-center gap-1.5 min-w-0">
          {/* Native iOS Back Chevron + Unread Chats Count */}
          <button
            type="button"
            onClick={onOpenFaqMenu}
            title="Abrir menú de preguntas de Tlachito"
            aria-label="Abrir preguntas rápidas de Tlachito"
            className="flex items-center text-[#111B21] hover:opacity-70 transition-opacity pr-0.5 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-[24px] h-[24px] -ml-1 stroke-[2.15]" aria-hidden="true" />
            <span className="text-[13px] font-medium -ml-1 tabular-nums">3</span>
          </button>

          {/* Contact Avatar */}
          <div
            className="w-[36px] h-[36px] rounded-full bg-gradient-to-br from-[#1F3A5F] to-[#0E223D] text-white font-extrabold text-[13px] flex items-center justify-center shrink-0 tracking-tight shadow-2xs ring-1 ring-black/8"
            aria-hidden="true"
          >
            tl
          </div>

          {/* Contact Name + Official Blue Meta Verified Seal + Live Status */}
          <div className="min-w-0 ml-0.5">
            <div className="flex items-center gap-1">
              <span className="text-[15px] font-semibold text-[#111B21] leading-tight truncate">
                Tlachito
              </span>
              <MetaVerifiedSeal />
            </div>
            <p className="text-[11.5px] text-[#667781] leading-tight truncate m-0">
              {isTyping
                ? "escribiendo..."
                : `en línea · ${propertyName} (${formatMxn(monthlyRent)})`}
            </p>
          </div>
        </div>

        {/* Exact WhatsApp iOS Right Navigation Icons: Video Call & Voice Call */}
        <div className="flex items-center gap-0.5 shrink-0 pr-0.5">
          <button
            type="button"
            onClick={() => onPlayVideo()}
            title="Ver videos reales de tlach.ai"
            aria-label="Videollamada · Ver videos reales de tlach.ai"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#111B21] hover:bg-black/6 transition-colors cursor-pointer"
          >
            <Video className="w-[19px] h-[19px] stroke-[1.75]" />
          </button>
          <button
            type="button"
            onClick={onOpenRegister}
            title="Registrar inmobiliaria"
            aria-label="Llamada · Registrar inmobiliaria"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#111B21] hover:bg-black/6 transition-colors cursor-pointer"
          >
            <Phone className="w-[18px] h-[18px] stroke-[1.75]" />
          </button>
          {fillMobile && (
            <button
              type="button"
              onClick={onReset}
              title="Reiniciar conversación"
              aria-label="Reiniciar conversación con Tlachito"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#54656F] hover:bg-black/6 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 stroke-[1.9]" />
            </button>
          )}
        </div>
      </div>

      {/* Pure Native WhatsApp iOS Scrollable Chat Feed */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className="wa-wallpaper flex-1 min-h-0 overflow-y-auto px-3.5 py-2.5 flex flex-col gap-[7px]"
      >
        {/* Exact iOS Sticky Date Chip */}
        <div className="self-center px-2.5 py-[3px] rounded-[8px] bg-white/92 text-[#54656F] text-[11px] font-semibold shadow-[0_1px_0.5px_rgba(11,20,26,0.12)]">
          Hoy
        </div>

        {/* Exact WhatsApp iOS Yellow E2E Encryption Banner */}
        <div className="self-center max-w-[92%] flex items-start justify-center gap-1.5 px-3 py-1.5 rounded-[9px] bg-[#FFF5C4] text-[#54656F] text-[11px] leading-[1.35] text-center shadow-[0_1px_0.5px_rgba(11,20,26,0.08)] mb-0.5">
          <Lock className="w-3 h-3 shrink-0 mt-[2px]" aria-hidden="true" />
          <span>
            Los mensajes y las llamadas están cifrados de extremo a extremo. Cuenta comercial oficial de tlach.ai.
          </span>
        </div>

        {messages.map((msg) => {
          if (msg.side === "divider") {
            return (
              <div
                key={msg.id}
                className="self-center my-1 px-2.5 py-[3px] rounded-[8px] bg-white/92 text-[#54656F] text-[10.5px] font-semibold tracking-tight shadow-[0_1px_0.5px_rgba(11,20,26,0.12)]"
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
              className={`wa-bubble-in relative max-w-[90%] rounded-[14px] text-[13.5px] leading-[1.38] text-[#111B21] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] whitespace-pre-line break-words ${
                isOut
                  ? "self-end bg-[#D9FDD3] rounded-tr-[4px] px-2.5 pt-[7px] pb-[5px] mr-1"
                  : `self-start bg-white rounded-tl-[4px] px-2.5 pt-[7px] ml-1 ${
                      hasFooterControls ? "pb-0" : "pb-[5px]"
                    }`
              }`}
            >
              {/* Exact WhatsApp iOS Curved Speech Bubble Tail SVG */}
              {isOut ? (
                <svg
                  viewBox="0 0 8 13"
                  width="8"
                  height="13"
                  className="absolute top-0 -right-[7px] text-[#D9FDD3] pointer-events-none"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z"
                  />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 8 13"
                  width="8"
                  height="13"
                  className="absolute top-0 -left-[7px] text-white pointer-events-none"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z"
                  />
                </svg>
              )}

              {/* Authentic WhatsApp iOS Photo Attachment */}
              {msg.attachment?.kind === "leak_photo" && (
                <button
                  type="button"
                  onClick={() => onOpenEvidence("leak_photo")}
                  aria-label="Ampliar foto de evidencia de fuga bajo el fregadero"
                  className="group relative block -mx-1 -mt-0.5 mb-1.5 rounded-[10px] overflow-hidden bg-[#0F172A] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1DAB61]"
                >
                  <img
                    src={leakPhoto}
                    alt="Foto de fuga bajo el fregadero enviada por Daniela"
                    referrerPolicy="no-referrer"
                    className="w-full h-[156px] object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-2.5 py-1.5 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold leading-tight truncate">
                        {msg.attachment.title}
                      </div>
                      <div className="text-[10px] text-white/85 truncate">{msg.attachment.meta}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-black/45 px-2 py-0.5 rounded-full shrink-0">
                      <Maximize2 className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Ver</span>
                    </span>
                  </div>
                </button>
              )}

              <p className="m-0">{msg.text}</p>

              {/* Authentic WhatsApp iOS PDF Document Card */}
              {(msg.attachment?.kind === "check_pdf" || msg.attachment?.kind === "receipt_pdf") && (
                <button
                  type="button"
                  onClick={() => onOpenEvidence(msg.attachment!.kind)}
                  aria-label={`Abrir vista previa de ${msg.attachment.title}`}
                  className="mt-1.5 w-full text-left rounded-[10px] bg-[#F5F6F6] hover:bg-[#ECEEEF] border border-black/6 overflow-hidden transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1DAB61]"
                >
                  <div className="p-2 flex items-center gap-2.5">
                    <div
                      className={`w-9 h-10 rounded-[7px] flex flex-col items-center justify-center shrink-0 text-white ${
                        msg.attachment.kind === "check_pdf" ? "bg-[#D93025]" : "bg-[#1DAB61]"
                      }`}
                    >
                      {msg.attachment.kind === "check_pdf" ? (
                        <FileText className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Receipt className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span className="text-[7.5px] font-bold uppercase tracking-wider leading-none mt-0.5">
                        PDF
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-semibold text-[#111B21] truncate">
                        {msg.attachment.title}
                      </div>
                      <div className="text-[11px] text-[#667781] truncate">
                        {msg.attachment.subtitle}
                      </div>
                      <div className="text-[10.5px] font-medium text-[#007AFF] truncate mt-0.5 tabular-nums">
                        {msg.attachment.meta} · 1 pág. · PDF
                      </div>
                    </div>
                  </div>
                </button>
              )}

              {msg.cardTitle && (
                <div className="mt-1.5 p-2.5 rounded-[10px] bg-[#F5F6F6] border border-black/5">
                  <div className="text-[11.5px] font-bold text-[#008069] mb-1">{msg.cardTitle}</div>
                  <ul className="m-0 p-0 list-none space-y-0.5">
                    {(msg.cardLines || []).map((line, idx) => (
                      <li key={idx} className="text-[11.5px] text-[#3B4A54] pl-3 relative tabular-nums">
                        <span className="absolute left-0 text-[#1DAB61] font-bold" aria-hidden="true">
                          •
                        </span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Exact WhatsApp iOS Timestamp + Double Blue Read Checkmarks */}
              <div className="flex items-center justify-end gap-1 mt-0.5 text-[10.5px] text-[#667781] select-none tabular-nums">
                <span>{msg.time}</span>
                {isOut && <CheckCheck className="w-[15px] h-[15px] text-[#34B7F1]" aria-hidden="true" />}
              </div>

              {/* Interactive WhatsApp Business List Menu (triggered via +) */}
              {msg.menuKind === "faq" && (
                <div
                  role="group"
                  aria-label="¿Qué quieres saber?"
                  className="-mx-2.5 mt-1.5 border-t border-[#E5E7EB] overflow-hidden rounded-b-[14px] bg-white"
                >
                  <div className="px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#667781] bg-[#FAFAFA] border-b border-[#EFEFEF]">
                    ¿Qué quieres saber?
                  </div>
                  <div className="divide-y divide-[#EFEFEF]">
                    {FAQ_MENU_OPTIONS.map((opt) => {
                      const asked = askedFaqIds.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onSelectFaq(opt.id, opt.prompt)}
                          className="w-full px-3 py-2 text-left text-[12.5px] font-medium text-[#007AFF] hover:bg-[#F5F9FF] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="leading-snug">{opt.label}</span>
                          {asked ? (
                            <Check className="w-3.5 h-3.5 text-[#1DAB61] shrink-0" aria-label="Respondida" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5 text-[#007AFF] shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Authentic WhatsApp Business iOS Interactive Footer Buttons */}
              {(msg.primaryAction || msg.secondaryAction) && (
                <div className="-mx-2.5 mt-1.5 border-t border-[#E5E7EB] overflow-hidden rounded-b-[14px]">
                  {msg.primaryAction && (
                    <div className={isPlayableActive ? "p-1.5 bg-[#F4FBF7]" : ""}>
                      <button
                        type="button"
                        disabled={
                          (msg.primaryAction.kind === "approve_visit" && Boolean(msg.visitApproved)) ||
                          (msg.primaryAction.kind === "play_next" && Boolean(msg.consumed))
                        }
                        onClick={() => handleBubbleButton(msg.primaryAction!, msg.id)}
                        className={`w-full px-3 py-2 text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default ${
                          msg.primaryAction.kind === "approve_visit" && msg.visitApproved
                            ? "text-[#166534] bg-[#DCFCE7]"
                            : msg.primaryAction.kind === "play_next" && msg.consumed
                              ? "text-[#166534] bg-[#F8FAFC] py-1.5 text-[12px]"
                              : isPlayableActive
                                ? "rounded-[10px] bg-[#1DAB61] hover:bg-[#179654] text-white shadow-2xs"
                                : "text-[#007AFF] bg-white hover:bg-[#F5F9FF]"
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
                      className="w-full px-3 py-2 text-[12.5px] font-medium text-[#007AFF] bg-white hover:bg-[#F5F9FF] border-t border-[#E5E7EB] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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
            className="self-start bg-white rounded-[14px] rounded-tl-[4px] ml-1 px-3.5 py-2.5 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] flex items-center gap-1"
          >
            <span className="wa-typing-dot" />
            <span className="wa-typing-dot" />
            <span className="wa-typing-dot" />
          </div>
        )}
      </div>

      {/* Exact WhatsApp for iOS Bottom Composer Bar (zero extra quick-chips clutter) */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#F6F6F6] px-2.5 pt-2 pb-1.5 flex items-center gap-2 border-t border-[#DCDCE0] shrink-0 relative z-10"
      >
        <button
          type="button"
          onClick={onOpenFaqMenu}
          title="Más opciones · ¿Qué quieres saber?"
          aria-label="Abrir menú rápido de preguntas en WhatsApp"
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#111B21] hover:bg-black/6 shrink-0 transition-colors cursor-pointer"
        >
          <Plus className="w-[22px] h-[22px] stroke-[2]" />
        </button>

        <label htmlFor="wa-composer-input" className="sr-only">
          Escribe un mensaje a Tlachito
        </label>
        <div className="flex-1 h-[34px] rounded-full bg-white border border-[#D4D6DA] pl-3.5 pr-2 flex items-center gap-1.5 focus-within:border-[#1DAB61]">
          <input
            ref={inputRef}
            id="wa-composer-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Mensaje"
            className="flex-1 min-w-0 bg-transparent text-[14px] text-[#111B21] placeholder:text-[#8696A0] focus:outline-none"
          />
          <button
            type="button"
            onClick={onOpenFaqMenu}
            aria-label="Stickers y respuestas rápidas"
            className="text-[#54656F] hover:text-[#111B21] p-0.5 cursor-pointer shrink-0"
          >
            <Sticker className="w-[18px] h-[18px] stroke-[1.7]" />
          </button>
        </div>

        {hasDraft ? (
          <button
            type="submit"
            aria-label="Enviar mensaje a Tlachito"
            className="w-[34px] h-[34px] rounded-full bg-[#1DAB61] hover:bg-[#179654] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer shadow-2xs"
          >
            <SendHorizontal className="w-[17px] h-[17px]" />
          </button>
        ) : (
          <div className="flex items-center gap-0.5 shrink-0 text-[#111B21]">
            <button
              type="button"
              onClick={() => onOpenEvidence("leak_photo")}
              title="Ver evidencia fotográfica"
              aria-label="Cámara · Ver evidencia fotográfica"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/6 transition-colors cursor-pointer"
            >
              <Camera className="w-[20px] h-[20px] stroke-[1.75]" />
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              title="Escribir mensaje a Tlachito"
              aria-label="Micrófono · Enfocar mensaje a Tlachito"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/6 transition-colors cursor-pointer"
            >
              <Mic className="w-[20px] h-[20px] stroke-[1.75]" />
            </button>
          </div>
        )}
      </form>

      </>}
      {/* Authentic iOS Home Indicator Bar */}
      {!fillMobile && (
        <div className="bg-[#F6F6F6] pb-2 pt-1.5 flex justify-center shrink-0 relative z-10" aria-hidden="true">
          <div className="w-[134px] h-[5px] rounded-full bg-[#0A0A0A]/85" />
        </div>
      )}

      {/* Subtle Laminated Ceramic Shield Glass Specular Reflection Overlay (Desktop Only) */}
      {!fillMobile && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[48px]"
          style={{
            background:
              "linear-gradient(128deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.045) 17%, rgba(255,255,255,0) 34%, rgba(255,255,255,0) 86%, rgba(255,255,255,0.06) 100%)",
            boxShadow:
              "inset 0 1px 0.5px rgba(255,255,255,0.42), inset 0 -1px 1px rgba(0,0,0,0.08)",
          }}
        />
      )}
    </div>
  );

  if (fillMobile) {
    return (
      <section aria-label={todayMode ? "Conversaciones y notificaciones de tu operación hoy" : "Simulador interactivo de Tlachito en WhatsApp"} className="w-full h-full flex flex-col">
        {phoneScreen}
      </section>
    );
  }

  return (
    <section
      aria-label={todayMode ? "iPhone · conversaciones y notificaciones de hoy" : "iPhone 18 Pro Max con simulador interactivo de Tlachito en WhatsApp"}
      className="relative w-full max-w-[396px] h-full max-h-[754px] mx-auto px-[3.5px]"
    >
      {/* Left Rail Sculpted Natural Titanium Buttons: Action + Volume Up + Volume Down */}
      <span
        aria-hidden="true"
        className="absolute left-0 top-[116px] w-[3.5px] h-[28px] rounded-l-[2.5px] shadow-xs"
        style={{
          background: "linear-gradient(180deg, #DBD7CF 0%, #ACA89F 55%, #86827A 100%)",
        }}
      />
      <span
        aria-hidden="true"
        className="absolute left-0 top-[164px] w-[3.5px] h-[54px] rounded-l-[2.5px] shadow-xs"
        style={{
          background: "linear-gradient(180deg, #DBD7CF 0%, #ACA89F 55%, #86827A 100%)",
        }}
      />
      <span
        aria-hidden="true"
        className="absolute left-0 top-[230px] w-[3.5px] h-[54px] rounded-l-[2.5px] shadow-xs"
        style={{
          background: "linear-gradient(180deg, #DBD7CF 0%, #ACA89F 55%, #86827A 100%)",
        }}
      />

      {/* Right Rail Sculpted Buttons: Natural Titanium Side Power + Flush Sapphire Camera Control */}
      <span
        aria-hidden="true"
        className="absolute right-0 top-[186px] w-[3.5px] h-[76px] rounded-r-[2.5px] shadow-xs"
        style={{
          background: "linear-gradient(180deg, #DBD7CF 0%, #ACA89F 55%, #86827A 100%)",
        }}
      />
      <span
        aria-hidden="true"
        className="absolute right-[0.5px] bottom-[152px] w-[2.5px] h-[54px] rounded-r-[2px] bg-[#1C1E24] ring-1 ring-white/25"
      />

      {/* Grade-5 Natural Titanium Ultra-Thin Micro-Bezel Chassis (iPhone 18 Pro Max) */}
      <div
        className="relative w-full h-full rounded-[56px] p-[5px]"
        style={{
          background:
            "linear-gradient(150deg, #E6E2DA 0%, #C6C2B9 18%, #98948B 44%, #827E76 58%, #CDC9C0 82%, #A6A299 100%)",
          boxShadow:
            "0 34px 72px -12px rgba(15, 23, 42, 0.28), 0 8px 20px -4px rgba(15, 23, 42, 0.14), inset 0 0 0 1px rgba(255, 255, 255, 0.62), inset 0 0 0 2px rgba(90, 86, 78, 0.22)",
        }}
      >
        {/* Subtle Machined Natural Titanium Antenna Break Bands */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[66px] left-0 w-[5px] h-[2.5px] bg-[#66625B]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[66px] right-0 w-[5px] h-[2.5px] bg-[#66625B]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[66px] left-0 w-[5px] h-[2.5px] bg-[#66625B]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[66px] right-0 w-[5px] h-[2.5px] bg-[#66625B]/45"
        />

        {/* Ultra-Narrow 1.15mm Ceramic Shield 2 Inner Display Border */}
        <div
          className="w-full h-full rounded-[51px] p-[3px] bg-[#060608] overflow-hidden"
          style={{
            boxShadow:
              "inset 0 0 0 0.75px rgba(255, 255, 255, 0.18), 0 0 0 0.5px rgba(0, 0, 0, 0.4)",
          }}
        >
          <div className="w-full h-full rounded-[48px] overflow-hidden bg-black">
            {phoneScreen}
          </div>
        </div>
      </div>
    </section>
  );
}
