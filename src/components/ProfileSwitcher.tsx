import React,{useRef,useState} from "react";
import {Check,ChevronDown} from "lucide-react";
import type {OperationFocus} from "../immersiveEngine";

export type ProfileVolumes={closings?:number;portfolio?:number};
const profiles=[["colocacion","Colocación"],["administracion","Administración"],["ambas","Ambas"]] as const;

export function ProfileSwitcher({focus,volumes,onChange,compact=false}:{focus:OperationFocus;volumes:ProfileVolumes;onChange:(focus:OperationFocus,volumes:ProfileVolumes)=>void;compact?:boolean}){
 const details=useRef<HTMLDetailsElement>(null);
 const [pending,setPending]=useState<OperationFocus|null>(null);
 const [closing,setClosing]=useState("");
 const [portfolio,setPortfolio]=useState("");
 const missingClosing=pending!==null&&pending!=="administracion"&&volumes.closings===undefined;
 const missingPortfolio=pending!==null&&pending!=="colocacion"&&volumes.portfolio===undefined;
 const close=()=>{setPending(null);if(details.current)details.current.open=false;};
 const choose=(next:OperationFocus)=>{
   if(next===focus){close();return;}
   if((next!=="administracion"&&volumes.closings===undefined)||(next!=="colocacion"&&volumes.portfolio===undefined)){
     setClosing("");setPortfolio("");setPending(next);return;
   }
   onChange(next,volumes);close();
 };
 const valid=(!missingClosing||Number.isInteger(+closing)&&+closing>0)&&(!missingPortfolio||Number.isInteger(+portfolio)&&+portfolio>0);
 return <details ref={details} className={`relative shrink-0 ${compact?"col-span-3":""}`} onToggle={e=>{if(!e.currentTarget.open)setPending(null)}}>
   <summary aria-label="Cambiar perfil" className="list-none cursor-pointer h-8 rounded-lg px-2.5 inline-flex w-full items-center justify-center gap-1.5 text-[12px] font-semibold text-[#1F3A5F] border border-[#DCE4EA] hover:bg-[#F1F5F9] whitespace-nowrap">
     {profiles.find(([id])=>id===focus)?.[1]} <ChevronDown size={13}/>
   </summary>
   <div className="absolute bottom-10 left-0 lg:left-auto lg:right-0 w-[230px] rounded-xl bg-white border border-[#EBE6DF] shadow-[0_14px_36px_rgba(15,23,42,.16)] p-1.5 z-50 space-y-1">
     {profiles.map(([id,label])=><button key={id} type="button" onClick={()=>choose(id)} className={`flex items-center justify-between rounded-lg px-3 py-2 text-left w-full text-sm font-semibold ${focus===id?"bg-[#E1ECF4] text-[#1F3A5F]":"hover:bg-[#F8FAFC] text-[#111111]"}`}>{label}{id===focus&&<Check size={15}/>}</button>)}
     {pending&&<form className="border-t border-[#EBE6DF] px-2 py-2 space-y-2" onSubmit={e=>{e.preventDefault();if(valid){onChange(pending,{closings:missingClosing?+closing:volumes.closings,portfolio:missingPortfolio?+portfolio:volumes.portfolio});close()}}}>
       {missingClosing&&<label className="text-xs font-semibold block">Cierres al mes<input aria-label="Cierres al mes" type="number" min="1" step="1" value={closing} onChange={e=>setClosing(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#DCE4EA] rounded-lg text-sm"/></label>}
       {missingPortfolio&&<label className="text-xs font-semibold block">Propiedades administradas<input aria-label="Propiedades administradas" type="number" min="1" step="1" value={portfolio} onChange={e=>setPortfolio(e.target.value)} className="mt-1 w-full h-9 px-2 border border-[#DCE4EA] rounded-lg text-sm"/></label>}
       <button type="submit" disabled={!valid} className="w-full h-9 rounded-lg bg-[#1F3A5F] text-white text-xs font-semibold disabled:opacity-40">Cambiar perfil</button>
     </form>}
   </div>
 </details>;
}
