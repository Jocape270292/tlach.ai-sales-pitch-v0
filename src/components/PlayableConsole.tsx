import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileText,
  MessageCircle,
  Receipt,
  Scale,
} from "lucide-react";
import { calculateRentalScenario, formatMxn } from "../deckEconomics";
import {
  ACTIVATION_CHECKLIST_STEPS,
  type ActivationStepId,
  buildVideoSyncedBeats,
  CASE_STUDY_RENT,
  type CobrarInteractiveKey,
  DEMO_VIDEOS,
  ECONOMIC_SEGMENTS,
  type EvidenceKind,
  getProblemTodayContent,
  type ImmersiveState,
  type OperationChapter,
  ORG_OPERATION_PROFILES,
  type PitchSlideIndex,
  type VideoId,
} from "../immersiveEngine";
import { StageVideoPlayer } from "./StageVideoPlayer";
import { CobrarInteractiveStage } from "./CobrarInteractiveStage";
import { ProblemTodayStage } from "./ProblemTodayStage";

interface PlayableConsoleProps {
  state: ImmersiveState;
  pitchSlide: PitchSlideIndex;
  chapters: readonly OperationChapter[];
  isBusy: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  mobileMode?: boolean;
  onAdvancePitch: () => void;
  onPrevPitch?: () => void;
  onApproveVisit: () => void;
  onCobrarEvent: (eventKey: CobrarInteractiveKey) => void;
  onVideoTime: (videoId: VideoId, currentSec: number) => void;
  onVideoReplay: (videoId: VideoId) => void;
  onOpenEvidence: (kind: EvidenceKind) => void;
  onOpenComparison: () => void;
  onOpenVideo: (videoId?: VideoId) => void;
  onOpenSummary: () => void;
  onOpenRegister: () => void;
  onSwitchToWhatsApp?: () => void;
  onUpdateCartera: (
    patch: Partial<{ monthlyRent: number; ownDealsPerYear: number; referredDealsPerYear: number }>
  ) => void;
}

const RENT_PRESETS = [9500, 18500, 28000, 68000] as const;
const CINEMATIC_EASE = [0.22, 1, 0.36, 1] as const;

const slideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 44 : -44,
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.4, ease: CINEMATIC_EASE },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -36 : 36,
    scale: 0.985,
    transition: { duration: 0.22, ease: [0.4, 0, 1, 1] as const },
  }),
};

function getVideoById(id: VideoId) {
  return DEMO_VIDEOS.find((v) => v.id === id) ?? DEMO_VIDEOS[0];
}

