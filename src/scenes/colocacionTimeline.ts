import { calculateRentalScenario, formatMxn } from "../deckEconomics";
import type { ChatMessage, EvidenceKind, ImmersiveState } from "../immersiveEngine";

export type ColocacionBeatId =
  | "candidato_alta"
  | "enlace_visible"
  | "documentos_recibidos"
  | "check_listo"
  | "contrato_firmado"
  | "nom151_constancia"
  | "entrega_confirmada";

export interface ColocacionBeatSpec {
  id: ColocacionBeatId;
  index: number;
  startSec: number;
  endSec: number;
  markerLabel: string;
  panelStep: 1 | 2 | 3 | 4 | 5;
  statusLabel: string;
  toastLabel?: string;
  /** Process-only narration caption — never hardcodes fixed rents or addresses. */
  subtitle: string;
  /** Split into max 2 readable lines for WebVTT parity. */
  vttLines: readonly [string] | readonly [string, string];
  sfx?: "send" | "pop" | "tap" | "chime";
}

export interface ColocacionLogEntry {
  beatId: ColocacionBeatId;
  timeLabel: string;
  text: string;
  actor: string;
}

export interface ColocacionTimelineBeat extends ColocacionBeatSpec {
  whatsappMessages: readonly ChatMessage[];
  logEntry: ColocacionLogEntry;
  islandStatus: string;
  checkUnlocked: boolean;
  placementCompleted: boolean;
}

export interface ColocacionSnapshot {
  beat: ColocacionTimelineBeat;
  beatIndex: number;
  panelStep: 1 | 2 | 3 | 4 | 5;
  timeSec: number;
  progress: number;
  messages: ChatMessage[];
  logs: ColocacionLogEntry[];
  islandStatus: string;
  checkUnlocked: boolean;
  placementCompleted: boolean;
}

export const COLOCACION_CANDIDATE_NAME = "Sofía Méndez";
export const COLOCACION_CANDIDATE_INITIALS = "SM";
export const COLOCACION_OWNER_LABEL = "Propietario";
export const COLOCACION_LINK_DISPLAY = "tlach.ai/postulacion/sofia";
export const COLOCACION_DELIVERY_SLOT = "Jueves · 11:00 a. m.";
export const COLOCACION_VTT_PATH = "/assets/scenes/colocacion-dinamica-v1.vtt";
export const COLOCACION_MAP_PATH = "/assets/scenes/colocacion-dinamica-v1-map.json";

/**
 * Single reusable, rent-independent timing specification for Colocación v1.
 * Total: 42.0 s — comfortable reading pace, zero fixed addresses or prices in narration.
 */
