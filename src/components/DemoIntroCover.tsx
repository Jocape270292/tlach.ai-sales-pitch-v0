import type {OperationFocus} from "../immersiveEngine";
import building from "../assets/images/amsterdam_73_condesa_1797819211088.jpg";
import {KeyRound,Building2,Layers} from "lucide-react";
const choices = [
 ["colocacion","Cerrar más rentas.","Del primer mensaje a la entrega de llaves.",KeyRound],
 ["administracion","Administrar más propiedades.","Cobros, recibos y atención a inquilinos.",Building2],
 ["ambas","Hacer ambas cosas.","Ver el recorrido completo de una renta.",Layers]
] as const;
export function DemoIntroCover({agency,focus,onSelectFocus,onSkipToDemo}:{agency?:string;focus?:OperationFocus;onSelectFocus:(focus:OperationFocus)=>void;onSkipToDemo:()=>void}){
 return <div className={focus || agency ? "cover personalized" : "cover"}>
 <header><span className="brandmark">tlach.ai</span></header>
 <main>
 <section>
 <h1>{agency ? agency+", descubre" : "Descubre"} cómo podemos ayudarte a{focus ? " "+choices.find(c=>c[0]===focus)?.[1].toLowerCase() : ":"}</h1>
 {focus ? <button className="start-tour" onClick={()=>onSelectFocus(focus)}>Comenzar recorrido</button> : (
 <div className="paths">{choices.map(([id,label,desc,Icon])=>
 <button key={id} onClick={()=>onSelectFocus(id)}><Icon size={23} strokeWidth={1.6} aria-hidden="true"/><span><strong>{label}</strong><small>{desc}</small></span></button>)}</div>)}
 </section>
 <figure><img src={building} alt="Edificio del ejemplo de renta en la Condesa"/></figure>
 </main></div>
}
