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
import { OperationEconomicsStage } from "./OperationEconomicsStage";
import { calculateRentalScenario, formatMxn, type PaymentMonths } from "../deckEconomics";
import {
  ACTIVATION_CHECKLIST_STEPS,
  type ActivationStepId,
  type CobrarInteractiveKey,
  ECONOMIC_SEGMENTS,
  type EvidenceKind,
  getProblemTodayContent,
  type ImmersiveState,
  type OperationChapter,
  ORG_OPERATION_PROFILES,
  type PitchSlideIndex,
  type VideoId,
} from "../immersiveEngine";
import { LegalComparisonStage } from "./ComparisonModal";
import { PlanComparisonStage } from "./PlanComparisonStage";
import type { PlanPreviewMode } from "../immersiveEngine";
import { PersonalizedJourney } from "./PersonalizedJourney";
import { personalizedProperty } from "../immersiveEngine";
import { CobrarInteractiveStage } from "./CobrarInteractiveStage";
import { ProblemTodayStage } from "./ProblemTodayStage";
import { ColocacionProductStage } from "./ColocacionProductStage";

interface PlayableConsoleProps {
  state: ImmersiveState;
  pitchSlide: PitchSlideIndex;
  planMode: PlanPreviewMode;
  onPlanSelect:(mode:PlanPreviewMode)=>void;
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
  onOpenVideo: (videoId?: VideoId) => void;
  onOpenLegacyVideo?: (videoId: VideoId) => void;
  colocacionTimeSec?: number;
  onColocacionTime?: (nextSec: number) => void;
  onOpenSummary: () => void;
  onOpenRegister: () => void;
  onSwitchToWhatsApp?: () => void;
  onUpdateCartera: (
    patch: Partial<{ monthlyRent: number; ownDealsPerYear: number; referredDealsPerYear: number; proPaymentMonths: PaymentMonths }>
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

export function PlayableConsole({
  state,
  pitchSlide,
  planMode,onPlanSelect,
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
  onOpenVideo,
  onOpenLegacyVideo,
  colocacionTimeSec = 0,
  onColocacionTime,
  onOpenSummary,
  onOpenRegister,
  onSwitchToWhatsApp,
  onUpdateCartera,
}: PlayableConsoleProps) {
  const [closingTab, setClosingTab] = useState<"roi" | "activation">("roi");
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

  // User's own personalized operation scenario — showcased in Act 05 (Tu operación)
  const userSc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
  });

  const userRentTxt = formatMxn(userSc.monthlyRent);

