import { calculateRentalScenario, clampNumber, roundMoney, DEFAULT_RENT, formatMxn, priceText, fullPriceText, normalizePaymentMonths, type PaymentMonths } from "./deckEconomics";
import { getTlachitoReply, type TlachitoAction } from "./tlachitoDemo";

export type ScrollSectionId = "hero" | "colocacion" | "cobrar" | "atender" | "preguntas";
export type VideoId = "colocacion" | "cobrar" | "atender" | "planes" | "financiamientos" | "alianza";
export type EvidenceKind = "check_pdf" | "receipt_pdf" | "leak_photo";

/**
 * Playable 5-state progression for the 45-second hands-on demo:
 * 0 = Intro (ready to start Daniela's onboarding & Check)
 * 1 = Check PDF delivered (ready to sign contract & unlock 50/50 commission)
 * 2 = Commission advanced 50/50 (ready to collect Month 1 rent)
 * 3 = Month 1 rent reconciled + Receipt PDF (ready to handle Month 2 leak photo)
 * 4 = Leak photo received (ready for 1-tap plumber visit approval)
 * 5 = Completed! Full rental operated -> Registrarme + free WhatsApp play
 */
export type PlayableStage = 0 | 1 | 2 | 3 | 4 | 5;
export type PitchSlideIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface PlayableStageMeta {
  stage: PlayableStage;
  stepIndex: number; // 1..4
  badge: string;
  headline: string;
  cue: string;
  ctaLabel: string;
}

export interface ChatAttachment {
  kind: EvidenceKind;
  title: string;
  subtitle: string;
  meta: string;
}

export interface DemoVideo {
  id: VideoId;
  slideNumber: number;
  shortTitle: string;
  title: string;
  summary: string;
  duration: string;
  src: string;
  vtt: string;
  section: ScrollSectionId | "cartera";
}

export const DEMO_VIDEOS: readonly DemoVideo[] = [
  {
    id: "colocacion",
    slideNumber: 2,
    shortTitle: "01. Colocación",
    title: "Del sí a las llaves: WhatsApp, Check, contrato, firma, NOM-151 y entrega",
    summary: "Cómo pasa un candidato de aceptado a llaves entregadas sin salir de WhatsApp.",
    duration: "0:44",
    src: "/assets/demos/demo-colocacion-v5.mp4",
    vtt: "/assets/demos/demo-colocacion-v5.vtt",
    section: "colocacion",
  },
  {
    id: "cobrar",
    slideNumber: 3,
    shortTitle: "02. Cobrar",
    title: "Cobranza conciliada: recordatorio, pago acreditado, saldo $0 y recibo",
    summary: "Seguimiento automático del mes, conciliación y comprobante por WhatsApp.",
    duration: "0:21",
    src: "/assets/demos/demo-cobrar-v5.mp4",
    vtt: "/assets/demos/demo-cobrar-v5.vtt",
    section: "cobrar",
  },
  {
    id: "atender",
    slideNumber: 4,
    shortTitle: "03. Atender",
    title: "Incidencias: reporte, cláusula del contrato, aprobación de visita y ficha",
    summary: "Clasificación según contrato y autorización de técnico en un toque.",
    duration: "0:21",
    src: "/assets/demos/demo-atender-v5.mp4",
    vtt: "/assets/demos/demo-atender-v5.vtt",
    section: "atender",
  },
  {
    id: "planes",
    slideNumber: 5,
    shortTitle: "04. Tu Renta vs. Pro",
    title: "Tu Renta vs. Tu Renta Pro: expediente vs. automatización",
    summary: "Qué incluye cada plan y cuándo conviene activar automatización completa.",
    duration: "0:24",
    src: "/assets/demos/demo-tu-renta-vs-pro-v5.mp4",
    vtt: "/assets/demos/demo-tu-renta-vs-pro-v5.vtt",
    section: "cartera",
  },
  {
    id: "financiamientos",
    slideNumber: 6,
    shortTitle: "05. Financiamientos",
    title: "Financiamientos opcionales para inquilino y propietario",
    summary: "Depósito en 3 cuotas, Renta Dividida y Anticipo sujetos a evaluación.",
    duration: "0:43",
    src: "/assets/demos/demo-financiamientos-v5.mp4",
    vtt: "/assets/demos/demo-financiamientos-v5.vtt",
    section: "cartera",
  },
  {
    id: "alianza",
    slideNumber: 7,
    shortTitle: "06. Precios y alianza",
    title: "Precios y alianza comercial: Adelanto 50/50, kickback 10% y línea futura",
    summary: "Liquidez sin costo con CLABE SPEI e ingresos recurrentes en Pro.",
    duration: "1:03",
    src: "/assets/demos/demo-precios-alianza-v5.mp4",
    vtt: "/assets/demos/demo-precios-alianza-v5.vtt",
    section: "cartera",
  },
] as const;

export const TOTAL_VIDEO_DURATION = "3:36";

export interface FaqMenuOption {
  id: string;
  label: string;
  prompt: string;
}

export const FAQ_MENU_OPTIONS: readonly FaqMenuOption[] = [
  {
    id: "faq-cartera",
    label: "¿Me quitan a mi propietario o cartera?",
    prompt: "¿tlach me quita a mi propietario o se queda con mi cartera?",
  },
  {
    id: "faq-adelanto",
    label: "¿Cómo funciona el Adelanto sin costo?",
    prompt: "¿Cómo funciona el adelanto de comisiones?",
  },
  {
    id: "faq-fianza",
    label: "¿Piden fianza, aval o póliza jurídica?",
    prompt: "¿Piden fianza, aval o póliza jurídica?",
  },
  {
    id: "faq-planes",
    label: "Tu Renta vs. Tu Renta Pro",
    prompt: "¿Cuál es la diferencia práctica entre Tu Renta y Tu Renta Pro?",
  },
  {
    id: "faq-kickback",
    label: "¿Cómo se calcula el 10% de kickback?",
    prompt: "¿Cuánto gano de kickback con Pro?",
  },
  {
    id: "faq-nom151",
    label: "¿Qué papel tiene la constancia NOM-151?",
    prompt: "¿Qué papel tiene la constancia NOM-151?",
  },
  {
    id: "faq-financiamientos",
    label: "¿Los financiamientos son automáticos?",
    prompt: "¿Los financiamientos opcionales se aprueban en automático?",
  },
] as const;

export const LIVE_OBJECTIONS: readonly FaqMenuOption[] = [
  {
    id: "obj-cartera",
    label: "¿Me quitan cartera?",
    prompt: "¿tlach me quita a mi propietario o se queda con mi cartera?",
  },
  {
    id: "obj-spei",
    label: "¿Y si quieren pagar directo?",
    prompt: "¿Es obligatorio pagar por CLABE SPEI o pueden pagar como sea?",
  },
  {
    id: "obj-adelanto",
    label: "¿Adelanto $0?",
    prompt: "¿Cómo funciona el adelanto de comisiones?",
  },
  {
    id: "obj-fianza",
    label: "¿Sin aval ni fianza?",
    prompt: "¿Piden fianza, aval o póliza jurídica?",
  },
  {
    id: "obj-planes",
    label: "Tu Renta vs. Pro",
    prompt: "¿Cuál es la diferencia práctica entre Tu Renta y Tu Renta Pro?",
  },
] as const;

export type AgencyPresetId = "boutique" | "lujo" | "cartera40" | "asesor";

export interface AgencyPreset {
  id: AgencyPresetId;
  label: string;
  shortLabel: string;
  summary: string;
  propertyName: string;
  monthlyRent: number;
  ownDealsPerYear: number;
  referredDealsPerYear: number;
}

export const AGENCY_PRESETS: readonly AgencyPreset[] = [
  {
    id: "boutique",
    label: "Boutique Residencial",
    shortLabel: "Boutique · $24.5k",
    summary: "Condesa · 12 propias + 8 referidas/año",
    propertyName: "Ámsterdam 73",
    monthlyRent: 24500,
    ownDealsPerYear: 12,
    referredDealsPerYear: 8,
  },
  {
    id: "lujo",
    label: "Agencia Lujo",
    shortLabel: "Lujo · $68k",
    summary: "Polanco · 10 propias + 6 referidas/año",
    propertyName: "Masaryk 114 · Polanco",
    monthlyRent: 68000,
    ownDealsPerYear: 10,
    referredDealsPerYear: 6,
  },
  {
    id: "cartera40",
    label: "Cartera 40+",
    shortLabel: "Cartera 40+ · $22k",
    summary: "Alto volumen · 42 propias + 15 referidas/año",
    propertyName: "Residencial Nápoles 210",
    monthlyRent: 22000,
    ownDealsPerYear: 42,
    referredDealsPerYear: 15,
  },
  {
    id: "asesor",
    label: "Asesor Independiente",
    shortLabel: "Independiente · $18k",
    summary: "Roma Norte · 6 propias + 4 referidas/año",
    propertyName: "Roma Norte 88",
    monthlyRent: 18000,
    ownDealsPerYear: 6,
    referredDealsPerYear: 4,
  },
] as const;

export type ActivationStepId = "register_whatsapp" | "upload_first_rental" | "domicile_and_advance";

export interface ActivationChecklistStep {
  id: ActivationStepId;
  stepNumber: string;
  timing: string;
  title: string;
  detail: string;
}

export const ACTIVATION_CHECKLIST_STEPS: readonly ActivationChecklistStep[] = [
  {
    id: "register_whatsapp",
    stepNumber: "01",
    timing: "2 min",
    title: "Registra tu inmobiliaria en WhatsApp",
    detail: "Nombre comercial, ciudad y cuenta CLABE para tus adelantos.",
  },
  {
    id: "upload_first_rental",
    stepNumber: "02",
    timing: "5 min",
    title: "Sube tu primera renta",
    detail: "Elige Tu Renta o Tu Renta Pro y lanza el Check.",
  },
  {
    id: "domicile_and_advance",
    stepNumber: "03",
    timing: "Al cierre",
    title: "Asigna CLABE SPEI y cobra 50/50",
    detail: "Con CLABE SPEI activas Adelanto 50/50 a $0. Sin productos, pagan como sea.",
  },
] as const;

export type OperationFocus = "colocacion" | "administracion" | "ambas";

export type OrgOperationProfileId =
  | "independiente"
  | "boutique"
  | "administradora"
  | "escala";

export interface OrgOperationProfile {
  id: OrgOperationProfileId;
  label: string;
  sizeTag: string;
  description: string;
  defaultFocus: OperationFocus;
  defaultMonthlyRentals: number;
  defaultPain: OperationPainId;
}

