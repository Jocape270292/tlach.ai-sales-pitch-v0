import React, { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, X } from "lucide-react";
import { sanitizeBookingUrl } from "../deckEconomics";
import { buildWhatsAppBookingMessage, buildWhatsAppBookingUrl } from "../immersiveEngine";

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  monthlyRent: number;
  ownDealsPerYear: number;
  referredDealsPerYear: number;
  carteraCustomized?: boolean;
  agencyName: string;
  propertyName: string;
  initialBookingUrl: string;
  initialWhatsAppPhone?: string;
}

const PLAN_OPTIONS = [
  {
    id: "Tu Renta ($0)",
    title: "Tu Renta · $0 anual",
    detail: "Expediente digital · CLABE SPEI o pago libre",
  },
  {
    id: "Tu Renta Pro ($4,899)",
    title: "Tu Renta Pro · $4,899/año",
    detail: "Hasta 4 Checks + Tlachito + 10% kickback",
  },
] as const;

export function BookingModal({
  open,
  onClose,
  monthlyRent,
  ownDealsPerYear,
  referredDealsPerYear,
  carteraCustomized,
  agencyName,
  propertyName,
  initialBookingUrl,
  initialWhatsAppPhone = "",
}: BookingModalProps) {
  const [contactName, setContactName] = useState("");
  const [agencyInput, setAgencyInput] = useState(agencyName === "Tu inmobiliaria" ? "" : agencyName);
  const [emailInput, setEmailInput] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<string>(PLAN_OPTIONS[0].id);
  const [phoneInput, setPhoneInput] = useState(initialWhatsAppPhone);
  const [copied, setCopied] = useState(false);
  const [waLaunched, setWaLaunched] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAttemptedSubmit(false);
    setWaLaunched(false);
    if (agencyName !== "Tu inmobiliaria") {
      setAgencyInput(agencyName);
    }
    if (initialWhatsAppPhone && !phoneInput) {
      setPhoneInput(initialWhatsAppPhone);
    }
  }, [open, agencyName, initialWhatsAppPhone, phoneInput]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const safeUrl = sanitizeBookingUrl(initialBookingUrl);
  const hasName = contactName.trim().length > 0;
  const hasAgency = agencyInput.trim().length > 0;
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.trim());
  const isFormValid = hasName && hasAgency && hasValidEmail;

  const payload = {
    contactName,
    agencyName: agencyInput.trim() || agencyName,
    email: emailInput.trim(),
    propertyName,
    selectedPlan,
    phone: phoneInput,
    monthlyRent,
    ownDealsPerYear,
    referredDealsPerYear,
    carteraCustomized,
  };

  const summaryText = buildWhatsAppBookingMessage(payload);
  const waUrl = buildWhatsAppBookingUrl(payload);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleInvalidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E4E7EC] rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#ECEFF3]">
          <div>
            <h2 id="booking-modal-title" className="text-[20px] font-bold text-[#0F172A] tracking-tight m-0">
              Empieza gratis con tu primera renta
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de registro"
            className="w-9 h-9 rounded-lg border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleInvalidSubmit} className="mt-4 space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="bk-name" className="block text-[12px] font-semibold text-[#334155] mb-1">
                Tu nombre *
              </label>
              <input
                id="bk-name"
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Ej. Mariana López"
                aria-invalid={attemptedSubmit && !hasName}
                className={`w-full h-10 px-3 rounded-lg border text-[13.5px] text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#1F3A5F] ${
                  attemptedSubmit && !hasName ? "border-[#DC2626] bg-[#FEF2F2]" : "border-[#CBD5E1]"
                }`}
              />
            </div>
            <div>
              <label htmlFor="bk-agency" className="block text-[12px] font-semibold text-[#334155] mb-1">
                Inmobiliaria *
              </label>
              <input
                id="bk-agency"
                type="text"
                value={agencyInput}
                onChange={(e) => setAgencyInput(e.target.value)}
                placeholder="Ej. Condesa Homes"
                aria-invalid={attemptedSubmit && !hasAgency}
                className={`w-full h-10 px-3 rounded-lg border text-[13.5px] text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#1F3A5F] ${
                  attemptedSubmit && !hasAgency ? "border-[#DC2626] bg-[#FEF2F2]" : "border-[#CBD5E1]"
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="bk-email" className="block text-[12px] font-semibold text-[#334155] mb-1">
                Correo de trabajo *
              </label>
              <input
                id="bk-email"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="nombre@tuinmobiliaria.mx"
                aria-invalid={attemptedSubmit && !hasValidEmail}
                className={`w-full h-10 px-3 rounded-lg border text-[13.5px] text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#1F3A5F] ${
                  attemptedSubmit && !hasValidEmail ? "border-[#DC2626] bg-[#FEF2F2]" : "border-[#CBD5E1]"
                }`}
              />
            </div>
            <div>
              <label htmlFor="bk-phone" className="block text-[12px] font-semibold text-[#334155] mb-1">
                Tu WhatsApp <span className="font-normal text-[#64748B]">(opcional)</span>
              </label>
              <input
                id="bk-phone"
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Ej. 52 55 1234 5678"
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] text-[13px] tabular-nums text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#1F3A5F]"
              />
            </div>
          </div>

          <div>
            <span className="block text-[12px] font-semibold text-[#334155] mb-1.5">
              ¿Con qué plan quieres empezar tu primera propiedad?
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Plan inicial">
              {PLAN_OPTIONS.map((plan) => {
                const selected = selectedPlan === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      selected
                        ? "bg-[#1F3A5F] border-[#1F3A5F] text-white"
                        : "bg-white border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="text-[13px] font-bold leading-snug">{plan.title}</div>
                    <div className={`text-[11.5px] mt-0.5 ${selected ? "text-white/85" : "text-[#64748B]"}`}>
                      {plan.detail}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[12.5px] text-[#14532D] leading-relaxed">
            <div className="font-semibold text-[#166534] mb-1">Mensaje listo para WhatsApp</div>
            <p className="m-0 text-[12px] tabular-nums text-[#1E293B]">{summaryText}</p>
          </div>

          {attemptedSubmit && !isFormValid && (
            <p
              role="alert"
              className="text-[12.5px] font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg m-0"
            >
              Completa tu nombre, inmobiliaria y un correo válido para enviar tus datos.
            </p>
          )}

          <div className="space-y-2.5 pt-1">
            {isFormValid ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWaLaunched(true)}
                className="w-full h-11 rounded-xl bg-[#008069] hover:bg-[#016B58] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Enviar por WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-90" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#008069] hover:bg-[#016B58] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Enviar por WhatsApp</span>
              </button>
            )}

            {waLaunched && (
              <p className="text-[12px] font-semibold text-[#166534] bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-2 rounded-lg m-0">
                Listo, abrimos WhatsApp con tu mensaje. También puedes copiarlo aquí abajo.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#CBD5E1] text-[12.5px] font-semibold text-[#1F3A5F] hover:bg-[#F8FAFC] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Datos copiados" : "Copiar datos de registro"}</span>
              </button>

              {safeUrl && (
                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1F3A5F] hover:underline"
                >
                  <span>Abrir registro directo</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