  const activeOrgLabel = state.orgProfileId
    ? ORG_OPERATION_PROFILES.find((o) => o.id === state.orgProfileId)?.label ?? state.agencyName
    : state.agencyName;
  const activeSegmentLabel = state.economicSegmentId
    ? ECONOMIC_SEGMENTS.find((s) => s.id === state.economicSegmentId)?.label ?? null
    : null;
  const isAdminFocus = state.operationFocus === "administracion";
  const monthlyOps = state.managedProperties ?? state.monthlyRentalsOperated ?? 12;
  const monthlyPortfolioVolume = userSc.monthlyRent * monthlyOps;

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
        managedProperties:state.managedProperties, monthlyRentalsOperated: state.monthlyRentalsOperated,
      }),
    [state.operationFocus, state.monthlyRent, state.monthlyRentalsOperated,state.managedProperties]
  );

  const actSubtitle =
    pitchSlide === 0
      ? problemTodayLive.subtitle
      : pitchSlide === 1
        ? `${personalizedProperty(state)} · ${userRentTxt}/mes`
        : pitchSlide === 7 ? `Comparación para una renta de ${userRentTxt}/mes.` : pitchSlide === 2 ? `Renta mensual: ${userRentTxt}` : pitchSlide === 6
        ? `${activeOrgLabel}${activeSegmentLabel ? ` · ${activeSegmentLabel}` : ""} · ${state.operationFocus==="colocacion"?monthlyOps+" cierres al mes":(state.operationFocus==="ambas"?state.monthlyRentalsOperated+" cierres al mes · ":"")+monthlyOps+" propiedades administradas"}.`
         : pitchSlide === 3 ? `Renta mensual: ${userRentTxt}` : "";

  const nextBridgeLabel = (() => {
    if (!nextChapter) return null;
    if (pitchSlide === 0) return "Ver cómo funciona";
    if (nextChapter.slide === 7) return "Comparar con el mercado";
    if (nextChapter.slide === 2) return "Tu Renta y Tu Renta Pro";
    if (nextChapter.slide === 3) return "Cobro mensual";
    if (nextChapter.slide === 4) return "Incidencias y mantenimiento";
    if (nextChapter.slide === 5) {
      return pitchSlide === 1
        ? "Financiamientos"
        : "Financiamientos";
    }
    if (nextChapter.slide === 6) return "Tus números";
    return `Siguiente: ${nextChapter.label}`;
  })();

  return (
    <section
      aria-label="Presentación comercial en vivo"
      className={
        mobileMode
          ? "flex flex-col gap-4 px-4 py-4 pb-8"
          : `demo-console-stage flex flex-col gap-4 h-full max-h-[690px] ${(pitchSlide===2||pitchSlide===7)?"w-full plan-compare-full":pitchSlide===6?"w-full economics-full":""}`
      }
    >
      {/* PURE KEYNOTE STAGE */}
      <div className="relative overflow-x-clip">
        <AnimatePresence mode="wait" initial={false} custom={travelDir}>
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
            <div className="demo-chapter-header">
              <div className="min-w-0 demo-chapter-copy">
                <h1 className="demo-chapter-title">
                  {activeChapter.headline}
                </h1>
                {actSubtitle&&<p className="demo-chapter-context">{actSubtitle}</p>}
              </div>

              {pitchSlide === 6 && (
                <div
                  role="tablist"
                  aria-label="Vistas de tu operación"
                  className="demo-chapter-tabs inline-flex p-1 rounded-xl bg-[#E9EDF2] border border-[#d6d2cc]"
                >
                  {(
                    [
                      { id: "roi", label: "Tus números" },
                      
                      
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
                              : "text-[#111111]"
                            : "text-[#555555] hover:text-[#111111]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={closingPillLayoutId}
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className={`absolute inset-0 rounded-lg shadow-sm ${
                              tab.id === "activation" ? "bg-[#111111]" : "bg-white"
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

            {/* SLIDE 0: PAIN TODAY; SLIDE 1: DYNAMIC COLOCACIÓN; SLIDE 3: COBRAR; SLIDES 4,5: JOURNEY */}
            {pitchSlide === 0 ? (
              <ProblemTodayStage
                focus={state.operationFocus}
                monthlyRent={state.monthlyRent}
                managedProperties={state.managedProperties} monthlyRentalsOperated={state.monthlyRentalsOperated}
              />
            ) : pitchSlide === 1 ? (
              <ColocacionProductStage
                state={state}
                timeSec={colocacionTimeSec}
                soundEnabled={soundEnabled}
                onToggleSound={onToggleSound}
                onTimeChange={(sec) => onColocacionTime?.(sec)}
                onOpenEvidence={onOpenEvidence}
                onOpenLegacyVideo={
                  onOpenLegacyVideo ? () => onOpenLegacyVideo("colocacion") : undefined
                }
              />
            ) : pitchSlide === 3 ? (
              <CobrarInteractiveStage key={state.monthlyRent}
                monthlyRent={state.monthlyRent} propertyName={personalizedProperty(state)}
                onEmitEvent={onCobrarEvent}
                onOpenReceipt={() => onOpenEvidence("receipt_pdf")}
              />
            ) : pitchSlide === 7 ? (
              <LegalComparisonStage monthlyRent={state.monthlyRent} focus={state.operationFocus}/>
            ) : pitchSlide === 2 ? (
              <PlanComparisonStage focus={state.operationFocus} rent={state.monthlyRent} mode={planMode} onSelect={onPlanSelect} onVideo={()=>onOpenVideo("planes")}/>
            ) : pitchSlide !== 6 ? (
              <PersonalizedJourney key={activeChapter.videoId} state={state} videoId={activeChapter.videoId} onTime={sec=>onVideoTime(activeChapter.videoId,sec)} onEvidence={onOpenEvidence} onVideo={()=>onOpenVideo(activeChapter.videoId)} onApproveVisit={onApproveVisit}/>
            ) : (
              /* ACT 05: PERSONALIZED TO THE PROSPECT'S OPERATION + COMMERCIAL VIDEOS + ACTIVATION */
              <AnimatePresence mode="wait" initial={false}>
                {closingTab === "roi" ? (
                  <motion.div key="closing-roi" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:0.2}}>
                    <OperationEconomicsStage state={state} onUpdate={onUpdateCartera}/>
                  </motion.div>
                ) : (
                  <motion.div
                    key="closing-activation"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
                    className="rounded-2xl bg-white border border-[#EBE6DF] p-4 space-y-2.5 shadow-[0_14px_36px_rgba(15,23,42,0.06)]"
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
                              ? "bg-[#E1ECF4] border-[#BBF7D0]"
                              : "bg-[#FAFBFC] border-[#EBE6DF] hover:border-[#CBD5E1]"
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              done
                                ? "bg-[#111111] border-[#1F3A5F] text-white"
                                : "bg-white border-[#CBD5E1] text-transparent"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[13.5px] font-bold ${
                                  done ? "text-[#166534] line-through" : "text-[#111111]"
                                }`}
                              >
                                {step.stepNumber}. {step.title}
                              </span>
                              <span className="text-[11px] font-semibold tabular-nums text-[#555555] whitespace-nowrap shrink-0">
                                {step.timing}
                              </span>
                            </span>
                            <span className="block text-[12px] text-[#555555] mt-0.5 leading-snug">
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
      <div className={`flex flex-wrap items-center justify-between gap-3 pt-1 shrink-0 ${pitchSlide===2?"lg:hidden":""}`}>
        <div className="flex flex-wrap items-center gap-4 text-[12.5px]">
          {pitchSlide === 6 && (
            <button type="button" onClick={onOpenSummary} className="inline-flex items-center gap-1.5 font-semibold text-[#1F3A5F] hover:underline"><FileDown size={15}/> Resumen PDF</button>
          )}
          {pitchSlide === 3 && <button type="button" onClick={()=>onOpenVideo("cobrar")} className="inline-flex items-center gap-1.5 font-semibold text-[#1F3A5F] hover:underline"><span>Ver demo de cobro</span></button>}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {pitchSlide === 4 && !state.visitApproved ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={onApproveVisit}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#111111] hover:bg-[#1F3A5F] disabled:opacity-60 text-white text-[13.5px] font-bold shadow-[0_8px_22px_rgba(31,58,95,0.22)] transition-all whitespace-nowrap cursor-pointer"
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
                  ? "bg-[#111111] hover:bg-[#1F3A5F] shadow-[0_8px_22px_rgba(31,58,95,0.24)]"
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
              className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#111111] hover:bg-[#1F3A5F] text-white text-[13.5px] font-bold shadow-[0_8px_22px_rgba(31,58,95,0.24)] transition-all whitespace-nowrap cursor-pointer"
            >
              <span>Registrar mi primera renta</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}

          {mobileMode && onSwitchToWhatsApp && (
            <button
              type="button"
              onClick={onSwitchToWhatsApp}
              className="inline-flex items-center gap-1.5 h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-[13px] font-bold text-[#1F3A5F] whitespace-nowrap cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Compact Stepper */}
      {mobileMode && (
        <div className="pt-3 border-t border-[#EBE6DF] flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={activeChapterIdx === 0}
            onClick={onPrevPitch}
            className="h-9 px-3 rounded-lg border border-[#d6d2cc] bg-white disabled:opacity-40 text-[12.5px] font-semibold text-[#334155] inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Anterior</span>
          </button>
          <span className="text-[12px] font-semibold text-[#555555] tabular-nums">
            {activeChapter.code} / 0{chapters.length}
          </span>
          <button
            type="button"
            disabled={!nextChapter}
            onClick={onAdvancePitch}
            className="h-9 px-3 rounded-lg border border-[#d6d2cc] bg-white disabled:opacity-40 text-[12.5px] font-semibold text-[#111111] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Siguiente</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