export const ORG_OPERATION_PROFILES: readonly OrgOperationProfile[] = [
  {
    id: "independiente",
    label: "Asesor independiente",
    sizeTag: "1 persona",
    description: "Cierres y rentas en directo.",
    defaultFocus: "ambas",
    defaultMonthlyRentals: 4,
    defaultPain: "liquidez",
  },
  {
    id: "boutique",
    label: "Inmobiliaria boutique",
    sizeTag: "2–6 asesores",
    description: "Colocación ágil y trato cercano.",
    defaultFocus: "colocacion",
    defaultMonthlyRentals: 10,
    defaultPain: "investigacion",
  },
  {
    id: "administradora",
    label: "Administradora / PM",
    sizeTag: "Cartera activa",
    description: "Cobranza, recibos e incidencias.",
    defaultFocus: "administracion",
    defaultMonthlyRentals: 35,
    defaultPain: "cobranza",
  },
  {
    id: "escala",
    label: "Organización de escala",
    sizeTag: "Alto volumen",
    description: "Varios equipos o edificios completos.",
    defaultFocus: "ambas",
    defaultMonthlyRentals: 80,
    defaultPain: "cobranza",
  },
] as const;

export type EconomicSegmentId = "popular" | "media" | "residencial" | "plus";

export interface EconomicSegment {
  id: EconomicSegmentId;
  label: string;
  rentRange: string;
  marketNote: string;
  sampleProperty: string;
  defaultRent: number;
}

export const ECONOMIC_SEGMENTS: readonly EconomicSegment[] = [
  {
    id: "popular",
    label: "Vivienda popular",
    rentRange: "< $12,000/mes",
    marketNote: "Alta rotación y control mensual.",
    sampleProperty: "Unidad Lindavista · Depto 4B",
    defaultRent: 9500,
  },
  {
    id: "media",
    label: "Vivienda media",
    rentRange: "$12k – $24k/mes",
    marketNote: "El volumen fuerte de ciudad.",
    sampleProperty: "Residencial Nápoles 210",
    defaultRent: 18500,
  },
  {
    id: "residencial",
    label: "Residencial",
    rentRange: "$24k – $50k/mes",
    marketNote: "Perfil verificado y trato puntual.",
    sampleProperty: "Ámsterdam 73 · Condesa",
    defaultRent: 28000,
  },
  {
    id: "plus",
    label: "Residencial Plus",
    rentRange: "> $50,000/mes",
    marketNote: "Ticket patrimonial sin fricción.",
    sampleProperty: "Masaryk 114 · Polanco",
    defaultRent: 68000,
  },
] as const;

export type OperationPainId = "investigacion" | "liquidez" | "cobranza" | "incidencias";

export interface OperationPainOption {
  id: OperationPainId;
  area: "Colocación" | "Administración";
  label: string;
  shortTag: string;
  description: string;
  targetSlide: PitchSlideIndex;
  ctaLabel: string;
}

export const OPERATION_PAINS: readonly OperationPainOption[] = [
  {
    id: "cobranza",
    area: "Administración",
    label: "Perseguir pagos y conciliar mes a mes",
    shortTag: "Cobranza y saldo $0",
    description: "Automatizar recordatorios, conciliación bancaria y recibo PDF mensual.",
    targetSlide: 3,
    ctaLabel: "Ver cobranza Mes 1",
  },
  {
    id: "incidencias",
    area: "Administración",
    label: "Atender fugas y técnicos en fin de semana",
    shortTag: "Incidencias con contrato",
    description: "Validar cláusulas del contrato y aprobar visitas sin triangular chats.",
    targetSlide: 4,
    ctaLabel: "Ver incidencia Mes 2",
  },
  {
    id: "investigacion",
    area: "Colocación",
    label: "Tardar días validando prospectos",
    shortTag: "Check en minutos",
    description: "Avales, escrituras y pólizas lentas que enfrían cierres buenos.",
    targetSlide: 1,
    ctaLabel: "Ver Check en minutos",
  },
  {
    id: "liquidez",
    area: "Colocación",
    label: "Cobrar lento mis comisiones de cierre",
    shortTag: "Adelanto 50/50 a $0",
    description: "Adelantar 50% a la firma y 50% con la primera renta sin costo.",
    targetSlide: 2,
    ctaLabel: "Ver Adelanto 50/50",
  },
] as const;

export interface ChatBubbleButton {
  label: string;
  kind:
    | "play_next"
    | "approve_visit"
    | "scroll_section"
    | "play_video"
    | "open_booking"
    | "open_faq_menu"
    | "scroll_cartera";
  nextStage?: PlayableStage;
  videoId?: VideoId;
  targetSection?: ScrollSectionId;
}

export type ChatContext = "case" | "operation" | "plans";
export type PlanPreviewMode = "basic" | "pro";
export interface ChatMessage {
  conversation?: ChatContext;
  operationSummary?: boolean;
  id: string;
  side: "in" | "out" | "divider";
  text: string;
  time: string;
  attachment?: ChatAttachment;
  cardTitle?: string;
  cardLines?: string[];
  menuKind?: "faq";
  primaryAction?: ChatBubbleButton;
  secondaryAction?: ChatBubbleButton;
  consumed?: boolean;
  visitApproved?: boolean;
}

export interface SceneBeat {
  conversation?: ChatContext;
  operationSummary?: boolean;
  delayMs: number;
  side: "in" | "out" | "divider";
  text: string;
  attachment?: ChatAttachment;
  cardTitle?: string;
  cardLines?: string[];
  menuKind?: "faq";
  primaryAction?: ChatBubbleButton;
  secondaryAction?: ChatBubbleButton;
  islandStatus?: string;
  stagePatch?: Partial<{
    playableStage: PlayableStage;
    placementStep: number;
    placementCompleted: boolean;
    checkUnlocked: boolean;
    paymentSettled: boolean;
    receiptUnlocked: boolean;
    incidentReported: boolean;
    leakUnlocked: boolean;
  }>;
}

export interface ImmersiveState {
  playableStage: PlayableStage;
  activeSection: ScrollSectionId;
  placementStep: number;
  placementCompleted: boolean;
  checkUnlocked: boolean;
  paymentSettled: boolean;
  receiptUnlocked: boolean;
  incidentReported: boolean;
  leakUnlocked: boolean;
  visitApproved: boolean;
  monthlyRent: number;
  ownDealsPerYear: number;
  referredDealsPerYear: number;
  proPaymentMonths?: PaymentMonths;
  carteraCustomized: boolean;
  agencyName: string;
  propertyName: string;
  primaryPain?: OperationPainId;
  orgProfileId?: OrgOperationProfileId;
  economicSegmentId?: EconomicSegmentId;
  operationFocus?: OperationFocus;
  teamSize?: number;
  managedProperties?: number;
  monthlyRentalsOperated?: number;
  bookingUrl: string;
  whatsappPhone: string;
  activeVideoId: VideoId;
  askedFaqIds: string[];
  islandStatus: string;
  messages: ChatMessage[];
  messageSeq: number;
}

// Reemplazar por el número comercial oficial de WhatsApp de tlach.ai (con lada, sin + ni espacios).
export const DEFAULT_BOOKING_WHATSAPP = "521XXXXXXXXXX";

export function slideToVideoId(slide?: number): VideoId {
  switch (slide) {
    case 2:
      return "colocacion";
    case 3:
      return "cobrar";
    case 4:
      return "atender";
    case 5:
      return "planes";
    case 6:
      return "financiamientos";
    case 7:
    default:
      return "alianza";
  }
}

export function mapTlachitoActionToBubble(act?: TlachitoAction): ChatBubbleButton | undefined {
  if (!act) return undefined;
  if (act.action === "approve_visit") {
    return { label: act.label, kind: "approve_visit" };
  }
  if (act.action === "play_demo") {
    return { label: act.label, kind: "play_video", videoId: slideToVideoId(act.slide) };
  }
  if (act.action === "open_calc") {
    return { label: "Abrir simulador de mi cartera", kind: "scroll_cartera" };
  }
  if (act.action === "open_booking") {
    return { label: act.label, kind: "open_booking" };
  }
  if (act.action === "open_faq") {
    return { label: "¿Qué quieres saber?", kind: "open_faq_menu" };
  }
  return undefined;
}

export function getPlayableStageMeta(state: ImmersiveState): PlayableStageMeta {
  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
  });
  const rTxt = formatMxn(sc.monthlyRent);
  const halfTxt = formatMxn(sc.commissionSigning);

  switch (state.playableStage) {
    case 0:
      return {
        stage: 0,
        stepIndex: 1,
        badge: "Paso 1 de 4 · Día 1",
        headline: `Daniela dijo «sí» a ${state.propertyName}.`,
        cue: "Validación de identidad, ingresos y referencias directo en WhatsApp, sin aval ni fianza y sin frenar el cierre.",
        ctaLabel: "Arrancar alta y Check →",
      };
    case 1:
      return {
        stage: 1,
        stepIndex: 2,
        badge: "Paso 2 de 4 · Firma y liquidez",
        headline: "Check verificado en WhatsApp. Listo para decisión del propietario.",
        cue: `Expediente verificable en minutos para que el propietario decida y tú adelantes ${rTxt} (${halfTxt} firma + ${halfTxt} primera renta) sin costo al domiciliar.`,
        ctaLabel: `Firmar y adelantar ${rTxt} →`,
      };
    case 2:
      return {
        stage: 2,
        stepIndex: 3,
        badge: "Paso 3 de 4 · Mes 1 · Día de cobro",
        headline: `Comisión de ${rTxt} adelantada en 50/50.`,
        cue: "Liquidez inmediata sin costo al domiciliar la renta, mientras cobranza y conciliación quedan automatizadas desde el primer mes.",
        ctaLabel: "Cobrar renta del Mes 1 →",
      };
    case 3:
      return {
        stage: 3,
        stepIndex: 4,
        badge: "Paso 4 de 4 · Mes 2 · Sábado 10:40 a. m.",
        headline: "Pago conciliado, saldo en $0 y recibo entregado.",
        cue: "Recordatorios automáticos, pago conciliado a la propiedad y comprobante entregado sin perseguir transferencias ni perder horas del equipo.",
        ctaLabel: "Ver reporte de fuga →",
      };
    case 4:
      return {
        stage: 4,
        stepIndex: 4,
        badge: "Último toque · Cláusula 9 detectada",
        headline: "Tlachito ya leyó el contrato: cubre arrendador.",
        cue: "Incidencia con evidencia y cobertura contractual validada al instante: tu equipo aprueba la visita en un toque sin triangulaciones.",
        ctaLabel: "Aprobar visita del plomero",
      };
    case 5:
    default:
      return {
        stage: 5,
        stepIndex: 4,
        badge: "Renta operada en 4 toques",
        headline: `${state.propertyName} cobrada, conciliada y atendida.`,
        cue: "Colocación, liquidez 50/50 sin costo, cobranza en $0 y mantenimiento bajo control — con el propietario y la cartera 100% tuyos.",
        ctaLabel: "Registrarme en tlach.ai →",
      };
  }
}

export interface InitialStateOverrides {
  proPaymentMonths?: PaymentMonths;
  monthlyRent?: number;
  ownDealsPerYear?: number;
  referredDealsPerYear?: number;
  agencyName?: string;
  propertyName?: string;
  bookingUrl?: string;
  whatsappPhone?: string;
  time?: string;
}

