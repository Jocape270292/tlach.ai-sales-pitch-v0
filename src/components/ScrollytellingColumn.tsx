import React, { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Camera,
  Check,
  FileText,
  MessageCircle,
  Play,
  Receipt,
  SlidersHorizontal,
} from "lucide-react";
import { calculateRentalScenario, formatMxn } from "../deckEconomics";
import {
  type EvidenceKind,
  type ImmersiveState,
  type ScrollSectionId,
  TOTAL_VIDEO_DURATION,
  type VideoId,
} from "../immersiveEngine";

import amsterdamPhoto from "../assets/images/amsterdam_73_condesa_1797819211088.jpg";

interface ScrollytellingColumnProps {
  state: ImmersiveState;
  onScrollToSection: (section: ScrollSectionId) => void;
  onSelectVideo: (videoId: VideoId) => void;
  onApproveVisit: () => void;
  onOpenFaqInWhatsApp: () => void;
  onOpenEvidence: (kind: EvidenceKind) => void;
  onUpdateCallContext: (
    patch: Partial<{ agencyName: string; propertyName: string; monthlyRent: number }>
  ) => void;
  registerSectionRef: (id: ScrollSectionId) => (el: HTMLElement | null) => void;
}

export function ScrollytellingColumn({
  state,
  onScrollToSection,
  onSelectVideo,
  onApproveVisit,
  onOpenFaqInWhatsApp,
  onOpenEvidence,
  onUpdateCallContext,
  registerSectionRef,
}: ScrollytellingColumnProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [draftAgency, setDraftAgency] = useState(state.agencyName === "Tu inmobiliaria" ? "" : state.agencyName);
  const [draftProperty, setDraftProperty] = useState(state.propertyName);
  const [draftRent, setDraftRent] = useState(String(state.monthlyRent));

  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
  });

  const commissionDisplay = state.placementCompleted ? formatMxn(sc.commissionTotal) : "$0";
  const balanceDisplay = state.paymentSettled ? "$0" : state.placementCompleted ? formatMxn(sc.monthlyRent) : "Por iniciar";
  const incidentDisplay = state.visitApproved
    ? "Visita aprobada (por atender)"
    : state.incidentReported
      ? "Pendiente de tu aprobación"
      : "Sin reportes";

  const handleToggleCustomize = () => {
    if (!customizeOpen) {
      setDraftAgency(state.agencyName === "Tu inmobiliaria" ? "" : state.agencyName);
      setDraftProperty(state.propertyName);
      setDraftRent(String(state.monthlyRent));
    }
    setCustomizeOpen((v) => !v);
  };

  const handleApplyCallContext = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRent = Number(draftRent.replace(/[^\d]/g, ""));
    onUpdateCallContext({
      agencyName: draftAgency.trim() || "Tu inmobiliaria",
      propertyName: draftProperty.trim() || "Ámsterdam 73",
      monthlyRent: Number.isFinite(parsedRent) && parsedRent >= 5000 ? parsedRent : state.monthlyRent,
    });
    setCustomizeOpen(false);
  };

  return (
    <div className="flex flex-col">
      {/* SECTION 0 · COMMERCIAL HERO */}
      <section
        id="hero"
        ref={registerSectionRef("hero")}
        className="scroll-mt-24 pt-2 pb-16 lg:pb-24 border-b border-[#EBE6DF]"
      >
        <p className="text-[12.5px] font-medium text-[#555555] m-0">
          Para inmobiliarias en México · Operación de rentas en WhatsApp
        </p>

        <h1 className="text-[34px] sm:text-[44px] lg:text-[48px] font-extrabold tracking-tight text-[#111111] leading-[1.08] mt-3 text-balance">
          Cierra rentas en WhatsApp y cobra tu comisión sin esperar.
        </h1>

        <p className="text-[16px] sm:text-[17px] text-[#555555] leading-[1.6] mt-4 max-w-[60ch]">
          Desde el alta del candidato hasta la cobranza mensual y las incidencias. Baja por la página para ver cómo{" "}
          <strong className="text-[#111111]">Tlachito</strong> opera{" "}
          <strong className="text-[#111111]">{state.propertyName}</strong> en vivo en WhatsApp, sin quitarte a tu
          propietario.
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => onScrollToSection("colocacion")}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1F3A5F] hover:bg-[#172C49] text-white text-[14px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Ver recorrido en vivo</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSelectVideo("colocacion")}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#D0D7DE] bg-white text-[#1F3A5F] hover:bg-[#F8FAFC] text-[14px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Ver 6 videos reales ({TOTAL_VIDEO_DURATION})</span>
          </button>
        </div>

        {/* Editorial Property Context Card (Single Elevation + Discreet Live-Call Personalizer) */}
        <div className="mt-8 bg-white border border-[#EBE6DF] rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] items-stretch">
            <div className="relative h-44 sm:h-auto bg-[#EAE4DC] overflow-hidden">
              {!imgFailed ? (
                <img
                  src={amsterdamPhoto}
                  alt={`Fachada de ${state.propertyName} en La Condesa, Ciudad de México`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-[#1F3A5F] p-4 text-center">
                  {state.propertyName} · CDMX
                </div>
              )}
            </div>

            <div className="p-5 flex flex-col justify-between gap-4 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-[#555555]">
                    Caso en vivo · {state.agencyName}
                  </div>
                  <div className="text-[19px] font-bold text-[#111111] tracking-tight mt-0.5">
                    {state.propertyName} · CDMX
                  </div>
                  <p className="text-[13px] text-[#555555] m-0 mt-1">
                    Propietario: Ricardo · Inquilina: Daniela · Renta{" "}
                    <span className="font-mono tabular-nums font-semibold text-[#111111]">
                      {formatMxn(sc.monthlyRent)}/mes
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleToggleCustomize}
                  aria-expanded={customizeOpen}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-[12px] font-semibold text-[#555555] hover:text-[#111111] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{customizeOpen ? "Cerrar" : "Personalizar reunión"}</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#ECEFF3]">
                <div className="min-w-0">
                  <div className="text-[11px] text-[#555555]">Comisión</div>
                  <div
                    className={`text-[15px] font-bold font-mono tabular-nums mt-0.5 ${
                      state.placementCompleted ? "text-[#16A34A]" : "text-[#111111]"
                    }`}
                  >
                    {commissionDisplay}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#555555]">Saldo del mes</div>
                  <div
                    className={`mt-0.5 ${
                      balanceDisplay === "Por iniciar"
                        ? "text-[13px] font-semibold text-[#555555] pt-0.5"
                        : `text-[15px] font-bold font-mono tabular-nums ${
                            state.paymentSettled ? "text-[#16A34A]" : "text-[#111111]"
                          }`
                    }`}
                  >
                    {balanceDisplay}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#555555]">Incidencias</div>
                  <div
                    className={`text-[12.5px] font-semibold mt-0.5 leading-snug ${
                      state.visitApproved
                        ? "text-[#16A34A]"
                        : state.incidentReported
                          ? "text-[#B45309]"
                          : "text-[#555555]"
                    }`}
                  >
                    {incidentDisplay}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {customizeOpen && (
            <form
              onSubmit={handleApplyCallContext}
              className="px-5 py-4 bg-[#F8FAFC] border-t border-[#EBE6DF] grid grid-cols-1 sm:grid-cols-[1fr_1fr_130px_auto] gap-3 items-end"
            >
              <div>
                <label htmlFor="live-agency" className="block text-[11.5px] font-semibold text-[#555555] mb-1">
                  Inmobiliaria en llamada
                </label>
                <input
                  id="live-agency"
                  type="text"
                  value={draftAgency}
                  onChange={(e) => setDraftAgency(e.target.value)}
                  placeholder="Ej. Nido Bienes Raíces"
                  className="w-full h-9 px-2.5 rounded-lg border border-[#CBD5E1] bg-white text-[13px] text-[#111111]"
                />
              </div>
              <div>
                <label htmlFor="live-property" className="block text-[11.5px] font-semibold text-[#555555] mb-1">
                  Propiedad de ejemplo
                </label>
                <input
                  id="live-property"
                  type="text"
                  value={draftProperty}
                  onChange={(e) => setDraftProperty(e.target.value)}
                  placeholder="Ej. Masaryk 114"
                  className="w-full h-9 px-2.5 rounded-lg border border-[#CBD5E1] bg-white text-[13px] text-[#111111]"
                />
              </div>
              <div>
                <label htmlFor="live-rent" className="block text-[11.5px] font-semibold text-[#555555] mb-1">
                  Renta mensual
                </label>
                <input
                  id="live-rent"
                  type="number"
                  min={5000}
                  max={250000}
                  step={500}
                  value={draftRent}
                  onChange={(e) => setDraftRent(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#CBD5E1] bg-white text-[13px] font-mono tabular-nums text-[#111111]"
                />
              </div>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#1F3A5F] hover:bg-[#172C49] text-white text-[12.5px] font-semibold whitespace-nowrap cursor-pointer"
              >
                Aplicar en vivo
              </button>
            </form>
          )}
        </div>
      </section>

      {/* SECTION 1 · COLOCACIÓN Y ADELANTO SIN COSTO */}
      <section
        id="colocacion"
        ref={registerSectionRef("colocacion")}
        className="scroll-mt-24 py-16 lg:py-24 border-b border-[#EBE6DF]"
      >
        <p className="text-[13px] font-semibold text-[#1F3A5F] m-0">
          01. Colocación y liquidez · Día 1
        </p>
        <h2 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#111111] leading-[1.12] mt-2 text-balance">
          Del «sí la quiero» a las llaves, cobrando 50/50 sin costo.
        </h2>
        <p className="text-[15.5px] text-[#555555] leading-[1.6] mt-3 max-w-[60ch]">
          Sin perseguir PDFs por chat ni esperar semanas para cobrar. Tu asesora inicia el alta en un mensaje y, al
          domiciliar la renta, adelantamos tu comisión en dos exhibiciones sin costo para ti ni para el inquilino.
        </p>

        <ol className="mt-7 m-0 p-0 list-none divide-y divide-[#EBE6DF] border-y border-[#EBE6DF]">
          {[
            {
              idx: 1,
              title: "Alta por WhatsApp sin crear cuenta",
              detail: "Daniela recibe la liga en su celular y sube documentos sin contraseñas.",
            },
            {
              idx: 2,
              title: "Check con evidencia verificada",
              detail: "Identidad, CURP, ingresos y referencias para que Ricardo decida (nunca aprueba en automático).",
            },
            {
              idx: 3,
              title: "Contrato y doble firma en celular",
              detail: `Contrato por ${formatMxn(sc.monthlyRent)}/mes firmado por propietario e inquilina.`,
            },
            {
              idx: 4,
              title: "Constancia NOM-151 prevista",
              detail: "Paso previsto para comprobar que el contrato firmado no fue alterado (no se emite aquí).",
            },
            {
              idx: 5,
              title: "Entrega agendada y comisión adelantada",
              detail: "Tlachito coordina llaves y libera tu comisión al domiciliar la renta.",
            },
          ].map((item) => {
            const done = state.placementStep >= item.idx;
            return (
              <li key={item.idx} className="py-3.5 flex items-start gap-3.5">
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-300 ${
                    done ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#E2E8F0] text-[#555555]"
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : `0${item.idx}`}
                </span>
                <div className="min-w-0">
                  <div className="text-[14.5px] font-semibold text-[#111111]">{item.title}</div>
                  <p className="text-[13.5px] text-[#555555] m-0 mt-0.5 leading-relaxed">{item.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white border border-[#EBE6DF] rounded-2xl p-5">
          <div>
            <div className="text-[12px] font-medium text-[#555555]">01 · A la firma del contrato (50%)</div>
            <div className="text-[26px] font-bold font-mono tabular-nums text-[#111111] mt-1">
              {formatMxn(sc.commissionSigning)}
            </div>
            <p className="text-[12.5px] text-[#555555] m-0 mt-1">
              {state.placementCompleted
                ? `Acreditado al firmar ${state.propertyName}`
                : "Disponible al firmarse el contrato"}
            </p>
          </div>
          <div className="sm:border-l sm:border-[#ECEFF3] sm:pl-6">
            <div className="text-[12px] font-medium text-[#555555]">02 · A la entrega de llaves (50%)</div>
            <div className="text-[26px] font-bold font-mono tabular-nums text-[#111111] mt-1">
              {formatMxn(sc.commissionDelivery)}
            </div>
            <p className="text-[12.5px] text-[#555555] m-0 mt-1">
              $0 costo domiciliando la renta · El inquilino no lo paga
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => onOpenEvidence("check_pdf")}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1F3A5F] hover:underline cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Ver Check verificado (PDF)</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectVideo("colocacion")}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1F3A5F] hover:underline cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Ver video real: Del sí a las llaves (0:44)</span>
          </button>
        </div>
      </section>

      {/* SECTION 2 · COBRANZA CONCILIADA */}
      <section
        id="cobrar"
        ref={registerSectionRef("cobrar")}
        className="scroll-mt-24 py-16 lg:py-24 border-b border-[#EBE6DF]"
      >
        <p className="text-[13px] font-semibold text-[#1F3A5F] m-0">
          02. Cobranza conciliada · Mes 1
        </p>
        <h2 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#111111] leading-[1.12] mt-2 text-balance">
          Cobra el día 1, sin llamadas incómodas ni capturas perdidas.
        </h2>
        <p className="text-[15.5px] text-[#555555] leading-[1.6] mt-3 max-w-[60ch]">
          Tlachito envía el recordatorio por WhatsApp antes del vencimiento, concilia el pago contra la propiedad y
          entrega el comprobante automático para inquilina y propietario.
        </p>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-5 bg-white border border-[#EBE6DF] rounded-2xl p-5">
          <div>
            <div className="text-[12px] text-[#555555]">Pago acreditado</div>
            <div className="text-[26px] font-bold font-mono tabular-nums text-[#111111] mt-1">
              {state.paymentSettled ? formatMxn(sc.monthlyRent) : "$0"}
            </div>
            <p className="text-[12px] text-[#555555] m-0 mt-1">
              {state.paymentSettled ? `Confirmado en ${state.propertyName}` : "Se concilia en WhatsApp"}
            </p>
          </div>
          <div className="sm:border-l sm:border-[#ECEFF3] sm:pl-5">
            <div className="text-[12px] text-[#555555]">Saldo del mes</div>
            <div
              className={`text-[26px] font-bold font-mono tabular-nums mt-1 ${
                state.paymentSettled ? "text-[#16A34A]" : "text-[#111111]"
              }`}
            >
              {state.paymentSettled ? "$0" : formatMxn(sc.monthlyRent)}
            </div>
            <p className="text-[12px] text-[#555555] m-0 mt-1">
              Baja a $0 solo tras confirmarse el cobro completo
            </p>
          </div>
          <div className="sm:border-l sm:border-[#ECEFF3] sm:pl-5">
            <div className="text-[12px] text-[#555555]">Comprobante</div>
            <div className="text-[15px] font-bold text-[#111111] mt-2">
              {state.paymentSettled ? "Enviado por WhatsApp" : "Automático al pago"}
            </div>
            <p className="text-[12px] text-[#555555] m-0 mt-1">Historial guardado para Ricardo</p>
          </div>
        </div>

        <ol className="mt-6 m-0 p-0 list-none divide-y divide-[#EBE6DF] border-b border-[#EBE6DF]">
          {[
            {
              step: "01",
              title: "Recordatorio automático antes del vencimiento",
              detail: "Daniela recibe el aviso en su mismo hilo de WhatsApp y responde «Va, ahorita la pago».",
              done: state.paymentSettled,
            },
            {
              step: "02",
              title: "Conciliación sin Excel ni capturas de pantalla",
              detail: `Los ${formatMxn(sc.monthlyRent)} MXN quedan aplicados directo a ${state.propertyName}.`,
              done: state.paymentSettled,
            },
            {
              step: "03",
              title: "Saldo en $0 y recibo inmediato",
              detail: "Comprobante entregado a la inquilina y bitácora actualizada para tu inmobiliaria.",
              done: state.paymentSettled,
            },
          ].map((row) => (
            <li key={row.step} className="py-3 flex items-start gap-3.5">
              <span
                className={`w-6 h-6 rounded-full text-[11px] font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                  row.done ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#E2E8F0] text-[#555555]"
                }`}
              >
                {row.done ? <Check className="w-3.5 h-3.5" /> : row.step}
              </span>
              <div className="min-w-0">
                <div className="text-[14.5px] font-semibold text-[#111111]">{row.title}</div>
                <p className="text-[13.5px] text-[#555555] m-0 mt-0.5">{row.detail}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={() => onOpenEvidence("receipt_pdf")}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1F3A5F] hover:underline cursor-pointer"
          >
            <Receipt className="w-4 h-4" aria-hidden="true" />
            <span>Ver recibo conciliado (PDF)</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectVideo("cobrar")}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1F3A5F] hover:underline cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Ver video real: Cobrar (0:21)</span>
          </button>
        </div>
      </section>

      {/* SECTION 3 · ATENCIÓN E INCIDENCIAS (INTERACTIVE 1-TAP APPROVAL) */}
      <section
        id="atender"
        ref={registerSectionRef("atender")}
        className="scroll-mt-24 py-16 lg:py-24 border-b border-[#EBE6DF]"
      >
        <p className="text-[13px] font-semibold text-[#1F3A5F] m-0">
          03. Atención e incidencias · Mes 2
        </p>
        <h2 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#111111] leading-[1.12] mt-2 text-balance">
          Incidencias de fin de semana resueltas con un toque tuyo.
        </h2>
        <p className="text-[15.5px] text-[#555555] leading-[1.6] mt-3 max-w-[60ch]">
          Cuando Daniela reporta una fuga con foto, Tlachito revisa el contrato por ti, identifica quién cubre el gasto
          y te deja la autorización lista en WhatsApp. Prueba aprobarla ahora mismo.
        </p>

        <div className="mt-7 bg-white border border-[#EBE6DF] rounded-2xl p-5">
          <dl className="m-0 divide-y divide-[#ECEFF3] text-[14px]">
            <div className="py-3 first:pt-0 flex flex-wrap justify-between gap-2">
              <dt className="text-[#555555]">Reporte recibido</dt>
              <dd className="m-0 font-semibold text-[#111111]">Fuga bajo el fregadero</dd>
            </div>
            <div className="py-3 flex flex-wrap justify-between gap-2">
              <dt className="text-[#555555]">Regla detectada en contrato</dt>
              <dd className="m-0 font-semibold text-[#111111]">Reparación de plomería: cubre arrendador</dd>
            </div>
            <div className="py-3 flex flex-wrap justify-between gap-2">
              <dt className="text-[#555555]">Estado en la ficha</dt>
              <dd
                className={`m-0 font-semibold ${
                  state.visitApproved
                    ? "text-[#16A34A]"
                    : state.incidentReported
                      ? "text-[#B45309]"
                      : "text-[#555555]"
                }`}
              >
                {incidentDisplay}
              </dd>
            </div>
            <div className="py-3 last:pb-0 flex flex-wrap justify-between gap-2">
              <dt className="text-[#555555]">Nota de transparencia</dt>
              <dd className="m-0 text-[#555555] text-right">
                Aprobar la visita agenda al técnico; no es una reparación concluida.
              </dd>
            </div>
          </dl>

          <div className="mt-4 pt-4 border-t border-[#ECEFF3] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {!state.visitApproved ? (
                <button
                  type="button"
                  onClick={onApproveVisit}
                  className="px-4 py-2.5 rounded-xl bg-[#111111] hover:bg-[#1F3A5F] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                >
                  Aprobar visita del plomero
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#16A34A]">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Visita aprobada (por atender) · Bitácora sincronizada</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => onOpenEvidence("leak_photo")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD5E1] text-[13px] font-semibold text-[#1F3A5F] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ver foto de evidencia</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSelectVideo("atender")}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1F3A5F] hover:underline cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Ver video real: Atender (0:21)</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4 · PREGUNTAS FRECUENTES EN VIVO DENTRO DE WHATSAPP */}
      <section
        id="preguntas"
        ref={registerSectionRef("preguntas")}
        className="scroll-mt-24 py-20 lg:py-28"
      >
        <p className="text-[13px] font-semibold text-[#1F3A5F] m-0">
          04. Objeciones y preguntas frecuentes
        </p>
        <h2 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#111111] leading-[1.12] mt-2 text-balance">
          Resuelve cualquier duda directo en WhatsApp.
        </h2>
        <p className="text-[15.5px] text-[#555555] leading-[1.6] mt-3 max-w-[60ch]">
          ¿Te preguntas si conservas el 100% de tu cartera, cómo se fondea el Adelanto, si pedimos fianza o aval, o qué
          papel tiene la constancia NOM-151? Tlachito abrió el menú{" "}
          <strong className="text-[#111111]">«¿Qué quieres saber?»</strong> a tu derecha — toca cualquier pregunta o
          escríbele directo.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenFaqInWhatsApp}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111111] hover:bg-[#1F3A5F] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Mostrar «¿Qué quieres saber?» en WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectVideo("colocacion")}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1F3A5F] hover:underline cursor-pointer"
          >
            <span>Bajar a los 6 videos reales</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
