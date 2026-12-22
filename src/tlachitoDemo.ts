import { calculateRentalScenario, DEFAULT_RENT, formatMxn, priceText, fullPriceText, type PaymentMonths } from "./deckEconomics";

export type TlachitoTopicId =
  | "intro"
  | "colocacion"
  | "cobrar"
  | "atender"
  | "adelanto"
  | "kickbacks"
  | "fianzas"
  | "cartera"
  | "planes"
  | "nom151";

export type TlachitoPromptCategory = "faq" | "operacion" | "comisiones" | "fianzas";

export interface TlachitoPromptChip {
  label: string;
  prompt: string;
  category: TlachitoPromptCategory;
  hint?: string;
}

export const TLACHITO_QUICK_PROMPTS: readonly TlachitoPromptChip[] = [
  {
    label: "¿Cómo cobro mi comisión?",
    prompt: "¿Cómo funciona el adelanto de comisiones?",
    category: "comisiones",
    hint: "50% al firmar y 50% al entregar llaves ($0 costo con CLABE SPEI)",
  },
  {
    label: "¿Piden fianza o aval?",
    prompt: "¿Piden fianza, aval o póliza jurídica?",
    category: "fianzas",
    hint: "Check con evidencia vs. póliza jurídica y depósito en 3 cuotas",
  },
  {
    label: "¿Me quitan a mi propietario?",
    prompt: "¿tlach me quita a mi propietario o se queda con mi cartera?",
    category: "faq",
    hint: "Tu relación comercial sigue siendo 100% de tu inmobiliaria",
  },
  {
    label: "Tu Renta vs. Tu Renta Pro",
    prompt: "¿Cuál es la diferencia práctica entre Tu Renta y Tu Renta Pro?",
    category: "faq",
    hint: "Expediente vs. automatización Pro; precio según la renta",
  },
  {
    label: "Kickback 10% en Pro",
    prompt: "¿Cuánto gano de kickback por comisiones en Pro?",
    category: "comisiones",
    hint: "10% en saldo por cartera propia y 10% por referido externo",
  },
  {
    label: "Depósito en 3 cuotas",
    prompt: "¿Cómo funciona el depósito financiado?",
    category: "fianzas",
    hint: "Financiamientos opcionales con evaluación independiente",
  },
  {
    label: "¿Qué hace la NOM-151?",
    prompt: "¿Qué papel tiene la constancia NOM-151?",
    category: "faq",
    hint: "Conservación prevista del contrato firmado (distinta a la firma)",
  },
  {
    label: "Agrega a Daniela",
    prompt: "Agrega a Daniela a Ámsterdam 73",
    category: "operacion",
    hint: "Día 1: alta por WhatsApp, Check con evidencia y doble firma",
  },
  {
    label: "¿Ya pagó la renta?",
    prompt: "¿Ya pagó la renta de este mes?",
    category: "operacion",
    hint: "Mes 1: cobro conciliado, saldo $0 y recibo automático",
  },
  {
    label: "Reportó una fuga",
    prompt: "Daniela reportó una fuga bajo el fregadero",
    category: "operacion",
    hint: "Mes 2: revisión de contrato y aprobación en 1 toque",
  },
] as const;

export interface TlachitoAction {
  label: string;
  action: "approve_visit" | "open_calc" | "open_booking" | "open_faq" | "play_demo";
  slide?: number;
  startSec?: number;
}

