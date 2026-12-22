import React,{useEffect,useState} from "react";
import {Check,Wallet,Receipt,ArrowRight,Building2} from "lucide-react";
import {calculateRentalScenario,formatMxn,quotePro,PAYMENT_MONTHS,type PaymentMonths} from "../deckEconomics";
import type {ImmersiveState} from "../immersiveEngine";

export type EconomicsPatch=Partial<{monthlyRent:number;ownDealsPerYear:number;referredDealsPerYear:number;proPaymentMonths:PaymentMonths}>;
function NumberField({label,value,min,max,money,onChange}:{label:string;value:number;min:number;max:number;money?:boolean;onChange:(n:number)=>void}){
 const [draft,setDraft]=useState(String(value));
 useEffect(()=>setDraft(String(value)),[value]);
 const commit=()=>{const n=Number(draft);if(draft.trim()&&Number.isFinite(n))onChange(Math.max(min,Math.min(max,money?n:Math.round(n))));else setDraft(String(value));};
 return <label className="block min-w-0"><span className="block text-xs sm:text-sm font-semibold text-[#475569] mb-1.5">{label}</span><div className="flex items-center h-11 rounded-xl border border-[#DFE3E6] bg-white px-3 focus-within:border-[#1F3A5F]">{money&&<span className="font-bold text-[#64748B] mr-1">$</span>}<input aria-label={label} type="number" min={min} max={max} step={money?".01":"1"} value={draft} onChange={e=>setDraft(e.target.value)} onBlur={commit} onKeyDown={e=>{if(e.key==="Enter"){commit();e.currentTarget.blur()}}} className="w-full bg-transparent outline-none font-bold text-lg tabular-nums text-[#111111] min-w-0"/></div></label>;
}
export function OperationEconomicsStage({state,onUpdate}:{state:ImmersiveState;onUpdate:(p:EconomicsPatch)=>void}){
 const sc=calculateRentalScenario(state);
 const focus=state.operationFocus;
 const hasPlacement=focus!=="administracion";
 const hasAdmin=focus!=="colocacion";
 const portfolio=state.managedProperties??(focus==="administracion"?state.monthlyRentalsOperated:undefined);
 const quote=sc.proQuote;
 const extraProYear=12;
 const extraCashback=quote?quote.net*.10*extraProYear:0;
 const estimate=(n:number)=>quote?formatMxn(n,true):"Por confirmar";
 return <div className="operation-economics space-y-4">
   <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.08fr] gap-4">
     <section className="rounded-2xl bg-white border border-[#EBE6DF] px-5 py-4 sm:p-5 space-y-4">
        <h2 className="text-lg font-bold tracking-tight m-0">Tu precio por renta</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <NumberField label="Renta promedio / mes" money min={5000} max={250000} value={sc.monthlyRent} onChange={monthlyRent=>onUpdate({monthlyRent})}/>
          <NumberField label="Pro propias / año" min={0} max={500} value={sc.ownDealsPerYear} onChange={ownDealsPerYear=>onUpdate({ownDealsPerYear})}/>
          <NumberField label="Pro referidas / año" min={0} max={500} value={sc.referredDealsPerYear} onChange={referredDealsPerYear=>onUpdate({referredDealsPerYear})}/>
        </div>
        <div className="pt-3 border-t border-[#ECEFF3] space-y-2">
           <div className="flex justify-between items-baseline gap-2"><h3 className="font-bold text-sm m-0">Tu Renta Pro · por contrato anual</h3><span className="text-xs text-[#555555]">IVA incluido</span></div>
           {quote ? <><div className="grid grid-cols-3 gap-2">{PAYMENT_MONTHS.map(months=>{const q=quotePro(sc.monthlyRent,months)!;const selected=sc.proPaymentMonths===months;return <button type="button" key={months} aria-pressed={selected} onClick={()=>onUpdate({proPaymentMonths:months})} className={`text-left rounded-xl border px-3 py-2.5 transition-colors cursor-pointer ${selected?"bg-[#1F3A5F] border-[#1F3A5F] text-white":"bg-white border-[#E1E4E7] text-[#1F3A5F] hover:bg-[#F4F8FB]"}`}><span className="block text-xs font-semibold">{months===1?"Contado":months+" pagos"}</span><strong className="block text-sm sm:text-lg tabular-nums truncate">{formatMxn(q.payments[0],true)}{months!==1&&<span className="text-[10px] font-medium">/mes</span>}</strong></button>})}</div>
           <p className="text-xs text-[#64748B] m-0">Total elegido: <strong>{formatMxn(quote.gross,true)}</strong>. Check independiente acreditable a Pro.</p></>:<p className="text-sm text-[#475569]">Precio de Pro por confirmar para esta renta.</p>}
        </div>
     </section>
     <section className="rounded-2xl border border-[#EBE6DF] bg-white overflow-hidden">
        <div className="px-5 pt-4 pb-2"><h2 className="text-lg font-bold tracking-tight m-0">Tus beneficios comerciales al año</h2><p className="text-xs text-[#64748B] mt-1 m-0">Sobre Pro efectivamente cobradas, sin IVA.</p></div>
        <div className="divide-y divide-[#ECEFF3]">
          <div className="px-5 py-3 flex justify-between items-center gap-3"><div className="min-w-0"><span className="text-xs font-semibold text-[#008069]">Saldo para tu siguiente Pro</span><p className="font-bold text-sm m-0">Cashback · 10% cartera propia</p><p className="text-xs text-[#64748B] mt-1 m-0">{sc.ownDealsPerYear} Pro propias cobradas</p></div><div className="text-xl sm:text-[26px] font-extrabold text-[#008069] tabular-nums shrink-0">{estimate(sc.annualOwnKickback)}</div></div>
          <div className="px-5 py-3 flex justify-between items-center gap-3"><div className="min-w-0"><span className="text-xs font-semibold text-[#1F3A5F]">Comisión en efectivo</span><p className="font-bold text-sm m-0">Referidos externos · 10%</p><p className="text-xs text-[#64748B] mt-1 m-0">Tras dos mensualidades de renta pagadas.</p></div><div className="text-xl sm:text-[26px] font-extrabold text-[#1F3A5F] tabular-nums shrink-0">{estimate(sc.annualReferredKickback)}</div></div>
        </div>
     </section>
   </div>
   <div className={`grid grid-cols-1 gap-4 ${hasPlacement&&hasAdmin&&portfolio?"lg:grid-cols-2":""}`}>
      {hasPlacement && <section className="bg-[#E1ECF4] rounded-2xl border border-[#CADAE5] p-4 sm:px-5 sm:py-4 flex flex-wrap items-center gap-3 justify-between">
       <div><h2 className="font-bold text-[15px] text-[#1F3A5F] m-0">Adelanto de comisiones</h2><p className="text-xs text-[#475569] m-0 mt-1">Cobra parte a la firma. Ejemplo de una renta; sujeto a evaluación y domiciliación.</p></div>
       <div className="flex items-center gap-4 flex-wrap">
        <div><span className="block text-xs text-[#475569]">50% a la firma</span><strong className="text-[22px] font-extrabold text-[#1F3A5F] tabular-nums">{formatMxn(sc.commissionSigning)}</strong></div>
        <ArrowRight size={17} className="text-[#64748B]"/>
        <div><span className="block text-xs text-[#475569]">50% primera renta</span><strong className="text-[22px] font-extrabold text-[#1F3A5F] tabular-nums">{formatMxn(sc.commissionDelivery)}</strong></div>
       </div>
      </section>}
      {hasAdmin&&portfolio!==undefined&&<section className="bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] p-4 sm:px-5 sm:py-4 flex flex-wrap justify-between items-center gap-3"><div><h2 className="font-bold text-[15px] m-0">Tu cartera mensual</h2><p className="text-xs text-[#475569] mt-1 m-0">{portfolio} rentas administradas · volumen de rentas, no ingreso de la agencia.</p></div><strong className="text-[25px] text-[#1F3A5F] font-extrabold tabular-nums">{formatMxn(portfolio*sc.monthlyRent)}/mes</strong></section>}
   </div>
   {quote&&<section className="rounded-2xl border border-[#D3E3DD] bg-[#F3FBF8] py-3 px-5 flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="font-bold text-[15px] text-[#111111] m-0">¿Qué harías con el tiempo que recuperas?</h2><p className="text-xs text-[#475569] m-0 mt-1">Si conviertes ese tiempo en una {hasPlacement?"renta colocada":"Pro propia"} adicional al mes:</p></div>
      <div className="flex items-center gap-4 flex-wrap"><div><span className="block text-xs text-[#475569]">{hasPlacement?"Cierres":"Pro"} adicionales / año</span><strong className="text-[22px] tabular-nums text-[#1F3A5F]">+{extraProYear}</strong></div><ArrowRight size={17} className="text-[#64748B]"/>{hasPlacement&&<div><span className="block text-xs text-[#475569]">Comisiones anuales*</span><strong className="text-[22px] tabular-nums text-[#1F3A5F]">{formatMxn(sc.commissionTotal*extraProYear)}</strong></div>}<div><span className="block text-xs text-[#475569]">Saldo si contratan Pro*</span><strong className="text-[22px] tabular-nums text-[#008069]">{formatMxn(extraCashback,true)}</strong></div></div>
      <span className="text-[11px] text-[#64748B] w-full">*Ejemplo: {hasPlacement?"comisión de una mensualidad por cierre. ":""}Saldo: 10% de Pro cobradas, sin IVA. No es una proyección garantizada.</span>
   </section>}
 </div>;
}