export function createInitialImmersiveState(overrides: InitialStateOverrides = {}): ImmersiveState {
  const monthlyRent = roundMoney(Math.max(5000,Math.min(250000,Number.isFinite(overrides.monthlyRent)?overrides.monthlyRent!:DEFAULT_RENT)));
  const ownDealsPerYear = clampNumber(overrides.ownDealsPerYear ?? 12, 0, 500, 12);
  const referredDealsPerYear = clampNumber(overrides.referredDealsPerYear ?? 8, 0, 500, 8);
  const propertyName = (overrides.propertyName || "Ámsterdam 73").trim() || "Ámsterdam 73";
  const rTxt = formatMxn(monthlyRent);
  const time = overrides.time || "10:00";

  return {
    playableStage: 0,
    activeSection: "hero",
    placementStep: 0,
    placementCompleted: false,
    checkUnlocked: false,
    paymentSettled: false,
    receiptUnlocked: false,
    incidentReported: false,
    leakUnlocked: false,
    visitApproved: false,
    monthlyRent,
    ownDealsPerYear,
    referredDealsPerYear,
    proPaymentMonths: normalizePaymentMonths(overrides.proPaymentMonths),
    carteraCustomized: false,
    agencyName: (overrides.agencyName || "Tu inmobiliaria").trim() || "Tu inmobiliaria",
    propertyName,
    bookingUrl: overrides.bookingUrl || "",
    whatsappPhone: overrides.whatsappPhone || "",
    activeVideoId: "colocacion",
    askedFaqIds: [],
    islandStatus: `Listo · ${propertyName}`,
    messageSeq: 2,
    messages: [
      {
        id: "msg-1",
        side: "divider",
        time,
        text: `DÍA 1 · 10:00 A. M. · ${propertyName.toUpperCase()}`,
      },
      {
        id: "msg-2",
        side: "in",
        time,
        text: `¡Hola! Soy Tlachito 👋\nDaniela aceptó ${propertyName} (${rTxt}/mes). Lista para iniciar alta y Check sin aval ni fianza.`,
        primaryAction: {
          label: "Arrancar alta y Check de Daniela →",
          kind: "play_next",
          nextStage: 1,
        },
        secondaryAction: {
          label: "¿Qué quieres saber? · Ver preguntas",
          kind: "open_faq_menu",
        },
      },
    ],
  };
}

/**
 * Generates snappy, playable-ad beats for each interactive move (1..4).
 */
export function buildPlayableMoveBeats(state: ImmersiveState, targetStage: 1 | 2 | 3 | 4): SceneBeat[] {
  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
  });
  const prop = state.propertyName;
  const slug = prop.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "") || "Amsterdam_73";
  const rTxt = formatMxn(sc.monthlyRent);
  const h1Txt = formatMxn(sc.commissionSigning);
  const h2Txt = formatMxn(sc.commissionDelivery);

  if (targetStage === 1) {
    return [
      {
        delayMs: 0,
        side: "out",
        text: `Tlachito, Daniela dijo que sí a ${prop} (${rTxt}/mes). Mándale liga y corre el Check.`,
        stagePatch: { placementStep: 1 },
      },
      {
        delayMs: 360,
        side: "in",
        text: "¡Listo! Subió todo desde su celular sin crear cuenta. Aquí está su Check con evidencia verificada para que el propietario decida (nunca aprobamos en automático):",
        attachment: {
          kind: "check_pdf",
          title: `Check_Daniela_Ruiz_${slug}.pdf`,
          subtitle: "PDF · 4 páginas · Evidencia verificada",
          meta: "INE · CURP · Ingresos 3.4× · Referencias",
        },
        primaryAction: {
          label: `Firmar y adelantar ${rTxt} (50/50) →`,
          kind: "play_next",
          nextStage: 2,
        },
        islandStatus: "Check verificado ✓",
        stagePatch: { playableStage: 1, placementStep: 2, checkUnlocked: true },
      },
    ];
  }

  if (targetStage === 2) {
    return [
      {
        delayMs: 0,
        side: "out",
        text: "El propietario aprobó el Check. Manda contrato a firma y domicilia la renta.",
        stagePatch: { placementStep: 3 },
      },
      {
        delayMs: 380,
        side: "in",
        text: "Contrato firmado por ambas partes desde el celular y entrega de llaves agendada. Al domiciliar la renta, adelantamos tu comisión sin costo:",
        cardTitle: `Comisión adelantada · ${rTxt} MXN`,
        cardLines: [
          `01 · A la firma (50%): ${h1Txt}`,
          `02 · Con la primera renta (50%): ${h2Txt}`,
          "$0 costo al domiciliar la renta · Sin cargo al inquilino",
        ],
        primaryAction: {
          label: "Cobrar renta del Mes 1 →",
          kind: "play_next",
          nextStage: 3,
        },
        islandStatus: `Comisión ${rTxt} ✓`,
        stagePatch: { playableStage: 2, placementStep: 5, placementCompleted: true, checkUnlocked: true },
      },
    ];
  }

  if (targetStage === 3) {
    return [
      {
        delayMs: 0,
        side: "divider",
        text: "MES 1 · DÍA DE COBRO",
      },
      {
        delayMs: 40,
        side: "out",
        text: `Cobra la renta del mes de Daniela en ${prop}.`,
      },
      {
        delayMs: 360,
        side: "in",
        text: `Envié recordatorio automático, Daniela respondió «Va, ahorita la pago» y concilié ${rTxt} MXN directo a ${prop}. Saldo en $0 y recibo entregado:`,
        attachment: {
          kind: "receipt_pdf",
          title: `Recibo_Renta_Mes1_${slug}.pdf`,
          subtitle: `Comprobante conciliado · ${rTxt} MXN`,
          meta: "Saldo del mes: $0 · Folio TL-2026-0173",
        },
        primaryAction: {
          label: "Ver alerta de sábado · Mes 2 →",
          kind: "play_next",
          nextStage: 4,
        },
        islandStatus: "Pago conciliado · Saldo $0",
        stagePatch: {
          playableStage: 3,
          placementStep: 5,
          placementCompleted: true,
          checkUnlocked: true,
          paymentSettled: true,
          receiptUnlocked: true,
        },
      },
    ];
  }

  // targetStage === 4: Month 2 Saturday incident with real under-sink leak photo
  return [
    {
      delayMs: 0,
      side: "divider",
      text: "MES 2 · SÁBADO 10:40 A. M.",
    },
    {
      delayMs: 280,
      side: "in",
      text: `Daniela reportó una fuga bajo el fregadero en ${prop} con esta foto. Revisé el contrato: esta reparación de plomería cubre arrendador.\n\n¿Autorizas agendar al plomero mañana a las 11:00 a. m.?`,
      attachment: {
        kind: "leak_photo",
        title: "Foto de evidencia · Fuga bajo el fregadero",
        subtitle: "Enviada por Daniela · Sábado 10:38 a. m.",
        meta: "Cláusula 9 · Plomería: cubre arrendador",
      },
      primaryAction: {
        label: "Aprobar visita del plomero",
        kind: "approve_visit",
      },
      islandStatus: "Esperando tu aprobación",
      stagePatch: {
        playableStage: 4,
        placementStep: 5,
        placementCompleted: true,
        checkUnlocked: true,
        paymentSettled: true,
        receiptUnlocked: true,
        incidentReported: true,
        leakUnlocked: true,
      },
    },
  ];
}

/**
 * Legacy helper retained for backwards compatibility with section-based tests.
 */
export function buildSectionBeats(state: ImmersiveState, section: ScrollSectionId): SceneBeat[] {
  if (section === "hero") return [];
  if (section === "colocacion") {
    return [...buildPlayableMoveBeats(state, 1), ...buildPlayableMoveBeats(state, 2)];
  }
  if (section === "cobrar") return buildPlayableMoveBeats(state, 3);
  if (section === "atender") return buildPlayableMoveBeats(state, 4);
  return [
    {
      delayMs: 0,
      side: "divider",
      text: "PREGUNTAS FRECUENTES EN VIVO",
    },
    {
      delayMs: 260,
      side: "in",
      text: "¿Tienes alguna duda sobre tu cartera, el Adelanto sin costo, fianzas o planes? Elige aquí abajo o escríbeme directo:",
      menuKind: "faq",
      islandStatus: "¿Qué quieres saber?",
    },
  ];
}

export function setActiveSectionState(state: ImmersiveState, section: ScrollSectionId): ImmersiveState {
  if (state.activeSection === section) return state;
  return {
    ...state,
    activeSection: section,
  };
}

export function consumePlayableButtonsState(state: ImmersiveState): ImmersiveState {
  return {
    ...state,
    messages: state.messages.map((m) =>
      m.primaryAction?.kind === "play_next" && !m.consumed ? { ...m, consumed: true } : m
    ),
  };
}

export function applySceneBeatState(state: ImmersiveState, beat: SceneBeat, time = "10:15"): ImmersiveState {
  const nextSeq = state.messageSeq + 1;
  return {
    ...state,
    playableStage: beat.stagePatch?.playableStage ?? state.playableStage,
    placementStep: beat.stagePatch?.placementStep ?? state.placementStep,
    placementCompleted: beat.stagePatch?.placementCompleted ?? state.placementCompleted,
    checkUnlocked: beat.stagePatch?.checkUnlocked ?? state.checkUnlocked,
    paymentSettled: beat.stagePatch?.paymentSettled ?? state.paymentSettled,
    receiptUnlocked: beat.stagePatch?.receiptUnlocked ?? state.receiptUnlocked,
    incidentReported: beat.stagePatch?.incidentReported ?? state.incidentReported,
    leakUnlocked: beat.stagePatch?.leakUnlocked ?? state.leakUnlocked,
    islandStatus: beat.islandStatus ?? state.islandStatus,
    messageSeq: nextSeq,
    messages: [
      ...state.messages,
      {
        id: `msg-${nextSeq}`,
        side: beat.side,
        time,
        text: beat.text,
        conversation: beat.conversation,
        operationSummary: beat.operationSummary,
        attachment: beat.attachment,
        cardTitle: beat.cardTitle,
        cardLines: beat.cardLines,
        menuKind: beat.menuKind,
        primaryAction: beat.primaryAction,
        secondaryAction: beat.secondaryAction,
      },
    ],
  };
}

export function appendFaqMenuState(
  state: ImmersiveState,
  heading = "Claro, ¿qué quieres saber?",
  time = "10:20",
  conversation: ChatContext = "case"
): ImmersiveState {
  const nextSeq = state.messageSeq + 1;
  return {
    ...state,
    islandStatus: "Preguntas frecuentes",
    messageSeq: nextSeq,
    messages: [
      ...state.messages,
      {
        id: `msg-${nextSeq}`,
        side: "in",
        time,
        text: heading,
        conversation,
        menuKind: "faq",
      },
    ],
  };
}