export interface TlachitoReply {
  topic: TlachitoTopicId;
  text: string;
  cardTitle?: string;
  cardLines?: string[];
  action?: TlachitoAction;
  showFaqMenu?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SPANISH_FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "propiedad-cartera",
    question: "¿tlach me quita a mi propietario o se queda con mi cartera?",
    answer:
      "No. La relación comercial sigue siendo 100% de tu inmobiliaria. tlach opera como tu infraestructura operativa y financiera por WhatsApp para que cierres más rápido, cobres puntual y retengas mejor a propietarios e inquilinos.",
  },
  {
    id: "adelanto-costo",
    question: "¿Cómo funciona el Adelanto de Comisiones sin costo?",
    answer:
      "Sobre la comisión pactada (ejemplo Ámsterdam 73: $24,500 MXN), recibes 50% al firmar el contrato ($12,250) y 50% al entregar las llaves ($12,250). tlach adelanta tu comisión a $0 costo cuando la renta se cobra en la CLABE SPEI asignada (respaldada por Stripe); el inquilino no lo paga. Si no quieren productos financieros, pueden pagar como sea. Sujeto a evaluación crediticia, análisis de la renta y disponibilidad.",
  },
  {
    id: "tu-renta-vs-pro",
    question: "¿Cuál es la diferencia práctica entre Tu Renta y Tu Renta Pro?",
    answer:
      "Tu Renta organiza el expediente; Pro es un paquete anual con precio según el monto de renta, Tlachito ilimitado, notificaciones y conciliación automática. Para activar productos financieros la renta va por CLABE SPEI (Stripe); si no los necesitan, pueden pagar como sea.",
  },
  {
    id: "kickbacks",
    question: "¿Cómo se calcula el 10% de kickback por rentas propias y referidas?",
    answer:
      "10% del importe efectivamente cobrado sin IVA en saldo por cartera propia; 10% por referido externo tras dos rentas mensuales pagadas.",
  },
  {
    id: "check-garantia",
    question: "¿El Check aprueba al inquilino o garantiza el pago de la renta?",
    answer:
      "No. El Check reúne y verifica evidencia (identidad, CURP, ingresos y referencias) para que tu asesora y el propietario decidan con información real, pero nunca aprueba al inquilino en automático ni sustituye una garantía de pago.",
  },
  {
    id: "nom-151",
    question: "¿Qué papel tiene la constancia NOM-151?",
    answer:
      "La constancia de conservación NOM-151 es distinta a la firma electrónica: es el paso previsto para comprobar que el contrato firmado no fue alterado con el tiempo. En este demo se muestra como paso previsto y no se emite una constancia real.",
  },
  {
    id: "financiamientos",
    question: "¿Los financiamientos opcionales se aprueban en automático?",
    answer:
      "No. Depósito financiado (3 cuotas extra al alta con Check aprobado), Renta Dividida (2 pagos al mes tras 2 cobros o, en algunos casos, desde la primera renta del contrato junto con el depósito) y Anticipo de Rentas para propietario son opcionales, van aparte de los planes y siempre pasan por evaluación independiente.",
  },
] as const;

export const TLACHITO_RENT_PRESETS = [18000, 24500, 35000, 50000] as const;

