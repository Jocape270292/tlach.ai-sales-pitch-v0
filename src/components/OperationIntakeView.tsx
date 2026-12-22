import {intakeFields,prospect} from "../prospect";
const STEP_EASE = [0.22, 1, 0.36, 1] as const;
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
  initialTeam?:number; initialPortfolio?:number;
  known?: ReturnType<typeof import("../prospect").prospect>;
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

const SEGMENT_DISPLAY: Record<EconomicSegmentId, { range: string; shortLabel: string }> = {
  popular: { range: "Menos de $12,000", shortLabel: "Popular" },
  media: { range: "$12,000 a $24,000", shortLabel: "Media" },
  residencial: { range: "$24,000 a $50,000", shortLabel: "Residencial" },
  plus: { range: "Más de $50,000", shortLabel: "Residencial Plus" },
};

function Counter({label,value,change}:{label:string;value:string;change:(n:string)=>void}){
 const n=Number(value);
 return <div className="count-row"><span>{label}</span><div className="counter">
 <button type="button" aria-label={"Disminuir · "+label} disabled={n<=1} onClick={()=>change(String(n-1))}>−</button>
 <input aria-label={label} value={value} inputMode="numeric" onFocus={e=>e.target.select()} onChange={e=>{if(/^\d{0,6}$/.test(e.target.value))change(e.target.value)}}/>
 <button type="button" aria-label={"Aumentar · "+label} disabled={n>=999999} onClick={()=>change(String(n+1))}>+</button>
 </div></div>
}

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
  known,initialTeam,initialPortfolio,
  initialAgencyName,
  initialMonthlyRent,
  initialPropertyName,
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
  const fields=intakeFields(known??prospect(""),operationFocus);
  const [people,setPeople]=useState(String(known?.people??initialTeam??(initialOrgProfileId==="independiente"?1:initialOrgProfileId==="escala"?7:3)));
  const [closes,setCloses]=useState(String(fields.closings??(isRevisit&&initialOperationFocus!=="administracion"?initialMonthlyRentals:5)));
  const [portfolio,setPortfolio]=useState(String(fields.portfolio??initialPortfolio??20));
  const orgProfileId=known?.org??(Number(people)===1?"independiente":Number(people)<=6?"boutique":"escala");
  const solo=orgProfileId==="independiente";
  const valid=(!fields.team||+people>0)&&(!fields.askClosings||+closes>0)&&(!fields.askPortfolio||+portfolio>0);
  const [rentInput,setRentInput] = useState(String(known?.q.monthlyRent ?? (isRevisit ? initialMonthlyRent : "")));
  const validRent = Number(rentInput) >= 5000 && Number(rentInput) <= 250000;
  const [economicSegmentId, setEconomicSegmentId] = useState<EconomicSegmentId | null>(
    initialEconomicSegmentId ?? null
  );

  const goStep = (next: 1 | 2 | 3) => {
    setDir(next > step ? 1 : -1);
    setStep(next);
  };

  const handlePickFocus = (focusId: OperationFocus) => {
    setOperationFocus(focusId);
    goStep(2);
  };

  const handlePickSegmentAndLaunch = (segId: EconomicSegmentId, exactRent?: number) => {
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
      propertyName: known?.q.propertyName ?? (isRevisit && initialPropertyName !== "Ámsterdam 73" ? initialPropertyName : "Tu propiedad"),
      monthlyRent: exactRent ?? known?.q.monthlyRent ?? seg.defaultRent,
      teamSize:fields.team?+people:known?.people,
      managedProperties:operationFocus==="colocacion"?undefined:+portfolio,
      monthlyRentalsOperated:operationFocus==="administracion"?+portfolio:+closes,
      orgProfileId,
      economicSegmentId: seg.id,
      operationFocus,
      primaryPain: defaultPain,
    });
  };

  return (
    <div className="min-h-dvh w-full bg-transparent text-[#111111] flex flex-col">
      {/* Minimal Top Bar */}
      <header className="demo-topbar demo-topbar--intake">
        <div className="flex items-center gap-3">
          <span className="brandmark demo-topbar-logo">tlach.ai</span>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <span className="text-[12px] font-semibold text-[#555555] tabular-nums">
            {step} / 3
          </span>
        </div>

        {isRevisit && <button
          type="button"
          onClick={onSkip}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[12.5px] font-semibold text-[#555555] hover:text-[#111111] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer transition-colors"
        >
          {isRevisit ? (
            <>
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Volver a la demo</span>
            </>
          ) : (
            <span>Ir directo al ejemplo →</span>
          )}
        </button>}
      </header>

      {/* Thin Progress Line */}
      <div className="demo-topbar-progress overflow-hidden shrink-0" aria-hidden="true">
        <motion.div
          className="h-full w-full origin-left bg-gradient-to-r from-[#1F3A5F] to-[#1F3A5F]"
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
                <h1 className="text-center text-[38px] sm:text-[54px] font-extrabold tracking-[-0.035em] text-[#111111] leading-[1.12] mb-12 sm:mb-16">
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
                        className={`group text-left p-5 rounded-2xl border bg-white transition-all duration-200 cursor-pointer flex flex-col justify-between gap-6 shadow-[0_8px_22px_rgba(15,23,42,0.04)] hover:-translate-y-0.5 hover:border-[#1F3A5F] hover:shadow-[0_14px_28px_rgba(31,58,95,0.11)] ${
                          active ? "border-[#1F3A5F] ring-1 ring-[#1F3A5F]" : "border-[#d6d2cc]"
                        }`}
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#E1ECF4] text-[#1F3A5F] group-hover:bg-[#111111] group-hover:text-white flex items-center justify-center transition-colors">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[17px] font-extrabold text-[#111111] tracking-tight leading-snug">
                            {card.title}
                          </span>
                          <ArrowRight
                            className="w-4 h-4 shrink-0 text-[#555555] group-hover:text-[#1F3A5F] transition-transform group-hover:translate-x-0.5"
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
                <h1 className="business-title">Cuéntanos un poco de tu negocio.</h1>
                <div className="counts">
                  {fields.team && <Counter label="¿Cuántas personas forman parte de tu equipo?" value={people} change={setPeople}/>}
                  {fields.askClosings && <Counter label={solo?"¿Cuántas propiedades rentas en promedio al mes?":"¿Cuántas propiedades rentan en promedio al mes?"} value={closes} change={setCloses}/>}
                  {fields.askPortfolio && <Counter label={solo?"¿Cuántas propiedades administras actualmente?":"¿Cuántas propiedades administran actualmente?"} value={portfolio} change={setPortfolio}/>}
                  {!valid && <p role="alert">Ingresa un número entero mayor que cero.</p>}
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
                    className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl text-[13px] font-semibold text-[#555555] hover:text-[#111111] hover:bg-white cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Atrás</span>
                  </button>

                  <button
                    type="button"
                    disabled={!valid} onClick={() => known?.segment ? handlePickSegmentAndLaunch(known.segment) : goStep(3)}
                    className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#111111] disabled:opacity-40 hover:bg-[#1F3A5F] text-white text-[14px] font-bold shadow-[0_8px_22px_rgba(31,58,95,0.2)] cursor-pointer transition-colors"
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
                <h1 className="text-center text-[38px] sm:text-[54px] font-extrabold tracking-[-0.035em] text-[#111111] leading-[1.12] mb-12 sm:mb-16">
                  ¿Cuál es tu renta mensual promedio?
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {ECONOMIC_SEGMENTS.map((seg) => {
                    const active = economicSegmentId === seg.id;
                    const display = SEGMENT_DISPLAY[seg.id];
                    return (
                      <button
                        key={seg.id}
                        type="button"
                        onClick={() => { setEconomicSegmentId(seg.id); setRentInput(String(seg.defaultRent)); }}
                        className={`group text-left px-5 py-5 rounded-2xl border bg-white transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 shadow-[0_8px_22px_rgba(15,23,42,0.04)] hover:-translate-y-0.5 hover:border-[#1F3A5F] hover:shadow-[0_14px_28px_rgba(31,58,95,0.11)] ${
                          active ? "border-[#1F3A5F] ring-1 ring-[#1F3A5F]" : "border-[#d6d2cc]"
                        }`}
                      >
                        <div>
                          <div className="text-[18px] font-extrabold text-[#111111] tabular-nums tracking-tight">
                            {display.range}
                          </div>
                          <div className="text-[12.5px] font-semibold text-[#555555] mt-0.5">
                            {display.shortLabel}
                          </div>
                        </div>

                        <ArrowRight
                          className="w-4 h-4 shrink-0 text-[#555555] group-hover:text-[#1F3A5F] transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 flex items-end gap-3 max-w-xl mx-auto">
                  <label className="flex-1 text-sm font-semibold text-[#334155]">Renta mensual promedio (MXN)
                    <input aria-label="Renta mensual promedio (MXN)" type="number" min={5000} max={250000} step="0.01" value={rentInput} placeholder="Ej. 15000" onChange={e=>{setRentInput(e.target.value); const n=Number(e.target.value);setEconomicSegmentId(n<12000?"popular":n<24000?"media":n<=50000?"residencial":"plus")}} className="block w-full mt-1 h-12 px-4 rounded-xl bg-white border border-[#d6d2cc] text-xl font-bold tabular-nums"/>
                  </label>
                  <button type="button" disabled={!validRent} onClick={()=>{const n=Number(rentInput);handlePickSegmentAndLaunch(n<12000?"popular":n<24000?"media":n<=50000?"residencial":"plus",n)}} className="h-12 px-5 rounded-full bg-[#111111] text-white text-sm font-bold disabled:opacity-40 cursor-pointer">Ver cómo te ayudamos</button>
                </div>
                <div className="flex items-center justify-start mt-8">
                  <button
                    type="button"
                    onClick={() => initialStep===3 ? onBackToIntro?.() : goStep(2)}
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-[13px] font-semibold text-[#555555] hover:text-[#111111] hover:bg-white cursor-pointer transition-colors"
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