export const COLOCACION_TIMELINE_SPEC: readonly ColocacionBeatSpec[] = [
  {
    id: "candidato_alta",
    index: 0,
    startSec: 0,
    endSec: 5.4,
    markerLabel: "Candidata",
    panelStep: 1,
    statusLabel: "En revisión",
    subtitle: "Todo empieza en WhatsApp: agregas a tu candidata y se abre la operación en el panel.",
    vttLines: [
      "Todo empieza en WhatsApp: agregas a tu candidata",
      "y se abre la operación en el panel.",
    ],
    sfx: "send",
  },
  {
    id: "enlace_visible",
    index: 1,
    startSec: 5.4,
    endSec: 11.0,
    markerLabel: "Enlace",
    panelStep: 2,
    statusLabel: "Esperando documentos",
    toastLabel: "Enlace listo",
    subtitle: "La liga aparece en tu panel y la candidata la recibe para subir sus documentos.",
    vttLines: [
      "La liga aparece en tu panel y la candidata",
      "la recibe para subir sus documentos.",
    ],
    sfx: "pop",
  },
  {
    id: "documentos_recibidos",
    index: 2,
    startSec: 11.0,
    endSec: 16.6,
    markerLabel: "Documentos",
    panelStep: 2,
    statusLabel: "Documentos recibidos",
    subtitle: "Cuando termina de cargarlos, todo queda reunido en el mismo expediente.",
    vttLines: [
      "Cuando termina de cargarlos, todo queda",
      "reunido en el mismo expediente.",
    ],
    sfx: "tap",
  },
  {
    id: "check_listo",
    index: 3,
    startSec: 16.6,
    endSec: 23.0,
    markerLabel: "Check",
    panelStep: 2,
    statusLabel: "Listo para decisión",
    toastLabel: "Check listo",
    subtitle: "El Check reúne la evidencia verificada para que tú y el propietario decidan si avanzan.",
    vttLines: [
      "El Check reúne la evidencia verificada para que",
      "tú y el propietario decidan si avanzan.",
    ],
    sfx: "chime",
  },
  {
    id: "contrato_firmado",
    index: 4,
    startSec: 23.0,
    endSec: 29.2,
    markerLabel: "Firma 2/2",
    panelStep: 3,
    statusLabel: "Contrato firmado",
    toastLabel: "Firmado 2/2",
    subtitle: "Al elegirla, se prepara el contrato. Primero firma el propietario y luego la inquilina desde su celular.",
    vttLines: [
      "Al elegirla, se prepara el contrato. Primero firma",
      "el propietario y luego la inquilina desde su celular.",
    ],
    sfx: "chime",
  },
  {
    id: "nom151_constancia",
    index: 5,
    startSec: 29.2,
    endSec: 34.8,
    markerLabel: "NOM-151",
    panelStep: 3,
    statusLabel: "Conservación NOM-151",
    subtitle: "Después, la constancia NOM-151 es el paso previsto para comprobar que el contrato firmado no fue alterado.",
    vttLines: [
      "Después, la constancia NOM-151 es el paso previsto",
      "para comprobar que el contrato firmado no fue alterado.",
    ],
    sfx: "pop",
  },
  {
    id: "entrega_confirmada",
    index: 6,
    startSec: 34.8,
    endSec: 42.0,
    markerLabel: "Entrega y renta",
    panelStep: 5,
    statusLabel: "Renta activa",
    toastLabel: "Renta activa",
    subtitle: "Tlachito propone horarios de entrega, tú autorizas y al completarla la renta queda activa en la misma ficha.",
    vttLines: [
      "Tlachito propone horarios de entrega, tú autorizas",
      "y al completarla la renta queda activa en la misma ficha.",
    ],
    sfx: "chime",
  },
] as const;

export const COLOCACION_DURATION_SEC =
  COLOCACION_TIMELINE_SPEC[COLOCACION_TIMELINE_SPEC.length - 1].endSec;

const SAMPLE_PROPERTY_NAMES = new Set([
  "Unidad Lindavista · Depto 4B",
  "Residencial Nápoles 210",
  "Ámsterdam 73 · Condesa",
  "Masaryk 114 · Polanco",
]);

export function resolvePropertyLabel(state: Pick<ImmersiveState, "propertyName">): string {
  const raw = state.propertyName.trim();
  if (!raw || /amsterdam|ámsterdam/i.test(raw) || SAMPLE_PROPERTY_NAMES.has(raw)) {
    return "Tu propiedad";
  }
  return raw;
}

