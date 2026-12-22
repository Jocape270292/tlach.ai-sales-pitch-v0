import React, {useEffect,useMemo,useState} from "react";
import {AnimatePresence,motion,useReducedMotion} from "motion/react";
import {Archive,Camera,Ellipsis,MessageCircle,Phone,Plus,Search,Users,Settings,Clock} from "lucide-react";
import type {OperationFocus} from "../immersiveEngine";

type Chat = {id:string; name:string; preview:string; time:string; unread:number; initials:string; hue:string};
type Alert = {app:"WhatsApp"|"Gmail"|"Calendar"; title:string; body:string; chatId?:string};
const placement:Chat[] = [
 {id:"candidate",name:"Sofía · Candidata",preview:"¿Todavía está disponible el depa?",time:"9:41",unread:3,initials:"S",hue:"#D8E7E0"},
 {id:"owner",name:"Carlos · Propietario",preview:"¿Ya te mandaron los comprobantes?",time:"9:39",unread:2,initials:"C",hue:"#E4DEEF"},
 {id:"visits",name:"Visitas de hoy",preview:"Andrea: ¿Podemos mover la cita a las 12?",time:"9:36",unread:4,initials:"V",hue:"#F0DFD0"},
 {id:"docs",name:"Documentos · Luisa",preview:"Te mando el último estado de cuenta",time:"9:33",unread:2,initials:"L",hue:"#DCE8F4"},
 {id:"contract",name:"Contrato · Ricardo",preview:"¿Esta es la última versión?",time:"9:31",unread:1,initials:"R",hue:"#E7E2D2"},
 {id:"broker",name:"Equipo de rentas",preview:"¿Ya tenemos una respuesta del dueño?",time:"9:28",unread:5,initials:"ER",hue:"#D6E8DB"},
 {id:"keys",name:"Entrega de llaves",preview:"Me falta confirmar la hora",time:"9:23",unread:2,initials:"E",hue:"#E3E6F0"},
 {id:"commission",name:"Seguimiento de comisión",preview:"¿Cuándo se libera el pago?",time:"9:18",unread:1,initials:"SC",hue:"#EFDDD9"},
];
const administration:Chat[] = [
 {id:"rent",name:"Inquilino · Depto 4B",preview:"Ya hice la transferencia, te mando captura",time:"9:41",unread:3,initials:"4B",hue:"#E1E8D6"},
 {id:"adminOwner",name:"Patricia · Propietaria",preview:"¿Entró la renta de este mes?",time:"9:39",unread:2,initials:"P",hue:"#E7DBEF"},
 {id:"leak",name:"Inquilino · Depto 2A",preview:"Hay una fuga debajo del fregadero 😟",time:"9:37",unread:4,initials:"2A",hue:"#D5E6E8"},
 {id:"service",name:"Plomero · Mantenimiento",preview:"¿Ya autorizó el propietario?",time:"9:35",unread:2,initials:"M",hue:"#F2DFC8"},
 {id:"receipt",name:"Inquilino · Depto 6C",preview:"Hola, sigo esperando mi recibo",time:"9:32",unread:1,initials:"6C",hue:"#DBE4F4"},
 {id:"renew",name:"Renovación · Depto 1",preview:"El contrato vence el próximo mes",time:"9:28",unread:2,initials:"1A",hue:"#E4E1D5"},
 {id:"water",name:"Servicios del edificio",preview:"¿Quién pagó el recibo de agua?",time:"9:24",unread:4,initials:"SE",hue:"#DCE9D9"},
 {id:"team",name:"Equipo de administración",preview:"Faltan conciliar 3 transferencias",time:"9:19",unread:5,initials:"EA",hue:"#EFDDD9"},
];
const placementAlerts:Alert[]=[
 {app:"WhatsApp",chatId:"candidate",title:"Sofía · Candidata",body:"¿Qué documentos me faltan?"},
 {app:"Gmail",title:"Documentación de renta",body:"Nuevo correo: comprobante_ingresos.pdf"},
 {app:"WhatsApp",chatId:"owner",title:"Carlos · Propietario",body:"¿Ya investigaron al candidato?"},
 {app:"Calendar",title:"Visita de propiedad",body:"En 10 minutos · falta confirmar"},
 {app:"WhatsApp",chatId:"contract",title:"Contrato · Ricardo",body:"El contrato tiene un dato incorrecto."},
 {app:"WhatsApp",chatId:"visits",title:"Visitas de hoy",body:"¿Quién tiene las llaves?"},
 {app:"Gmail",title:"Documentos pendientes",body:"Falta la identificación del candidato"},
 {app:"WhatsApp",chatId:"broker",title:"Equipo de rentas",body:"¿Quién le da seguimiento?"},
 {app:"WhatsApp",chatId:"commission",title:"Seguimiento de comisión",body:"¿Ya podemos cobrar?"},
 {app:"Calendar",title:"Firma del contrato",body:"Recordatorio · 10:30"},
 {app:"WhatsApp",chatId:"candidate",title:"Sofía · Candidata",body:"¿Me confirmas? Tengo otra opción."},
];
const administrationAlerts:Alert[]=[
 {app:"WhatsApp",chatId:"rent",title:"Inquilino · Depto 4B",body:"¿Te llegó mi comprobante?"},
 {app:"Gmail",title:"Comprobante de pago",body:"comprobante_renta.pdf · archivo adjunto"},
 {app:"WhatsApp",chatId:"adminOwner",title:"Patricia · Propietaria",body:"¿Ya me puedes transferir la renta?"},
 {app:"Calendar",title:"Vencimiento de renta",body:"Hoy · falta conciliación"},
 {app:"WhatsApp",chatId:"leak",title:"Inquilino · Depto 2A",body:"¡Ya empezó a salir más agua!"},
 {app:"WhatsApp",chatId:"service",title:"Mantenimiento",body:"Necesito la autorización para ir."},
 {app:"Gmail",title:"Recibos pendientes",body:"Solicitud de comprobante de renta"},
 {app:"WhatsApp",chatId:"receipt",title:"Inquilino · Depto 6C",body:"¿Me mandas mi recibo por favor?"},
 {app:"WhatsApp",chatId:"team",title:"Equipo de administración",body:"¿De quién es esta transferencia?"},
 {app:"Calendar",title:"Renovación de contrato",body:"Vence pronto · pendiente de contactar"},
 {app:"WhatsApp",chatId:"adminOwner",title:"Patricia · Propietaria",body:"¿Tienes alguna noticia?"},
];

