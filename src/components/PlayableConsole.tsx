import React, { useState } from "react";
import {
  ArrowRight,
  Calculator,
  Camera,
  Check,
  FileText,
  Lock,
  Play,
  Receipt,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { calculateRentalScenario, formatMxn } from "../deckEconomics";
import {
  type EvidenceKind,
  getPlayableStageMeta,
  type ImmersiveState,
  TOTAL_VIDEO_DURATION,
} from "../immersiveEngine";

import amsterdamPhoto from "../assets/images/amsterdam_73_condesa_1797819211088.jpg";

interface PlayableConsoleProps {
  state: ImmersiveState;
  isBusy: boolean;
  onTriggerNextMove: () => void;
  onJumpToStep: (step: 1 | 2 | 3 | 4) => void;
  onOpenEvidence: (kind: EvidenceKind) => void;
  onOpenVideos: () => void;
  onOpenCartera: () => void;
  onOpenRegister: () => void;
  onReset: () => void;
  onUpdateCallContext: (
    patch: Partial<{ agencyName: string; propertyName: string; monthlyRent: number }>
  ) => void;
}

const STEP_TABS: readonly { step: 1 | 2 | 3 | 4; label: string }[] = [
  { step: 1, label: "1. Check" },
  { step: 2, label: "2. Comisión 50/50" },
  { step: 3, label: "3. Cobrar Mes 1" },
  { step: 4, label: "4. Fuga Mes 2" },
];

export function PlayableConsole({
  state,
  isBusy,
  onTriggerNextMove,
  onJumpToStep,
  onOpenEvidence,
  onOpenVideos,
  onOpenCartera,
  onOpenRegister,
  onReset,
  onUpdateCallContext,
}: PlayableConsoleProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [draftAgency, setDraftAgency] = useState(state.agencyName === "Tu inmobiliaria" ? "" : state.agencyName);
  const [draftProperty, setDraftProperty] = useState(state.propertyName);
  const [draftRent, setDraftRent] = useState(String(state.monthlyRent));

  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
  });

  const meta = getPlayableStageMeta(state);
  const isFinished = state.playableStage === 5;

  const handleToggleCustomize = () => {
    if (!customizeOpen) {
      setDraftAgency(state.agencyName === "Tu inmobiliaria" ? "" : state.agencyName);
      setDraftProperty(state.propertyName);
      setDraftRent(String(state.monthlyRent));
    }
    setCustomizeOpen((v) => !v);
  };

  const handleApplyContext = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRent = Number(draftRent.replace(/[^\d]/g, ""));
    onUpdateCallContext({
      agencyName: draftAgency.trim() || "Tu inmobiliaria",
      propertyName: draftProperty.trim() || "Ámsterdam 73",
      monthlyRent: Number.isFinite(parsedRent) && parsedRent >= 5000 ? parsedRent : state.monthlyRent,
    });
    setCustomizeOpen(false);
  };

  const evidenceItems: readonly {
    kind: EvidenceKind;
    title: string;
    unlocked: boolean;
    readyText: string;
    lockedText: string;
    icon: React.ReactNode;
  }[] = [
    {
      kind: "check_pdf",
      title: "Check PDF",
      unlocked: state.checkUnlocked,
      readyText: "Ver evidencia",
      lockedText: "Paso 1",
      icon: <FileText className="w-4 h-4" aria-hidden="true" />,
    },
    {
      kind: "receipt_pdf",
      title: "Recibo Mes 1",
      unlocked: state.receiptUnlocked,
      readyText: "Ver recibo",
      lockedText: "Paso 3",
      icon: <Receipt className="w-4 h-4" aria-hidden="true" />,
    },
    {
      kind: "leak_photo",
      title: "Foto de fuga",
      unlocked: state.leakUnlocked,
      readyText: "Ver foto",
      lockedText: "Paso 4",
      icon: <Camera className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  return (
    <section
      aria-label="Panel en vivo de la renta"
      className="flex flex-col justify-between gap-5 h-full max-h-[750px] py-1"
    >
      {/* Top: Playable 4-Step Progress Bar + Current Beat Cue */}
      <div>
        <div
          role="tablist"
          aria-label="Pasos de la demo jugable"
          className="grid grid-cols-4 gap-1.5 p-1 bg-[#EAE8E3] rounded-xl"
        >
          {STEP_TABS.map((tab) => {
            const completed =
              (tab.step === 1 && state.checkUnlocked) ||
              (tab.step === 2 && state.placementCompleted) ||
              (tab.step === 3 && state.paymentSettled) ||
              (tab.step === 4 && state.visitApproved);
            const active = !isFinished && meta.stepIndex === tab.step;

            return (
              <button
                key={tab.step}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onJumpToStep(tab.step)}
                className={`h-9 px-2 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-[#1F3A5F] text-white shadow-xs"
                    : completed
                      ? "bg-white text-[#166534]"
                      : "text-[#475569] hover:text-[#0F172A] hover:bg-white/60"
                }`}
              >
                {completed && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5">
          <p className="text-[12.5px] font-semibold text-[#008069] m-0">{meta.badge}</p>
          <h1 className="text-[30px] xl:text-[36px] font-extrabold tracking-tight text-[#0F172A] leading-[1.1] mt-1.5 text-balance m-0">
            {meta.headline}
          </h1>
          <p className="text-[15px] text-[#475569] leading-[1.55] mt-2.5 m-0 max-w-[54ch]">
            {meta.cue}
          </p>
        </div>
      </div>

      {/* Middle: Single-Elevation Live Deal Board (Reacts Instantly to WhatsApp Moves) */}
      <div className="bg-white border border-[#E4E7EC] rounded-2xl overflow-hidden shadow-[0_12px_32px_rgba(15,23,42,0.05)]">
        {/* Property Identity Row */}
        <div className="p-4 flex items-center gap-3.5 border-b border-[#ECEFF3]">
          <div className="w-16 h-14 rounded-xl bg-[#EAE4DC] overflow-hidden shrink-0">
            {!imgFailed ? (
              <img
                src={amsterdamPhoto}
                alt={`Fachada de ${state.propertyName}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-[#1F3A5F] text-center p-1">
                {state.propertyName}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-medium text-[#64748B] truncate">
              {state.agencyName} · Propietario Ricardo · Inquilina Daniela
            </div>
            <div className="text-[17px] font-bold text-[#0F172A] tracking-tight truncate">
              {state.propertyName} ·{" "}
              <span className="font-mono tabular-nums">{formatMxn(sc.monthlyRent)}/mes</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleCustomize}
            aria-expanded={customizeOpen}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#E2E8F0] text-[12px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{customizeOpen ? "Cerrar" : "Cambiar datos"}</span>
          </button>
        </div>

        {/* Inline Live-Call Context Customizer */}
        {customizeOpen && (
          <form
            onSubmit={handleApplyContext}
            className="px-4 py-3 bg-[#F8FAFC] border-b border-[#ECEFF3] grid grid-cols-1 sm:grid-cols-[1fr_1fr_115px_auto] gap-2.5 items-end"
          >
            <div>
              <label htmlFor="live-agency" className="block text-[11px] font-semibold text-[#475569] mb-1">
                Inmobiliaria
              </label>
              <input
                id="live-agency"
                type="text"
                value={draftAgency}
                onChange={(e) => setDraftAgency(e.target.value)}
                placeholder="Ej. Nido Bienes Raíces"
                className="w-full h-8 px-2.5 rounded-lg border border-[#CBD5E1] bg-white text-[12.5px] text-[#0F172A]"
              />
            </div>
            <div>
              <label htmlFor="live-property" className="block text-[11px] font-semibold text-[#475569] mb-1">
                Propiedad
              </label>
              <input
                id="live-property"
                type="text"
                value={draftProperty}
                onChange={(e) => setDraftProperty(e.target.value)}
                placeholder="Ej. Masaryk 114"
                className="w-full h-8 px-2.5 rounded-lg border border-[#CBD5E1] bg-white text-[12.5px] text-[#0F172A]"
              />
            </div>
            <div>
              <label htmlFor="live-rent" className="block text-[11px] font-semibold text-[#475569] mb-1">
                Renta MXN
              </label>
              <input
                id="live-rent"
                type="number"
                min={5000}
                max={250000}
                step={500}
                value={draftRent}
                onChange={(e) => setDraftRent(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-[#CBD5E1] bg-white text-[12.5px] font-mono tabular-nums text-[#0F172A]"
              />
            </div>
            <button
              type="submit"
              className="h-8 px-3.5 rounded-lg bg-[#1F3A5F] hover:bg-[#172C49] text-white text-[12px] font-semibold whitespace-nowrap cursor-pointer"
            >
              Aplicar
            </button>
          </form>
        )}

        {/* 3 Live Reacting KPI Counters */}
        <div className="grid grid-cols-3 divide-x divide-[#ECEFF3]">
          <div className={`p-4 ${state.placementCompleted ? "bg-[#F0FDF4]/60" : ""}`}>
            <div className="text-[11.5px] font-medium text-[#64748B]">Comisión adelantada</div>
            <div
              className={`text-[22px] font-extrabold font-mono tabular-nums mt-1 ${
                state.placementCompleted ? "text-[#16A34A]" : "text-[#0F172A]"
              }`}
            >
              {state.placementCompleted ? formatMxn(sc.commissionTotal) : "$0"}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
              {state.placementCompleted
                ? `${formatMxn(sc.commissionSigning)} + ${formatMxn(sc.commissionDelivery)} · $0 costo`
                : "50/50 al domiciliar"}
            </div>
          </div>

          <div className={`p-4 ${state.paymentSettled ? "bg-[#F0FDF4]/60" : ""}`}>
            <div className="text-[11.5px] font-medium text-[#64748B]">Saldo Mes 1</div>
            <div
              className={`text-[22px] font-extrabold font-mono tabular-nums mt-1 ${
                state.paymentSettled ? "text-[#16A34A]" : "text-[#0F172A]"
              }`}
            >
              {state.paymentSettled ? "$0" : formatMxn(sc.monthlyRent)}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              {state.paymentSettled ? "Conciliado · Recibo listo" : "Pendiente de cobro"}
            </div>
          </div>

          <div
            className={`p-4 ${
              state.visitApproved ? "bg-[#F0FDF4]/60" : state.incidentReported ? "bg-[#FFFBEB]" : ""
            }`}
          >
            <div className="text-[11.5px] font-medium text-[#64748B]">Incidencia Mes 2</div>
            <div
              className={`text-[14px] font-bold mt-2 leading-tight ${
                state.visitApproved
                  ? "text-[#16A34A]"
                  : state.incidentReported
                    ? "text-[#B45309]"
                    : "text-[#64748B]"
              }`}
            >
              {state.visitApproved
                ? "Visita aprobada"
                : state.incidentReported
                  ? "Fuga · Por aprobar"
                  : "Sin reportes"}
            </div>
            <div className="text-[11px] text-[#64748B] mt-1">
              {state.visitApproved
                ? "Por atender (no concluida)"
                : state.incidentReported
                  ? "Cláusula 9 · Arrendador"
                  : "Contrato monitoreado"}
            </div>
          </div>
        </div>

        {/* Live Unlocked Evidence Strip */}
        <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#ECEFF3] grid grid-cols-3 gap-2.5">
          {evidenceItems.map((item) => (
            <button
              key={item.kind}
              type="button"
              onClick={() => onOpenEvidence(item.kind)}
              className={`px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer ${
                item.unlocked
                  ? "bg-white border-[#BBF7D0] text-[#0F172A] hover:bg-[#F0FDF4]"
                  : "bg-[#F1F5F9]/70 border-[#E2E8F0] text-[#64748B] hover:bg-white"
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  item.unlocked ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#E2E8F0] text-[#64748B]"
                }`}
              >
                {item.unlocked ? item.icon : <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[12px] font-bold leading-tight truncate">{item.title}</span>
                <span
                  className={`block text-[10.5px] leading-tight mt-0.5 ${
                    item.unlocked ? "text-[#008069] font-semibold" : "text-[#64748B]"
                  }`}
                >
                  {item.unlocked ? item.readyText : item.lockedText}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom: Single Dominant Playable Action + Compact Utility Triggers */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {isFinished ? (
            <button
              type="button"
              onClick={onOpenRegister}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#008069] hover:bg-[#016B58] text-white text-[14.5px] font-bold transition-colors whitespace-nowrap cursor-pointer shadow-[0_8px_20px_rgba(0,128,105,0.22)]"
            >
              <span>Registrarme en tlach.ai</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isBusy}
              onClick={onTriggerNextMove}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#1F3A5F] hover:bg-[#172C49] disabled:opacity-60 text-white text-[14.5px] font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{meta.ctaLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 h-12 px-4 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[13px] font-semibold whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[12.5px] text-[#475569]">
          <button
            type="button"
            onClick={onOpenVideos}
            className="inline-flex items-center gap-1.5 font-semibold text-[#1F3A5F] hover:underline cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>6 videos reales ({TOTAL_VIDEO_DURATION})</span>
          </button>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <button
            type="button"
            onClick={onOpenCartera}
            className="inline-flex items-center gap-1.5 font-semibold text-[#1F3A5F] hover:underline cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Simular mi cartera y planes</span>
          </button>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <span>Tu propietario sigue siendo 100% tuyo</span>
        </div>
      </div>
    </section>
  );
}
