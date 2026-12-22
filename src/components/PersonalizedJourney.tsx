import React,{useEffect,useMemo,useRef,useState} from "react";
import {Check,ChevronRight,FileText,KeyRound,ShieldCheck,CalendarCheck,MessageCircle,Wallet,Camera,Play,Receipt} from "lucide-react";
import {motion,AnimatePresence,useReducedMotion} from "motion/react";
import {calculateRentalScenario,formatMxn,priceText} from "../deckEconomics";
import {buildPersonalizedJourneyBeats,personalizedProperty,type ImmersiveState,type VideoId,type EvidenceKind} from "../immersiveEngine";

export function PersonalizedJourney({state,videoId,onTime,onEvidence,onVideo,onApproveVisit}:{state:ImmersiveState;videoId:VideoId;onTime:(sec:number)=>void;onEvidence:(kind:EvidenceKind)=>void;onVideo:()=>void;onApproveVisit:()=>void}){
 const sc=calculateRentalScenario(state);
 const rent=formatMxn(sc.monthlyRent);
 const property=personalizedProperty(state);
 const beats=useMemo(()=>buildPersonalizedJourneyBeats(state,videoId),[videoId,state.monthlyRent,state.propertyName,state.proPaymentMonths,state.ownDealsPerYear,state.referredDealsPerYear]);
 const [active,setActive]=useState(0);
 const [manual,setManual]=useState(false);
 const reduced=useReducedMotion();
 const emit=useRef(onTime);emit.current=onTime;
 useEffect(()=>{setActive(0);setManual(false);},[videoId,state.monthlyRent,state.propertyName]);
 useEffect(()=>{const beat=beats[active];if(beat)emit.current(beat.atSec);if(manual||reduced||active>=beats.length-1)return; const t=setTimeout(()=>setActive(n=>Math.min(n+1,beats.length-1)),3400);return()=>clearTimeout(t);},[active,manual,reduced,beats]);
 const beat=beats[active];
 if(!beat) return null;
 const icons=videoId==="colocacion"?[MessageCircle,FileText,ShieldCheck,FileText,KeyRound]:videoId==="atender"?[Camera,FileText,CalendarCheck]:[Wallet,Wallet,Receipt,Wallet];
 const Icon=icons[active]??Check;
 const context=videoId==="colocacion"?"Colocación de una renta":videoId==="atender"?"Incidencia de una propiedad":videoId==="financiamientos"?"Opciones de financiamiento":"Tu operación";
 const statusText=videoId==="colocacion"?["La candidata ya está lista","Documentos en un solo expediente","El propietario decide con evidencia","Contrato y firma","Entrega programada"][active]:videoId==="atender"?["Reporte recibido","Responsabilidad revisada",state.visitApproved?"Visita aprobada":"Por autorizar"][active]:["Renta de referencia","Depósito","Renta Dividida","Anticipo al propietario"][active];
 return <div className="rounded-2xl border border-[#EBE6DF] bg-white overflow-hidden shadow-[0_14px_36px_rgba(15,23,42,.07)]">
  <div className="px-5 py-4 flex items-center justify-between gap-3 border-b border-[#ECEFF3]">
   <div className="font-bold text-[19px] tracking-tight">{property}</div>
   <div className="text-right"><div className="text-[11px] text-[#555555]">Renta mensual</div><div className="font-extrabold text-[23px] tabular-nums text-[#1F3A5F]">{rent}</div></div>
  </div>
  <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] min-h-[235px]">
   <div className="p-3 border-r border-[#ECEFF3] bg-[#FAFBFC] space-y-1.5">
    {beats.map((b,i)=><button key={b.id} onClick={()=>{setManual(true);setActive(i);}} aria-pressed={i===active} className={"flex w-full items-center gap-2.5 rounded-xl p-2.5 text-left text-[13px] transition-colors "+(i===active?"bg-[#1F3A5F] text-white font-bold":i<active?"text-[#334155] bg-white":"text-[#64748B] hover:bg-white")}><span className={"w-6 h-6 rounded-full grid place-items-center shrink-0 "+(i===active?"bg-white/20":i<active?"bg-[#E1F4E7] text-[#008069]":"bg-[#E8EBEF]")}>{i<active?<Check size={14}/>:i+1}</span><span className="flex-1">{b.markerLabel}</span>{i===active&&<ChevronRight size={15}/>}</button>)}
   </div>
   <div className="p-5 flex min-w-0 flex-col justify-center">
    <AnimatePresence mode="wait" initial={false}><motion.div key={beat.id} initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-4}} transition={{duration:.2}} className="space-y-3">
     <div className="w-12 h-12 rounded-xl bg-[#E1ECF4] text-[#1F3A5F] grid place-items-center"><Icon size={25}/></div>
     <h2 className="text-[19px] tracking-tight font-bold text-[#111111] m-0">{statusText??beat.markerLabel}</h2>
     <p className="text-[13.5px] leading-relaxed m-0 text-[#475569]">{beat.text}</p>
     {beat.attachment&&<button type="button" onClick={()=>onEvidence(beat.attachment!.kind)} className="flex gap-2 items-center font-semibold text-[#1F3A5F] text-sm"><FileText size={17}/> {beat.attachment.kind==="check_pdf"?"Ver expediente Check":"Ver evidencia"}</button>}
     {videoId==="atender"&&active===2&&!state.visitApproved&&<button onClick={onApproveVisit} type="button" className="rounded-lg bg-[#1F3A5F] px-4 py-2 text-white text-sm font-bold">Autorizar visita</button>}
    </motion.div></AnimatePresence>
   </div>
  </div>
  {videoId==="financiamientos"&&<p className="px-5 py-3 text-xs text-[#475569] bg-[#F8FAFC] border-t border-[#ECEFF3] m-0">Ejemplos sin comisiones. Sujeto a evaluación, límites y disponibilidad.</p>}
  <div className="px-5 py-2.5 flex justify-end border-t border-[#ECEFF3]"><button type="button" onClick={onVideo} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#1F3A5F]"><Play size={13}/> {videoId==="colocacion"?"Ver demo de colocación":videoId==="atender"?"Ver demo de administración":videoId==="financiamientos"?"Ver demo de financiamientos":"Ver demo"}</button></div>
 </div>;
}
