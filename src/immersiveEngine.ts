import { calculateRentalScenario, clampNumber, DEFAULT_RENT, formatMxn } from "./deckEconomics";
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
    title: "Tu Renta ($0) vs. Tu Renta Pro ($4,899): expediente vs. automatización",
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
    summary: "Liquidez sin costo al domiciliar la renta e ingresos recurrentes en Pro.",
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

export interface ChatMessage {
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
  agencyName: string;
  propertyName: string;
  bookingUrl: string;
  activeVideoId: VideoId;
  askedFaqIds: string[];
  islandStatus: string;
  messages: ChatMessage[];
  messageSeq: number;
}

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
        cue: "Toca el botón verde en WhatsApp para mandarle la liga y generar su Check sin aval ni fianza.",
        ctaLabel: "Arrancar alta y Check →",
      };
    case 1:
      return {
        stage: 1,
        stepIndex: 2,
        badge: "Paso 2 de 4 · Firma y liquidez",
        headline: "Check verificado en WhatsApp. Ricardo aprueba.",
        cue: `Toca el PDF para revisar el Check, luego firma y adelanta ${rTxt} (${halfTxt} firma + ${halfTxt} llaves) sin costo.`,
        ctaLabel: `Firmar y adelantar ${rTxt} →`,
      };
    case 2:
      return {
        stage: 2,
        stepIndex: 3,
        badge: "Paso 3 de 4 · Mes 1 · Día de cobro",
        headline: `Comisión de ${rTxt} adelantada en 50/50.`,
        cue: "Llega el día 1 del mes. Toca en WhatsApp para cobrar y conciliar la renta sin llamadas incómodas.",
        ctaLabel: "Cobrar renta del Mes 1 →",
      };
    case 3:
      return {
        stage: 3,
        stepIndex: 4,
        badge: "Paso 4 de 4 · Mes 2 · Sábado 10:40 a. m.",
        headline: "Pago conciliado, saldo en $0 y recibo entregado.",
        cue: "Sábado por la mañana: entra una alerta de fuga con foto de Daniela. Mírala llegar en vivo.",
        ctaLabel: "Ver reporte de fuga →",
      };
    case 4:
      return {
        stage: 4,
        stepIndex: 4,
        badge: "Último toque · Cláusula 9 detectada",
        headline: "Tlachito ya leyó el contrato: cubre arrendador.",
        cue: "Toca la foto para ampliarla o aprueba la visita del plomero en un toque directo en WhatsApp.",
        ctaLabel: "Aprobar visita del plomero",
      };
    case 5:
    default:
      return {
        stage: 5,
        stepIndex: 4,
        badge: "Renta operada en 4 toques",
        headline: `${state.propertyName} cobrada, conciliada y atendida.`,
        cue: "Comisión adelantada sin costo, saldo en $0 y propietario 100% tuyo. Pregunta cualquier duda o regístrate.",
        ctaLabel: "Registrarme en tlach.ai →",
      };
  }
}

export interface InitialStateOverrides {
  monthlyRent?: number;
  ownDealsPerYear?: number;
  referredDealsPerYear?: number;
  agencyName?: string;
  propertyName?: string;
  bookingUrl?: string;
  time?: string;
}

export function createInitialImmersiveState(overrides: InitialStateOverrides = {}): ImmersiveState {
  const monthlyRent = clampNumber(overrides.monthlyRent ?? DEFAULT_RENT, 5000, 250000, DEFAULT_RENT);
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
    agencyName: (overrides.agencyName || "Tu inmobiliaria").trim() || "Tu inmobiliaria",
    propertyName,
    bookingUrl: overrides.bookingUrl || "",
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
        text: `¡Hola! Soy Tlachito 👋\nDaniela acaba de aceptar ${propertyName} (${rTxt}/mes).\n\nOpérala conmigo aquí en 4 toques rápidos y ve qué pasa en vivo.`,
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
        text: "¡Listo! Subió todo desde su celular sin crear cuenta. Aquí está su Check con evidencia verificada para que Ricardo decida (nunca aprobamos en automático):",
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
        text: "Ricardo aprobó el Check. Manda contrato a firma y domicilia la renta.",
        stagePatch: { placementStep: 3 },
      },
      {
        delayMs: 380,
        side: "in",
        text: `Firmaron ambos en celular, la constancia NOM-151 quedó como paso previsto y la entrega está agendada. Al domiciliar la renta, adelantamos tu comisión sin costo:`,
        cardTitle: `Comisión adelantada · ${rTxt} MXN`,
        cardLines: [
          `01 · A la firma (50%): ${h1Txt}`,
          `02 · A la entrega de llaves (50%): ${h2Txt}`,
          "$0 costo · El inquilino no paga el Adelanto",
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
      text: `Mariana, Daniela reportó una fuga bajo el fregadero en ${prop} con esta foto. Revisé el contrato: esta reparación de plomería cubre arrendador.\n\n¿Autorizas agendar al plomero mañana a las 11:00 a. m.?`,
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
  time = "10:20"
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
        menuKind: "faq",
      },
    ],
  };
}

