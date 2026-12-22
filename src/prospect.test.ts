import test from "node:test";
import assert from "node:assert/strict";
import {prospect} from "./prospect";
test("entrada general y perfiles",()=>{
 assert.equal(prospect("").focus,undefined);
 for(const [role,focus] of [["administrador","administracion"],["agente","colocacion"],["ambas","ambas"]])assert.equal(prospect("?perfil="+role).focus,focus);
 assert.equal(prospect("?perfil=desconocido").focus,undefined);
});
test("preguntas faltantes y datos conocidos",()=>{
 const base="?inmobiliaria=Rendara&perfil=administrador&equipo=boutique";
 assert.equal(prospect(base).step,2);
 assert.equal(prospect(base+"&volumen=20").step,3);
 const full=prospect(base+"&volumen=20&renta=24500");
 assert.equal(full.step,0); assert.equal(full.volume,20);assert.equal(full.q.agencyName,"Rendara");
 assert.equal(prospect(base+"&volumen=-1&renta=24500").step,2);
});
import {intakeFields} from "./prospect";
test("cada perfil solicita sólo sus indicadores",()=>{
 for(const focus of ["colocacion","administracion","ambas"] as const){
 const f=intakeFields(prospect(""),focus);
 assert.equal(f.askClosings,focus!=="administracion");
 assert.equal(f.askPortfolio,focus!=="colocacion");
 }
 const known=intakeFields(prospect("?personas=4&cierres=5&cartera=28&renta=18000"),"ambas");
 assert.deepEqual([known.step,known.closings,known.portfolio],[0,5,28]);
 assert.equal(intakeFields(prospect("?equipo=boutique&volumen=20&renta=18000"),"ambas").step,2);
 assert.equal(intakeFields(prospect("?equipo=boutique&volumen=20&renta=18000"),"administracion").step,0);
});