export function createOutgoingUserMessage(
  state: ImmersiveState,
  text: string,
  faqId?: string,
  time = "10:20",
  conversation: ChatContext = "case"
): ImmersiveState {
  const clean = text.trim();
  if (!clean) return state;
  const nextSeq = state.messageSeq + 1;
  const askedFaqIds = faqId && !state.askedFaqIds.includes(faqId) ? [...state.askedFaqIds, faqId] : state.askedFaqIds;
  return {
    ...state,
    askedFaqIds,
    messageSeq: nextSeq,
    messages: [
      ...state.messages,
      {
        id: `msg-${nextSeq}`,
        side: "out",
        time,
        text: clean,
        conversation,
      },
    ],
  };
}

export function applyTlachitoFreeTextState(
  state: ImmersiveState,
  userMessage: string,
  time = "10:20",
  conversation: ChatContext = "case"
): ImmersiveState {
  let reply = getTlachitoReply(userMessage, state.monthlyRent, state.proPaymentMonths, state.ownDealsPerYear, state.referredDealsPerYear);
  if (conversation === "operation" || conversation === "plans") {
    if (reply.topic === "atender") {
      reply = { ...reply, text: "En tu cartera, Tlachito registra incidencias, consulta el acuerdo de renta y coordina proveedores. Tú autorizas la visita; no he agendado nada.", cardTitle: "Incidencias de tu cartera", cardLines: ["Registro y seguimiento", "Proveedor y autorización"], action: {label:"Ver cómo funciona", action:"play_demo", slide:4,startSec:0} };
    } else if (reply.topic === "colocacion") {
      reply = {...reply, text: "Para una nueva renta de tu operación, se envía un enlace de Check al candidato; tú y el propietario revisan la evidencia y toman la decisión. Después se genera el contrato para firma.", cardTitle:"Colocación de tu propiedad", cardLines:["Enlace y documentos","Check, contrato y firma"], action:{label:"Ver el proceso", action:"play_demo",slide:2,startSec:0}};
    } else if (reply.topic === "cobrar" && /Ámsterdam|Daniela/.test(reply.text)) {
      reply = {...reply, text: "Cada renta puede conciliarse y confirmarse al acreditar un pago por SPEI. En tu cartera podrás dar seguimiento a los recibos y los saldos por propiedad; todavía no se ha registrado un pago real aquí.", cardTitle:"Cobros de tu cartera",cardLines:["Conciliación automática según el método de pago","Saldo y comprobante de cada renta"]};
    } else if (reply.text.includes("Ámsterdam 73")) {
      reply = {...reply,text:reply.text.replaceAll("Ámsterdam 73","tu operación")};
    }
  }
  if (conversation === "case") {
    const prop=personalizedProperty(state);
    const personalize=(value:string)=>value.replace(/Ámsterdam 73/g,prop);
    reply={...reply,text:personalize(reply.text),cardTitle:reply.cardTitle?personalize(reply.cardTitle):undefined,cardLines:reply.cardLines?.map(personalize)};
  }
  const nextSeq = state.messageSeq + 1;

  let placementStep = state.placementStep;
  let placementCompleted = state.placementCompleted;
  let checkUnlocked = state.checkUnlocked;
  let paymentSettled = state.paymentSettled;
  let receiptUnlocked = state.receiptUnlocked;
  let incidentReported = state.incidentReported;
  let leakUnlocked = state.leakUnlocked;
  let islandStatus = state.islandStatus;

  if (conversation === "case" && reply.topic === "colocacion") {
    placementStep = 5;
    placementCompleted = true;
    checkUnlocked = true;
    islandStatus = `Alta iniciada · ${formatMxn(state.monthlyRent)}`;
  } else if (conversation === "case" && reply.topic === "cobrar") {
    placementStep = 5;
    placementCompleted = true;
    paymentSettled = true;
    receiptUnlocked = true;
    islandStatus = "Pago acreditado · Saldo $0";
  } else if (conversation === "case" && reply.topic === "atender") {
    placementStep = 5;
    placementCompleted = true;
    incidentReported = true;
    leakUnlocked = true;
    islandStatus = "Esperando tu aprobación";
  } else if (reply.topic === "adelanto" || reply.topic === "kickbacks" || reply.topic === "planes" || reply.topic === "fianzas") {
    islandStatus = reply.cardTitle || "Simulador actualizado";
  }

  const primaryAction = reply.showFaqMenu ? undefined : mapTlachitoActionToBubble(reply.action);
  const secondaryAction: ChatBubbleButton | undefined = reply.showFaqMenu
    ? undefined
    : { label: "¿Qué más quieres saber? · Ver preguntas", kind: "open_faq_menu" };

  return {
    ...state,
    placementStep,
    placementCompleted,
    checkUnlocked,
    paymentSettled,
    receiptUnlocked,
    incidentReported,
    leakUnlocked,
    islandStatus,
    messageSeq: nextSeq,
    messages: [
      ...state.messages,
      {
        id: `msg-${nextSeq}`,
        side: "in",
        time,
        text: reply.text,
        conversation,
        cardTitle: reply.cardTitle,
        cardLines: reply.cardLines,
        menuKind: reply.showFaqMenu ? "faq" : undefined,
        primaryAction,
        secondaryAction,
      },
    ],
  };
}

export function approvePlumberVisitState(
  state: ImmersiveState,
  sourceMessageId?: string,
  time = "10:42"
): ImmersiveState {
  const outSeq = state.messageSeq + 1;
  const inSeq = state.messageSeq + 2;
  const rTxt = formatMxn(state.monthlyRent);
  const updatedMessages = state.messages.map((m) =>
    (sourceMessageId && m.id === sourceMessageId) || m.primaryAction?.kind === "approve_visit"
      ? { ...m, visitApproved: true, consumed: true }
      : m.primaryAction?.kind === "play_next"
        ? { ...m, consumed: true }
        : m
  );

  return {
    ...state,
    playableStage: 5,
    placementStep: 5,
    placementCompleted: true,
    checkUnlocked: true,
    paymentSettled: true,
    receiptUnlocked: true,
    incidentReported: true,
    leakUnlocked: true,
    visitApproved: true,
    islandStatus: "Renta operada ✓",
    messageSeq: inSeq,
    messages: [
      ...updatedMessages,
      {
        id: `msg-${outSeq}`,
        side: "out",
        time,
        text: "Aprobado, agenda al plomero para mañana a las 11:00 a. m.",
      },
      {
        id: `msg-${inSeq}`,
        side: "in",
        time,
        text: `Visita del plomero agendada para mañana a las 11:00 a. m. La ficha de ${state.propertyName} quedó en «Visita aprobada» y te aviso cuando quede resuelta.`,
        cardTitle: `Resumen · ${state.propertyName}`,
        cardLines: [
          ...(state.operationFocus === "administracion" ? [] : [`Renta de referencia: ${rTxt}/mes`]),
          "Renta Mes 1: conciliada · Saldo $0",
          "Fuga Mes 2: visita aprobada",
        ],
        primaryAction: {
          label: "Registrarme en tlach.ai →",
          kind: "open_booking",
        },
        secondaryAction: {
          label: "¿Qué quieres saber? · Preguntas",
          kind: "open_faq_menu",
        },
      },
    ],
  };
}

export function updateScenarioState(
  state: ImmersiveState,
  patch: Partial<{
    monthlyRent: number;
    ownDealsPerYear: number;
    referredDealsPerYear: number;
    proPaymentMonths: PaymentMonths;
    carteraCustomized: boolean;
    agencyName: string;
    propertyName: string;
  }>
): ImmersiveState {
  const monthlyRent =
    patch.monthlyRent !== undefined && Number.isFinite(patch.monthlyRent) ? roundMoney(Math.max(5000,Math.min(250000,patch.monthlyRent))) : state.monthlyRent;
  const ownDealsPerYear =
    patch.ownDealsPerYear !== undefined
      ? clampNumber(patch.ownDealsPerYear, 0, 500, state.ownDealsPerYear)
      : state.ownDealsPerYear;
  const referredDealsPerYear =
    patch.referredDealsPerYear !== undefined
      ? clampNumber(patch.referredDealsPerYear, 0, 500, state.referredDealsPerYear)
      : state.referredDealsPerYear;
  const carteraCustomized =
    patch.carteraCustomized !== undefined ? patch.carteraCustomized : state.carteraCustomized;
  const agencyName =
    patch.agencyName !== undefined ? patch.agencyName.trim() || "Tu inmobiliaria" : state.agencyName;
  const propertyName =
    patch.propertyName !== undefined ? patch.propertyName.trim() || "Ámsterdam 73" : state.propertyName;

  const rTxt = formatMxn(monthlyRent);
  const syncedMessages =
    state.playableStage === 0 && !state.messages.some(msg => msg.text?.startsWith("CASO REAL EN VIVO") || msg.text?.startsWith("TU RENTA ·"))
      ? state.messages.map((msg) => {
          if (msg.id === "msg-1") {
            return {
              ...msg,
              text: `DÍA 1 · 10:00 A. M. · ${propertyName.toUpperCase()}`,
            };
          }
          if (msg.id === "msg-2") {
            return {
              ...msg,
              text: `¡Hola! Soy Tlachito 👋\nDaniela aceptó ${propertyName} (${rTxt}/mes). Lista para iniciar alta y Check sin aval ni fianza.`,
            };
          }
          return msg;
        })
      : state.messages;

  const result: ImmersiveState = {
    ...state,
    monthlyRent,
    ownDealsPerYear,
    referredDealsPerYear,
    proPaymentMonths: patch.proPaymentMonths ?? state.proPaymentMonths,
    carteraCustomized,
    agencyName,
    propertyName,
    islandStatus: state.messages.some(msg=>msg.operationSummary) ? `Tu operación · ${rTxt}/mes` : state.islandStatus,
    messages: syncedMessages,
  };
  if (result.messages.some(msg=>msg.operationSummary)) {
    const summary = buildUserOperationSummaryBeat(result);
    result.messages = result.messages.map(msg => msg.operationSummary
      ? {...msg, text: summary.text, cardTitle: summary.cardTitle, cardLines: summary.cardLines}
      : msg);
  }
  return result;
}

export function applyAgencyPresetState(
  state: ImmersiveState,
  presetId: AgencyPresetId
): ImmersiveState {
  const preset = AGENCY_PRESETS.find((item) => item.id === presetId);
  if (!preset) return state;

  return updateScenarioState(state, {
    propertyName: preset.propertyName,
    monthlyRent: preset.monthlyRent,
    ownDealsPerYear: preset.ownDealsPerYear,
    referredDealsPerYear: preset.referredDealsPerYear,
    carteraCustomized: true,
  });
}

