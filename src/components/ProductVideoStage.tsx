import React from "react";
import {StageVideoPlayer} from "./StageVideoPlayer";
import {formatMxn} from "../deckEconomics";
import type {DemoVideo,OperationChapter} from "../immersiveEngine";
import {ArrowRight,ChevronLeft,MessageCircle} from "lucide-react";

export function ProductVideoStage({video,chapter,monthlyRent,soundEnabled,onToggleSound,onPersonalize,onNext,onBack,mobile=false}:{video:DemoVideo;chapter:OperationChapter;monthlyRent:number;soundEnabled:boolean;onToggleSound:()=>void;onPersonalize:()=>void;onNext:()=>void;onBack?:()=>void;mobile?:boolean}){
 return <section aria-label="Demo de producto" className="w-full mx-auto flex flex-col gap-3 px-4 lg:px-0 py-3 lg:py-0" style={mobile?{}:{maxWidth:"min(1040px, calc((100dvh - 230px) * 16 / 9))"}}>
   <h1 className="demo-chapter-title">{chapter.headline}</h1>
   <StageVideoPlayer key={video.id} video={video} autoPlay={true} soundEnabled={soundEnabled} onToggleSound={onToggleSound}/>
   <div className="flex flex-wrap justify-between items-center gap-2">
     <span className="text-xs text-[#64748B]">Demo de producto</span>
     <div className="flex flex-wrap items-center gap-2">
       <button type="button" onClick={onPersonalize} className="inline-flex items-center gap-2 rounded-lg bg-[#1F3A5F] px-4 py-2.5 text-sm text-white font-semibold"><MessageCircle size={16}/> Probar con mi renta de {formatMxn(monthlyRent)}</button>
       {onBack&&<button type="button" aria-label="Capítulo anterior" onClick={onBack} className="rounded-lg border border-[#CBD5E1] px-2.5 py-2.5 bg-white"><ChevronLeft size={17}/></button>}
       <button type="button" onClick={onNext} className="inline-flex items-center gap-1.5 border border-[#CBD5E1] bg-white rounded-lg px-3 py-2.5 text-sm font-semibold text-[#1F3A5F]">Siguiente <ArrowRight size={16}/></button>
     </div>
   </div>
 </section>;
}
