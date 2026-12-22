import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  KeyRound,
  Layers,
  X,
} from "lucide-react";
import {
  ECONOMIC_SEGMENTS,
  type EconomicSegmentId,
  type OperationFocus,
  type OperationPainId,
  type OperationProfileInput,
  ORG_OPERATION_PROFILES,
  type OrgOperationProfileId,
} from "../immersiveEngine";

interface OperationIntakeViewProps {
  initialAgencyName: string;
  initialPropertyName: string;
  initialMonthlyRent: number;
  initialMonthlyRentals?: number;
  initialOrgProfileId?: OrgOperationProfileId;
  initialEconomicSegmentId?: EconomicSegmentId;
  initialOperationFocus?: OperationFocus;
  initialPain?: OperationPainId;
  initialStep?: 1 | 2 | 3;
  isRevisit?: boolean;
  onComplete: (profile: OperationProfileInput) => void;
  onSkip: () => void;
  onBackToIntro?: () => void;
}

const FOCUS_CARDS: readonly {
  id: OperationFocus;
  title: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "colocacion",
    title: "Colocas Propiedades",
    Icon: KeyRound,
  },
  {
    id: "administracion",
    title: "Administras Propiedades",
    Icon: Building2,
  },
  {
    id: "ambas",
    title: "Ambas",
    Icon: Layers,
  },
] as const;

const TEAM_SIZE_OPTIONS: readonly {
  id: OrgOperationProfileId;
  title: string;
  cue: string;
}[] = [
  { id: "independiente", title: "Trabajo solo", cue: "1 persona" },
  { id: "boutique", title: "Equipo chico", cue: "2 a 6 asesores" },
  { id: "escala", title: "Equipo grande", cue: "Más de 6 asesores" },
] as const;

const SEGMENT_DISPLAY: Record<EconomicSegmentId, { range: string; shortLabel: string }> = {
  popular: { range: "Menos de $12,000", shortLabel: "Popular" },
  media: { range: "$12,000 a $24,000", shortLabel: "Media" },
  residencial: { range: "$24,000 a $50,000", shortLabel: "Residencial" },
  plus: { range: "Más de $50,000", shortLabel: "Residencial Plus" },
};

interface VolumePreset {
  label: string;
  value: number;
}

const VOLUME_PRESETS: readonly VolumePreset[] = [
  { label: "1 – 3", value: 2 },
  { label: "4 – 10", value: 7 },
  { label: "11 – 25", value: 18 },
  { label: "26+", value: 35 },
] as const;

function snapVolumeToPreset(value: number, presets: readonly VolumePreset[]): number {
  let closest = presets[0].value;
  let bestDiff = Math.abs(value - closest);
  for (const preset of presets) {
    const diff = Math.abs(value - preset.value);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = preset.value;
    }
  }
  return closest;
}

const STEP_EASE = [0.22, 1, 0.36, 1] as const;

const stepVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 32 : -32,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.32, ease: STEP_EASE },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -28 : 28,
    transition: { duration: 0.18, ease: [0.4, 0, 1, 1] as const },
  }),
};