export interface OperationProfileInput {
  agencyName?: string;
  propertyName: string;
  monthlyRent: number;
  ownDealsPerYear?: number;
  referredDealsPerYear?: number;
  teamSize?: number;
  managedProperties?: number;
  monthlyRentalsOperated?: number;
  orgProfileId?: OrgOperationProfileId;
  economicSegmentId?: EconomicSegmentId;
  operationFocus?: OperationFocus;
  primaryPain: OperationPainId;
}

function buildTailoredWelcomeText(
  propertyName: string,
  monthlyRent: number,
  primaryPain: OperationPainId,
  operationFocus?: OperationFocus,
  monthlyRentalsOperated?: number
): string {
  const sc = calculateRentalScenario({
    monthlyRent,
    ownDealsPerYear: 12,
    referredDealsPerYear: 8,
  });
  const rTxt = formatMxn(sc.monthlyRent);
  const halfTxt = formatMxn(sc.commissionSigning);
  const volumeTag =
    monthlyRentalsOperated && monthlyRentalsOperated > 0
      ? ` · ${monthlyRentalsOperated} rentas/mes`
      : "";

  switch (primaryPain) {
    case "liquidez":
      return `¡Hola! Soy Tlachito 👋\nAdapté la demo a ${propertyName} (${rTxt}/mes${volumeTag}). Al cerrar y domiciliar, adelantas +${rTxt} (${halfTxt} firma + ${halfTxt} primera renta) a $0 costo. Arrancamos con el Check de Daniela.`;
    case "cobranza":
      return `¡Hola! Soy Tlachito 👋\nAdapté la demo a tu operación (${propertyName} · ${rTxt}/mes${volumeTag}). Verás cómo domiciliamos y conciliamos cada mes hasta saldo $0 con recibo PDF automático${
        operationFocus === "administracion" ? " para toda tu cartera" : ""
      }.`;
    case "incidencias":
      return `¡Hola! Soy Tlachito 👋\nAdapté la demo a tu operación (${propertyName} · ${rTxt}/mes${volumeTag}). Verás cómo resolvemos una fuga en sábado leyendo el contrato antes de molestar a tu equipo.`;
    case "investigacion":
    default:
      return `¡Hola! Soy Tlachito 👋\nDaniela aceptó ${propertyName} (${rTxt}/mes${volumeTag}). Lista para iniciar alta y Check en minutos sin aval ni fianza para que el propietario decida hoy.`;
  }
}

export function applyOperationProfileState(
  state: ImmersiveState,
  profile: OperationProfileInput
): ImmersiveState {
  const monthlyOps =
    profile.monthlyRentalsOperated !== undefined
      ? profile.monthlyRentalsOperated
      : undefined;

  const derivedOwnDeals =
    profile.ownDealsPerYear !== undefined
      ? profile.ownDealsPerYear
      : monthlyOps !== undefined
        ? profile.operationFocus === "administracion"
          ? 0
          : clampNumber(monthlyOps * 12, 0, 500, 12)
        : state.ownDealsPerYear;

  const derivedReferredDeals =
    profile.referredDealsPerYear !== undefined ? profile.referredDealsPerYear : 0;

  const updated = updateScenarioState(state, {
    agencyName: profile.agencyName,
    propertyName: profile.propertyName,
    monthlyRent: profile.monthlyRent,
    ownDealsPerYear: derivedOwnDeals,
    referredDealsPerYear: derivedReferredDeals,
    carteraCustomized: true,
  });

  const welcomeText = buildTailoredWelcomeText(
    updated.propertyName,
    updated.monthlyRent,
    profile.primaryPain,
    profile.operationFocus,
    monthlyOps
  );

  const messages =
    updated.playableStage === 0
      ? updated.messages.map((msg) =>
          msg.id === "msg-2"
            ? {
                ...msg,
                text: welcomeText,
              }
            : msg
        )
      : updated.messages;

  return {
    ...updated,
    primaryPain: profile.primaryPain,
    orgProfileId: profile.orgProfileId ?? state.orgProfileId,
    economicSegmentId: profile.economicSegmentId ?? state.economicSegmentId,
    operationFocus: profile.operationFocus ?? state.operationFocus,
    teamSize:profile.teamSize, managedProperties:profile.managedProperties,
    monthlyRentalsOperated: monthlyOps ?? state.monthlyRentalsOperated,
    messages,
  };
}

export interface WhatsAppBookingPayload {
  contactName: string;
  agencyName: string;
  email?: string;
  propertyName: string;
  selectedPlan?: string;
  phone?: string;
  monthlyRent: number;
  ownDealsPerYear: number;
  referredDealsPerYear: number;
  carteraCustomized?: boolean;
}

export function buildWhatsAppBookingMessage(payload: WhatsAppBookingPayload): string {
  const sc = calculateRentalScenario({
    monthlyRent: payload.monthlyRent,
    ownDealsPerYear: payload.ownDealsPerYear,
    referredDealsPerYear: payload.referredDealsPerYear,
  });
  const name = payload.contactName.trim() || "equipo";
  const agency = payload.agencyName.trim() || "mi inmobiliaria";
  const emailPart = payload.email?.trim() ? `, ${payload.email.trim()}` : "";
  const prop = payload.propertyName.trim() || "1 propiedad real";
  const plan = payload.selectedPlan?.trim() || "Tu Renta";
  const carteraPart = payload.carteraCustomized
    ? ` · ${sc.ownDealsPerYear} rentas propias/año · ${sc.referredDealsPerYear} referidas/año`
    : "";

  return `Hola equipo tlach.ai, quiero registrar mi inmobiliaria ${agency} (contacto: ${name}${emailPart}) en ${plan}. Primera propiedad de referencia: ${prop} (renta ${formatMxn(
    sc.monthlyRent
  )}/mes${carteraPart} · adelanto ${formatMxn(
    sc.commissionSigning
  )} firma + ${formatMxn(sc.commissionDelivery)} primera renta).`;
}

export function buildWhatsAppBookingUrl(payload: WhatsAppBookingPayload): string {
  const text = buildWhatsAppBookingMessage(payload);
  const digits = (payload.phone || "").replace(/\D/g, "");
  const encoded = encodeURIComponent(text);
  const destination = digits.length >= 10 && digits.length <= 15 ? digits : DEFAULT_BOOKING_WHATSAPP;
  return `https://wa.me/${destination}?text=${encoded}`;
}

export interface PersonalizedSharePayload {
  agencyName: string;
  propertyName: string;
  monthlyRent: number;
  demoUrl: string;
}

export function buildPersonalizedShareWhatsAppMessage(payload: PersonalizedSharePayload): string {
  const agency = payload.agencyName.trim();
  const agencyClause = agency && agency !== "Tu inmobiliaria" ? ` para ${agency}` : "";
  const prop = payload.propertyName.trim() || "Ámsterdam 73";
  const rTxt = formatMxn(clampNumber(payload.monthlyRent, 5000, 250000, DEFAULT_RENT));
  return `Hola, te comparto la demo interactiva de tlach.ai${agencyClause} con el ejemplo de ${prop} (${rTxt}/mes): ${payload.demoUrl}`;
}

