import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CalendarCheck,
  Check,
  FileText,
  Link2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { calculateRentalScenario, formatMxn } from "../deckEconomics";
import type { EvidenceKind, ImmersiveState } from "../immersiveEngine";
import {
  COLOCACION_CANDIDATE_INITIALS,
  COLOCACION_CANDIDATE_NAME,
  COLOCACION_DELIVERY_SLOT,
  COLOCACION_DURATION_SEC,
  COLOCACION_LINK_DISPLAY,
  COLOCACION_TIMELINE_SPEC,
  playSceneCueSfx,
  resolveColocacionStateAtTime,
  resolvePropertyLabel,
} from "../scenes/colocacionTimeline";

interface ColocacionProductStageProps {
  state: ImmersiveState;
  timeSec: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTimeChange: (nextSec: number) => void;
  onOpenEvidence: (kind: EvidenceKind) => void;
  onOpenLegacyVideo?: () => void;
}

const PRODUCT_STEPS = [
  { step: 1, label: "Candidatos" },
  { step: 2, label: "Decisión" },
  { step: 3, label: "Firma" },
  { step: 4, label: "Entrega" },
  { step: 5, label: "Renta" },
] as const;

const DOCUMENT_ROWS = [
  "Identificación oficial",
  "Foto de frente",
  "Comprobantes de ingresos",
  "Referencias",
] as const;

