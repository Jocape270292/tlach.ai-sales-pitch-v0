import React from "react";
import { ArrowRight, Check } from "lucide-react";
import { calculateRentalScenario, formatMxn, fullPriceText } from "../deckEconomics";
import { TLACHITO_RENT_PRESETS } from "../tlachitoDemo";
import { type ImmersiveState } from "../immersiveEngine";

interface CarteraSectionProps {
  state: ImmersiveState;
  onUpdateScenario: (patch: Partial<{ monthlyRent: number; ownDealsPerYear: number; referredDealsPerYear: number }>) => void;
  onOpenBooking: () => void;
}

export function CarteraSection({ state, onUpdateScenario, onOpenBooking }: CarteraSectionProps) {
  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
  });

  return (
    <>
      {/* BAND 3 · SIMULADOR DE ECONOMÍA, PLANES Y FINANCIAMIENTOS */}
      <section
        id="cartera"
        aria-label="Simulador de cartera, planes y financiamientos"
        className="scroll-mt-20 py-16 lg:py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-[1060px] mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[640px]">
              <p className="text-[13px] font-semibold text-[#1F3A5F] m-0">
                Economía de tu inmobiliaria · Simulador en vivo
              </p>
              <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight text-[#111111] leading-[1.12] mt-2 text-balance">
                Calcula tu liquidez y tus ingresos con Tu Renta Pro.
              </h2>
            </div>

            <div className="flex items-center gap-1 bg-white border border-[#EBE6DF] p-1 rounded-xl">
              {TLACHITO_RENT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onUpdateScenario({ monthlyRent: preset })}
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-mono tabular-nums font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    state.monthlyRent === preset
                      ? "bg-[#1F3A5F] text-white"
                      : "text-[#555555] hover:text-[#111111]"
                  }`}
                >
                  {formatMxn(preset)}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Sliders + Quantitative Results (Single Surface, Clean Hairline Dividers) */}
          <div className="mt-8 bg-white border border-[#EBE6DF] rounded-2xl p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-7 border-b border-[#ECEFF3]">
              <div>
                <label htmlFor="sim-rent" className="flex justify-between text-[13px] font-semibold text-[#334155]">
                  <span>Renta mensual promedio</span>
                  <span className="font-mono tabular-nums text-[#111111]">{formatMxn(sc.monthlyRent)}</span>
                </label>
                <input
                  id="sim-rent"
                  type="range"
                  min={8000}
                  max={100000}
                  step={500}
                  value={Math.min(100000, Math.max(8000, sc.monthlyRent))}
                  onChange={(e) => onUpdateScenario({ monthlyRent: Number(e.target.value) })}
                  className="w-full mt-3 accent-[#1F3A5F] cursor-pointer"
                />
              </div>

              <div>
                <label htmlFor="sim-own" className="flex justify-between text-[13px] font-semibold text-[#334155]">
                  <span>Rentas propias / año</span>
                  <span className="font-mono tabular-nums text-[#111111]">{sc.ownDealsPerYear}</span>
                </label>
                <input
                  id="sim-own"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.min(100, sc.ownDealsPerYear)}
                  onChange={(e) => onUpdateScenario({ ownDealsPerYear: Number(e.target.value) })}
                  className="w-full mt-3 accent-[#1F3A5F] cursor-pointer"
                />
              </div>

              <div>
                <label htmlFor="sim-ref" className="flex justify-between text-[13px] font-semibold text-[#334155]">
                  <span>Canal referido / año</span>
                  <span className="font-mono tabular-nums text-[#111111]">{sc.referredDealsPerYear}</span>
                </label>
                <input
                  id="sim-ref"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.min(100, sc.referredDealsPerYear)}
                  onChange={(e) => onUpdateScenario({ referredDealsPerYear: Number(e.target.value) })}
                  className="w-full mt-3 accent-[#1F3A5F] cursor-pointer"
                />
              </div>
            </div>

            {/* 3-Column Quantitative Proof */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-7 border-b border-[#ECEFF3]">
              <div>
                <div className="text-[12.5px] font-medium text-[#555555]">Adelanto sin costo (por cierre)</div>
                <div className="text-[24px] sm:text-[26px] font-bold tabular-nums text-[#111111] mt-1.5">
                  {formatMxn(sc.commissionSigning)} + {formatMxn(sc.commissionDelivery)}
                </div>
                <p className="text-[13px] text-[#555555] m-0 mt-1.5 leading-snug">
                  50% a la firma + 50% a la entrega con CLABE SPEI (Stripe). El inquilino no lo paga.
                </p>
              </div>

              <div className="md:border-l md:border-[#ECEFF3] md:pl-6">
                <div className="text-[12.5px] font-medium text-[#555555]">Kickback Pro anual (10% + 10%)</div>
                <div className="text-[24px] sm:text-[26px] font-bold tabular-nums text-[#16A34A] mt-1.5">
                  ~{formatMxn(sc.annualTotalKickback)}
                </div>
                <p className="text-[13px] text-[#555555] m-0 mt-1.5 leading-snug">
                  ~{formatMxn(sc.kickbackPerOwnDeal)} sin IVA por cierre propio o referido en Tu Renta Pro (
                  {fullPriceText(sc.monthlyRent)}).
                </p>
              </div>

              <div className="md:border-l md:border-[#ECEFF3] md:pl-6">
                <div className="text-[12.5px] font-medium text-[#555555]">Financiamientos opcionales</div>
                <div className="text-[22px] sm:text-[24px] font-bold tabular-nums text-[#111111] mt-1.5">
                  3 × ~{formatMxn(sc.depositInstallment, sc.monthlyRent === 24500)}
                </div>
                <p className="text-[13px] text-[#555555] m-0 mt-1.5 leading-snug">
                  Depósito en 3 cuotas, Renta Dividida y Anticipo para propietario (sujetos a evaluación independiente).
                </p>
              </div>
            </div>

            {/* Clean Side-by-Side Plan Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-7">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[17px] font-bold text-[#111111] m-0">Tu Renta</h3>
                  <span className="tabular-nums text-[15px] font-bold text-[#111111]">Check acreditable</span>
                </div>
                <p className="text-[13.5px] text-[#555555] mt-2 leading-relaxed">
                  Expediente digital de la propiedad con CLABE SPEI (Stripe) o pago libre. Ideal para empezar sin costo fijo; Check
                  individual opcional en <span className="tabular-nums font-semibold">$1,499.99 + IVA</span>.
                </p>
              </div>

              <div className="md:border-l md:border-[#ECEFF3] md:pl-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[17px] font-bold text-[#1F3A5F] m-0">Tu Renta Pro</h3>
                  <span className="tabular-nums text-[15px] font-bold text-[#1F3A5F]">
                    {fullPriceText(sc.monthlyRent)}
                  </span>
                </div>
                <p className="text-[13.5px] text-[#555555] mt-2 leading-relaxed">
                  Hasta 4 Checks del mismo cierre, contrato con doble firma, Tlachito ilimitado, seguimiento automático
                  y 10% de kickback sin IVA para tu inmobiliaria.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#ECEFF3] flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#555555]">
              <span>CLABE SPEI (Stripe) activa productos financieros; sin productos, pueden pagar como sea.</span>
              <span>Próximamente: línea de crédito para inmobiliarias aliadas.</span>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 4 · CIERRE COMERCIAL + FOOTER */}
      <section
        aria-label="Registrar mi inmobiliaria en tlach.ai"
        className="bg-[#1F3A5F] text-white py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-[1060px] mx-auto grid grid-cols-1 lg:grid-cols-[1.25fr_auto] items-center gap-8">
          <div>
            <p className="text-[13px] font-semibold text-[#E2C2A6] m-0">
              Registro sin costo inicial · {state.agencyName}
            </p>
            <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight leading-[1.12] mt-2 text-balance">
              Registra tu inmobiliaria y opera tu primera renta hoy.
            </h2>
            <ul className="mt-5 m-0 p-0 list-none grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13.5px] text-white/90">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Tu propietario sigue siendo 100% tuyo</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Sin fianza, aval ni póliza jurídica</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Comisión 50/50 sin costo con CLABE SPEI</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F1F5F9] text-[#111111] text-[14.5px] font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Registrarme</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href="/tlach-demo-inmobiliarias-adelanto.html"
              className="text-center text-[13px] font-medium text-white/80 hover:text-white underline underline-offset-4 whitespace-nowrap"
            >
              Abrir presentación en slides
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-white border-t border-[#EBE6DF] py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1060px] mx-auto flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#555555]">
          <span className="font-extrabold text-[#111111] tracking-tight text-[15px]">tlach.ai</span>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#colocacion" className="hover:text-[#111111] transition-colors">
              Colocación
            </a>
            <a href="#cobrar" className="hover:text-[#111111] transition-colors">
              Cobrar
            </a>
            <a href="#atender" className="hover:text-[#111111] transition-colors">
              Atender
            </a>
            <a href="#videos" className="hover:text-[#111111] transition-colors">
              Videos
            </a>
            <a href="#cartera" className="hover:text-[#111111] transition-colors">
              Tu cartera
            </a>
            <a
              href="/tlach-demo-inmobiliarias-adelanto.html"
              className="hover:text-[#111111] transition-colors font-medium text-[#1F3A5F]"
            >
              Slides
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