export function buildPersonalizedShareWhatsAppUrl(payload: PersonalizedSharePayload): string {
  const text = buildPersonalizedShareWhatsAppMessage(payload);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export const CASE_STUDY_PROPERTY = "Ámsterdam 73";
export const CASE_STUDY_RENT = 24500;

export interface OperationChapter {
  slide: PitchSlideIndex;
  videoId: VideoId;
  code: string;
  label: string;
  kicker: string;
  headline: string;
  painToday: string;
  solutionTlach: string;
  isFocus?: boolean;
}

export interface ProblemTodayCard {
  id: string;
  metricText: string;
  metricUnit: string;
  animateNumber?: number;
  animatePrefix?: string;
  animateSuffix?: string;
  animateCurrency?: boolean;
  meterRatio: number; // 0.55..0.95 visual urgency bar
  title: string;
  detail: string;
}

export interface ProblemTodayContrast {
  before: string;
  after: string;
  note: string;
}

export interface ProblemTodayContent {
  headline: string;
  subtitle: string;
  cards: readonly [ProblemTodayCard, ProblemTodayCard, ProblemTodayCard];
  contrast: readonly [ProblemTodayContrast, ProblemTodayContrast, ProblemTodayContrast];
  empathyLine: string;
  ctaLabel: string;
}

export interface ProblemTodayContext {
  monthlyRent?: number;
  teamSize?: number;
  managedProperties?: number;
  monthlyRentalsOperated?: number;
}

export function getProblemTodayContent(
  focus?: OperationFocus,
  context?: ProblemTodayContext
): ProblemTodayContent {
  const rent = roundMoney(Math.max(5000,Math.min(250000,Number.isFinite(context?.monthlyRent)?context!.monthlyRent!:DEFAULT_RENT)));
  const rentTxt = formatMxn(rent);

  if (focus === "colocacion") {
    const monthlyClosings = context?.monthlyRentalsOperated ?? 6;
    const monthlyCommissions = rent * monthlyClosings;
    const paperworkHours = Math.max(4, Math.round(monthlyClosings * 6));

    return {
      headline: "El candidato ya dijo que sí. ¿Qué falta para cerrar?",
      subtitle: `${monthlyClosings} cierres al mes · Renta promedio: ${rentTxt}`,
      cards: [
        {
          id: "coloc-time",
          metricText: "5–12 días",
          metricUnit: "por cierre (ejemplo)",
          meterRatio: 0.88,
          title: "Cada día cuenta para cerrar",
          detail: `Mientras esperas documentos y firmas, otra propiedad puede ganarte al cliente.`,
        },
        {
          id: "coloc-cash",
          metricText: formatMxn(monthlyCommissions),
          metricUnit: "/mes en comisiones estimadas",
          animateNumber: monthlyCommissions,
          animateCurrency: true,
          meterRatio: 0.94,
          title: "Ya trabajaste. Todavía no cobras.",
          detail: `Ejemplo con una mensualidad de comisión por cierre.`,
        },
        {
          id: "coloc-hours",
          metricText: `~${paperworkHours} h`,
          metricUnit: "/mes en trámites (estimación)",
          animateNumber: paperworkHours,
          animatePrefix: "~",
          animateSuffix: " h",
          meterRatio: 0.76,
          title: "Tiempo que podrías usar para cerrar otra renta",
          detail: `Identificaciones, comprobantes y contratos repartidos entre chats.`,
        },
      ],
      contrast: [
        { before: "5–12 días", after: "Check y firma", note: "" },
        { before: "Cobrar al final", after: "50% al firmar", note: "Sujeto a evaluación." },
        { before: "Papeles a ojo", after: "Expediente digital", note: "" },
      ],
      empathyLine: "No es falta de empuje: es que hoy cierras persiguiendo avales y papeles a mano.",
      ctaLabel: "Así lo resolvemos en WhatsApp →",
    };
  }

  if (focus === "administracion") {
    const monthlyPortfolio = context?.managedProperties ?? context?.monthlyRentalsOperated ?? 25;
    const monthlyVolume = rent * monthlyPortfolio;
    const adminHours = Math.max(3, Math.round(monthlyPortfolio * 0.7));
    const fullDays = Math.floor(adminHours / 8);
    const daysCopy =
      fullDays >= 2
        ? `Más de ${fullDays} días completos al mes`
        : fullDays === 1
          ? "Más de 1 día laboral completo al mes"
          : `${adminHours} horas cada mes`;

    return {
      headline: "Ya pagaron la renta. ¿Por qué sigues buscando la captura?",
      subtitle: `${monthlyPortfolio} propiedades · Renta promedio: ${rentTxt}`,
      cards: [
        {
          id: "admin-volume",
          metricText: formatMxn(monthlyVolume),
          metricUnit: "/mes en rentas",
          animateNumber: monthlyVolume,
          animateCurrency: true,
          meterRatio: 0.94,
          title: "Un pago, otro mensaje",
          detail: "Rentas que tienes que identificar, conciliar y confirmar cada mes.",
        },
        {
          id: "admin-hours",
          metricText: `~${adminHours} h`,
          metricUnit: "/mes conciliando (estimación)",
          animateNumber: adminHours,
          animatePrefix: "~",
          animateSuffix: " h",
          meterRatio: 0.84,
          title: "Horas que no puedes dedicar a crecer",
          detail: `Banco, Excel y recibos: el mismo trabajo todos los meses.`,
        },
        {
          id: "admin-leaks",
          metricText: "2–4 h",
          metricUnit: "por incidencia (ejemplo)",
          meterRatio: 0.72,
          title: "Tu celular no descansa",
          detail: "Una fuga y tres personas esperando tu respuesta.",
        },
      ],
      contrast: [
        { before: "Pedir capturas", after: "Conciliación automática", note: "" },
        { before: "Recibos a mano", after: "Recibos automáticos", note: "" },
        { before: "Triangular fugas", after: "Atención coordinada", note: "" },
      ],
      empathyLine: "No es falta de orden: es que hoy toda la cartera cae directo en tu celular personal.",
      ctaLabel: "Así lo resolvemos en WhatsApp →",
    };
  }

  const monthlyOps = context?.monthlyRentalsOperated ?? 10;
  const portfolio=context?.managedProperties??monthlyOps;
  const monthlyVolume = rent * portfolio;
  const adminHours = Math.max(4, Math.round(portfolio * 0.7));

  return {
    headline: "Tu negocio crece. Tus pendientes también.",
    subtitle: `Cierres al mes: ${monthlyOps} · Propiedades administradas: ${portfolio} · Renta promedio: ${rentTxt}.`,
    cards: [
      {
        id: "ambas-close",
        metricText: "5–12 días",
        metricUnit: "por cierre (ejemplo)",
        meterRatio: 0.86,
        title: "Tu siguiente comisión está esperando",
        detail: `Mientras esperas documentos y firmas, otra propiedad puede ganarte al cliente.`,
      },
      {
        id: "ambas-volume",
        metricText: formatMxn(monthlyVolume),
        metricUnit: `/ mes · ~${adminHours} h`,
        animateNumber: monthlyVolume,
        animateCurrency: true,
        meterRatio: 0.94,
        title: "Cada renta te deja más trabajo",
        detail: `Capturas, conciliación y recibos, una propiedad a la vez.`,
      },
      {
        id: "ambas-weekend",
        metricText: "24/7",
        metricUnit: "en tu WhatsApp",
        meterRatio: 0.78,
        title: "Tu celular no descansa",
        detail: "Mientras atiendes una fuga, alguien espera cerrar una renta.",
      },
    ],
    contrast: [
      { before: "5–12 días", after: "Check y firma", note: "" },
      { before: "Cobrar al final", after: "50% al firmar", note: "Sujeto a evaluación." },
      { before: "Capturas a mano", after: "Conciliación automática", note: "" },
    ],
    empathyLine: "No es falta de ganas: es que hoy cierras y administras sin respaldo ni piloto automático.",
    ctaLabel: "Así lo resolvemos en WhatsApp →",
  };
}

/**
 * Tailored chronological narrative:
 * Always opens on 01 Hoy (empathy & real-world daily pain for the chosen focus),
 * then transitions cleanly into the exact product acts relevant to that broker.
 */
export function getOperationChapters(focus?: OperationFocus): readonly OperationChapter[] {
  const isAdmin = focus === "administracion";
  const isColoc = focus === "colocacion";
  const problem = getProblemTodayContent(focus);

  const hoyAct: OperationChapter = {
    slide: 0,
    videoId: isAdmin ? "cobrar" : "colocacion",
    code: "01",
    label: "Hoy",
    kicker: problem.subtitle,
    headline: problem.headline,
    painToday: problem.empathyLine,
    solutionTlach: problem.ctaLabel,
    isFocus: true,
  };

  const colocacionAct: OperationChapter = {
    slide: 1,
    videoId: "colocacion",
    code: "02",
    label: "Colocación",
    kicker: "Check, contrato y entrega de llaves por WhatsApp.",
    headline: "Del sí a las llaves, sin perseguir documentos.",
    painToday: "Días pidiendo aval y firmas que enfrían el cierre.",
    solutionTlach: "Check, contrato y entrega de llaves por WhatsApp.",
    isFocus: isColoc || focus === "ambas",
  };

  const cobrarAct: OperationChapter = {
    slide: 3,
    videoId: "cobrar",
    code: "03",
    label: "Cobrar",
    kicker: "Llega el Mes 1 · Cuenta SPEI si quieren productos, o como ya cobran hoy.",
    headline: "Cobra sin perseguir comprobantes.",
    painToday: "Pedir capturas por WhatsApp y revisar transferencias una por una.",
    solutionTlach: "Cuenta SPEI (Stripe) si quieren productos, o pago libre como ya cobran.",
    isFocus: isAdmin || focus === "ambas",
  };

  const atenderAct: OperationChapter = {
    slide: 4,
    videoId: "atender",
    code: "04",
    label: "Atender",
    kicker: "Mes 2 · Sábado 10:40 a. m. · Tlachito revisa el contrato y agenda con tu visto bueno.",
    headline: "Una fuga en sábado. No tienes que resolverla tú solo.",
    painToday: "Buscar el contrato y triangular chats en fin de semana.",
    solutionTlach: "Tlachito revisa el contrato y agenda al plomero con tu OK.",
    isFocus: isAdmin || focus === "ambas",
  };

  const financiamientosAct: OperationChapter = {
    slide: 5,
    videoId: "financiamientos",
    code: "05",
    label: "Financiamientos",
    kicker: "Opcional · Depósito en 3 pagos, Renta Dividida y Anticipo al propietario.",
    headline: "Que el depósito no detenga tu próximo cierre.",
    painToday: "Se caen cierres por el depósito o falta de flujo.",
    solutionTlach: "Depósito en 3 pagos, Renta Dividida y Anticipo al dueño.",
    isFocus: isColoc,
  };

  const planesAct: OperationChapter = {
    slide: 2, videoId: "planes", code: "05", label: "Tu Renta vs Pro",
    kicker: "Misma renta, distintos niveles de automatización.",
    headline: "Tu Renta organiza. Pro automatiza.",
    painToday: "Tener toda la información en un lugar no elimina el trabajo repetitivo.",
    solutionTlach: "Tu Renta centraliza el expediente. Tu Renta Pro añade automatización.",
    isFocus: true,
  };

  const polizaAct: OperationChapter = {
    slide: 7, videoId: "planes", code: "06", label: "Mercado",
    kicker: "Compara alcances y precios para la misma renta.",
    headline: "¿Qué pagas y qué resuelve cada opción?",
    painToday: "El respaldo legal no sustituye la operación diaria.",
    solutionTlach: "Expediente, cobros y seguimiento de la renta.",
  };

  const operacionAct: OperationChapter = {
    slide: 6,
    videoId: "alianza",
    code: "06",
    label: "Tu operación",
    kicker: "Precios y beneficios para tu operación.",
    headline: "Cada renta puede abrir la puerta a la siguiente.",
    painToday: "Esperas semanas por comisiones y pagas software fijo.",
    solutionTlach: "Precios por renta, cashback en saldo y comisión por referidos.",
    isFocus: true,
  };

  const ordered = isColoc
    ? [hoyAct, colocacionAct, planesAct, polizaAct, financiamientosAct, operacionAct]
    : isAdmin
      ? [hoyAct, cobrarAct, atenderAct, planesAct, polizaAct, operacionAct]
      : [hoyAct, colocacionAct, cobrarAct, atenderAct, planesAct, polizaAct, financiamientosAct, operacionAct];

  return ordered.map((chapter, idx) => ({
    ...chapter,
    code: `0${idx + 1}`,
  }));
}

/** The same profile determines both chapter navigation and the video library. */
export function getProfileVideos(focus?: OperationFocus): readonly VideoId[] {
  if(focus==="colocacion") return ["colocacion","planes","financiamientos"];
  if(focus==="administracion") return ["cobrar","atender","planes"];
  return ["colocacion","cobrar","atender","planes","financiamientos"];
}

export function getInitialChapterSlide(_focus?: OperationFocus): PitchSlideIndex {
  return 0;
}

export interface VideoSyncBeat extends SceneBeat {
  id: string;
  atSec: number;
  markerLabel: string;
}

/**
 * Timestamped WhatsApp beats strictly homologated with the real v5 videos (Ámsterdam 73 · $24,500/mes)
 * for Acts 01-04, and personalized to the prospect's real numbers on Act 05 (alianza / planes).
 */
export function buildVideoSyncedBeats(state: ImmersiveState, videoId: VideoId): VideoSyncBeat[] {
  const caseSc = calculateRentalScenario({
    monthlyRent: CASE_STUDY_RENT,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
  });
  const userSc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
  });

  const caseRent = formatMxn(CASE_STUDY_RENT); // $24,500
  const userRent = formatMxn(userSc.monthlyRent);
  const userHalf = formatMxn(userSc.commissionSigning);

  if (videoId === "colocacion") {
    return [
      {
        id: "sync-col-1",
        atSec: 0.4,
        markerLabel: "Alta",
        delayMs: 0,
        side: "out",
        text: `Tlachito, Daniela dijo que sí a ${CASE_STUDY_PROPERTY} (${caseRent}/mes). Mándale liga y corre el Check.`,
        islandStatus: "Enviando liga a Daniela…",
        stagePatch: { placementStep: 1 },
      },
      {
        id: "sync-col-2",
        atSec: 5.8,
        markerLabel: "Liga",
        delayMs: 0,
        side: "in",
        text: `¡Listo! Daniela ya recibió su liga por WhatsApp para subir INE, comprobantes y referencias desde su celular sin crear cuenta.`,
        islandStatus: "Daniela subiendo docs",
      },
      {
        id: "sync-col-3",
        atSec: 11.2,
        markerLabel: "Check PDF",
        delayMs: 0,
        side: "in",
        text: `Documentos completos. Aquí está el Check con evidencia verificada para que el propietario decida (nunca aprobamos en automático):`,
        attachment: {
          kind: "check_pdf",
          title: "Check_Daniela_Ruiz_Amsterdam_73.pdf",
          subtitle: "PDF · 4 páginas · Evidencia verificada",
          meta: "INE · CURP · Ingresos 3.4× · Referencias",
        },
        islandStatus: "Check verificado ✓",
        stagePatch: { playableStage: 1, placementStep: 2, checkUnlocked: true },
      },
      {
        id: "sync-col-4",
        atSec: 23.5,
        markerLabel: "Firma + NOM-151",
        delayMs: 0,
        side: "in",
        text: `Contrato por ${caseRent}/mes firmado por propietario y Daniela desde el celular, con constancia NOM-151 para comprobar integridad.`,
        islandStatus: "Contrato firmado + NOM-151 ✓",
        stagePatch: { placementStep: 4 },
      },
      {
        id: "sync-col-5",
        atSec: 34.0,
        markerLabel: "Llaves",
        delayMs: 0,
        side: "in",
        text: `Daniela eligió horario de entrega. Al completar la entrega de llaves, ${CASE_STUDY_PROPERTY} queda activa en la misma ficha.`,
        islandStatus: `Activa · ${CASE_STUDY_PROPERTY}`,
        stagePatch: { playableStage: 2, placementStep: 5, placementCompleted: true, checkUnlocked: true },
      },
    ];
  }

  if (videoId === "cobrar") {
    return [
      {
        id: "sync-cob-1",
        atSec: 0.4,
        markerLabel: "Su CLABE",
        delayMs: 0,
        side: "divider",
        text: "MES 1 · ÁMSTERDAM 73 · DÍA DE COBRO",
      },
      {
        id: "sync-cob-2",
        atSec: 0.8,
        markerLabel: "Recordatorio SPEI",
        delayMs: 0,
        side: "in",
        text: `Envié recordatorio a Daniela por WhatsApp con la CLABE SPEI exclusiva de ${CASE_STUDY_PROPERTY} (${caseRent} MXN). La guarda una vez en su banco y transfiere igual que siempre.`,
        islandStatus: "CLABE SPEI enviada",
      },
      {
        id: "sync-cob-3",
        atSec: 6.2,
        markerLabel: "SPEI enviado",
        delayMs: 0,
        side: "out",
        text: `Daniela transfirió ${caseRent} MXN por SPEI desde su banco. Sin capturas de pantalla.`,
        islandStatus: "Confirmando SPEI…",
      },
      {
        id: "sync-cob-4",
        atSec: 10.2,
        markerLabel: "Saldo $0 + Recibo",
        delayMs: 0,
        side: "in",
        text: `¡SPEI acreditado en la CLABE de ${CASE_STUDY_PROPERTY}! Saldo en $0, recibo enviado por WhatsApp y productos activos (Adelanto 50/50 y financiamientos):`,
        attachment: {
          kind: "receipt_pdf",
          title: "Recibo_Renta_Mes1_Amsterdam_73.pdf",
          subtitle: `SPEI acreditado · ${caseRent} MXN`,
          meta: "Saldo del mes: $0 · CLABE Stripe SPEI",
        },
        islandStatus: "SPEI acreditado · Saldo $0",
        stagePatch: {
          playableStage: 3,
          placementStep: 5,
          placementCompleted: true,
          checkUnlocked: true,
          paymentSettled: true,
          receiptUnlocked: true,
        },
      },
    ];
  }

  if (videoId === "atender") {
    return [
      {
        id: "sync-ate-1",
        atSec: 0.4,
        markerLabel: "Reporte fuga",
        delayMs: 0,
        side: "divider",
        text: "MES 2 · SÁBADO 10:40 A. M. · ÁMSTERDAM 73",
      },
      {
        id: "sync-ate-2",
        atSec: 0.9,
        markerLabel: "Foto evidencia",
        delayMs: 0,
        side: "in",
        text: `Daniela reportó una fuga bajo el fregadero en ${CASE_STUDY_PROPERTY} por WhatsApp con foto de evidencia:`,
        attachment: {
          kind: "leak_photo",
          title: "Foto de evidencia · Fuga bajo el fregadero",
          subtitle: "Enviada por Daniela · Sábado 10:38 a. m.",
          meta: "Cláusula 9 · Plomería: cubre arrendador",
        },
        islandStatus: "Revisando contrato…",
        stagePatch: {
          playableStage: 4,
          incidentReported: true,
          leakUnlocked: true,
        },
      },
      {
        id: "sync-ate-3",
        atSec: 5.2,
        markerLabel: "Cláusula 9 · Aprobar",
        delayMs: 0,
        side: "in",
        text: `Revisé el contrato de ${CASE_STUDY_PROPERTY}: plomería corresponde al propietario (Cláusula 9). Propongo plomero mañana 11:00 a. m. ¿Autorizas?`,
        primaryAction: {
          label: "Aprobar visita del plomero",
          kind: "approve_visit",
        },
        islandStatus: "Esperando tu aprobación",
        stagePatch: {
          playableStage: 4,
          incidentReported: true,
          leakUnlocked: true,
        },
      },
    ];
  }

  if (videoId === "financiamientos") {
    return [
      {
        id: "sync-fin-1",
        atSec: 0.5,
        markerLabel: "Caso $24,500",
        delayMs: 0,
        side: "out",
        text: `¿Qué financiamientos opcionales aplican sobre ${CASE_STUDY_PROPERTY} (${caseRent}/mes)?`,
        islandStatus: "Financiamientos · $24,500",
      },
      {
        id: "sync-fin-2",
        atSec: 9.5,
        markerLabel: "Depósito 3×",
        delayMs: 0,
        side: "in",
        text: `Para Daniela: Depósito financiado divide los ${caseRent} en 3 cuotas (~${formatMxn(
          caseSc.depositInstallment,
          true
        )}/cuota) con Check aprobado.`,
        islandStatus: "Depósito en 3 cuotas",
      },
      {
        id: "sync-fin-3",
        atSec: 16.5,
        markerLabel: "Renta Dividida",
        delayMs: 0,
        side: "in",
        text: `Renta Dividida permite pagar en 2 cuotas quincenales de ${formatMxn(
          caseSc.splitRentInstallment
        )} para facilitar el cierre o el mes a mes.`,
        islandStatus: "Renta Dividida 2×",
      },
      {
        id: "sync-fin-4",
        atSec: 28.6,
        markerLabel: "Anticipo dueño",
        delayMs: 0,
        side: "in",
        text: `Para el propietario: Anticipo de Rentas evalúa desde ${formatMxn(
          caseSc.ownerAdvanceSample
        )} sobre su flujo verificado (sujeto a evaluación; nunca automático).`,
        islandStatus: "Sujeto a evaluación",
      },
    ];
  }

  if (videoId === "alianza") {
    return [
      {
        id: "sync-ali-1",
        atSec: 0.5,
        markerLabel: "Kickback 10%",
        delayMs: 0,
        side: "in",
        text: `Tu Renta Pro: ${priceText(userSc.monthlyRent,userSc.proPaymentMonths)}. 10% de cashback en saldo por Pro propia y 10% de comisión por referido externo tras dos mensualidades de renta pagadas.`,
        islandStatus: "10% propias + 10% referidas",
      },
      {
        id: "sync-ali-2",
        atSec: 32.5,
        markerLabel: "Adelanto 50/50",
        delayMs: 0,
        side: "in",
        text: `En tu segmento (${userRent}/mes), con Adelanto 50/50 recibes ${userHalf} a la firma + ${userHalf} con la primera renta a $0 costo al domiciliar la renta.`,
        cardTitle: `Tu adelanto por cierre · ${userRent}`,
        cardLines: [
          `01 · Firma (50%): ${userHalf}`,
          `02 · Primera renta (50%): ${userHalf}`,
          "$0 costo al domiciliar · Cartera 100% tuya",
        ],
        islandStatus: `Tu adelanto · ${userRent}`,
      },
    ];
  }

  // planes
  return [
    {
      id: "sync-pla-1",
      atSec: 0.5,
      markerLabel: "Tu Renta vs Pro",
      delayMs: 0,
      side: "in",
      text: `Tu Renta te da expediente y orden; Check individual $1,499.99 + IVA acreditable a Pro. Tu Renta Pro: ${fullPriceText(userSc.monthlyRent)}. Suma automatización y Tlachito ilimitado.`,
      islandStatus: "Tu Renta $0 vs Pro",
    },
  ];
}