function formatClock(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ColocacionProductStage({
  state,
  timeSec,
  soundEnabled,
  onToggleSound,
  onTimeChange,
  onOpenEvidence,
  onOpenLegacyVideo,
}: ColocacionProductStageProps) {
  const prefersReduced = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReduced);
  const lastFrameRef = useRef<number | null>(null);
  const timeRef = useRef<number>(timeSec);
  const lastBeatIdRef = useRef<string>("");
  const onTimeChangeRef = useRef(onTimeChange);
  onTimeChangeRef.current = onTimeChange;
  timeRef.current = timeSec;

  const sc = useMemo(
    () =>
      calculateRentalScenario({
        monthlyRent: state.monthlyRent,
        ownDealsPerYear: state.ownDealsPerYear,
        referredDealsPerYear: state.referredDealsPerYear,
      }),
    [state.monthlyRent, state.ownDealsPerYear, state.referredDealsPerYear]
  );
  const rentTxt = formatMxn(sc.monthlyRent);
  const propertyLabel = resolvePropertyLabel(state);
  const incomeApprox = formatMxn(Math.round(sc.monthlyRent * 3.4));

  const snapshot = useMemo(
    () => resolveColocacionStateAtTime(state, timeSec),
    [state.propertyName, state.monthlyRent, state.agencyName, timeSec]
  );

  // Fire subtle micro-SFX when crossing into a new semantic moment while playing
  useEffect(() => {
    const prevBeat = lastBeatIdRef.current;
    lastBeatIdRef.current = snapshot.beat.id;
    if (prevBeat && prevBeat !== snapshot.beat.id && isPlaying) {
      playSceneCueSfx(snapshot.beat.sfx, soundEnabled);
    }
  }, [snapshot.beat.id, snapshot.beat.sfx, isPlaying, soundEnabled]);

  // Single authoritative requestAnimationFrame clock
  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(0.25, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      const nextSec = Math.min(COLOCACION_DURATION_SEC, timeRef.current + dt);
      timeRef.current = nextSec;
      onTimeChangeRef.current(nextSec);

      if (nextSec >= COLOCACION_DURATION_SEC) {
        setIsPlaying(false);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (timeRef.current >= COLOCACION_DURATION_SEC) {
      timeRef.current = 0;
      onTimeChange(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((v) => !v);
  };

  const handleReplay = () => {
    lastBeatIdRef.current = "";
    timeRef.current = 0;
    onTimeChange(0);
    setIsPlaying(true);
    playSceneCueSfx("send", soundEnabled);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const nextSec = ratio * COLOCACION_DURATION_SEC;
    timeRef.current = nextSec;
    onTimeChange(nextSec);
  };

  const handleJumpToBeat = (startSec: number, sfx?: "send" | "pop" | "tap" | "chime") => {
    timeRef.current = startSec;
    onTimeChange(startSec);
    playSceneCueSfx(sfx, soundEnabled);
  };

  const { beat, panelStep, logs } = snapshot;
  const progressPct = Math.max(0, Math.min(100, snapshot.progress * 100));

  return (
    <div className="rounded-2xl overflow-hidden border border-[#DFD8CF] shadow-[0_22px_54px_rgba(15,23,42,0.12)] bg-[#111111] flex flex-col">
      {/* Live Serene Horizon Product Viewport */}
      <div
        className="relative p-4 sm:p-5 min-h-[372px] sm:min-h-[404px] flex flex-col gap-3.5"
        style={{
          background: "linear-gradient(115deg, #F2E1CF 0%, #F5EBE1 52%, #E1ECF4 100%)",
        }}
      >
        {/* Subtle Product Breadcrumb + Top Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[#555555] truncate">
              Operaciones <span aria-hidden="true">›</span>{" "}
              <span className="font-bold text-[#111111]">{propertyLabel}</span>
            </div>
            <div className="text-[19px] sm:text-[21px] font-extrabold tracking-[-0.03em] text-[#111111] leading-tight">
              Buscar inquilino
            </div>
          </div>

          <AnimatePresence mode="wait">
            {beat.toastLabel && (
              <motion.span
                key={beat.toastLabel}
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.97 }}
                transition={{ duration: 0.22 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111111] text-white text-[11.5px] font-semibold shadow-md shrink-0"
              >
                <Check className="w-3.5 h-3.5 text-[#4ADE80]" aria-hidden="true" />
                <span>{beat.toastLabel}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* 5-Node Product Stepper matching tlach.ai real UI */}
        <div className="rounded-xl bg-white/75 backdrop-blur-xs border border-white/80 px-3 py-2.5 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
          {PRODUCT_STEPS.map((node, idx) => {
            const done = panelStep > node.step || (node.step === 5 && snapshot.placementCompleted);
            const current = panelStep === node.step && !done;
            return (
              <React.Fragment key={node.step}>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`w-5 h-5 rounded-full text-[10.5px] font-bold flex items-center justify-center transition-colors ${
                      done
                        ? "bg-[#DCFCE7] text-[#166534]"
                        : current
                          ? "bg-[#111111] text-white"
                          : "bg-white border border-[#CBD5E1] text-[#64748B]"
                    }`}
                  >
                    {done ? <Check className="w-3 h-3" aria-hidden="true" /> : node.step}
                  </span>
                  <span
                    className={`text-[11.5px] whitespace-nowrap ${
                      current
                        ? "font-bold text-[#111111]"
                        : done
                          ? "font-semibold text-[#166534]"
                          : "font-medium text-[#64748B]"
                    }`}
                  >
                    {node.label}
                  </span>
                </div>
                {idx < PRODUCT_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`flex-1 min-w-[10px] h-px transition-colors ${
                      done ? "bg-[#86EFAC]" : "bg-[#CBD5E1]/70"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Main 2-Column Product Workspace: Active Moment + Terms/Bitácora */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-3 items-stretch">
          {/* Left: Dynamic Product Moment */}
          <div className="rounded-xl bg-white/88 backdrop-blur-xs border border-white/90 p-3.5 sm:p-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)] flex flex-col justify-between gap-3">
            {/* Persistent Candidate Identity Row */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#ECEFF3]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#E1ECF4] text-[#1F3A5F] text-[12px] font-extrabold flex items-center justify-center shrink-0">
                  {COLOCACION_CANDIDATE_INITIALS}
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-extrabold text-[#111111] truncate">
                    {COLOCACION_CANDIDATE_NAME}
                  </div>
                  <div className="text-[11px] font-semibold text-[#1F3A5F] truncate">
                    {beat.statusLabel}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#111111] tabular-nums whitespace-nowrap shrink-0">
                {rentTxt}/mes
              </span>
            </div>

            {/* Animated Step Content */}
            <div className="flex-1 flex flex-col justify-center">
              <AnimatePresence mode="wait" initial={false}>
                {beat.id === "candidato_alta" && (
                  <motion.div
                    key="stage-alta"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="space-y-2.5"
                  >
                    <div className="text-[13px] font-bold text-[#111111]">
                      Candidatura abierta desde WhatsApp
                    </div>
                    <p className="text-[12.5px] text-[#475569] leading-relaxed m-0">
                      La ficha de {propertyLabel} quedó lista para recibir la documentación de{" "}
                      {COLOCACION_CANDIDATE_NAME} sin capturar datos dos veces.
                    </p>
                    <div className="text-[11.5px] font-medium text-[#1F3A5F] bg-[#E1ECF4]/70 rounded-lg px-3 py-2">
                      Siguiente paso: enviar enlace para subir documentos
                    </div>
                  </motion.div>
                )}

                {beat.id === "enlace_visible" && (
                  <motion.div
                    key="stage-enlace"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="space-y-2.5"
                  >
                    <div className="text-[13px] font-bold text-[#111111] flex items-center gap-1.5">
                      <Link2 className="w-4 h-4 text-[#1F3A5F]" aria-hidden="true" />
                      <span>Liga de postulación lista</span>
                    </div>
                    <div className="rounded-lg border border-[#BFDBFE] bg-[#F8FBFF] px-3 py-2.5">
                      <div className="text-[12.5px] font-bold text-[#1F3A5F] break-all">
                        {COLOCACION_LINK_DISPLAY}
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">
                        Enviada a {COLOCACION_CANDIDATE_NAME} para cargar sus documentos
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#64748B]">
                      {DOCUMENT_ROWS.slice(0, 2).map((doc) => (
                        <div
                          key={doc}
                          className="rounded-md bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-1.5 truncate"
                        >
                          {doc} · Pendiente
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {beat.id === "documentos_recibidos" && (
                  <motion.div
                    key="stage-docs"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="space-y-1.5"
                  >
                    <div className="text-[13px] font-bold text-[#111111] mb-1">
                      Documentos recibidos en el expediente
                    </div>
                    {DOCUMENT_ROWS.map((doc, idx) => (
                      <motion.div
                        key={doc}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.22, delay: idx * 0.08 }}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1.5 text-[12px]"
                      >
                        <span className="text-[#111111] font-medium truncate">{doc}</span>
                        <span className="text-[11px] font-bold text-[#166534] shrink-0">
                          Recibido
                        </span>
                      </motion.div>
                    ))}
                  </motion.div>
                )}

                {beat.id === "check_listo" && (
                  <motion.div
                    key="stage-check"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#DCFCE7] text-[#166534] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="text-[13px] font-extrabold text-[#111111] leading-tight">
                          Check con evidencia verificada
                        </div>
                        <div className="text-[11px] text-[#475569]">
                          El propietario decide · Sin aprobación automática
                        </div>
                      </div>
                    </div>

                    <div className="divide-y divide-[#ECEFF3] border-y border-[#ECEFF3] text-[12px]">
                      <div className="py-1.5 flex justify-between gap-2">
                        <span className="text-[#64748B]">Identidad y referencias</span>
                        <span className="font-semibold text-[#166534]">Verificadas</span>
                      </div>
                      <div className="py-1.5 flex justify-between gap-2">
                        <span className="text-[#64748B]">Ingresos de referencia</span>
                        <span className="font-semibold text-[#111111] tabular-nums">
                          ~{incomeApprox}/mes
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenEvidence("check_pdf")}
                      className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1F3A5F] hover:underline cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ver expediente Check ({rentTxt}/mes)</span>
                    </button>
                  </motion.div>
                )}

                {beat.id === "contrato_firmado" && (
                  <motion.div
                    key="stage-firma"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-[#111111]">
                        Firma de contrato
                      </span>
                      <span className="text-[11px] font-bold text-[#166534] tabular-nums">
                        2 de 2
                      </span>
                    </div>

                    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] divide-y divide-[#ECEFF3] text-[12px]">
                      <div className="px-3 py-2 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-[#111111]">Propietario</div>
                          <div className="text-[11px] text-[#64748B]">Primera firma</div>
                        </div>
                        <span className="text-[11px] font-bold text-[#166534]">Firmó</span>
                      </div>
                      <div className="px-3 py-2 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-[#111111]">
                            {COLOCACION_CANDIDATE_NAME}
                          </div>
                          <div className="text-[11px] text-[#64748B]">Firmó desde su celular</div>
                        </div>
                        <span className="text-[11px] font-bold text-[#166534]">Firmó</span>
                      </div>
                    </div>

                    <div className="text-[11.5px] font-semibold text-[#1F3A5F] tabular-nums">
                      Monto del contrato: {rentTxt} / mes
                    </div>
                  </motion.div>
                )}

                {beat.id === "nom151_constancia" && (
                  <motion.div
                    key="stage-nom151"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="space-y-2.5"
                  >
                    <div className="text-[13px] font-extrabold text-[#111111]">
                      Constancia NOM-151
                    </div>
                    <p className="text-[12.5px] text-[#475569] leading-relaxed m-0">
                      Es el paso previsto después de ambas firmas para comprobar que el contrato de{" "}
                      {propertyLabel} ({rentTxt}/mes) no fue alterado.
                    </p>
                    <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-[11.5px] text-[#334155]">
                      Estado: <span className="font-bold text-[#1F3A5F]">Paso previsto tras firma 2/2</span>
                    </div>
                  </motion.div>
                )}

                {beat.id === "entrega_confirmada" && (
                  <motion.div
                    key="stage-entrega"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#111111] text-white flex items-center justify-center shrink-0">
                        <CalendarCheck className="w-4 h-4 text-[#4ADE80]" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="text-[13.5px] font-extrabold text-[#111111] leading-tight">
                          Renta activa en la misma ficha
                        </div>
                        <div className="text-[11px] text-[#166534] font-semibold">
                          Entrega: {COLOCACION_DELIVERY_SLOT}
                        </div>
                      </div>
                    </div>

                    <p className="text-[12px] text-[#475569] leading-relaxed m-0">
                      Con tu autorización se envió la agenda, {COLOCACION_CANDIDATE_NAME} confirmó
                      horario y el contrato de {rentTxt}/mes ya vive como renta activa.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right: Live Términos & Bitácora matching tlach.ai */}
          <div className="flex flex-col gap-2.5 min-w-0">
            <div className="rounded-xl bg-white/82 backdrop-blur-xs border border-white/90 p-3 shadow-[0_6px_18px_rgba(15,23,42,0.04)]">
              <div className="text-[10.5px] font-bold tracking-[0.06em] uppercase text-[#64748B] mb-2">
                Términos
              </div>
              <dl className="m-0 space-y-1.5 text-[12px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Renta</dt>
                  <dd className="m-0 font-extrabold text-[#111111] tabular-nums">{rentTxt}/mes</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Depósito</dt>
                  <dd className="m-0 font-bold text-[#111111] tabular-nums">{rentTxt}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#64748B]">Propiedad</dt>
                  <dd className="m-0 font-semibold text-[#111111] truncate max-w-[130px]">
                    {propertyLabel}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex-1 rounded-xl bg-white/82 backdrop-blur-xs border border-white/90 p-3 shadow-[0_6px_18px_rgba(15,23,42,0.04)] min-h-[120px] flex flex-col">
              <div className="text-[10.5px] font-bold tracking-[0.06em] uppercase text-[#64748B] mb-2">
                Bitácora
              </div>
              <ul className="m-0 p-0 list-none space-y-2 overflow-hidden">
                {logs.slice(0, 3).map((entry) => (
                  <motion.li
                    key={entry.beatId}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className="text-[11.5px] leading-snug border-b border-[#ECEFF3] last:border-b-0 pb-1.5 last:pb-0"
                  >
                    <div className="font-semibold text-[#111111]">{entry.text}</div>
                    <div className="text-[10.5px] text-[#64748B] mt-0.5 tabular-nums">
                      {entry.timeLabel} · {entry.actor}
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Synchronized Process Caption (matches video::cue styling, zero fixed prices) */}
        <div className="pt-1 flex justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={beat.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="m-0 max-w-[96%] rounded-lg px-3.5 py-2 text-center text-[13px] sm:text-[13.5px] font-medium leading-[1.42] text-[#F7F4EF] shadow-md"
              style={{ background: "rgba(17, 23, 33, 0.84)" }}
            >
              {beat.subtitle}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Single-Clock Scrubber & Controls Bar */}
      <div className="px-3.5 py-2.5 bg-[#0F172A] text-white flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? "Pausar escena" : "Reproducir escena"}
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
            )}
          </button>

          <span className="text-[11px] font-semibold tabular-nums text-white/75 shrink-0">
            {formatClock(timeSec)} / {formatClock(COLOCACION_DURATION_SEC)}
          </span>

          <div
            role="slider"
            aria-label="Línea de tiempo de Colocación"
            aria-valuemin={0}
            aria-valuemax={COLOCACION_DURATION_SEC}
            aria-valuenow={Math.round(timeSec)}
            tabIndex={0}
            onClick={handleSeek}
            onKeyDown={(e) => {
              let nextSec: number | null = null;
              if (e.key === "ArrowRight") nextSec = Math.min(COLOCACION_DURATION_SEC, timeRef.current + 2);
              else if (e.key === "ArrowLeft") nextSec = Math.max(0, timeRef.current - 2);
              else if (e.key === "Home") nextSec = 0;
              else if (e.key === "End") nextSec = COLOCACION_DURATION_SEC;
              if (nextSec !== null) {
                e.preventDefault();
                timeRef.current = nextSec;
                onTimeChange(nextSec);
              }
            }}
            className="relative flex-1 h-5 flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4ADE80] rounded"
          >
            <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-[#4ADE80]"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {COLOCACION_TIMELINE_SPEC.map((spec) => {
              const leftPct = (spec.startSec / COLOCACION_DURATION_SEC) * 100;
              const reached = timeSec >= spec.startSec;
              return (
                <button
                  key={spec.id}
                  type="button"
                  title={spec.markerLabel}
                  aria-label={`Ir a ${spec.markerLabel}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleJumpToBeat(spec.startSec, spec.sfx);
                  }}
                  style={{ left: `${Math.max(1.5, Math.min(98.5, leftPct))}%` }}
                  className={`absolute -translate-x-1/2 w-2.5 h-2.5 rounded-full border transition-transform hover:scale-125 cursor-pointer ${
                    reached ? "bg-[#4ADE80] border-[#0F172A]" : "bg-white/75 border-[#0F172A]"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Silenciar efectos" : "Activar efectos"}
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#4ADE80]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-white/70" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="Repetir Colocación"
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Clickable Moment Strip + Optional Reference Video */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {COLOCACION_TIMELINE_SPEC.map((spec) => {
              const active = beat.id === spec.id;
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => handleJumpToBeat(spec.startSec, spec.sfx)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-[#4ADE80] text-[#0F172A]"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {spec.markerLabel}
                </button>
              );
            })}
          </div>

          {onOpenLegacyVideo && (
            <button
              type="button"
              onClick={onOpenLegacyVideo}
              className="text-[11px] font-medium text-white/60 hover:text-white underline-offset-2 hover:underline whitespace-nowrap cursor-pointer shrink-0"
            >
              Video de referencia
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
