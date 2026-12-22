import React from "react";
import type {OperationFocus} from "../immersiveEngine";
import {FileCheck2,Scale,MessageSquare,Landmark,Bell,FolderOpen,ArrowRight,Info,Wallet} from "lucide-react";
import {CHECK_PRICE,IVA_RATE,formatMxn,quotePro,roundMoney} from "../deckEconomics";

export function legalPriceReferences(rent:number){
 return {liv:roundMoney(Math.max(3500,rent*.25)),avalo:roundMoney(Math.max(3300,rent*.33))};
}

export function LegalComparisonStage({monthlyRent,focus}:{monthlyRent:number;focus?:OperationFocus}){
 const ref=legalPriceReferences(monthlyRent);
 const quote=quotePro(monthlyRent,1);
 const check=roundMoney(CHECK_PRICE*(1+IVA_RATE));
 const rows=[{label:"Liv",detail:"Póliza · 25%",value:ref.liv,color:"#9DA8B3"},{label:"Ávalo",detail:"Póliza · 33%",value:ref.avalo,color:"#9DA8B3"},{label:"Tu Renta",detail:"Check",value:check,color:"#BFA88F"},{label:"Tu Renta Pro",detail:"Anual · contado",value:quote?.gross,color:"#1F3A5F"}];
 const max=Math.max(...rows.map(r=>r.value??0));
 const placement=focus==="colocacion";const admin=focus==="administracion";
 const usual=[{Icon:MessageSquare,label:"WhatsApp"},{Icon:FolderOpen,label:"Documentos"},{Icon:Scale,label:"Póliza"},...(!placement?[{Icon:Landmark,label:"Banco / Excel"}]:[])];
 const unified=[...(!admin?[{Icon:FileCheck2,label:"Check + contrato + firma"}]:[{Icon:FolderOpen,label:"Expediente"}]),...(!placement?[{Icon:Landmark,label:"Cobros"},{Icon:Bell,label:"Incidencias"}]:[]),{Icon:MessageSquare,label:"Tlachito"}];
 return <div className="space-y-3 legal-comparison-stage">
   <div className="grid grid-cols-1 lg:grid-cols-[.85fr_1.15fr] gap-4">
     <section className="rounded-2xl bg-white/85 border border-[#EBE6DF] p-5 flex flex-col justify-center gap-4">
       <div><h2 className="font-bold text-lg m-0 mb-3">Por separado</h2>
         <div className="grid grid-cols-2 gap-2">
           {usual.map(({Icon,label})=><div key={label} className="border border-[#E2E8F0] bg-[#F8FAFC] rounded-xl px-3 py-3 flex gap-2 items-center text-sm font-medium text-[#475569]"><Icon size={21} className="shrink-0"/>{label}</div>)}
         </div>
       </div>
       <div className="flex items-center justify-center" aria-hidden="true"><ArrowRight size={22} className="rotate-90 text-[#64748B]"/></div>
       <div className="rounded-xl bg-[#1F3A5F] p-4 text-white"><h2 className="font-bold text-lg m-0 mb-3">Con tlach.ai</h2><div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{unified.map(({Icon,label})=><span key={label} className="inline-flex gap-2 items-center text-sm font-semibold leading-snug"><Icon size={18} className="shrink-0"/>{label}</span>)}</div></div>
     </section>
     <section className="rounded-2xl bg-white border border-[#EBE6DF] p-5 space-y-4">
       <div className="flex items-baseline justify-between gap-2"><h2 className="font-bold text-lg m-0">Precios de referencia</h2><span className="text-xs text-[#64748B]">IVA incluido</span></div>
       {rows.map(({label,detail,value,color})=><div key={label} className="space-y-1.5">
         <div className="flex items-center justify-between gap-2"><span className="text-sm font-semibold text-[#111111]">{label} <span className="text-xs text-[#64748B] font-normal">· {detail}</span></span><strong className="text-lg sm:text-xl text-[#111111] tabular-nums">{value===undefined?"Por confirmar":formatMxn(value,true)}</strong></div>
         <div className="w-full h-3 rounded-full bg-[#F1F3F5]" aria-hidden="true">{value!==undefined&&<div className="h-full rounded-full transition-all" style={{width:`${100*value/max}%`,backgroundColor:color}}/>}</div>
       </div>)}
       <div className="border-t border-[#ECEFF3] pt-2 text-xs text-[#475569]">Check acreditable a Pro. Pólizas sujetas a mínimos y cobertura.</div>
     </section>
   </div>
   <div className="flex items-start gap-2 text-[12px] text-[#475569]"><Info size={15} className="shrink-0"/><p className="m-0">Son servicios distintos. La póliza puede contratarse aparte; tlach.ai no ofrece defensa jurídica ni garantía de pago.</p></div>
   <p className="text-[11px] text-[#64748B] m-0">Fuentes (21/12/2026): <a className="underline" href="https://help.liv.mx/es/articles/9959863-cuanto-cuesta-y-que-incluye-la-poliza-juridica-liv" target="_blank" rel="noreferrer">Liv</a> (mín. $3,500) · <a className="underline" href="https://www.avalo.mx/blog/cuanto-cuesta-poliza-juridica-que-debe-cubrir" target="_blank" rel="noreferrer">Ávalo, Nuevo León</a> (mín. $3,300).</p>
 </div>;
}
