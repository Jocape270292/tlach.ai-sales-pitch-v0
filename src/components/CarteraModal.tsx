import React, { useEffect } from "react";
import { ArrowRight, X } from "lucide-react";
import { calculateRentalScenario, formatMxn, fullPriceText } from "../deckEconomics";
import { type ImmersiveState } from "../immersiveEngine";

interface CarteraModalProps {
  open: boolean;
  state: ImmersiveState;
  onUpdateScenario: (
    patch: Partial<{ monthlyRent: number; ownDealsPerYear: number; referredDealsPerYear: number }>
  ) => void;
  onOpenRegister: () => void;
  onClose: () => void;
}

const RENT_PRESETS = [18000, 24500, 35000, 50000] as const;

export function CarteraModal({
  open,
  state,
  onUpdateScenario,
  onOpenRegister,
  onClose,
}: CarteraModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cartera-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#111111]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div className="bg-white border border-[#EBE6DF] rounded-2xl max-w-[920px] w-full overflow-hidden shadow-2xl max-h-[92dvh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#ECEFF3] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[12px] font-semibold text-[#1F3A5F] m-0">
              Economía de tu inmobiliaria · {state.agencyName}
            </p>
            <h2 id="cartera-modal-title" className="text-[19px] sm:text-[21px] font-bold text-[#111111] tracking-tight m-0 mt-0.5">
              Simula tu adelanto 50/50 y tu kickback en Tu Renta Pro
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar simulador de cartera"
            className="w-9 h-9 rounded-lg border border-[#E2E8F0] text-[#555555] hover:text-[#111111] hover:bg-[#F8FAFC] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Quick Rent Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[12.5px] font-semibold text-[#555555]">Renta de referencia rápida</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {RENT_PRESETS.map((preset) => {
                const active = state.monthlyRent === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onUpdateScenario({ monthlyRent: preset })}
                    className={`px-3 py-1.5 rounded-lg text-[12.5px] font-mono font-semibold tabular-nums border cursor-pointer ${
                      active
                        ? "bg-[#1F3A5F] text-white border-[#1F3A5F]"
                        : "bg-white text-[#334155] border-[#D0D7DE] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {formatMxn(preset)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <label className="block">
              <span className="flex items-center justify-between text-[12.5px] font-semibold text-[#334155]">
                <span>Renta mensual</span>
                <span className="font-mono tabular-nums text-[#111111]">{formatMxn(sc.monthlyRent)}</span>
              </span>
              <input
                type="range"
                min={8000}
                max={120000}
                step={500}
                value={sc.monthlyRent}
                onChange={(e) => onUpdateScenario({ monthlyRent: Number(e.target.value) })}
                className="w-full mt-2 accent-[#1F3A5F] cursor-pointer"
              />
            </label>

            <label className="block">
              <span className="flex items-center justify-between text-[12.5px] font-semibold text-[#334155]">
                <span>Rentas propias / año</span>
                <span className="font-mono tabular-nums text-[#111111]">{sc.ownDealsPerYear}</span>
              </span>
              <input
                type="range"
                min={0}
                max={120}
                step={1}
                value={sc.ownDealsPerYear}
                onChange={(e) => onUpdateScenario({ ownDealsPerYear: Number(e.target.value) })}
                className="w-full mt-2 accent-[#1F3A5F] cursor-pointer"
              />
            </label>

            <label className="block">
              <span className="flex items-center justify-between text-[12.5px] font-semibold text-[#334155]">
                <span>Canal referido / año</span>
                <span className="font-mono tabular-nums text-[#111111]">{sc.referredDealsPerYear}</span>
              </span>
              <input
                type="range"
                min={0}
                max={120}
                step={1}
                value={sc.referredDealsPerYear}
                onChange={(e) => onUpdateScenario({ referredDealsPerYear: Number(e.target.value) })}
                className="w-full mt-2 accent-[#1F3A5F] cursor-pointer"
              />
            </label>
          </div>

          {/* 3 Live Outputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <div className="text-[12px] text-[#555555]">Adelanto sin costo (por cierre)</div>
              <div className="text-[22px] font-extrabold tabular-nums text-[#111111] mt-1">
                {formatMxn(sc.commissionSigning)} + {formatMxn(sc.commissionDelivery)}
              </div>
              <p className="text-[11.5px] text-[#555555] m-0 mt-1">
                50% firma + 50% entrega con CLABE SPEI (Stripe). El inquilino no lo paga.
              </p>
            </div>
            <div className="sm:border-l sm:border-[#E2E8F0] sm:pl-4">
              <div className="text-[12px] text-[#555555]">Kickback Pro anual (10% + 10%)</div>
              <div className="text-[22px] font-extrabold tabular-nums text-[#16A34A] mt-1">
                ~{formatMxn(Math.round(sc.annualTotalKickback))}
              </div>
              <p className="text-[11.5px] text-[#555555] m-0 mt-1">
                ~{formatMxn(sc.kickbackPerOwnDeal, true)} sin IVA por cierre propio o referido en Pro.
              </p>
            </div>
            <div className="sm:border-l sm:border-[#E2E8F0] sm:pl-4">
              <div className="text-[12px] text-[#555555]">Financiamientos opcionales</div>
              <div className="text-[22px] font-extrabold tabular-nums text-[#111111] mt-1">
                3 × ~{formatMxn(sc.depositInstallment, true)}
              </div>
              <p className="text-[11.5px] text-[#555555] m-0 mt-1">
                Depósito en 3 cuotas, Renta Dividida y Anticipo (sujetos a evaluación).
              </p>
            </div>
          </div>

          {/* Plans Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-xl border border-[#EBE6DF]">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[15.5px] font-bold text-[#111111] m-0">Tu Renta</h3>
                <span className="text-[14px] font-bold tabular-nums text-[#111111]">Check acreditable</span>
              </div>
              <p className="text-[12.5px] text-[#555555] mt-1.5 m-0 leading-relaxed">
                Expediente digital con CLABE SPEI (Stripe) o pago libre sin costo fijo; Check individual opcional en $1,499.99 + IVA.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-[#1F3A5F]/25 bg-[#F8FAFC]">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[15.5px] font-bold text-[#111111] m-0">Tu Renta Pro</h3>
                <span className="text-[13px] font-bold tabular-nums text-[#1F3A5F]">
                  {fullPriceText(sc.monthlyRent)}
                </span>
              </div>
              <p className="text-[12.5px] text-[#555555] mt-1.5 m-0 leading-relaxed">
                Hasta 4 Checks del mismo cierre, doble firma, Tlachito ilimitado, seguimiento automático y 10% de
                kickback sin IVA.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#ECEFF3]">
            <span className="text-[12px] text-[#555555]">
              CLABE SPEI (Stripe) activa productos financieros; sin productos, pueden pagar como sea · Próximamente: línea de crédito para aliadas.
            </span>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRegister();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#1F3A5F] text-white text-[13.5px] font-semibold cursor-pointer whitespace-nowrap"
            >
              <span>Registrarme</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
