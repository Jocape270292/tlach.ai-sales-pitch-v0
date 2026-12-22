export const DEFAULT_RENT = 24500;
export type PaymentMonths = 1 | 3 | 6;
export const CHECK_PRICE = 1499.99;
export const PRO_PRICE_CAP = 15000;
export const PAYMENT_MONTHS = [1, 3, 6] as const;
export function roundMoney(value: number): number { return Math.round((value + Number.EPSILON) * 100) / 100; }
export function normalizePaymentMonths(value: unknown): PaymentMonths { return value === 3 || value === "3" ? 3 : value === 6 || value === "6" ? 6 : 1; }
export function quotePro(monthlyRent: number, months: PaymentMonths = 1) {
  if (!Number.isFinite(monthlyRent) || monthlyRent < 12000) return null;
  const base = monthlyRent < 20000 ? 4899 : monthlyRent < 30000 ? 5899 : monthlyRent < 40000 ? 6899 : monthlyRent <= 45000 ? 8499 : Math.min(PRO_PRICE_CAP, monthlyRent * .25);
  const net = roundMoney(Math.min(PRO_PRICE_CAP, base * (months === 3 ? 1.1 : months === 6 ? 1.2 : 1)));
  const gross = roundMoney(net * (1 + IVA_RATE));
  const installments = (total: number) => {
    const cents = Math.round(total * 100);
    const part = Math.floor(cents / months);
    return Array.from({ length: months }, (_, i) => (i === months - 1 ? cents - part * (months - 1) : part) / 100);
  };
  return {months, net, gross, payments: installments(gross), netPayments: installments(net)};
}
export function priceText(monthlyRent: number, months: PaymentMonths = 1): string {
  const q = quotePro(monthlyRent, months);
  if (!q) return "Precio por confirmar (renta menor a $12,000)";
  return months === 1 ? `${formatMxn(q.net, true)} + IVA de contado` : `${months} pagos de ${formatMxn(q.netPayments[0], true)} + IVA (total ${formatMxn(q.net, true)} + IVA; último pago ajustado por centavos)`;
}
export function fullPriceText(monthlyRent: number): string {
  return quotePro(monthlyRent) ? PAYMENT_MONTHS.map(m => priceText(monthlyRent,m)).join(" · ") : priceText(monthlyRent);
}
export const IVA_RATE = 0.16;
export const KICKBACK_RATE_OWN = 0.1;
export const KICKBACK_RATE_REFERRED = 0.1;
export const DEMO_CHAPTER_ORDER = [2, 3, 4, 5, 6, 7] as const;

export interface ScenarioInput {
  monthlyRent: number;
  ownDealsPerYear: number;
  referredDealsPerYear: number;
  proPaymentMonths?: PaymentMonths;
}

export interface RentalScenario {
  monthlyRent: number;
  ownDealsPerYear: number;
  referredDealsPerYear: number;
  proPaymentMonths: PaymentMonths;
  proQuote: ReturnType<typeof quotePro>;
  depositTotal: number;
  depositInstallment: number;
  splitRentInstallment: number;
  ownerAdvanceSample: number;
  commissionTotal: number;
  commissionSigning: number;
  commissionDelivery: number;
  kickbackPerOwnDeal: number;
  kickbackPerReferredDeal: number;
  annualOwnKickback: number;
  annualReferredKickback: number;
  annualTotalKickback: number;
  annualSigningAdvanceLiquidity: number;
}

export function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function calculateRentalScenario(input: ScenarioInput): RentalScenario {
  const monthlyRent = Number.isFinite(input.monthlyRent) ? roundMoney(Math.max(5000, Math.min(250000, input.monthlyRent))) : DEFAULT_RENT;
  const proPaymentMonths = normalizePaymentMonths(input.proPaymentMonths);
  const proQuote = quotePro(monthlyRent, proPaymentMonths);
  const ownDealsPerYear = clampNumber(input.ownDealsPerYear, 0, 500, 12);
  const referredDealsPerYear = clampNumber(input.referredDealsPerYear, 0, 500, 8);

  const depositTotal = monthlyRent;
  const depositInstallment = Math.round((monthlyRent / 3) * 100) / 100;
  const splitRentInstallment = Math.round((monthlyRent / 2) * 100) / 100;
  const ownerAdvanceSample = splitRentInstallment;
  const commissionTotal = monthlyRent;
  const commissionSigning = Math.round((monthlyRent / 2) * 100) / 100;
  const commissionDelivery = Math.round((monthlyRent - commissionSigning) * 100) / 100;

  const proNetOfIva = proQuote?.net ?? 0;
  const kickbackPerOwnDeal = Math.round(proNetOfIva * KICKBACK_RATE_OWN * 100) / 100;
  const kickbackPerReferredDeal = Math.round(proNetOfIva * KICKBACK_RATE_REFERRED * 100) / 100;

  const annualOwnKickback = roundMoney(ownDealsPerYear * kickbackPerOwnDeal);
  const annualReferredKickback = roundMoney(referredDealsPerYear * kickbackPerReferredDeal);
  const annualTotalKickback = roundMoney(annualOwnKickback + annualReferredKickback);
  const annualSigningAdvanceLiquidity = Math.round(ownDealsPerYear * commissionSigning);

  return {
    monthlyRent,
    ownDealsPerYear,
    referredDealsPerYear,
    proQuote,
    proPaymentMonths,
    depositTotal,
    depositInstallment,
    splitRentInstallment,
    ownerAdvanceSample,
    commissionTotal,
    commissionSigning,
    commissionDelivery,
    kickbackPerOwnDeal,
    kickbackPerReferredDeal,
    annualOwnKickback,
    annualReferredKickback,
    annualTotalKickback,
    annualSigningAdvanceLiquidity,
  };
}