export function createOutgoingUserMessage(
  state: ImmersiveState,
  text: string,
  faqId?: string,
  time = "10:20"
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
      },
    ],
  };
}

export function applyTlachitoFreeTextState(
  state: ImmersiveState,
  userMessage: string,
  time = "10:20"
): ImmersiveState {
  const reply = getTlachitoReply(userMessage, state.monthlyRent);
  const nextSeq = state.messageSeq + 1;

  let placementStep = state.placementStep;
  let placementCompleted = state.placementCompleted;
  let checkUnlocked = state.checkUnlocked;
  let paymentSettled = state.paymentSettled;
  let receiptUnlocked = state.receiptUnlocked;
  let incidentReported = state.incidentReported;
  let leakUnlocked = state.leakUnlocked;
  let islandStatus = state.islandStatus;

  if (reply.topic === "colocacion") {
    placementStep = 5;
    placementCompleted = true;
    checkUnlocked = true;
    islandStatus = `Alta iniciada · ${formatMxn(state.monthlyRent)}`;
  } else if (reply.topic === "cobrar") {
    placementStep = 5;
    placementCompleted = true;
    paymentSettled = true;
    receiptUnlocked = true;
    islandStatus = "Pago acreditado · Saldo $0";
  } else if (reply.topic === "atender") {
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
        text: `¡Confirmado! La ficha de ${state.propertyName} quedó en «Visita aprobada (por atender)» — recuerda que es aprobación de visita, no reparación concluida.\n\n¡Así de rápido acabas de operar una renta completa!`,
        cardTitle: `Resumen · ${state.propertyName}`,
        cardLines: [
          `Comisión adelantada: ${rTxt} ($0 costo)`,
          "Renta Mes 1: conciliada · Saldo $0",
          "Fuga Mes 2: visita aprobada (por atender)",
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
    agencyName: string;
    propertyName: string;
  }>
): ImmersiveState {
  const monthlyRent =
    patch.monthlyRent !== undefined ? clampNumber(patch.monthlyRent, 5000, 250000, state.monthlyRent) : state.monthlyRent;
  const ownDealsPerYear =
    patch.ownDealsPerYear !== undefined
      ? clampNumber(patch.ownDealsPerYear, 0, 500, state.ownDealsPerYear)
      : state.ownDealsPerYear;
  const referredDealsPerYear =
    patch.referredDealsPerYear !== undefined
      ? clampNumber(patch.referredDealsPerYear, 0, 500, state.referredDealsPerYear)
      : state.referredDealsPerYear;
  const agencyName =
    patch.agencyName !== undefined ? patch.agencyName.trim() || "Tu inmobiliaria" : state.agencyName;
  const propertyName =
    patch.propertyName !== undefined ? patch.propertyName.trim() || "Ámsterdam 73" : state.propertyName;

  return {
    ...state,
    monthlyRent,
    ownDealsPerYear,
    referredDealsPerYear,
    agencyName,
    propertyName,
    islandStatus: `Renta ${formatMxn(monthlyRent)}/mes`,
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
  const plan = payload.selectedPlan?.trim() || "Tu Renta ($0)";

  return `Hola equipo tlach.ai, quiero registrar mi inmobiliaria ${agency} (contacto: ${name}${emailPart}) en ${plan}. Primera propiedad de referencia: ${prop} (renta ${formatMxn(
    sc.monthlyRent
  )}/mes · ${sc.ownDealsPerYear} rentas propias/año · ${sc.referredDealsPerYear} referidas/año · adelanto ${formatMxn(
    sc.commissionSigning
  )} firma + ${formatMxn(sc.commissionDelivery)} entrega).`;
}

export function buildWhatsAppBookingUrl(payload: WhatsAppBookingPayload): string {
  const text = buildWhatsAppBookingMessage(payload);
  const digits = (payload.phone || "").replace(/\D/g, "");
  const encoded = encodeURIComponent(text);
  if (digits.length >= 10 && digits.length <= 15) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