function buildBeatMessages(
  spec: ColocacionBeatSpec,
  propertyLabel: string,
  propertyRef: string,
  rentFormatted: string,
  advisorLabel: string
): ChatMessage[] {
  const baseId = `coloc-sync-${spec.id}`;
  const timeByBeat: Record<ColocacionBeatId, string> = {
    candidato_alta: "13:05",
    enlace_visible: "13:06",
    documentos_recibidos: "13:07",
    check_listo: "13:07",
    contrato_firmado: "13:08",
    nom151_constancia: "13:09",
    entrega_confirmada: "13:12",
  };
  const time = timeByBeat[spec.id];

  switch (spec.id) {
    case "candidato_alta":
      return [
        {
          id: `${baseId}-1`,
          side: "out",
          time,
          text: `Tlachito, agrega a ${COLOCACION_CANDIDATE_NAME} a la renta de ${propertyRef} por ${rentFormatted}/mes.`,
        },
        {
          id: `${baseId}-2`,
          side: "in",
          time,
          text: `Listo, ${advisorLabel}. Abrí la candidatura en ${propertyLabel} (${rentFormatted}/mes).`,
        },
      ];
    case "enlace_visible":
      return [
        {
          id: `${baseId}-1`,
          side: "in",
          time,
          text: `Ya quedó lista la liga para que ${COLOCACION_CANDIDATE_NAME} suba sus documentos desde su celular.`,
          cardTitle: `Enlace de postulación · ${propertyLabel}`,
          cardLines: [
            COLOCACION_LINK_DISPLAY,
            `Renta de referencia: ${rentFormatted}/mes`,
          ],
        },
      ];
    case "documentos_recibidos":
      return [
        {
          id: `${baseId}-1`,
          side: "in",
          time,
          text: `${COLOCACION_CANDIDATE_NAME} ya envió sus documentos. Todo quedó en el expediente de ${propertyRef}.`,
        },
      ];
    case "check_listo":
      return [
        {
          id: `${baseId}-1`,
          side: "in",
          time,
          text: `El Check reunió la evidencia verificada para ${rentFormatted}/mes. El propietario decide si avanzan; no aprobamos en automático.`,
          attachment: {
            kind: "check_pdf" as EvidenceKind,
            title: "Check_Candidata.pdf",
            subtitle: `${propertyLabel} · ${rentFormatted}/mes`,
            meta: "Identidad · Ingresos · Referencias",
          },
        },
      ];
    case "contrato_firmado":
      return [
        {
          id: `${baseId}-1`,
          side: "in",
          time,
          text: `Contrato de ${rentFormatted}/mes firmado 2/2: primero el propietario y luego ${COLOCACION_CANDIDATE_NAME} desde su celular.`,
          cardTitle: "Firma electrónica completada",
          cardLines: [
            `Propietario · Firmado`,
            `${COLOCACION_CANDIDATE_NAME} · Firmado`,
            `Renta mensual: ${rentFormatted}`,
          ],
        },
      ];
    case "nom151_constancia":
      return [
        {
          id: `${baseId}-1`,
          side: "in",
          time,
          text: `Paso previsto: constancia NOM-151 para comprobar que el contrato firmado de ${propertyRef} (${rentFormatted}/mes) no fue alterado.`,
        },
      ];
    case "entrega_confirmada":
      return [
        {
          id: `${baseId}-1`,
          side: "in",
          time,
          text: `Propuse horarios de entrega y con tu autorización ${COLOCACION_CANDIDATE_NAME} eligió ${COLOCACION_DELIVERY_SLOT}.`,
        },
        {
          id: `${baseId}-2`,
          side: "in",
          time: "13:13",
          text: `Entrega completada: ${propertyLabel} (${rentFormatted}/mes) ya quedó como renta activa en la misma ficha.`,
          cardTitle: `Renta activa · ${propertyLabel}`,
          cardLines: [
            `Inquilina: ${COLOCACION_CANDIDATE_NAME}`,
            `Renta mensual: ${rentFormatted}`,
            `Depósito: ${rentFormatted}`,
          ],
        },
      ];
  }
}