export function formatMxn(value: number, forceDecimals = false): string {
  const safe = Number.isFinite(value) ? value : 0;
  const hasFraction = Math.abs(safe - Math.round(safe)) > 0.001;
  const decimals = forceDecimals || hasFraction ? 2 : 0;
  const fixed = safe.toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decPart !== undefined ? `$${withCommas}.${decPart}` : `$${withCommas}`;
}

export function sanitizeBookingUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (!parsed.hostname.includes(".")) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export interface DeckQueryParams {
  monthlyRent?: number;
  proPaymentMonths?: PaymentMonths;
  ownDealsPerYear?: number;
  referredDealsPerYear?: number;
  bookingUrl?: string;
  agencyName?: string;
  propertyName?: string;
  whatsappPhone?: string;
}

export function sanitizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 ? digits : "";
}

export function parseDeckQueryParams(search: string): DeckQueryParams {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const out: DeckQueryParams = {};
  if (params.has("plazos")) out.proPaymentMonths = normalizePaymentMonths(params.get("plazos"));

  const rentaRaw = params.get("renta");
  if (rentaRaw !== null && rentaRaw.trim() !== "") {
    const n = Number(rentaRaw.replace(/[^0-9.]/g, ""));
    if (Number.isFinite(n) && n > 0) out.monthlyRent = roundMoney(Math.max(5000, Math.min(250000,n)));
  }

  const propiasRaw = params.get("propias");
  if (propiasRaw !== null && propiasRaw.trim() !== "") {
    const n = Number(propiasRaw);
    if (Number.isFinite(n)) out.ownDealsPerYear = clampNumber(n, 0, 500, 12);
  }

  const referidasRaw = params.get("referidas");
  if (referidasRaw !== null && referidasRaw.trim() !== "") {
    const n = Number(referidasRaw);
    if (Number.isFinite(n)) out.referredDealsPerYear = clampNumber(n, 0, 500, 8);
  }

  const agendaRaw = params.get("agenda") || params.get("booking");
  if (agendaRaw) {
    const clean = sanitizeBookingUrl(agendaRaw);
    if (clean) out.bookingUrl = clean;
  }

  const agencyRaw = params.get("inmobiliaria");
  if (agencyRaw && agencyRaw.trim()) {
    out.agencyName = agencyRaw.trim().slice(0, 60);
  }

  const propRaw = params.get("propiedad");
  if (propRaw && propRaw.trim()) {
    out.propertyName = propRaw.trim().slice(0, 60);
  }

  const waRaw = params.get("whatsapp");
  if (waRaw && waRaw.trim()) {
    const digits = sanitizeWhatsAppDigits(waRaw);
    if (digits) out.whatsappPhone = digits;
  }

  return out;
}

export interface PersonalizedDemoUrlInput {
  operationFocus?: string;
  teamSize?: number;
  managedProperties?: number;
  monthlyRentalsOperated?: number;
  agencyName?: string;
  propertyName?: string;
  monthlyRent?: number;
  proPaymentMonths?: PaymentMonths;
  ownDealsPerYear?: number;
  referredDealsPerYear?: number;
  carteraCustomized?: boolean;
  bookingUrl?: string;
  whatsappPhone?: string;
}

export function buildPersonalizedDemoUrl(baseUrl: string, input: PersonalizedDemoUrlInput): string {
  const fallbackBase = "https://tlach.ai/";
  let url: URL;
  try {
    url = new URL(baseUrl || fallbackBase);
  } catch {
    url = new URL(fallbackBase);
  }
  url.search = "";
  if (input.operationFocus) url.searchParams.set("perfil", input.operationFocus);
  if (input.teamSize) url.searchParams.set("personas", String(input.teamSize));
  if (input.managedProperties) url.searchParams.set("cartera", String(input.managedProperties));
  if (input.monthlyRentalsOperated && input.operationFocus !== "administracion") url.searchParams.set("cierres", String(input.monthlyRentalsOperated));
  if (input.proPaymentMonths) url.searchParams.set("plazos", String(input.proPaymentMonths));

  const agency = (input.agencyName || "").trim();
  if (agency && agency !== "Tu inmobiliaria") {
    url.searchParams.set("inmobiliaria", agency.slice(0, 60));
  }

  const prop = (input.propertyName || "").trim();
  if (prop && prop !== "Ámsterdam 73") {
    url.searchParams.set("propiedad", prop.slice(0, 60));
  }

  if (input.monthlyRent !== undefined) {
    const rent = roundMoney(Math.max(5000, Math.min(250000,input.monthlyRent)));
    url.searchParams.set("renta", String(rent));
  }

  if (input.carteraCustomized) {
    if (input.ownDealsPerYear !== undefined) {
      url.searchParams.set("propias", String(clampNumber(input.ownDealsPerYear, 0, 500, 12)));
    }
    if (input.referredDealsPerYear !== undefined) {
      url.searchParams.set("referidas", String(clampNumber(input.referredDealsPerYear, 0, 500, 8)));
    }
  }

  const cleanBooking = input.bookingUrl ? sanitizeBookingUrl(input.bookingUrl) : null;
  if (cleanBooking) {
    url.searchParams.set("agenda", cleanBooking);
  }

  const cleanWa = input.whatsappPhone ? sanitizeWhatsAppDigits(input.whatsappPhone) : "";
  if (cleanWa) {
    url.searchParams.set("whatsapp", cleanWa);
  }

  return url.toString();
}

export function getNextChapterSlide(currentSlide: number, orderedSlides: readonly number[] = DEMO_CHAPTER_ORDER): number | null {
  const idx = orderedSlides.indexOf(currentSlide);
  if (idx === -1 || idx >= orderedSlides.length - 1) return null;
  return orderedSlides[idx + 1];
}