export function todayContent(focus:OperationFocus = "ambas") {
 const chats=focus==="colocacion"?placement:focus==="administracion"?administration:[...placement.slice(0,4),...administration.slice(0,4),...placement.slice(4,6),...administration.slice(4,6)];
 const alerts=focus==="colocacion"?placementAlerts:focus==="administracion"?administrationAlerts:placementAlerts.flatMap((a,i)=>[a,administrationAlerts[i]]).filter(a=>!a.chatId||chats.some(c=>c.id===a.chatId));
 return {chats,alerts};
}

function AppMark({app}:{app:Alert["app"]}){
 if(app==="WhatsApp") return <div className="w-8 h-8 rounded-[8px] bg-[#25D366] text-white grid place-items-center shrink-0"><MessageCircle size={22} strokeWidth={2.2}/></div>;
 if(app==="Gmail") return <div className="w-8 h-8 rounded-[8px] bg-white grid place-items-center shrink-0 shadow-sm"><svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="M3 19V6l9 7 9-7v13" fill="none" stroke="#EA4335" strokeWidth="3.4" strokeLinejoin="round"/><path d="M3 19V9" stroke="#4285F4" strokeWidth="3.4"/><path d="M21 19V9" stroke="#34A853" strokeWidth="3.4"/><path d="m3 6 4 3" stroke="#FBBC05" strokeWidth="3.4"/></svg></div>;
 return <div className="w-8 h-8 rounded-[8px] bg-white grid place-items-center shrink-0 shadow-sm"><div className="border-2 border-[#4285F4] w-[21px] h-[21px] rounded-[4px] text-center font-bold text-[#4285F4] text-[12px] leading-[17px]">22</div></div>;
}
export function TodayInbox({focus="ambas"}:{focus?:OperationFocus}){
 const {chats,alerts}=useMemo(()=>todayContent(focus),[focus]);
 const reduce=useReducedMotion();
 const [tick,setTick]=useState(0);
 useEffect(()=>{
  setTick(0); if(reduce) {setTick(Math.min(4,alerts.length-1));return;}
  let i=0,timer:ReturnType<typeof setTimeout>;
  const run=()=>{i++;setTick(i);if(i<alerts.length){timer=setTimeout(run,[1800,1450,1150,900,700,550,500,470,550,650][Math.min(i-1,9)]);}else{timer=setTimeout(()=>{i=0;setTick(0);timer=setTimeout(run,1550);},5000);}};
  timer=setTimeout(run,1550);return()=>clearTimeout(timer);
 },[focus,alerts.length,reduce]);
 const active=alerts.slice(0,Math.min(tick+1,alerts.length));
 const inbox=chats.map((c,i)=>{
   const incoming=active.filter(a=>a.chatId===c.id);
   const last=incoming.at(-1);
   return {...c,preview:last?.body??c.preview,unread:c.unread+incoming.length,time:last?"ahora":c.time,rank:last?active.lastIndexOf(last):-(i+1)};
 }).sort((a,b)=>b.rank-a.rank);
 const recent=active.slice(-2).reverse();
 const unread=inbox.reduce((sum,c)=>sum+c.unread,0);
 return <div className="relative flex-1 min-h-0 flex flex-col bg-[#fff] text-[#111B21] overflow-hidden" aria-label="Bandeja de conversaciones pendientes de hoy">
   <div className="px-[17px] pt-2 pb-1.5 flex items-center justify-between text-[#167D5A] shrink-0">
     <Ellipsis size={22}/><div className="flex items-center gap-4"><Camera size={20}/><div className="bg-[#1DAB61] rounded-full w-[25px] h-[25px] grid place-items-center text-white"><Plus size={20}/></div></div>
   </div>
   <div className="px-[17px] pb-2 shrink-0">
      <h2 className="text-[28px] leading-tight font-bold tracking-tight m-0">Chats <span className="text-[15px] align-middle text-[#128C53] font-semibold ml-1">{unread}</span></h2>
      <div className="mt-2 rounded-[10px] bg-[#EFEFF0] flex items-center gap-2 text-[#8E8E93] px-3 h-[33px] text-[14px]"><Search size={16}/>Buscar</div>
      <div className="flex gap-1.5 pt-2.5 text-[11.5px] whitespace-nowrap">
        <span className="px-3 py-1.5 rounded-full bg-[#DDF7E6] text-[#166C44] font-semibold">Todos</span>
        <span className="px-3 py-1.5 rounded-full bg-[#F0F0F0] text-[#555] font-medium">No leídos {unread}</span>
        <span className="px-3 py-1.5 rounded-full bg-[#F0F0F0] text-[#555] font-medium">Grupos</span>
      </div>
   </div>
   <div className="h-[29px] flex items-center gap-3 px-[18px] text-[#667781] text-[12px] shrink-0 border-b border-[#F0F0F0]"><Archive size={15}/> Archivados <span className="ml-auto">3</span></div>
   <div className="min-h-0 flex-1 overflow-hidden" role="list" aria-label="Conversaciones sin responder">
    <AnimatePresence initial={false}>
      {inbox.map(c=><motion.div key={c.id} layout={reduce?false:"position"} transition={{type:"spring",stiffness:300,damping:33}} className="flex items-center gap-3 px-[15px] h-[63px] border-b border-[#F0F0F0]" role="listitem">
        <div className="w-[43px] h-[43px] rounded-full flex items-center justify-center text-[13px] font-semibold text-[#52635D] shrink-0" style={{background:c.hue}}>{c.initials}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-1"><span className="font-semibold text-[13.5px] truncate">{c.name}</span><time className="text-[10.5px] font-medium text-[#128C53] shrink-0">{c.time}</time></div>
          <div className="flex items-center justify-between gap-1.5 mt-1"><span className="text-[12px] text-[#6A737B] truncate">{c.preview}</span><span className="text-white bg-[#1DAB61] rounded-full min-w-[19px] h-[19px] px-1 grid place-items-center font-semibold text-[11px] shrink-0">{c.unread}</span></div>
        </div>
      </motion.div>)}
    </AnimatePresence>
   </div>
   <div className="px-[16px] py-2 bg-[#FAFAFA] border-t border-[#E9E9E9] flex justify-between items-center shrink-0 text-[#859095] text-[10px]">
    {[[Clock,"Novedades"],[Phone,"Llamadas"],[Users,"Comunidades"],[MessageCircle,"Chats"],[Settings,"Ajustes"]].map(([Icon,label],i)=>{const Glyph=Icon as typeof Clock;return <div key={String(label)} className={"relative flex flex-col items-center gap-1 "+(i===3?"font-semibold text-[#128C53]":"")}><Glyph size={20}/>{i===3&&<span className="absolute top-[-4px] left-[19px] rounded-full bg-[#1DAB61] px-1 text-[9px] text-white">{unread}</span>}<span>{String(label)}</span></div>})}
   </div>
   {/* iOS notifications, separate from the WhatsApp unread count. No sound or fabricated external action. */}
   <div className="pointer-events-none absolute top-1.5 inset-x-2.5 z-30 flex flex-col gap-[5px]" aria-label="Notificaciones de otras aplicaciones">
    <AnimatePresence mode="popLayout" initial={false}>
     {recent.map((n,i)=><motion.div key={`${active.length-i}-${n.app}-${n.title}`} layout initial={reduce?false:{opacity:0,y:-24,scale:.97}} animate={{opacity:i?0.94:1,y:0,scale:i?.98:1}} exit={{opacity:0,y:-10}} transition={{duration:.22}} className="rounded-[16px] border border-white/80 bg-[#F5F5F8]/95 backdrop-blur-xl shadow-[0_4px_16px_rgba(0,0,0,.18)] px-[10px] py-[8px] flex gap-2 items-start">
       <AppMark app={n.app}/><div className="min-w-0 flex-1"><div className="flex justify-between gap-1 items-center"><span className="text-[10px] font-medium text-[#737377]">{n.app}</span><span className="text-[10px] text-[#86868B]">ahora</span></div><div className="truncate font-bold text-[12px] leading-[15px]">{n.title}</div><div className="text-[11.5px] leading-[14px] text-[#2C2C2E] truncate">{n.body}</div></div>
     </motion.div>)}
    </AnimatePresence>
   </div>
 </div>;
}