export function PlayableConsole({
  state,
  pitchSlide,
  chapters,
  isBusy,
  soundEnabled,
  onToggleSound,
  mobileMode = false,
  onAdvancePitch,
  onPrevPitch,
  onApproveVisit,
  onCobrarEvent,
  onVideoTime,
  onVideoReplay,
  onOpenEvidence,
  onOpenComparison,
  onOpenVideo,
  onOpenSummary,
  onOpenRegister,
  onSwitchToWhatsApp,
  onUpdateCartera,
}: PlayableConsoleProps) {
  const [closingTab, setClosingTab] = useState<"roi" | "alianza" | "planes" | "activation">("roi");
  const [checkedSteps, setCheckedSteps] = useState<ActivationStepId[]>([]);

  const activeChapterIdx = Math.max(
    0,
    chapters.findIndex((c) => c.slide === pitchSlide)
  );
  const activeChapter = chapters[activeChapterIdx] ?? chapters[0];
  const nextChapter = chapters[activeChapterIdx + 1] ?? null;

  const prevIdxRef = useRef<number>(activeChapterIdx);
  const travelDirRef = useRef<number>(1);
  if (prevIdxRef.current !== activeChapterIdx) {
    travelDirRef.current = activeChapterIdx > prevIdxRef.current ? 1 : -1;
    prevIdxRef.current = activeChapterIdx;
  }
  const travelDir = travelDirRef.current;

  // Case study scenario (always Ámsterdam 73 · $24,500/mes) — 100% homologated with videos 01-04
  const caseSc = calculateRentalScenario({
    monthlyRent: CASE_STUDY_RENT,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
  });

  // User's own personalized operation scenario — showcased in Act 05 (Tu operación)
  const userSc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
  });

  const userRentTxt = formatMxn(userSc.monthlyRent);
  const caseRentTxt = formatMxn(CASE_STUDY_RENT);

  const activeOrgLabel = state.orgProfileId
    ? ORG_OPERATION_PROFILES.find((o) => o.id === state.orgProfileId)?.label ?? state.agencyName
    : state.agencyName;
  const activeSegmentLabel = state.economicSegmentId
    ? ECONOMIC_SEGMENTS.find((s) => s.id === state.economicSegmentId)?.label ?? null
    : null;
  const isAdminFocus = state.operationFocus === "administracion";
  const monthlyOps = state.monthlyRentalsOperated ?? 12;
  const monthlyPortfolioVolume = userSc.monthlyRent * monthlyOps;

  const activeVideoForMarkers: VideoId =
    pitchSlide === 6
      ? closingTab === "planes"
        ? "planes"
        : "alianza"
      : activeChapter.videoId;

  const activeSyncMarkers = useMemo(() => {
    const beats = buildVideoSyncedBeats(state, activeVideoForMarkers);
    return beats.map((b) => ({ id: b.id, atSec: b.atSec, label: b.markerLabel }));
  }, [
    state.monthlyRent,
    state.ownDealsPerYear,
    state.referredDealsPerYear,
    activeVideoForMarkers,
  ]);

  const handleToggleStep = (stepId: ActivationStepId) => {
    setCheckedSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  };

  const closingPillLayoutId = mobileMode
    ? "closing-tab-pill-mobile"
    : "closing-tab-pill-desktop";

  const problemTodayLive = useMemo(
    () =>
      getProblemTodayContent(state.operationFocus, {
        monthlyRent: state.monthlyRent,
        monthlyRentalsOperated: state.monthlyRentalsOperated,
      }),
    [state.operationFocus, state.monthlyRent, state.monthlyRentalsOperated]
  );

  const actSubtitle =
    pitchSlide === 0
      ? problemTodayLive.subtitle
      : pitchSlide === 6
        ? `${activeOrgLabel}${activeSegmentLabel ? ` · ${activeSegmentLabel}` : ""} · ${monthlyOps} rentas al mes.`
        : activeChapter.kicker;

  const nextBridgeLabel = (() => {
    if (!nextChapter) return null;
    if (pitchSlide === 0) return "Así lo resolvemos en WhatsApp →";
    if (nextChapter.slide === 3) return "Ya entregó llaves → Ahora llega el cobro";
    if (nextChapter.slide === 4) return "Renta cobrada → Pasa una fuga en sábado";
    if (nextChapter.slide === 5) {
      return pitchSlide === 1
        ? "Ya entregó llaves → Opciones si falta efectivo"
        : "Fuga resuelta → Opciones si falta efectivo";
    }
    if (nextChapter.slide === 6) return "Ver esto con tus números →";
    return `Siguiente: ${nextChapter.label}`;
  })();

  return (
    <section
      aria-label="Presentación comercial en vivo"
      className={
        mobileMode
          ? "flex flex-col gap-4 px-4 py-4 pb-8"
          : "flex flex-col justify-center gap-4 h-full max-h-[690px]"
      }
    >
      {/* PURE KEYNOTE STAGE */}
      <div className="relative overflow-x-clip">
        <AnimatePresence mode="popLayout" initial={false} custom={travelDir}>
          <motion.div
            key={`${activeChapter.slide}-${activeChapter.code}`}
            custom={travelDir}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="w-full will-change-transform space-y-3.5"
          >
            {/* Clean Header Row: direct H1 + quiet 1-line context underneath (zero eyebrows) */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-[24px] sm:text-[30px] xl:text-[34px] font-extrabold tracking-[-0.032em] text-[#0F172A] leading-[1.1] mb-1.5 text-balance max-w-[620px]">
                  {activeChapter.headline}
                </h1>
                <p className="text-[13.5px] font-medium text-[#475569]">
                  {actSubtitle}
                </p>
              </div>

              {pitchSlide === 6 && (
                <div
                  role="tablist"
                  aria-label="Vistas de tu operación"
                  className="inline-flex p-1 rounded-xl bg-[#E9EDF2] border border-[#D8DEE6] shrink-0"
                >
                  {(
                    [
                      { id: "roi", label: "Tus números" },
                      { id: "alianza", label: "Alianza 50/50" },
                      { id: "planes", label: "Planes" },
                      { id: "activation", label: `Activar (${checkedSteps.length}/3)` },
                    ] as const
                  ).map((tab) => {
                    const active = closingTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setClosingTab(tab.id)}
                        className={`relative h-8 px-2.5 rounded-lg text-[11.5px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                          active
                            ? tab.id === "activation"
                              ? "text-white"
                              : "text-[#0F172A]"
                            : "text-[#475569] hover:text-[#0F172A]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={closingPillLayoutId}
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className={`absolute inset-0 rounded-lg shadow-sm ${
                              tab.id === "activation" ? "bg-[#008069]" : "bg-white"
                            }`}
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SLIDE 0: PAIN TODAY; SLIDE 3: COBRAR; SLIDES 1,4,5: REAL VIDEO WITH VOICE */}
            {pitchSlide === 0 ? (
              <ProblemTodayStage
                focus={state.operationFocus}
                monthlyRent={state.monthlyRent}
                monthlyRentalsOperated={state.monthlyRentalsOperated}
              />
            ) : pitchSlide === 3 ? (
              <CobrarInteractiveStage
                onEmitEvent={onCobrarEvent}
                onOpenReceipt={() => onOpenEvidence("receipt_pdf")}
              />
            ) : pitchSlide !== 6 ? (
              <div className="space-y-3">
                <StageVideoPlayer
                  video={getVideoById(activeChapter.videoId)}
                  soundEnabled={soundEnabled}
                  onToggleSound={onToggleSound}
                  syncMarkers={activeSyncMarkers}
                  onVideoTime={(sec) => onVideoTime(activeChapter.videoId, sec)}
                  onVideoReplay={() => onVideoReplay(activeChapter.videoId)}
                  onExpand={() => onOpenVideo(activeChapter.videoId)}
                />

                {/* Act 04 Financiamientos exact Ámsterdam 73 figures matching video audio */}
                {pitchSlide === 5 && (
                  <div className="grid grid-cols-3 gap-2.5 text-[12px]">
                    <div className="px-3.5 py-2 rounded-xl bg-white border border-[#E4E7EC]">
                      <div className="text-[#64748B] text-[11px]">Depósito (3×)</div>
                      <div className="font-bold tracking-tight text-[#0F172A] tabular-nums mt-0.5">
                        ~{formatMxn(caseSc.depositInstallment, true)}
                      </div>
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-white border border-[#E4E7EC]">
                      <div className="text-[#64748B] text-[11px]">Renta Dividida (2×)</div>
                      <div className="font-bold tracking-tight text-[#0F172A] tabular-nums mt-0.5">
                        {formatMxn(caseSc.splitRentInstallment)}
                      </div>
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-white border border-[#E4E7EC]">
                      <div className="text-[#64748B] text-[11px]">Anticipo dueño</div>
                      <div className="font-bold tracking-tight text-[#008069] tabular-nums mt-0.5">
                        {formatMxn(caseSc.ownerAdvanceSample)}+
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ACT 05: PERSONALIZED TO THE PROSPECT'S OPERATION + COMMERCIAL VIDEOS + ACTIVATION */
              <AnimatePresence mode="wait" initial={false}>
                {closingTab === "alianza" || closingTab === "planes" ? (
                  <motion.div
                    key={`closing-video-${closingTab}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
                  >
                    <StageVideoPlayer
                      video={getVideoById(closingTab)}
                      soundEnabled={soundEnabled}
                      onToggleSound={onToggleSound}
                      syncMarkers={activeSyncMarkers}
                      onVideoTime={(sec) => onVideoTime(closingTab, sec)}
                      onVideoReplay={() => onVideoReplay(closingTab)}
                      onExpand={() => onOpenVideo(closingTab)}
                    />
                  </motion.div>
                ) : closingTab === "roi" ? (
                  <motion.div
                    key="closing-roi"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
                    className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden shadow-[0_14px_36px_rgba(15,23,42,0.06)]"
                  >
                    {/* Tailored Primary Metric Banner */}
                    <div className="p-4 sm:p-5 bg-gradient-to-r from-[#1F3A5F] to-[#008069] text-white grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                      <div>
                        <div className="text-[11.5px] font-semibold text-white/80">
                          {isAdminFocus
                            ? `Cartera al día (${monthlyOps} rentas)`
                            : "Adelanto 50/50 · Sin costo"}
                        </div>
                        <div className="text-[32px] font-extrabold tracking-tight tabular-nums leading-none mt-1">
                          {isAdminFocus
                            ? `${formatMxn(monthlyPortfolioVolume)}/mes`
                            : `+${formatMxn(userSc.commissionTotal)}`}
                        </div>
                        <div className="text-[11.5px] text-white/80 mt-1 tabular-nums">
                          {isAdminFocus
                            ? `${userRentTxt}/mes · Seguimiento automático`
                            : `${formatMxn(userSc.commissionSigning)} firma + ${formatMxn(userSc.commissionDelivery)} llaves`}
                        </div>
                      </div>

                      <div className="sm:text-right">
                        <div className="text-[11.5px] text-white/80">
                          Tu 10% anual en Pro
                        </div>
                        <div className="text-[26px] font-extrabold tracking-tight tabular-nums text-[#4ADE80] leading-none mt-1">
                          ~{formatMxn(Math.round(userSc.annualTotalKickback))}
                        </div>
                        <div className="text-[11.5px] text-white/80 mt-1 tabular-nums">
                          {userSc.ownDealsPerYear} propias + {userSc.referredDealsPerYear} referidas al año
                        </div>
                      </div>
                    </div>

                    {/* Interactive Sliders for Live Call Adjustment */}
                    <div className="p-4 px-5 space-y-3 bg-[#FAFBFC]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[12px] font-semibold text-[#475569]">
                          Ajusta tus números
                        </span>
                        <div className="flex items-center gap-1.5">
                          {RENT_PRESETS.map((preset) => {
                            const active = state.monthlyRent === preset;
                            return (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => onUpdateCartera({ monthlyRent: preset })}
                                className={`px-2 py-1 rounded-md text-[11px] font-semibold tabular-nums border cursor-pointer ${
                                  active
                                    ? "bg-[#1F3A5F] text-white border-[#1F3A5F]"
                                    : "bg-white text-[#334155] border-[#D8DEE6] hover:bg-[#F1F5F9]"
                                }`}
                              >
                                {formatMxn(preset)}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <label className="block">
                          <span className="flex items-center justify-between text-[11.5px] font-semibold text-[#334155]">
                            <span>Renta prom.</span>
                            <span className="font-bold tabular-nums text-[#0F172A]">
                              {userRentTxt}
                            </span>
                          </span>
                          <input
                            type="range"
                            min={5000}
                            max={120000}
                            step={500}
                            value={userSc.monthlyRent}
                            onChange={(e) => onUpdateCartera({ monthlyRent: Number(e.target.value) })}
                            className="w-full mt-1.5 accent-[#1F3A5F] cursor-pointer"
                          />
                        </label>
                        <label className="block">
                          <span className="flex items-center justify-between text-[11.5px] font-semibold text-[#334155]">
                            <span>Propias / año</span>
                            <span className="font-bold tabular-nums text-[#0F172A]">
                              {userSc.ownDealsPerYear}
                            </span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={120}
                            step={1}
                            value={userSc.ownDealsPerYear}
                            onChange={(e) =>
                              onUpdateCartera({ ownDealsPerYear: Number(e.target.value) })
                            }
                            className="w-full mt-1.5 accent-[#1F3A5F] cursor-pointer"
                          />
                        </label>
                        <label className="block">
                          <span className="flex items-center justify-between text-[11.5px] font-semibold text-[#334155]">
                            <span>Referidas / año</span>
                            <span className="font-bold tabular-nums text-[#0F172A]">
                              {userSc.referredDealsPerYear}
                            </span>
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={120}
                            step={1}
                            value={userSc.referredDealsPerYear}
                            onChange={(e) =>
                              onUpdateCartera({ referredDealsPerYear: Number(e.target.value) })
                            }
                            className="w-full mt-1.5 accent-[#1F3A5F] cursor-pointer"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-[#ECEFF3] border-t border-[#ECEFF3] text-[12px]">
                      <div className="px-5 py-2.5 flex items-baseline justify-between gap-2">
                        <span className="font-bold text-[#0F172A]">Tu Renta</span>
                        <span className="font-bold tabular-nums text-[#0F172A]">$0 anual</span>
                      </div>
                      <div className="px-5 py-2.5 bg-[#F8FAFC] flex items-baseline justify-between gap-2">
                        <span className="font-bold text-[#1F3A5F]">Tu Renta Pro</span>
                        <span className="font-bold tabular-nums text-[#1F3A5F]">$4,899 contado</span>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="closing-activation"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
                    className="rounded-2xl bg-white border border-[#E4E7EC] p-4 space-y-2.5 shadow-[0_14px_36px_rgba(15,23,42,0.06)]"
                  >
                    {ACTIVATION_CHECKLIST_STEPS.map((step) => {
                      const done = checkedSteps.includes(step.id);
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => handleToggleStep(step.id)}
                          aria-pressed={done}
                          className={`w-full text-left px-3.5 py-3 rounded-xl border flex items-start gap-3 transition-colors cursor-pointer ${
                            done
                              ? "bg-[#F0FDF4] border-[#BBF7D0]"
                              : "bg-[#FAFBFC] border-[#E4E7EC] hover:border-[#CBD5E1]"
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              done
                                ? "bg-[#008069] border-[#008069] text-white"
                                : "bg-white border-[#CBD5E1] text-transparent"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[13.5px] font-bold ${
                                  done ? "text-[#166534] line-through" : "text-[#0F172A]"
                                }`}
                              >
                                {step.stepNumber}. {step.title}
                              </span>
                              <span className="text-[11px] font-semibold tabular-nums text-[#64748B] whitespace-nowrap shrink-0">
                                {step.timing}
                              </span>
                            </span>
                            <span className="block text-[12px] text-[#64748B] mt-0.5 leading-snug">
                              {step.detail}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* SINGLE QUIET FOOTER ACTION ROW */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 shrink-0">
        <div className="flex flex-wrap items-center gap-4 text-[12.5px]">
          {pitchSlide === 0 && (
            <span className="text-[#475569] font-medium">
              A continuación · Caso real Ámsterdam 73 ($24,500/mes)
            </span>
          )}

          {pitchSlide === 1 && (
            <>
              <button
                type="button"
                onClick={() => onOpenEvidence("check_pdf")}
                className="inline-flex items-center gap-1.5 font-bold text-[#008069] hover:underline cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ver Check PDF</span>
              </button>
              <button
                type="button"
                onClick={onOpenComparison}
                className="inline-flex items-center gap-1.5 font-semibold text-[#475569] hover:text-[#0F172A] hover:underline cursor-pointer whitespace-nowrap"
              >
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Comparar vs. póliza</span>
              </button>
            </>
          )}

          {pitchSlide === 3 && (
            <button
              type="button"
              onClick={() => onOpenEvidence("receipt_pdf")}
              className="inline-flex items-center gap-1.5 font-bold text-[#008069] hover:underline cursor-pointer whitespace-nowrap"
            >
              <Receipt className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ver Recibo PDF</span>
            </button>
          )}

          {pitchSlide === 4 && (
            <button
              type="button"
              onClick={() => onOpenEvidence("leak_photo")}
              className="inline-flex items-center gap-1.5 font-bold text-[#1F3A5F] hover:underline cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ver foto de evidencia</span>
            </button>
          )}

          {pitchSlide === 5 && (
            <span className="text-[#475569] font-medium">
              Sujeto a evaluación.
            </span>
          )}

          {pitchSlide === 6 && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenSummary}
                className="inline-flex items-center gap-1.5 font-bold text-[#1F3A5F] hover:underline cursor-pointer whitespace-nowrap"
              >
                <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Resumen PDF</span>
              </button>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                ·
              </span>
              <span className="text-[#475569] font-medium">
                Cartera 100% tuya
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {pitchSlide === 4 && !state.visitApproved ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={onApproveVisit}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#008069] hover:bg-[#016B58] disabled:opacity-60 text-white text-[13.5px] font-bold shadow-[0_8px_22px_rgba(0,128,105,0.22)] transition-all whitespace-nowrap cursor-pointer"
            >
              <span>Aprobar visita del plomero</span>
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          ) : nextChapter ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={onAdvancePitch}
              className={`inline-flex items-center gap-2 h-11 px-5 rounded-xl disabled:opacity-60 text-white text-[13.5px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                pitchSlide === 0
                  ? "bg-[#008069] hover:bg-[#016B58] shadow-[0_8px_22px_rgba(0,128,105,0.24)]"
                  : "bg-[#1F3A5F] hover:bg-[#172C49] shadow-[0_8px_22px_rgba(31,58,95,0.2)]"
              }`}
            >
              <span>{nextBridgeLabel}</span>
              {!nextBridgeLabel?.includes("→") && (
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenRegister}
              className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#008069] hover:bg-[#016B58] text-white text-[13.5px] font-bold shadow-[0_8px_22px_rgba(0,128,105,0.24)] transition-all whitespace-nowrap cursor-pointer"
            >
              <span>Probar gratis con mi primera renta</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}

          {mobileMode && onSwitchToWhatsApp && (
            <button
              type="button"
              onClick={onSwitchToWhatsApp}
              className="inline-flex items-center gap-1.5 h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-[13px] font-bold text-[#008069] whitespace-nowrap cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Compact Stepper */}
      {mobileMode && (
        <div className="pt-3 border-t border-[#E4E7EC] flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={activeChapterIdx === 0}
            onClick={onPrevPitch}
            className="h-9 px-3 rounded-lg border border-[#D8DEE6] bg-white disabled:opacity-40 text-[12.5px] font-semibold text-[#334155] inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Anterior</span>
          </button>
          <span className="text-[12px] font-semibold text-[#64748B] tabular-nums">
            {activeChapter.code} / 0{chapters.length}
          </span>
          <button
            type="button"
            disabled={!nextChapter}
            onClick={onAdvancePitch}
            className="h-9 px-3 rounded-lg border border-[#D8DEE6] bg-white disabled:opacity-40 text-[12.5px] font-semibold text-[#0F172A] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Siguiente</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