export function personalizedProperty(state: Pick<ImmersiveState,"propertyName">): string {
 const property=state.propertyName.trim();
 return !property || /amsterdam|ámsterdam/i.test(property) || ECONOMIC_SEGMENTS.some(seg=>seg.sampleProperty===property) ? "Tu propiedad" : property;
}
export function buildPlanPreviewMessages(state: ImmersiveState,mode:PlanPreviewMode): ChatMessage[] {
 const rent=formatMxn(state.monthlyRent);
 const title=mode==="basic"?"TU RENTA":"TU RENTA PRO";
 const msg=(i:number,side:ChatMessage["side"],text:string,extra:Partial<ChatMessage>={}):ChatMessage=>({id:`plan-${mode}-${i}`,side,text,time:"09:41",conversation:"plans",...extra});
 if(state.operationFocus==="colocacion") return mode==="basic"?[
  msg(0,"divider",`${title} · RENTA ${rent}/MES`),
  msg(1,"out","¿Dónde puedo consultar el avance del cierre?"),
  msg(2,"in",`En el expediente de la renta de ${rent}: Check, contrato y firma. Tú das seguimiento a cada paso.`),
  msg(3,"out","Perfecto, todo queda en el mismo expediente.")
 ]:[
  msg(0,"divider",`${title} · RENTA ${rent}/MES`),
  msg(1,"in","Con Pro tienes Tlachito ilimitado para consultar el expediente y avisos automáticos durante el cierre."),
  msg(2,"in","Si el depósito es una barrera, puede solicitarse evaluación de financiamiento; no es aprobación automática.")
 ];
 return mode==="basic"?[
  msg(0,"divider",`${title} · RENTA ${rent}/MES`),
  msg(1,"out","Tlachito, ¿dónde veo el expediente y el estado de esta renta?"),
  msg(2,"in",`Aquí tienes la ficha de tu renta de ${rent}: Check, contrato, firma y registros de pago en un lugar.`,{cardTitle:"Expediente de la renta",cardLines:["Contrato y documentos","Historial de pagos","Tlachito: asistencia limitada"]}),
  msg(3,"out","Perfecto. Yo doy seguimiento al próximo pago y registro cuando se confirme.")
 ]:[
  msg(0,"divider",`${title} · RENTA ${rent}/MES`),
  msg(1,"in",`Programé el recordatorio del próximo pago por ${rent} para el inquilino.`),
  msg(2,"in",`Así, al acreditarse los ${rent} vía SPEI, se conciliará el pago y las partes recibirán su aviso y recibo automático.`,{cardTitle:"Seguimiento automático",cardLines:["Recordatorio programado","Conciliación al acreditarse el pago","Notificación y recibo automático"]}),
  msg(3,"out","Ya no tengo que pedir capturas ni cuadrar el pago a mano."),
  msg(4,"in","Y tienes Tlachito ilimitado para consultar y coordinar tu operación. Si necesitan financiamiento, pueden solicitar evaluación independiente.")
 ];
}

