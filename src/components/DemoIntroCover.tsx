import React from "react";
import { ArrowRight, Building2, KeyRound, Layers, Volume2 } from "lucide-react";
import type { OperationFocus } from "../immersiveEngine";

interface DemoIntroCoverProps {
  onSelectFocus: (focus: OperationFocus) => void;
  onSkipToDemo: () => void;
}

const ENTRY_PATHS: readonly {
  id: OperationFocus;
  title: string;
  note: string;
  cta: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "colocacion",
    title: "Colocas Propiedades",
    note: "Sin aval que enfríe el cierre. Cobra tu comisión 50/50 sin costo.",
    cta: "Ver cómo cierro más",
    Icon: KeyRound,
  },
  {
    id: "administracion",
    title: "Administras Propiedades",
    note: "Cobra puntual sin pedir capturas y resuelve fugas en un toque.",
    cta: "Ver cómo cobro sin perseguir",
    Icon: Building2,
  },
  {
    id: "ambas",
    title: "Ambas",
    note: "Cierra, cobra tu comisión hoy y maneja tu cartera desde WhatsApp.",
    cta: "Ver recorrido completo",
    Icon: Layers,
  },
] as const;

export function DemoIntroCover({ onSelectFocus, onSkipToDemo }: DemoIntroCoverProps) {
  return (
    <div className="min-h-dvh w-full bg-[#F5F4F0] text-[#0F172A] flex flex-col">
      <header className="h-[56px] px-5 sm:px-8 bg-white border-b border-[#E4E7EC] flex items-center justify-between gap-4 shrink-0">
        <span className="text-[18px] font-extrabold tracking-tight text-[#0F172A]">tlach.ai</span>
        <button
          type="button"
          onClick={onSkipToDemo}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[12.5px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] whitespace-nowrap cursor-pointer transition-colors"
        >
          <span>Ir directo al ejemplo →</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 sm:px-8 py-12">
        <div className="w-full max-w-[1140px]">
          <div className="text-center mb-12 sm:mb-14">
            <h1 className="text-[28px] sm:text-[36px] lg:text-[43px] font-extrabold tracking-[-0.035em] text-[#0F172A] leading-[1.12] m-0 lg:whitespace-nowrap">
              Cierra más rentas, cobra antes y deja de perseguir pagos.
            </h1>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-9">
            {ENTRY_PATHS.map((item) => {
              const Icon = item.Icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectFocus(item.id)}
                  className="group text-left p-6 rounded-2xl border border-[#D8DEE6] bg-white transition-all duration-200 cursor-pointer flex flex-col justify-between gap-6 shadow-[0_10px_28px_rgba(15,23,42,0.05)] hover:-translate-y-0.5 hover:border-[#008069] hover:shadow-[0_16px_34px_rgba(0,128,105,0.13)]"
                >
                  <div className="space-y-4">
                    <div className="w-11 h-11 rounded-xl bg-[#F0FDF4] text-[#008069] group-hover:bg-[#008069] group-hover:text-white flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-[19px] font-extrabold text-[#0F172A] tracking-tight leading-snug">
                        {item.title}
                      </div>
                      <p className="text-[13.5px] text-[#475569] leading-relaxed m-0">
                        {item.note}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[#ECEFF3] flex items-center justify-between text-[13px] font-bold text-[#1F3A5F] group-hover:text-[#008069]">
                    <span>{item.cta}</span>
                    <ArrowRight
                      className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-center text-[12px] text-[#64748B] flex items-center justify-center gap-1.5 m-0">
            <Volume2 className="w-3.5 h-3.5 text-[#008069]" aria-hidden="true" />
            <span>3 minutos · Videos reales con voz y WhatsApp en vivo</span>
          </p>
        </div>
      </main>
    </div>
  );
}
