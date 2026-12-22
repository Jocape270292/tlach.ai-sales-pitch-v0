import React from "react";
import { CHECK_PRICE, formatMxn, PAYMENT_MONTHS, quotePro, type PaymentMonths } from "../deckEconomics";

export function ProPricing({ rent, selected = 1, onSelect }: {rent: number; selected?: PaymentMonths; onSelect?: (months: PaymentMonths) => void}) {
  if (!quotePro(rent)) return <div className="p-4 text-sm text-[#334155]">Para rentas menores a $12,000 el precio de Pro está por confirmar. Check individual: {formatMxn(CHECK_PRICE,true)} + IVA.</div>;
  return <div className="p-4 border-t border-[#ECEFF3] space-y-2">
    <div className="flex flex-wrap justify-between gap-2 items-baseline"><strong className="text-sm text-[#1F3A5F]">Tu Renta Pro · paquete anual</strong><span className="text-xs text-[#555555]">Incluye IVA · {onSelect ? "elige forma de pago" : "forma de pago seleccionada"}</span></div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      {PAYMENT_MONTHS.map(months => {
        const q = quotePro(rent,months)!;
        const active = selected === months;
        const body = <><span className="block text-xs font-semibold">{months === 1 ? "Contado" : months + " pagos"}</span><span className="block text-lg font-bold tabular-nums">{formatMxn(q.payments[0],true)}{months !== 1 ? "/mes" : ""}</span><span className="block text-[11px] leading-snug opacity-80">Total {formatMxn(q.gross,true)} · {formatMxn(q.net,true)} sin IVA</span></>;
        const cls = "rounded-xl p-3 border text-left " + (active ? "bg-[#1F3A5F] text-white border-[#1F3A5F]" : "bg-white text-[#1F3A5F] border-[#E2E8F0]");
        return onSelect ? <button key={months} type="button" aria-pressed={active} onClick={()=>onSelect(months)} className={cls+" cursor-pointer"}>{body}</button> : <div key={months} className={cls}>{body}</div>;
      })}
    </div>
    <p className="text-xs text-[#555555] m-0">Check independiente: {formatMxn(CHECK_PRICE,true)} + IVA, acreditable a Pro de la misma operación. Las parcialidades pueden ajustar centavos en el último pago.</p>
  </div>;
}