export function OperationIntakeView({
  initialAgencyName,
  initialMonthlyRentals = 2,
  initialOrgProfileId = "independiente",
  initialEconomicSegmentId,
  initialOperationFocus,
  initialStep = 1,
  isRevisit = false,
  onComplete,
  onSkip,
  onBackToIntro,
}: OperationIntakeViewProps) {
  const [step, setStep] = useState<1 | 2 | 3>(initialStep);
  const [dir, setDir] = useState<number>(1);

  const [operationFocus, setOperationFocus] = useState<OperationFocus>(
    initialOperationFocus ?? "ambas"
  );
  const normalizedInitialOrg: OrgOperationProfileId =
    initialOrgProfileId === "administradora" ? "boutique" : initialOrgProfileId;
  const [orgProfileId, setOrgProfileId] = useState<OrgOperationProfileId>(normalizedInitialOrg);

  const [monthlyRentalsOperated, setMonthlyRentalsOperated] = useState<number>(() =>
    isRevisit ? snapVolumeToPreset(initialMonthlyRentals, VOLUME_PRESETS) : VOLUME_PRESETS[0].value
  );
  const [economicSegmentId, setEconomicSegmentId] = useState<EconomicSegmentId | null>(
    initialEconomicSegmentId ?? null
  );

  const goStep = (next: 1 | 2 | 3) => {
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const handlePickFocus = (focusId: OperationFocus) => {
    setOperationFocus(focusId);
    if (!isRevisit) {
      setMonthlyRentalsOperated(VOLUME_PRESETS[0].value);
    }
    goStep(2);
  };

  const handlePickOrg = (id: OrgOperationProfileId) => {
    setOrgProfileId(id);
  };

  const handlePickSegmentAndLaunch = (segId: EconomicSegmentId) => {
    const seg = ECONOMIC_SEGMENTS.find((s) => s.id === segId);
    if (!seg) return;
    setEconomicSegmentId(segId);

    const defaultPain: OperationPainId =
      operationFocus === "administracion"
        ? "cobranza"
        : operationFocus === "colocacion"
          ? "liquidez"
          : "cobranza";

    const activeOrg = ORG_OPERATION_PROFILES.find((o) => o.id === orgProfileId);

    onComplete({
      agencyName:
        initialAgencyName &&
        initialAgencyName !== "Tu inmobiliaria" &&
        initialAgencyName !== "Tu organización"
          ? initialAgencyName
          : activeOrg?.label ?? "Tu organización",
      propertyName: seg.sampleProperty,
      monthlyRent: seg.defaultRent,
      monthlyRentalsOperated,
      orgProfileId,
      economicSegmentId: seg.id,
      operationFocus,
      primaryPain: defaultPain,
    });
  };

  const volumeQuestion =
    operationFocus === "administracion"
      ? "¿Cuántas rentas administras al mes?"
      : operationFocus === "colocacion"
        ? "¿Cuántas rentas cierras al mes?"
        : "¿Cuántas rentas manejas al mes?";

  const activeVolumeValue = snapVolumeToPreset(monthlyRentalsOperated, VOLUME_PRESETS);

  return (
    <div className="min-h-dvh w-full bg-[#F5F4F0] text-[#0F172A] flex flex-col">
      {/* Minimal Top Bar */}
      <header className="h-[56px] px-5 sm:px-8 bg-white border-b border-[#E4E7EC] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-[18px] font-extrabold tracking-tight text-[#0F172A]">tlach.ai</span>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <span className="text-[12px] font-semibold text-[#64748B] tabular-nums">
            {step} / 3
          </span>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[12.5px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer transition-colors"
        >
          {isRevisit ? (
            <>
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Volver a la demo</span>
            </>
          ) : (
            <span>Ir directo al ejemplo →</span>
          )}
        </button>
      </header>

      {/* Thin Progress Line */}
      <div className="h-[3px] w-full bg-[#E4E7EC] overflow-hidden shrink-0" aria-hidden="true">
        <motion.div
          className="h-full w-full origin-left bg-gradient-to-r from-[#1F3A5F] to-[#008069]"
          initial={false}
          animate={{ scaleX: step / 3 }}
          transition={{ duration: 0.4, ease: STEP_EASE }}
        />
      </div>

      {/* Centered Single-Question Stage */}
      <main className="flex-1 flex items-center justify-center px-5 sm:px-8 py-10 overflow-x-clip">
        <div className="w-full max-w-[760px]">
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            {/* STEP 1: COLOCACIÓN vs ADMINISTRACIÓN vs AMBAS (revisit) */}
            {step === 1 && (
              <motion.div
                key="intake-step-1"
                custom={dir}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <h1 className="text-center text-[38px] sm:text-[54px] font-extrabold tracking-[-0.035em] text-[#0F172A] leading-[1.12] mb-12 sm:mb-16">
                  ¿Qué haces hoy?
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {FOCUS_CARDS.map((card) => {
                    const Icon = card.Icon;
                    const active = operationFocus === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handlePickFocus(card.id)}
                        className={`group text-left p-5 rounded-2xl border bg-white transition-all duration-200 cursor-pointer flex flex-col justify-between gap-6 shadow-[0_8px_22px_rgba(15,23,42,0.04)] hover:-translate-y-0.5 hover:border-[#008069] hover:shadow-[0_14px_28px_rgba(0,128,105,0.11)] ${
                          active ? "border-[#008069] ring-1 ring-[#008069]" : "border-[#D8DEE6]"
                        }`}
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#F0FDF4] text-[#008069] group-hover:bg-[#008069] group-hover:text-white flex items-center justify-center transition-colors">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[17px] font-extrabold text-[#0F172A] tracking-tight leading-snug">
                            {card.title}
                          </span>
                          <ArrowRight
                            className="w-4 h-4 shrink-0 text-[#64748B] group-hover:text-[#008069] transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 2: PERFIL + VOLUMEN EN 1 TOQUE */}
            {step === 2 && (
              <motion.div
                key="intake-step-2"
                custom={dir}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <h1 className="text-center text-[38px] sm:text-[54px] font-extrabold tracking-[-0.035em] text-[#0F172A] leading-[1.12] mb-12 sm:mb-16">
                  ¿De qué tamaño es tu equipo?
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {TEAM_SIZE_OPTIONS.map((option) => {
                    const active = orgProfileId === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handlePickOrg(option.id)}
                        className={`text-left px-5 py-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1 ${
                          active
                            ? "bg-[#1F3A5F] border-[#1F3A5F] text-white shadow-[0_10px_24px_rgba(31,58,95,0.18)]"
                            : "bg-white border-[#D8DEE6] text-[#0F172A] hover:border-[#94A3B8]"
                        }`}
                      >
                        <span className="text-[16px] font-bold">{option.title}</span>
                        <span
                          className={`text-[12.5px] font-semibold ${
                            active ? "text-[#4ADE80]" : "text-[#64748B]"
                          }`}
                        >
                          {option.cue}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-10">
                  <div className="text-[18px] sm:text-[21px] font-extrabold text-[#0F172A] text-center mb-5">
                    {volumeQuestion}
                  </div>
                  <div className="grid grid-cols-4 gap-2.5">
                    {VOLUME_PRESETS.map((preset) => {
                      const active = activeVolumeValue === preset.value;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setMonthlyRentalsOperated(preset.value)}
                          className={`h-12 rounded-xl border text-[15px] font-extrabold tabular-nums transition-all cursor-pointer ${
                            active
                              ? "bg-[#008069] border-[#008069] text-white shadow-[0_8px_18px_rgba(0,128,105,0.22)]"
                              : "bg-white border-[#D8DEE6] text-[#0F172A] hover:border-[#008069]"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 mt-9">
                  <button
                    type="button"
                    onClick={() => {
                      if (initialStep === 2 && onBackToIntro) {
                        onBackToIntro();
                      } else {
                        goStep(1);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl text-[13px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-white cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Atrás</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => goStep(3)}
                    className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#1F3A5F] hover:bg-[#172C49] text-white text-[14px] font-bold shadow-[0_8px_22px_rgba(31,58,95,0.2)] cursor-pointer transition-colors"
                  >
                    <span>Continuar</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: RANGO DE RENTAS (1 TOQUE DIRECTO A LA DEMO) */}
            {step === 3 && (
              <motion.div
                key="intake-step-3"
                custom={dir}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <h1 className="text-center text-[38px] sm:text-[54px] font-extrabold tracking-[-0.035em] text-[#0F172A] leading-[1.12] mb-12 sm:mb-16">
                  ¿De cuánto son tus rentas?
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {ECONOMIC_SEGMENTS.map((seg) => {
                    const active = economicSegmentId === seg.id;
                    const display = SEGMENT_DISPLAY[seg.id];
                    return (
                      <button
                        key={seg.id}
                        type="button"
                        onClick={() => handlePickSegmentAndLaunch(seg.id)}
                        className={`group text-left px-5 py-5 rounded-2xl border bg-white transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 shadow-[0_8px_22px_rgba(15,23,42,0.04)] hover:-translate-y-0.5 hover:border-[#008069] hover:shadow-[0_14px_28px_rgba(0,128,105,0.11)] ${
                          active ? "border-[#008069] ring-1 ring-[#008069]" : "border-[#D8DEE6]"
                        }`}
                      >
                        <div>
                          <div className="text-[18px] font-extrabold text-[#0F172A] tabular-nums tracking-tight">
                            {display.range}
                          </div>
                          <div className="text-[12.5px] font-semibold text-[#64748B] mt-0.5">
                            {display.shortLabel}
                          </div>
                        </div>

                        <ArrowRight
                          className="w-4 h-4 shrink-0 text-[#64748B] group-hover:text-[#008069] transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-start mt-8">
                  <button
                    type="button"
                    onClick={() => goStep(2)}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-[13px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-white cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Atrás</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
