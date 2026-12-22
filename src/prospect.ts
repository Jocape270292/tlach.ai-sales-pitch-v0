import {parseDeckQueryParams} from "./deckEconomics";
export function prospect(search:string){
 const params=new URLSearchParams(search);
 const q=parseDeckQueryParams(search);
 const role=params.get("perfil")?.trim().toLowerCase();
 const focus=role==="administrador"||role==="administracion"?"administracion":role==="agente"||role==="inmobiliaria"||role==="colocacion"?"colocacion":role==="ambas"?"ambas":undefined;
 const team=params.get("equipo");
 const org=team==="independiente"||team==="boutique"||team==="escala"?team:undefined;
 const n=Number(params.get("volumen"));
 const volume=Number.isInteger(n)&&n>0&&n<=500?n:undefined;
 const rent=q.monthlyRent;
 const segment=rent===undefined?undefined:rent<12000?"popular":rent<24000?"media":rent<=50000?"residencial":"plus";
 const count=(key:string)=>{
  const raw=params.get(key);
  return raw && /^[1-9]\d{0,5}$/.test(raw)?Number(raw):undefined;
 };
 const people=count("personas");
 const group=people===undefined?org:people===1?"independiente":people<=6?"boutique":"escala";
 return {q,focus,org:group,people,closings:count("cierres"),portfolio:count("cartera"),volume,segment,step:!org||!volume?2:!segment?3:0} as const;
}

export function intakeFields(lead:ReturnType<typeof prospect>,focus:"ambas"|"colocacion"|"administracion"){
 const closings=lead.closings??(focus==="colocacion"?lead.volume:undefined);
 const portfolio=lead.portfolio??(focus==="administracion"?lead.volume:undefined);
 const team=!lead.org;
 const askClosings=focus!=="administracion" && closings===undefined;
 const askPortfolio=focus!=="colocacion" && portfolio===undefined;
 return {closings,portfolio,team,askClosings,askPortfolio,step:team||askClosings||askPortfolio?2:lead.segment?0:3} as const;
}
