import React from "react";
import {Bell,Check,FileCheck2,Signature,ShieldCheck,MessageCircle,Repeat2,Wallet,Play,Wrench} from "lucide-react";
import {formatMxn,quotePro,CHECK_PRICE,IVA_RATE,roundMoney} from "../deckEconomics";
import type {PlanPreviewMode,OperationFocus} from "../immersiveEngine";

const features=[
 {Icon:MessageCircle,label:"Tlachito por WhatsApp",basic:"Limitado",pro:"Ilimitado"},
 {Icon:Bell,label:"Notificaciones",basic:"Manuales",pro:"Automáticas"},
 {Icon:Repeat2,label:"Conciliación",basic:"Manual",pro:"Automática",admin:true},
 {Icon:Wrench,label:"Incidencias",basic:"Registro",pro:"Coordinación",admin:true},
 {Icon:Wallet,label:"Financiamientos",basic:"Evaluación aparte",pro:"Acceso a evaluación"},
];

export function PlanComparisonStage({rent,mode,focus,onSelect,onVideo}:{rent:number;mode:PlanPreviewMode;focus?:OperationFocus;onSelect:(mode:PlanPreviewMode)=>void;onVideo:()=>void}){
 const quote=quotePro(rent);
 const visible=features.filter(f=>focus!=="colocacion"||!f.admin);
 return <div className="space-y-3">
   <div className="rounded-2xl bg-white border border-[#EBE6DF] overflow-hidden plan-compare-card">
     <div className="overflow-x-auto">
     <div className="min-w-[620px]">
     <div className="grid grid-cols-[1.15fr_.8fr_1fr] border-b border-[#E5E8EB]">
       <div className="p-5 sm:px-7 bg-[#F8FAFC]"><span className="block font-bold text-sm text-[#1F3A5F] mb-2">Ambos incluyen</span><div className="flex flex-col gap-2">{[{Icon:ShieldCheck,label:"Check"},{Icon:FileCheck2,label:"Contrato"},{Icon:Signature,label:"Firma + NOM-151"}].map(({Icon,label})=><span key={label} className="inline-flex items-center gap-1.5 text-sm font-medium"><Icon size={17} className="text-[#1F3A5F]"/>{label}</span>)}</div></div>
       <button type="button" aria-pressed={mode==="basic"} onClick={()=>onSelect("basic")} className={`text-left p-5 sm:px-7 transition-colors ${mode==="basic"?"bg-[#EBE6DF]":"bg-[#FAF9F7] hover:bg-[#EBE6DF]"}`}>
         <span className="block text-[25px] sm:text-[30px] tracking-tight font-bold">Tu Renta</span>
         <span className="block text-[16px] font-semibold mt-2 text-[#475569]">Tu expediente y seguimiento.</span>
       </button>
       <button type="button" aria-pressed={mode==="pro"} onClick={()=>onSelect("pro")} className={`text-left p-5 sm:px-7 border-l border-[#DCE4EA] transition-colors ${mode==="pro"?"bg-[#1F3A5F] text-white":"bg-[#E1ECF4] text-[#1F3A5F] hover:bg-[#D4E5F2]"}`}>
         <span className="block text-[25px] sm:text-[30px] tracking-tight font-bold">Tu Renta Pro</span>
         <span className="block text-[16px] font-semibold mt-2">Tlachito y automatización.</span>
       </button>
     </div>
     <div className="divide-y divide-[#ECEFF3]">
       {visible.map(({Icon,label,basic,pro})=><div key={label} className="grid grid-cols-[1.15fr_.8fr_1fr] items-center gap-2 px-4 sm:px-7 py-3">
         <div className="flex items-center gap-2"><Icon size={19} className="text-[#1F3A5F] shrink-0"/><span className="text-[14px] sm:text-base font-semibold text-[#111111]">{label}</span></div>
         <span className="justify-self-start text-xs sm:text-sm text-[#475569] rounded-full bg-[#F1F3F5] px-3 py-1">{basic}</span>
         <span className="justify-self-start inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold rounded-full bg-[#E1ECF4] text-[#1F3A5F] px-3 py-1"><Check size={14} className="shrink-0"/>{pro}</span>
       </div>)}
     </div>
     </div></div>
     <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-7 py-3 border-t border-[#ECEFF3]">
        <span className="text-xs text-[#64748B]">Financiamientos sujetos a evaluación.</span>
        <button type="button" onClick={onVideo} className="inline-flex gap-2 items-center rounded-lg bg-[#1F3A5F] text-white px-3 py-2 text-xs sm:text-sm font-semibold"><Play size={15}/> Ver demo de Tu Renta y Pro</button>
     </div>
   </div>
 </div>;
}
