import React, { useEffect, useState } from "react";
import { Check, Receipt } from "lucide-react";
import { formatMxn } from "../deckEconomics";
import { CASE_STUDY_PROPERTY, CASE_STUDY_RENT } from "../immersiveEngine";

export type CobrarMode = "clabe_spei" | "pago_libre";
export type CobrarEventKey = "spei-step-0" | "spei-step-1" | "spei-step-2" | "pago-libre";

interface CobrarInteractiveStageProps {
  onEmitEvent: (eventKey: CobrarEventKey) => void;
  onOpenReceipt: () => void;
}

export function CobrarInteractiveStage({
  onEmitEvent,
  onOpenReceipt,
}: CobrarInteractiveStageProps) {
  const [selected, setSelected] = useState<CobrarMode>("clabe_spei");

  useEffect(() => {
    onEmitEvent("spei-step-2");
  }, [onEmitEvent]);

  const rentTxt = formatMxn(CASE_STUDY_RENT);

  const handleSelect = (mode: CobrarMode) => {
    setSelected(mode);
    onEmitEvent(mode === "clabe_spei" ? "spei-step-2" : "pago-libre");
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {/* Option 1: Cuenta SPEI en Stripe (unlocks products) */}
      <button
        type="button"
        onClick={() => handleSelect("clabe_spei")}
        aria-pressed={selected === "clabe_spei"}
        className={`text-left rounded-2xl p-5 border bg-white transition-all cursor-pointer flex flex-col justify-between gap-4 ${
          selected === "clabe_spei"
            ? "border-[#008069] ring-1 ring-[#008069] shadow-[0_14px_34px_rgba(0,128,105,0.12)]"
            : "border-[#E4E7EC] hover:border-[#94A3B8]"
        }`}
      >
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[18px] font-extrabold tracking-tight text-[#0F172A] leading-snug m-0">
              Renta por cuenta SPEI
            </h2>
            <span className="text-[11.5px] font-semibold text-[#64748B] shrink-0">Stripe</span>
          </div>

          <ul className="m-0 p-0 list-none space-y-1.5 text-[13px] text-[#334155]">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#008069] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Transfiere {rentTxt} desde su banco, sin mandar capturas.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#008069] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Saldo $0 y recibo automático en WhatsApp.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#008069] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Activa Adelanto 50/50 sin costo y financiamientos.</span>
            </li>
          </ul>
        </div>

        <div className="pt-3 border-t border-[#ECEFF3] flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-[#16A34A] tabular-nums">
            {CASE_STUDY_PROPERTY} · Saldo $0
          </span>
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onOpenReceipt();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                onOpenReceipt();
              }
            }}
            className="inline-flex items-center gap-1 text-[12px] font-bold text-[#008069] hover:underline"
          >
            <Receipt className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ver recibo</span>
          </span>
        </div>
      </button>

      {/* Option 2: Pago libre (without financial products) */}
      <button
        type="button"
        onClick={() => handleSelect("pago_libre")}
        aria-pressed={selected === "pago_libre"}
        className={`text-left rounded-2xl p-5 border bg-white transition-all cursor-pointer flex flex-col justify-between gap-4 ${
          selected === "pago_libre"
            ? "border-[#1F3A5F] ring-1 ring-[#1F3A5F] shadow-[0_14px_34px_rgba(31,58,95,0.12)]"
            : "border-[#E4E7EC] hover:border-[#94A3B8]"
        }`}
      >
        <div className="space-y-2.5">
          <h2 className="text-[18px] font-extrabold tracking-tight text-[#0F172A] leading-snug m-0">
            Pagan como ya cobran hoy
          </h2>

          <ul className="m-0 p-0 list-none space-y-1.5 text-[13px] text-[#334155]">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#1F3A5F] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Directo al dueño, efectivo o como acuerden.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#1F3A5F] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Siguen usando Check, contrato y fugas en WhatsApp.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#1F3A5F] shrink-0 mt-0.5" aria-hidden="true" />
              <span>Eligen por cada propiedad, sin ataduras.</span>
            </li>
          </ul>
        </div>

        <div className="pt-3 border-t border-[#ECEFF3] text-[12px] font-semibold text-[#64748B]">
          Si no necesitan adelantos ni financiamientos.
        </div>
      </button>
    </div>
  );
}
