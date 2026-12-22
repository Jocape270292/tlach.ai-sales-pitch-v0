export const DEFAULT_RENT = 24500;
export const PRO_CONTADO_PRICE = 4899;
export const IVA_RATE = 0.16;
export const KICKBACK_RATE_OWN = 0.1;
export const KICKBACK_RATE_REFERRED = 0.1;
export const DEMO_CHAPTER_ORDER = [2, 3, 4, 5, 6, 7] as const;

export interface ScenarioInput {
  monthlyRent: number;
  ownDealsPerYear: number;
  referredDealsPerYear: number;
}

export interface RentalScenario {
  monthlyRent: number;
  ownDealsPerYear: number;
  referredDealsPerYear: number;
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
  const monthlyRent = clampNumber(input.monthlyRent, 5000, 250000, DEFAULT_RENT);
  const ownDealsPerYear = clampNumber(input.ownDealsPerYear, 0, 500, 12);
  const referredDealsPerYear = clampNumber(input.referredDealsPerYear, 0, 500, 8);

  const depositTotal = monthlyRent;
  const depositInstallment = Math.round((monthlyRent / 3) * 100) / 100;
  const splitRentInstallment = Math.round((monthlyRent / 2) * 100) / 100;
  const ownerAdvanceSample = splitRentInstallment;
  const commissionTotal = monthlyRent;
  const commissionSigning = Math.round((monthlyRent / 2) * 100) / 100;
  const commissionDelivery = Math.round((monthlyRent - commissionSigning) * 100) / 100;

  const proNetOfIva = PRO_CONTADO_PRICE / (1 + IVA_RATE);
  const kickbackPerOwnDeal = Math.round(proNetOfIva * KICKBACK_RATE_OWN * 100) / 100;
  const kickbackPerReferredDeal = Math.round(proNetOfIva * KICKBACK_RATE_REFERRED * 100) / 100;

  const annualOwnKickback = Math.round(ownDealsPerYear * kickbackPerOwnDeal);
  const annualReferredKickback = Math.round(referredDealsPerYear * kickbackPerReferredDeal);
  const annualTotalKickback = annualOwnKickback + annualReferredKickback;
  const annualSigningAdvanceLiquidity = Math.round(ownDealsPerYear * commissionSigning);

  return {
    monthlyRent,
    ownDealsPerYear,
    referredDealsPerYear,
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

  const rentaRaw = params.get("renta");
  if (rentaRaw !== null && rentaRaw.trim() !== "") {
    const n = Number(rentaRaw.replace(/[^0-9.]/g, ""));
    if (Number.isFinite(n) && n > 0) out.monthlyRent = clampNumber(n, 5000, 250000, DEFAULT_RENT);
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
  agencyName?: string;
  propertyName?: string;
  monthlyRent?: number;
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

  const agency = (input.agencyName || "").trim();
  if (agency && agency !== "Tu inmobiliaria") {
    url.searchParams.set("inmobiliaria", agency.slice(0, 60));
  }

  const prop = (input.propertyName || "").trim();
  if (prop && prop !== "Ámsterdam 73") {
    url.searchParams.set("propiedad", prop.slice(0, 60));
  }

  if (input.monthlyRent !== undefined) {
    const rent = clampNumber(input.monthlyRent, 5000, 250000, DEFAULT_RENT);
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
