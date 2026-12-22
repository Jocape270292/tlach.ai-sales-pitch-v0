import React, { useEffect } from "react";
import { ArrowRight, Check, Info, MessageCircle, Scale, X } from "lucide-react";
import { calculateRentalScenario, formatMxn } from "../deckEconomics";

interface ComparisonModalProps {
  open: boolean;
  agencyName: string;
  propertyName: string;
  monthlyRent: number;
  onClose: () => void;
  onShowInWhatsApp: () => void;
  onOpenRegister: () => void;
}

export function ComparisonModal({
  open,
  agencyName,
  propertyName,
  monthlyRent,
  onClose,
  onShowInWhatsApp,
  onOpenRegister,
}: ComparisonModalProps) {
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
    monthlyRent,
    ownDealsPerYear: 12,
    referredDealsPerYear: 8,
  });
  const rTxt = formatMxn(sc.monthlyRent);
  // Market reference range in Mexico for traditional legal policies (~35% to 50% of 1 month's rent)
  const traditionalLow = Math.round(sc.monthlyRent * 0.35);
  const traditionalHigh = Math.round(sc.monthlyRent * 0.5);
  const agencyDisplay = agencyName === "Tu inmobiliaria" ? "tu inmobiliaria" : agencyName;

  const rows = [
    {
      dimension: "Investigar al inquilino",
      traditional: "5 a 10 días pidiendo aval, escrituras y PDFs por correo.",
      tlach: "Check en minutos por WhatsApp (INE, CURP, ingresos y referencias) para que el dueño decida.",
    },
    {
      dimension: `Costo (${rTxt}/mes)`,
      traditional: `Póliza típica de ~${formatMxn(traditionalLow)} a ${formatMxn(traditionalHigh)} (35%–50% de 1 renta) más tiempo perdido.`,
      tlach: "Tu Renta $0 anual (Check opcional $1,499.99) o Tu Renta Pro $4,899 contado con 4 Checks y Tlachito.",
    },
    {
      dimension: "Cuándo cobras tu comisión",
      traditional: "Esperas hasta firmar, entregar llaves y destrabar pagos.",
      tlach: `Adelanto 50/50 de +${formatMxn(sc.commissionTotal)} (${formatMxn(sc.commissionSigning)} firma + ${formatMxn(sc.commissionDelivery)} llaves) sin costo con cuenta SPEI.`,
    },
    {
      dimension: "Cobranza y fugas",
      traditional: "Solo entra si hay pleito; cobrar, dar recibos y atender fugas sigue cayendo en ti.",
      tlach: "Con cuenta SPEI (Stripe) detecta pagos, manda recibo y activa productos; si no los quieren, pagan como sea.",
    },
    {
      dimension: "Tu relación con el dueño",
      traditional: "Desgaste con el propietario por trámites lentos y seguimiento manual.",
      tlach: "Propietario, inquilino y contrato 100% tuyos, más 10% en cierres Pro propios y referidos.",
    },
  ] as const;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="comparison-modal-title"
    >
      <div
        className="w-full max-w-[920px] max-h-[92vh] bg-white rounded-2xl border border-[#D8DEE6] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4 text-[#4ADE80]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="comparison-modal-title"
                className="text-[16px] sm:text-[18px] font-extrabold tracking-tight text-white m-0 truncate"
              >
                Póliza jurídica tradicional vs. tlach.ai
              </h2>
              <div className="text-[12px] font-medium tabular-nums text-white/75 truncate mt-0.5">
                {propertyName} ({rTxt}/mes)
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar comparativa"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Comparison Table Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F8FAFC]">
          <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_6px_20px_rgba(15,23,42,0.04)]">
            {/* Desktop Column Header */}
            <div className="hidden md:grid grid-cols-[195px_1fr_1.15fr] border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-bold">
              <div className="px-4 py-3 text-[#475569]">En la práctica</div>
              <div className="px-4 py-3 text-[#64748B] border-l border-[#E2E8F0]">
                Póliza jurídica tradicional
              </div>
              <div className="px-4 py-3 text-[#008069] bg-[#F0FDF4] border-l border-[#BBF7D0]">
                Con tlach.ai
              </div>
            </div>

            <div className="divide-y divide-[#ECEFF3]">
              {rows.map((row) => (
                <div
                  key={row.dimension}
                  className="grid grid-cols-1 md:grid-cols-[195px_1fr_1.15fr]"
                >
                  <div className="px-4 py-3 bg-[#FAFBFC] md:bg-white text-[12.5px] font-bold text-[#0F172A] flex items-center">
                    {row.dimension}
                  </div>
                  <div className="px-4 py-3 md:border-l border-[#ECEFF3] text-[12.5px] leading-relaxed text-[#475569]">
                    <span className="md:hidden block text-[10.5px] font-bold uppercase tracking-wide text-[#64748B] mb-1">
                      Póliza jurídica tradicional
                    </span>
                    {row.traditional}
                  </div>
                  <div className="px-4 py-3 md:border-l border-[#BBF7D0] bg-[#F0FDF4]/60 text-[12.5px] leading-relaxed text-[#0F172A] font-medium flex items-start gap-2">
                    <Check
                      className="w-4 h-4 text-[#008069] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="md:hidden block text-[10.5px] font-bold uppercase tracking-wide text-[#008069] mb-1">
                        Con tlach.ai
                      </span>
                      {row.tlach}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transparent Legal Scope Callout (Honest & Compliant) */}
          <div className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-3.5 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#1F3A5F] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[12px] leading-relaxed text-[#334155] m-0">
              <strong className="text-[#0F172A]">Para hablarle claro al dueño:</strong>{" "}
              tlach.ai <strong>no es fianza, aval ni póliza jurídica</strong>. Verifica al prospecto
              en minutos con el Check para que el propietario decida con hechos, opera cobranza e
              incidencias en WhatsApp y, si el propietario desea agregar además una póliza legal
              externa, puede hacerlo sin problema.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-white border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onShowInWhatsApp();
            }}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[12.5px] font-bold text-[#1F3A5F] whitespace-nowrap cursor-pointer transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#008069]" aria-hidden="true" />
            <span>Ver respuesta en WhatsApp</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl text-[12.5px] font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              Volver a la demo
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRegister();
              }}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#008069] hover:bg-[#016B58] text-white text-[12.5px] font-bold whitespace-nowrap cursor-pointer transition-colors"
            >
              <span>Empezar con {agencyDisplay}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