export function buildPersonalizedJourneyBeats(state: ImmersiveState, videoId: VideoId): VideoSyncBeat[] {
 const prop=personalizedProperty(state);
 const reference=prop==="Tu propiedad"?"esta propiedad":prop;
 const sc=calculateRentalScenario(state);
 const rent=formatMxn(sc.monthlyRent);
 const id=(label:string, n:number)=>`live-${videoId}-${n}`;
 const make=(n:number, label:string, side:SceneBeat["side"], text:string, extra:Partial<SceneBeat>={}):VideoSyncBeat=>({id:id(label,n),atSec:n*4, markerLabel:label,delayMs:0,side,text,...extra});
 if(videoId==="colocacion") return [
   make(0,"Candidato","out",`Tlachito, Sofía quiere rentar ${reference} por ${rent} al mes. ¿Le mandas la liga?`),
   make(1,"Documentos","in", "Le envié el enlace para cargar identificación, comprobantes y referencias desde su celular. Todo queda en el expediente.",{islandStatus:"Documentos en la propia ficha"}),
   make(2,"Check","in",`El Check reúne la evidencia para esta renta de ${rent}. El propietario toma la decisión; no aprobamos automáticamente.`,{attachment:{kind:"check_pdf",title:"Check_Candidata.pdf",subtitle:`Renta de referencia · ${rent}/mes`,meta:"Identidad · Ingresos · Referencias"},stagePatch:{checkUnlocked:true,placementStep:2}}),
   make(3,"Contrato y firma","in",`Con el visto bueno del propietario, el contrato de ${rent}/mes se envía a ambas partes para firma electrónica y conservación NOM-151.`,{islandStatus:"Contrato y firma"}),
   make(4,"Entrega","in",`La entrega de llaves queda programada. El contrato y los documentos de ${reference} quedan disponibles para administrarla.`,{islandStatus:"Renta lista para operar",stagePatch:{placementCompleted:true,placementStep:5}})
 ];
 if(videoId==="atender") return [
   make(0,"Reporte","in",`El inquilino de ${reference} reportó una fuga bajo el fregadero. La renta de esta propiedad es de ${rent}/mes.`,{attachment:{kind:"leak_photo",title:"Foto · Fuga bajo el fregadero",subtitle:"Vista del reporte de incidencia",meta:"Revisar responsable según contrato"},stagePatch:{incidentReported:true,leakUnlocked:true}}),
   make(1,"Contrato","in","Revisé el contrato del ejemplo: esta reparación de plomería corresponde al propietario. Te muestro la cláusula y la propuesta de visita.",{islandStatus:"Validando responsable"}),
   make(2,"Autorización","in","¿Autorizas la visita del técnico? Tú conservas el control y yo coordino con las partes.",{primaryAction:{label:"Aprobar visita del plomero",kind:"approve_visit"},islandStatus:"Esperando autorización",stagePatch:{incidentReported:true,leakUnlocked:true}}),
 ];
 if(videoId==="financiamientos") return [
   make(0,"Renta de referencia","out",`¿Qué opciones tendríamos para una renta de ${rent}/mes?`),
   make(1,"Depósito","in",`Si el depósito equivale a una mensualidad, serían 3 pagos de aproximadamente ${formatMxn(sc.depositInstallment,true)} de principal. Sujeto a evaluación y aprobación.`,{islandStatus:"Depósito · opción de 3 pagos"}),
   make(2,"Renta dividida","in",`Renta Dividida: dos pagos de ${formatMxn(sc.splitRentInstallment,true)} de principal. Se evalúa tras dos mensualidades pagadas; otros casos requieren revisión.`,{islandStatus:"Renta Dividida"}),
   make(3,"Anticipo","in",`Ejemplo de Anticipo de Rentas al propietario: ${formatMxn(sc.ownerAdvanceSample,true)} después de un pago verificado. Disponibilidad, topes y comisiones sujetos a evaluación; no es aprobación automática.`,{islandStatus:"Financiamiento opcional"})
 ];
 if(videoId==="planes" || videoId==="alianza") return buildVideoSyncedBeats(state,videoId).map((b,i)=>({...b,id:`live-${videoId}-${i}`,atSec:i*4}));
 return [];
}

/**
 * Generates the personalized Act 05 WhatsApp summary beat bridging from the Ámsterdam 73 case
 * into the prospect's exact operation profile, economic segment, rent, and monthly volume.
 */
export function buildUserOperationSummaryBeat(state: ImmersiveState): SceneBeat {
  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
  });
  const org = state.agencyName !== "Tu organización" && state.agencyName !== "Tu inmobiliaria" ? state.agencyName : state.orgProfileId ? ORG_OPERATION_PROFILES.find((o) => o.id === state.orgProfileId)?.label : "Tu organización";
  const seg = state.economicSegmentId
    ? ECONOMIC_SEGMENTS.find((s) => s.id === state.economicSegmentId)?.label
    : null;
  const monthlyOps = state.managedProperties ?? state.monthlyRentalsOperated ?? 12;
  const monthlyVol = sc.monthlyRent * monthlyOps;
  const rTxt = formatMxn(sc.monthlyRent);
  const halfTxt = formatMxn(sc.commissionSigning);

  const lines: string[] = [
    ...(state.operationFocus==="ambas" && state.managedProperties ? [`Cierres al mes: ${state.monthlyRentalsOperated} · Cartera: ${state.managedProperties} propiedades`] : []),
    `Renta promedio: ${rTxt}/mes${seg ? ` (${seg})` : ""}`,
  ];

  if (state.operationFocus === "administracion") {
    lines.push(`Cartera mensual conciliada (${monthlyOps} rentas): ${formatMxn(monthlyVol)}/mes`);
    lines.push(`Beneficios Pro estimados si se cobran: ${sc.proQuote ? formatMxn(sc.annualOwnKickback) + " en saldo + " + formatMxn(sc.annualReferredKickback) + " en referidos" : "precio por confirmar"}`);
  } else {
    lines.push(`Adelanto 50/50 por cierre: ${halfTxt} firma + ${halfTxt} primera renta ($0 costo)`);
    lines.push(`Beneficios Pro estimados si se cobran: ${sc.proQuote ? formatMxn(sc.annualOwnKickback) + " en saldo + " + formatMxn(sc.annualReferredKickback) + " en referidos" : "precio por confirmar"}`);
  }

  return {
    delayMs: 0,
    side: "in",
    conversation: "operation",
    operationSummary: true,
    text: `Esto es lo que tlach.ai puede hacer por tu operación. Ajustamos los números a ${state.agencyName === "Tu organización" || state.agencyName === "Tu inmobiliaria" ? "tu cartera" : state.agencyName}:`,
    cardTitle: `Proyección · ${org ?? state.agencyName}`,
    cardLines: lines,
    primaryAction: {
      label: "Activar mi primera renta",
      kind: "open_booking",
    },
    islandStatus: `Tu operación · ${rTxt}/mes`,
  };
}

export type CobrarInteractiveKey = "spei-step-0" | "spei-step-1" | "spei-step-2" | "pago-libre";

/**
 * Generates plain-Spanish WhatsApp beats for the interactive Act 02 Cobrar stage
 * (CLABE SPEI backed by Stripe vs. Pago libre when no financial products are needed).
 */
export function buildCobrarInteractiveBeats(eventKey: CobrarInteractiveKey, state?: ImmersiveState): SceneBeat[] {
  const caseRent = formatMxn(state?.monthlyRent ?? CASE_STUDY_RENT);
  const property = state ? personalizedProperty(state) : CASE_STUDY_PROPERTY;
  const propertyRef=property==="Tu propiedad"?"esta propiedad":property;
  const tenant=state ? (state.operationFocus === "administracion" ? "El inquilino" : "Sofía") : "Daniela";

  if (eventKey === "spei-step-0") {
    return [
      {
        delayMs: 0,
        side: "divider",
        text: `MES 1 · ${property.toUpperCase()} · DÍA DE COBRO`,
      },
      {
        delayMs: 0,
        side: "in",
        text: state ? `¡Hola! Te recuerdo el pago de renta de ${caseRent} MXN. Transfiere por SPEI desde tu banco a la CLABE asignada en tu expediente; no hace falta mandar captura.` : `¡Hola Daniela! Te recuerdo tu renta de ${propertyRef} (${caseRent} MXN). Transfiere por SPEI desde tu banco de siempre a la CLABE única de tu depa (0021 8090 1400 7324 51) — no hace falta mandar captura.`,
        islandStatus: "CLABE SPEI enviada",
      },
    ];
  }

  if (eventKey === "spei-step-1") {
    return [
      {
        delayMs: 0,
        side: "out",
        text: `${tenant} hizo su SPEI de ${caseRent} MXN desde su banco a la CLABE de ${propertyRef}.`,
        islandStatus: "Detectando SPEI…",
      },
    ];
  }

  if (eventKey === "spei-step-2") {
    return [
      {
        delayMs: 0,
        side: "in",
        text: `¡Listo! Se acreditó el SPEI de ${caseRent} MXN en la CLABE de ${propertyRef}. Saldo en $0, recibo entregado por WhatsApp y acceso a evaluación de financiamientos por separado:`,
        attachment: {
          kind: "receipt_pdf",
          title: state ? "Recibo_Renta_Mes1.pdf" : "Recibo_Renta_Mes1_Amsterdam_73.pdf",
          subtitle: `SPEI acreditado · ${caseRent} MXN`,
          meta: "Saldo del mes: $0 · CLABE Stripe SPEI",
        },
        islandStatus: "SPEI acreditado · Saldo $0",
        stagePatch: {
          playableStage: 3,
          placementStep: 5,
          placementCompleted: true,
          checkUnlocked: true,
          paymentSettled: true,
          receiptUnlocked: true,
        },
      },
    ];
  }

  return [
    {
      delayMs: 0,
      side: "in",
      text: `¿Tu propietario no quiere adelantos ni financiamientos en esta renta? Sin problema: el inquilino puede pagar directo como ya lo hacen hoy (transferencia al dueño, efectivo o como acuerden), y siguen usando WhatsApp para expediente e incidencias.`,
      cardTitle: "Pago libre vs. CLABE SPEI",
      cardLines: [
        "Con CLABE SPEI: evaluación de financiamientos y detección automática",
        "Sin productos: pagan como sea, sin ataduras",
      ],
      islandStatus: "Pago libre disponible",
    },
  ];
}