export function buildColocacionTimeline(
  state: Pick<ImmersiveState, "propertyName" | "monthlyRent" | "agencyName">
): ColocacionTimelineBeat[] {
  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: 0,
    referredDealsPerYear: 0,
  });
  const rentFormatted = formatMxn(sc.monthlyRent);
  const propertyLabel = resolvePropertyLabel(state);
  const propertyRef = propertyLabel === "Tu propiedad" ? "esta propiedad" : propertyLabel;
  const rawAgency = state.agencyName.trim();
  const advisorLabel =
    !rawAgency || rawAgency === "Tu organización" || rawAgency === "Tu inmobiliaria"
      ? "equipo"
      : rawAgency;

  const logByBeat: Record<ColocacionBeatId, Omit<ColocacionLogEntry, "beatId">> = {
    candidato_alta: {
      timeLabel: "13:05",
      text: `Nueva candidatura: ${COLOCACION_CANDIDATE_NAME} (${rentFormatted}/mes).`,
      actor: advisorLabel,
    },
    enlace_visible: {
      timeLabel: "13:06",
      text: `Enlace de documentos enviado a ${COLOCACION_CANDIDATE_NAME}.`,
      actor: "Tlachito",
    },
    documentos_recibidos: {
      timeLabel: "13:07",
      text: `${COLOCACION_CANDIDATE_NAME} cargó sus documentos al expediente.`,
      actor: COLOCACION_CANDIDATE_NAME,
    },
    check_listo: {
      timeLabel: "13:07",
      text: `Check listo con evidencia verificada; pendiente decisión del propietario.`,
      actor: "Tlachito",
    },
    contrato_firmado: {
      timeLabel: "13:08",
      text: `Contrato por ${rentFormatted}/mes firmado por ambas partes (2/2).`,
      actor: "Propietario y candidata",
    },
    nom151_constancia: {
      timeLabel: "13:09",
      text: `Constancia NOM-151 marcada como paso previsto de conservación.`,
      actor: "Tlachito",
    },
    entrega_confirmada: {
      timeLabel: "13:13",
      text: `Entrega completada (${COLOCACION_DELIVERY_SLOT}); renta activa.`,
      actor: advisorLabel,
    },
  };

  const islandByBeat: Record<ColocacionBeatId, string> = {
    candidato_alta: `${propertyLabel} · Alta de candidata`,
    enlace_visible: `${propertyLabel} · Liga enviada`,
    documentos_recibidos: `${propertyLabel} · Documentos recibidos`,
    check_listo: `${propertyLabel} · Check listo`,
    contrato_firmado: `${propertyLabel} · Firma 2/2`,
    nom151_constancia: `${propertyLabel} · NOM-151 previsto`,
    entrega_confirmada: `${propertyLabel} · Renta activa`,
  };

  return COLOCACION_TIMELINE_SPEC.map((spec) => ({
    ...spec,
    whatsappMessages: buildBeatMessages(
      spec,
      propertyLabel,
      propertyRef,
      rentFormatted,
      advisorLabel
    ),
    logEntry: { beatId: spec.id, ...logByBeat[spec.id] },
    islandStatus: islandByBeat[spec.id],
    checkUnlocked: spec.index >= 3,
    placementCompleted: spec.index >= 6,
  }));
}

/**
 * Pure deterministic reconstruction for ANY playback timestamp, seek, replay,
 * rent edit, or profile switch — guarantees zero duplicate messages or drift.
 */
export function resolveColocacionStateAtTime(
  state: Pick<ImmersiveState, "propertyName" | "monthlyRent" | "agencyName">,
  rawTimeSec: number
): ColocacionSnapshot {
  const timeline = buildColocacionTimeline(state);
  const timeSec = Math.max(0, Math.min(COLOCACION_DURATION_SEC, rawTimeSec));

  let beatIndex = 0;
  for (let i = 0; i < timeline.length; i++) {
    if (timeSec >= timeline[i].startSec) {
      beatIndex = i;
    }
  }

  const reached = timeline.slice(0, beatIndex + 1);
  const beat = timeline[beatIndex];
  const propertyLabel = resolvePropertyLabel(state);
  const rentFormatted = formatMxn(
    calculateRentalScenario({
      monthlyRent: state.monthlyRent,
      ownDealsPerYear: 0,
      referredDealsPerYear: 0,
    }).monthlyRent
  );

  const divider: ChatMessage = {
    id: "coloc-sync-divider",
    side: "divider",
    time: "13:05",
    text: `${propertyLabel.toUpperCase()} · ${rentFormatted}/MES`,
  };

  const messages: ChatMessage[] = [
    divider,
    ...reached.flatMap((item) => item.whatsappMessages),
  ];

  // Newest log entry first, matching the real tlach.ai Bitácora panel
  const logs = reached.map((item) => item.logEntry).reverse();

  return {
    beat,
    beatIndex,
    panelStep: beat.panelStep,
    timeSec,
    progress: COLOCACION_DURATION_SEC > 0 ? timeSec / COLOCACION_DURATION_SEC : 0,
    messages,
    logs,
    islandStatus: beat.islandStatus,
    checkUnlocked: beat.checkUnlocked,
    placementCompleted: beat.placementCompleted,
  };
}

/** Subtle Web Audio API micro-SFX (zero robotic TTS). Respects soundEnabled and autoplay policies. */
export function playSceneCueSfx(kind: ColocacionBeatSpec["sfx"] | undefined, enabled: boolean) {
  if (!enabled || !kind || typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === "send") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (kind === "pop") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === "tap") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.05);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.07);
    } else {
      // Soft confirmation chime
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(783.99, now + 0.08);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
    // AudioContext blocked until user interaction — silently ignore.
  }
}

export function isColocacionSyncMessageId(id: string): boolean {
  return id.startsWith("coloc-sync-");
}