export function getTlachitoReply(userMessage: string, monthlyRent = DEFAULT_RENT, proPaymentMonths: PaymentMonths = 1, ownDealsPerYear = 12, referredDealsPerYear = 8): TlachitoReply {
  const q = userMessage
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  const sc = calculateRentalScenario({ monthlyRent, ownDealsPerYear, referredDealsPerYear, proPaymentMonths });
  const rTxt = formatMxn(sc.monthlyRent);
  const halfTxt = formatMxn(sc.commissionSigning);
  const depCuotaTxt = formatMxn(sc.depositInstallment, sc.monthlyRent === DEFAULT_RENT);

  if (
    q.includes("quita") ||
    q.includes("cartera") ||
    (q.includes("propietario") && (q.includes("mio") || q.includes("queda") || q.includes("relacion") || q.includes("dueno")))
  ) {
    return {
      topic: "cartera",
      text: "No. La relación comercial sigue siendo 100% de tu inmobiliaria. tlach funciona como tu infraestructura operativa y financiera por WhatsApp para que cierres más rápido, cobres puntual y retengas mejor a propietarios e inquilinos.",
      cardTitle: "Tu cartera siempre es tuya",
      cardLines: [
        "Tu inmobiliaria conserva la relación con propietario e inquilino",
        "tlach opera expedientes, cobranza e incidencias bajo tu control",
        "Cero exclusividad obligatoria en toda tu cartera",
      ],
      action: { label: "Registrarme en tlach.ai →", action: "open_booking" },
    };
  }

  if (
    q.includes("fianza") ||
    q.includes("aval") ||
    q.includes("poliza") ||
    q.includes("garantia") ||
    q.includes("garantiza") ||
    q.includes("fiador") ||
    q.includes("no paga") ||
    q.includes("deja de pagar") ||
    q.includes("moros") ||
    q.includes("incumpl") ||
    (q.includes("check") && (q.includes("aprueba") || q.includes("pago") || q.includes("automatico")))
  ) {
    return {
      topic: "fianzas",
      text: `tlach no vende fianzas ni sustituye una póliza jurídica o garantía de pago. El Check reúne y verifica evidencia (identidad, CURP, ingresos y referencias — hasta 4 Checks del mismo cierre en Pro) para que tú y el propietario decidan con información real, nunca aprueba en automático; además, si al inquilino le falta efectivo para el depósito (${rTxt}), puede solicitar Depósito financiado en 3 cuotas de ~${depCuotaTxt} (sujeto a evaluación).`,
      cardTitle: "Fianzas, Check y depósito en garantía",
      cardLines: [
        "Check: aporta evidencia (no aprueba ni garantiza pago)",
        `Depósito financiado opcional: 3 cuotas de ~${depCuotaTxt}`,
        "Compatible con la póliza o respaldo que prefiera tu cliente",
      ],
      action: { label: "Ver financiamientos opcionales (0:43)", action: "play_demo", slide: 6, startSec: 0 },
    };
  }

  if (q.includes("nom") || q.includes("constancia") || q.includes("alterado") || q.includes("conservacion")) {
    return {
      topic: "nom151",
      text: "La constancia de conservación NOM-151 es distinta a la firma electrónica: es el paso previsto para comprobar que el contrato firmado no fue alterado con el tiempo. En este demo se muestra como paso previsto y no se emite una constancia real.",
      cardTitle: "Firma electrónica + NOM-151 prevista",
      cardLines: [
        "Doble firma en celular sin crear cuenta",
        "NOM-151: paso previsto para comprobar integridad del contrato",
        "Demo ilustrativo: no se emite constancia real aquí",
      ],
      action: { label: "Ver demo de colocación (0:44)", action: "play_demo", slide: 2, startSec: 0 },
    };
  }

  if (q.includes("fuga") || q.includes("plomero") || q.includes("incidencia") || q.includes("atender") || q.includes("mantenimiento")) {
    return {
      topic: "atender",
      text: "Registré el reporte de Daniela en Ámsterdam 73. Revisé el contrato: la reparación de plomería bajo fregadero corresponde al arrendador. ¿Autorizas que agende al plomero de confianza mañana a las 11:00 a. m.?",
      cardTitle: "Incidencia · Ámsterdam 73",
      cardLines: [
        "Regla en contrato: cubre arrendador",
        "Estado actual: Pendiente de tu aprobación",
      ],
      action: { label: "Aprobar visita del plomero", action: "approve_visit" },
    };
  }

  if (q.includes("kickback") || q.includes("cashback") || q.includes("gano") || q.includes("referid")) {
    return {
      topic: "kickbacks",
      text: `Con Tu Renta Pro: ${priceText(sc.monthlyRent,sc.proPaymentMonths)}. Recibes 10% sobre lo efectivamente cobrado sin IVA como saldo por cartera propia; 10% por referido externo tras dos mensualidades pagadas de renta. ${sc.proQuote ? "Si se cobran todas las Pro del ejemplo: " + formatMxn(sc.annualOwnKickback,true) + " en saldo y " + formatMxn(sc.annualReferredKickback,true) + " por referidos.": "Precio por confirmar."}`,
      cardTitle: `Tu Renta Pro · ${priceText(sc.monthlyRent,sc.proPaymentMonths)}`,
      cardLines: [
        `10% por Pro propia en saldo: ${sc.proQuote ? formatMxn(sc.kickbackPerOwnDeal,true) : "por confirmar"} por contrato cobrado`,
        `10% por referido externo: ${sc.proQuote ? formatMxn(sc.kickbackPerReferredDeal,true) : "por confirmar"} por contrato cobrado`,
      ],
      action: { label: "Abrir calculadora de cartera", action: "open_calc" },
    };
  }

  if (q.includes("deposito") || q.includes("dividida") || q.includes("anticipo") || q.includes("financia")) {
    return {
      topic: "fianzas",
      text: `No se aprueban en automático: van aparte de los planes y pasan por evaluación independiente. Con renta de ${rTxt}/mes: Depósito financiado (3 cuotas de ~${depCuotaTxt} con Check aprobado), Renta Dividida (2 × ${halfTxt}, tras 2 cobros o en algunos casos desde la primera renta del contrato junto con el depósito) y Anticipo al propietario (${halfTxt}).`,
      cardTitle: `Financiamientos opcionales · ${rTxt}`,
      cardLines: [
        `Depósito: 3 cuotas de ~${depCuotaTxt} (con Check aprobado)`,
        `Renta Dividida: 2 × ${halfTxt} · Anticipo: ${halfTxt}`,
        "Opcionales, aparte de los planes y sujetos a evaluación",
      ],
      action: { label: "Ver demo de financiamientos (0:43)", action: "play_demo", slide: 6, startSec: 0 },
    };
  }

  if (
    q.includes("spei") ||
    q.includes("clabe") ||
    q.includes("stripe") ||
    q.includes("como sea") ||
    q.includes("pago libre") ||
    q.includes("pagar directo") ||
    q.includes("obligatorio")
  ) {
    return {
      topic: "cobrar",
      text: "Para activar los productos financieros de renta (Adelanto 50/50 a $0, Depósito en 3 pagos, Renta Dividida y Anticipo al dueño), cada depa recibe una CLABE SPEI respaldada por Stripe: tu inquilino transfiere desde su banco de siempre sin mandar capturas. Si no quieren esos productos, pueden pagar como sea (directo al dueño, efectivo o lo que acuerden).",
      cardTitle: "CLABE SPEI (Stripe) vs. Pago libre",
      cardLines: [
        "Con CLABE SPEI: activa productos + detección automática y recibo PDF",
        "Sin productos: pueden pagar como ya lo hacen hoy, sin ataduras",
      ],
      action: { label: "Ver cómo funciona Cobrar", action: "play_demo", slide: 3, startSec: 0 },
    };
  }

  if (q.includes("adelanto") || q.includes("comision") || q.includes("domicili") || q.includes("liquidez")) {
    return {
      topic: "adelanto",
      text: `Sobre una renta de ${rTxt} MXN cobrada vía su CLABE SPEI en tlach (respaldada por Stripe), adelantamos tu comisión a $0 costo: cobras ${halfTxt} al firmar y ${halfTxt} con la primera renta (el inquilino no paga nada de esto). Si no necesitan adelantos ni financiamientos, pueden pagar como sea. La elegibilidad depende de evaluación. Pro: ${priceText(sc.monthlyRent,sc.proPaymentMonths)}.`,
      cardTitle: `Comisión adelantada sin costo · ${rTxt} MXN`,
      cardLines: [
        `01 · A la firma: ${halfTxt} (50%)`,
        `02 · Con la primera renta: ${halfTxt} (50%)`,
        "Requiere domiciliación y evaluación · Cashback y referido Pro se calculan por separado",
      ],
      action: { label: "Simular con otra renta", action: "open_calc" },
    };
  }

  if (!(/\bpro\b/.test(q) || q.includes("precio") || q.includes("plan") || q.includes("parcialidad")) && (q.includes("pago") || q.includes("cobro") || q.includes("recibo") || q.includes("saldo") || q.includes("cobrar"))) {
    return {
      topic: "cobrar",
      text: `Listo: Daniela ya transfirió por SPEI sus ${rTxt} MXN a la CLABE única de Ámsterdam 73 (respaldada por Stripe). El saldo quedó en $0 sin pedir capturas y ya le envié su recibo por WhatsApp. Si en otra renta no quieren productos financieros, pueden pagar como sea.`,
      cardTitle: "SPEI acreditado · Ámsterdam 73",
      cardLines: [
        `Monto recibido vía CLABE SPEI: ${rTxt} MXN`,
        "Saldo del mes: $0 · Recibo enviado por WhatsApp",
      ],
      action: { label: "Ver escena de Cobrar", action: "play_demo", slide: 3, startSec: 0 },
    };
  }

  if (
    q.includes("diferencia") ||
    q.includes("tu renta") ||
    q.includes("plan") ||
    q.includes("precio") ||
    q.includes("cuesta") ||
    /\bpro\b/.test(q)
  ) {
    return {
      topic: "planes",
      text: `Tu Renta ordena expediente, documentos e historial. Tu Renta Pro añade Tlachito ilimitado, notificaciones y conciliación automática: ${fullPriceText(sc.monthlyRent)}. El acceso a financiamientos con CLABE SPEI está sujeto a evaluación.`,
      cardTitle: "Tu Renta vs. Tu Renta Pro",
      cardLines: [
        "Tu Renta: orden, expediente e historial",
        `Pro: ${priceText(sc.monthlyRent,sc.proPaymentMonths)}`,
        "Check individual: $1,499.99 + IVA acreditable a Pro",
      ],
      action: { label: "Ver demo Tu Renta vs. Pro (0:24)", action: "play_demo", slide: 5, startSec: 0 },
    };
  }

  if (q.includes("agrega") || q.includes("daniela") || q.includes("check") || q.includes("firma") || q.includes("contrato") || q.includes("colocacion")) {
    return {
      topic: "colocacion",
      text: `¡Listo! Ya di de alta a Daniela en Ámsterdam 73 (${rTxt}/mes) y le envié la liga por WhatsApp para subir documentos y firmar desde su celular sin crear cuenta. En cuanto el Check reúna la evidencia te aviso para que Ricardo decida.`,
      cardTitle: "Alta iniciada · Ámsterdam 73",
      cardLines: [
        "Check con evidencia: liga enviada a Daniela",
        "Siguiente paso: doble firma + NOM-151 prevista",
      ],
      action: { label: "Ver demo de colocación (0:44)", action: "play_demo", slide: 2, startSec: 0 },
    };
  }

  if (
    q.includes("registr") ||
    q.includes("empezar") ||
    q.includes("cita") ||
    q.includes("agenda") ||
    q.includes("piloto") ||
    q.includes("prueba") ||
    q.includes("demo")
  ) {
    return {
      topic: "intro",
      text: `Puedes registrar tu inmobiliaria y activar tu primera propiedad. Tu Renta Pro: ${priceText(sc.monthlyRent,sc.proPaymentMonths)}.`,
      cardTitle: "Registro de inmobiliaria · tlach.ai",
      cardLines: ["Sin exclusividad en tu cartera", "Activa tu primera propiedad en WhatsApp"],
      action: { label: "Registrarme en tlach.ai →", action: "open_booking" },
    };
  }

  if (
    q.includes("faq") ||
    q.includes("pregunta") ||
    q.includes("duda") ||
    q.includes("menu") ||
    q.includes("ayuda") ||
    q.includes("opciones") ||
    q.includes("que quieres saber") ||
    q === "hola" ||
    q.startsWith("hola ")
  ) {
    return {
      topic: "intro",
      text: "¡Claro! ¿Qué quieres saber? Toca una pregunta o escríbeme directo:",
      showFaqMenu: true,
    };
  }

  return {
    topic: "intro",
    text: `Soy Tlachito, tu asistente de rentas en WhatsApp. ¿Qué quieres saber? Elige un tema aquí abajo o pregúntame sobre Ámsterdam 73 (${rTxt}/mes):`,
    showFaqMenu: true,
  };
}
