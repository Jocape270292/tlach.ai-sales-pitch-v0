import React,{useRef,useState} from "react";
import {Pencil} from "lucide-react";
import {formatMxn,roundMoney} from "../deckEconomics";

export function RentEditor({monthlyRent,onChange}:{monthlyRent:number;onChange:(rent:number)=>void}){
 const details=useRef<HTMLDetailsElement>(null);
 const [draft,setDraft]=useState(String(monthlyRent));
 const n=Number(draft);
 const valid=draft.trim()!==""&&Number.isFinite(n)&&n>=5000&&n<=250000;
 return <details ref={details} className="relative shrink-0" onToggle={e=>{if(e.currentTarget.open)setDraft(String(monthlyRent))}}>
   <summary aria-label="Editar renta promedio" className="list-none cursor-pointer h-8 rounded-lg px-2.5 inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#1F3A5F] border border-[#DCE4EA] hover:bg-[#F1F5F9] whitespace-nowrap">
     <span className="tabular-nums">{formatMxn(monthlyRent,monthlyRent%1!==0)}/mes</span><Pencil size={12}/>
   </summary>
   <form className="absolute bottom-10 right-0 w-56 rounded-xl bg-white border border-[#EBE6DF] shadow-[0_14px_36px_rgba(15,23,42,.16)] p-3 z-50 space-y-2" onSubmit={e=>{e.preventDefault();if(valid){onChange(roundMoney(n));if(details.current)details.current.open=false;}}}>
     <label className="block text-sm font-semibold">Renta promedio mensual
       <div className="mt-2 flex gap-2 items-center h-10 px-3 rounded-lg border border-[#DCE4EA]"><span className="text-[#64748B]">$</span><input type="number" min="5000" max="250000" step=".01" aria-label="Renta promedio mensual" value={draft} onChange={e=>setDraft(e.target.value)} className="w-full min-w-0 text-base font-semibold outline-none"/></div>
     </label>
     {!valid&&<p className="text-xs text-[#B91C1C] m-0">Entre $5,000 y $250,000 MXN.</p>}
     <button type="submit" disabled={!valid} className="w-full h-9 rounded-lg bg-[#1F3A5F] text-white text-xs font-semibold disabled:opacity-40">Aplicar renta</button>
   </form>
 </details>;
}
