import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, Printer, X } from "lucide-react";
import { calculateRentalScenario, formatMxn } from "../deckEconomics";
import {
  buildExecutiveSummaryFilename,
  buildExecutiveSummaryHtml,
  buildExecutiveSummaryText,
  createExecutiveSummaryInput,
} from "../executiveSummary";
import { type ImmersiveState } from "../immersiveEngine";

interface ExecutiveSummaryModalProps {
  open: boolean;
  state: ImmersiveState;
  onOpenRegister: () => void;
  onClose: () => void;
}

export function ExecutiveSummaryModal({
  open,
  state,
  onOpenRegister,
  onClose,
}: ExecutiveSummaryModalProps) {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    setDownloaded(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const summaryInput = useMemo(() => {
    const base =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}`
        : "https://tlach.ai/";
    return createExecutiveSummaryInput(state, base);
  }, [state]);

  if (!open) return null;

  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
  });

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildExecutiveSummaryText(summaryInput));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadHtml = () => {
    const html = buildExecutiveSummaryHtml(summaryInput);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = buildExecutiveSummaryFilename(state.agencyName);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2400);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exec-summary-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="print-modal-root fixed inset-0 z-50 bg-[#0F172A]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div className="print-sheet-shell bg-white border border-[#E4E7EC] rounded-2xl max-w-[820px] w-full overflow-hidden shadow-2xl max-h-[92dvh] flex flex-col">
        {/* Top Action Bar (Hidden in Print) */}
        <div className="no-print px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-[13px] font-bold text-[#0F172A]">
            Resumen para compartir · {state.agencyName}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[12px] font-semibold text-[#1F3A5F] whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copied ? "Texto copiado" : "Copiar texto"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[12px] font-semibold text-[#1F3A5F] whitespace-nowrap cursor-pointer"
            >
              {downloaded ? (
                <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
              ) : (
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{downloaded ? "Descargado" : "Descargar archivo"}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#1F3A5F] hover:bg-[#172C49] text-white text-[12px] font-semibold whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Imprimir / PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar resumen comercial"
              className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-white text-[#475569] hover:text-[#0F172A] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Executive One-Pager */}
        <article className="print-sheet-body p-6 sm:p-8 overflow-y-auto space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
            <div>
              <div className="text-[20px] font-extrabold tracking-tight text-[#0F172A]">tlach.ai</div>
              <div className="text-[12px] font-semibold text-[#008069]">
                Tus rentas en WhatsApp, de principio a fin
              </div>
            </div>
            <div className="text-left sm:text-right text-[12px] text-[#64748B]">
              <div className="font-semibold text-[#0F172A]">Resumen personalizado</div>
              <div>{summaryInput.generatedDate}</div>
            </div>
          </div>

          <div>
            <h2 id="exec-summary-title" className="text-[24px] font-extrabold tracking-tight text-[#0F172A] m-0">
              Propuesta comercial para {state.agencyName}
            </h2>
            <p className="text-[13.5px] text-[#475569] mt-1 m-0">
              Propiedad de referencia: <strong className="text-[#0F172A]">{state.propertyName}</strong> · Renta:{" "}
              <strong className="tabular-nums text-[#0F172A]">{formatMxn(sc.monthlyRent)}/mes</strong> ·
              Propietario y cartera 100% tuyos.
            </p>
          </div>

          {/* 2 Primary Financial Impact Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-xl p-4 bg-gradient-to-br from-[#1F3A5F] to-[#0F223B] text-white">
              <div className="text-[11.5px] font-semibold text-white/80">
                Adelanto de comisión 50/50 · Por cierre
              </div>
              <div className="text-[30px] font-extrabold tracking-tight tabular-nums leading-tight mt-1">
                +{formatMxn(sc.commissionTotal)}
              </div>
              <div className="text-[12px] text-white/85 mt-1 tabular-nums">
                {formatMxn(sc.commissionSigning)} firma + {formatMxn(sc.commissionDelivery)} llaves · $0 costo con
                CLABE SPEI
              </div>
            </div>

            <div className="rounded-xl p-4 bg-gradient-to-br from-[#008069] to-[#035446] text-white">
              <div className="text-[11.5px] font-semibold text-white/80">
                Kickback anual en Tu Renta Pro (10% + 10%)
              </div>
              <div className="text-[30px] font-extrabold tracking-tight tabular-nums leading-tight mt-1">
                ~{formatMxn(Math.round(sc.annualTotalKickback))}
              </div>
              <div className="text-[12px] text-white/85 mt-1 tabular-nums">
                {sc.ownDealsPerYear} propias + {sc.referredDealsPerYear} referidas/año · ~
                {formatMxn(sc.kickbackPerOwnDeal, true)} sin IVA por cierre
              </div>
            </div>
          </div>

          {/* Optional Financing Block */}
          <div>
            <h3 className="text-[12px] font-bold text-[#1F3A5F] mb-2.5 m-0">
              Financiamientos opcionales (con CLABE SPEI · sujetos a evaluación)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="text-[12px] font-bold text-[#0F172A]">Depósito financiado</div>
                <div className="text-[18px] font-extrabold tracking-tight tabular-nums text-[#0F172A] mt-1">
                  3 × ~{formatMxn(sc.depositInstallment, true)}
                </div>
                <div className="text-[11.5px] text-[#64748B] mt-0.5">Para inquilino con Check aprobado</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="text-[12px] font-bold text-[#0F172A]">Renta Dividida</div>
                <div className="text-[18px] font-extrabold tracking-tight tabular-nums text-[#0F172A] mt-1">
                  2 × {formatMxn(sc.splitRentInstallment)}
                </div>
                <div className="text-[11.5px] text-[#64748B] mt-0.5">2 pagos al mes para el inquilino</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="text-[12px] font-bold text-[#0F172A]">Anticipo de Rentas</div>
                <div className="text-[18px] font-extrabold tracking-tight tabular-nums text-[#0F172A] mt-1">
                  {formatMxn(sc.ownerAdvanceSample)}+
                </div>
                <div className="text-[11.5px] text-[#64748B] mt-0.5">Adelanto opcional para el propietario</div>
              </div>
            </div>
          </div>

          {/* Plans Block */}
          <div>
            <h3 className="text-[12px] font-bold text-[#1F3A5F] mb-2.5 m-0">
              Planes comerciales
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl border border-[#E2E8F0]">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[14px] font-bold text-[#0F172A]">Tu Renta</span>
                  <span className="font-bold tabular-nums text-[13.5px] text-[#0F172A]">$0 anual</span>
                </div>
                <p className="text-[12px] text-[#475569] m-0 mt-1">
                  Expediente digital y operación en WhatsApp sin costo fijo. Check individual opcional: $1,499.99.
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-[#1F3A5F]/25 bg-[#F8FAFC]">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[14px] font-bold text-[#1F3A5F]">Tu Renta Pro</span>
                  <span className="font-bold tabular-nums text-[13px] text-[#1F3A5F]">$4,899 contado</span>
                </div>
                <p className="text-[12px] text-[#475569] m-0 mt-1">
                  Hasta 4 Checks del mismo cierre, doble firma, Tlachito ilimitado, seguimiento automático y 10%
                  kickback ($5,999.99 plazos).
                </p>
              </div>
            </div>
          </div>

          {/* Footer Link & Conditions */}
          <div className="pt-3.5 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-[#64748B]">
            <span>
              CLABE SPEI (Stripe) activa productos y detección automática. Sin productos, pueden pagar como sea.
            </span>
            <span className="font-semibold text-[#1F3A5F] break-all">{summaryInput.demoUrl}</span>
          </div>

          {/* Bottom Register CTA (Hidden in Print) */}
          <div className="no-print pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRegister();
              }}
              className="px-5 py-2.5 rounded-xl bg-[#008069] hover:bg-[#016B58] text-white text-[13.5px] font-bold cursor-pointer"
            >
              Registrar a {state.agencyName === "Tu inmobiliaria" ? "tu inmobiliaria" : state.agencyName} por WhatsApp
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
