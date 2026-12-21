import React, { useEffect, useState } from "react";
import { Check, FileText, Receipt, ShieldCheck, X } from "lucide-react";
import { formatMxn } from "../deckEconomics";
import { type EvidenceKind } from "../immersiveEngine";

import leakPhoto from "../assets/images/fuga_fregadero_evidencia_1797823390353.jpg";

interface EvidenceModalProps {
  kind: EvidenceKind | null;
  onClose: () => void;
  propertyName: string;
  agencyName: string;
  monthlyRent: number;
  visitApproved: boolean;
  onApproveVisit: () => void;
}

export function EvidenceModal({
  kind,
  onClose,
  propertyName,
  agencyName,
  monthlyRent,
  visitApproved,
  onApproveVisit,
}: EvidenceModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!kind) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [kind, onClose]);

  if (!kind) return null;

  const rTxt = formatMxn(monthlyRent);
  const incomeMin = formatMxn(Math.round(monthlyRent * 3.4));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#0F172A]/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E4E7EC] rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#ECEFF3] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-[#1F3A5F] m-0">
              {kind === "check_pdf"
                ? `Reporte Check · ${propertyName}`
                : kind === "receipt_pdf"
                  ? `Comprobante conciliado · ${propertyName}`
                  : `Evidencia de incidencia · ${propertyName}`}
            </p>
            <h2 id="evidence-modal-title" className="text-[19px] font-bold text-[#0F172A] tracking-tight mt-0.5 m-0">
              {kind === "check_pdf"
                ? "Evidencia verificada de Daniela Ruiz"
                : kind === "receipt_pdf"
                  ? `Recibo de renta · ${rTxt} MXN`
                  : "Fuga bajo el fregadero · Reporte de Daniela"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar vista previa de evidencia"
            className="w-9 h-9 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {kind === "check_pdf" ? (
            <>
              <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#1F3A5F] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-[#0F172A] truncate">Daniela Ruiz Calderón</div>
                    <div className="text-[12px] text-[#64748B]">
                      Candidata para {propertyName} · Renta {rTxt}/mes
                    </div>
                  </div>
                </div>
                <span className="text-[12px] font-semibold text-[#166534] bg-[#DCFCE7] px-2.5 py-1 rounded-md whitespace-nowrap shrink-0">
                  Evidencia completa
                </span>
              </div>

              <dl className="m-0 divide-y divide-[#ECEFF3] border-y border-[#ECEFF3] text-[13.5px]">
                {[
                  { label: "Identidad oficial (INE)", value: "Coincidencia biométrica verificada" },
                  { label: "CURP y antecedentes", value: "Validación oficial sin alertas" },
                  { label: "Comprobantes de ingresos", value: `~${incomeMin}/mes (3.4× renta mensual)` },
                  { label: "Referencias personales y previas", value: "2 referencias confirmadas" },
                  { label: "Decisión final de aprobación", value: "Propietario Ricardo (nunca en automático)" },
                ].map((row) => (
                  <div key={row.label} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <dt className="text-[#64748B] flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
                      <span>{row.label}</span>
                    </dt>
                    <dd className="m-0 font-semibold text-[#0F172A] text-right">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <p className="text-[12.5px] text-[#475569] m-0 leading-relaxed">
                Este documento llega directo al hilo de WhatsApp de {agencyName} para que el propietario tome la
                decisión con evidencia real — sin exigir aval, fianza ni póliza jurídica que frene el cierre.
              </p>
            </>
          ) : kind === "receipt_pdf" ? (
            <>
              <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#008069] text-white flex items-center justify-center shrink-0">
                    <Receipt className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-[#166534]">Pago acreditado y conciliado</div>
                    <div className="text-[24px] font-bold font-mono tabular-nums text-[#0F172A] leading-tight">
                      {rTxt} MXN
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] text-[#64748B]">Saldo del mes</div>
                  <div className="text-[20px] font-bold font-mono tabular-nums text-[#16A34A]">$0</div>
                </div>
              </div>

              <dl className="m-0 divide-y divide-[#ECEFF3] border-y border-[#ECEFF3] text-[13.5px]">
                <div className="py-3 flex justify-between gap-3">
                  <dt className="text-[#64748B]">Folio de conciliación</dt>
                  <dd className="m-0 font-mono tabular-nums font-semibold text-[#0F172A]">TL-2026-0173</dd>
                </div>
                <div className="py-3 flex justify-between gap-3">
                  <dt className="text-[#64748B]">Propiedad</dt>
                  <dd className="m-0 font-semibold text-[#0F172A]">{propertyName} · La Condesa</dd>
                </div>
                <div className="py-3 flex justify-between gap-3">
                  <dt className="text-[#64748B]">Inquilina / Propietario</dt>
                  <dd className="m-0 font-semibold text-[#0F172A]">Daniela Ruiz · Ricardo Olvera</dd>
                </div>
                <div className="py-3 flex justify-between gap-3">
                  <dt className="text-[#64748B]">Administración</dt>
                  <dd className="m-0 font-semibold text-[#0F172A]">{agencyName}</dd>
                </div>
                <div className="py-3 flex justify-between gap-3">
                  <dt className="text-[#64748B]">Entrega de comprobante</dt>
                  <dd className="m-0 font-semibold text-[#16A34A]">Enviado automático por WhatsApp</dd>
                </div>
              </dl>

              <p className="text-[12.5px] text-[#475569] m-0 leading-relaxed">
                El saldo pasa a <strong className="text-[#0F172A]">$0</strong> únicamente cuando el pago queda
                acreditado y conciliado, guardando el respaldo en el historial de la propiedad sin captura manual.
              </p>
            </>
          ) : (
            <>
              <div className="rounded-xl overflow-hidden bg-[#0F172A] aspect-4/3">
                {!imgFailed ? (
                  <img
                    src={leakPhoto}
                    alt="Foto enviada por Daniela mostrando fuga de agua en tubería bajo el fregadero"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-white/80 p-4">
                    Evidencia fotográfica · Fuga bajo el fregadero
                  </div>
                )}
              </div>

              <dl className="m-0 divide-y divide-[#ECEFF3] border-y border-[#ECEFF3] text-[13.5px]">
                <div className="py-2.5 flex justify-between gap-3">
                  <dt className="text-[#64748B]">Cláusula detectada en contrato</dt>
                  <dd className="m-0 font-semibold text-[#0F172A] text-right">
                    Cláusula 9 · Plomería: cubre arrendador
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <dt className="text-[#64748B]">Estado actual</dt>
                  <dd className={`m-0 font-semibold text-right ${visitApproved ? "text-[#16A34A]" : "text-[#B45309]"}`}>
                    {visitApproved ? "Visita aprobada (por atender)" : "Pendiente de tu aprobación"}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <dt className="text-[#64748B]">Transparencia operativa</dt>
                  <dd className="m-0 text-[#475569] text-right">
                    Aprobar agenda al plomero; no es una reparación concluida.
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {!visitApproved ? (
                  <button
                    type="button"
                    onClick={() => {
                      onApproveVisit();
                      onClose();
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#008069] hover:bg-[#016B58] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                  >
                    Aprobar visita del plomero (mañana 11:00 a. m.)
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#16A34A]">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Visita aprobada (por atender)</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-[13px] font-semibold text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </>
          )}

          {kind !== "leak_photo" && (
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[#64748B]">
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Vista previa real del respaldo en WhatsApp</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-[#1F3A5F] hover:bg-[#172C49] text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Volver al recorrido
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
