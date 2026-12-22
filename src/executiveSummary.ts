import {
  buildPersonalizedDemoUrl,
  calculateRentalScenario,
  formatMxn,
  priceText, fullPriceText,
} from "./deckEconomics";
import { type ImmersiveState } from "./immersiveEngine";

export interface ExecutiveSummaryInput {
  operationFocus?: ImmersiveState["operationFocus"];
  agencyName: string;
  propertyName: string;
  monthlyRent: number;
  ownDealsPerYear: number;
  referredDealsPerYear: number;
  proPaymentMonths?: import("./deckEconomics").PaymentMonths;
  carteraCustomized: boolean;
  demoUrl: string;
  generatedDate?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildExecutiveSummaryFilename(agencyName: string): string {
  const clean = agencyName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `resumen-comercial-tlach-${clean || "inmobiliaria"}.html`;
}

export function createExecutiveSummaryInput(
  state: ImmersiveState,
  baseUrl: string,
  generatedDate?: string
): ExecutiveSummaryInput {
  const demoUrl = buildPersonalizedDemoUrl(baseUrl, {
    operationFocus: state.operationFocus, teamSize: state.teamSize, managedProperties: state.managedProperties, monthlyRentalsOperated: state.monthlyRentalsOperated,
    agencyName: state.agencyName,
    propertyName: state.propertyName,
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
    carteraCustomized: state.carteraCustomized,
    bookingUrl: state.bookingUrl,
    whatsappPhone: state.whatsappPhone,
  });

  return {
    operationFocus:state.operationFocus,
    agencyName: state.agencyName,
    propertyName: state.propertyName,
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
    proPaymentMonths: state.proPaymentMonths,
    carteraCustomized: state.carteraCustomized,
    demoUrl,
    generatedDate:
      generatedDate ||
      new Date().toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
  };
}

export function buildExecutiveSummaryText(input: ExecutiveSummaryInput): string {
  const sc = calculateRentalScenario({
    monthlyRent: input.monthlyRent,
    ownDealsPerYear: input.ownDealsPerYear,
    referredDealsPerYear: input.referredDealsPerYear,
    proPaymentMonths: input.proPaymentMonths,
  });
  const rTxt = formatMxn(sc.monthlyRent);
  const agency = input.agencyName.trim() || "Tu inmobiliaria";
  const prop = input.propertyName.trim() || "Tu propiedad";
  const carteraNote = input.carteraCustomized
    ? `${sc.ownDealsPerYear} rentas propias/año + ${sc.referredDealsPerYear} referidas/año`
    : `ejemplo base: ${sc.ownDealsPerYear} propias + ${sc.referredDealsPerYear} referidas/año`;

  return [
    `RESUMEN COMERCIAL · TLACH.AI PARA ${agency.toUpperCase()}`,
    `Propiedad de referencia: ${prop} (${rTxt}/mes)`,
    "",
    "1. LIQUIDEZ E INGRESOS",
    ...(input.operationFocus==="administracion"?[]:[`• Adelanto de comisión 50/50: ${formatMxn(sc.commissionTotal)} (${formatMxn(sc.commissionSigning)} a la firma + ${formatMxn(sc.commissionDelivery)} con la primera renta)`,
    "• Costo del adelanto: $0 con CLABE SPEI (Stripe) · El inquilino no lo paga"]),
    `• Beneficios Pro estimados, con cobranza completa: ${sc.proQuote ? formatMxn(sc.annualOwnKickback,true) + " en saldo por cartera propia y " + formatMxn(sc.annualReferredKickback,true) + " por referidos externos" : "precio por confirmar"} (${carteraNote}). Referidos: tras dos mensualidades de renta efectivamente pagadas.`,
    "",
    "2. FINANCIAMIENTOS OPCIONALES (CON CLABE SPEI · SUJETOS A EVALUACIÓN)",
    ...(input.operationFocus==="administracion"?[]:[`• Depósito financiado (inquilino): 3 cuotas de ~${formatMxn(sc.depositInstallment, true)}`]),
    `• Renta Dividida (inquilino): 2 pagos de ${formatMxn(sc.splitRentInstallment)}`,
    `• Anticipo de Rentas (propietario): referencia ${formatMxn(sc.ownerAdvanceSample)}+`,
    "",
    "3. PLANES Y FORMA DE PAGO",
    "• Tu Renta: expediente digital y operación en WhatsApp. Check individual $1,499.99 + IVA acreditable a Pro.",
    `• Tu Renta Pro: ${fullPriceText(sc.monthlyRent)}. Modalidad elegida: ${priceText(sc.monthlyRent,sc.proPaymentMonths)}. Tlachito ilimitado, conciliación y seguimiento automático.`,
    "• Con CLABE SPEI (respaldada por Stripe) activas productos y detección automática sin pedir capturas. Si no requieren productos, pueden pagar como sea. Propietario y cartera 100% de tu inmobiliaria.",
    "",
    `Demo interactiva personalizada: ${input.demoUrl}`,
  ].join("\n");
}

export function buildExecutiveSummaryHtml(input: ExecutiveSummaryInput): string {
  const sc = calculateRentalScenario({
    monthlyRent: input.monthlyRent,
    ownDealsPerYear: input.ownDealsPerYear,
    referredDealsPerYear: input.referredDealsPerYear,
    proPaymentMonths: input.proPaymentMonths,
  });

  const agency = escapeHtml(input.agencyName.trim() || "Tu inmobiliaria");
  const prop = escapeHtml(input.propertyName.trim() || "Tu propiedad");
  const dateLabel = escapeHtml(input.generatedDate || "");
  const rTxt = escapeHtml(formatMxn(sc.monthlyRent));
  const commTotal = escapeHtml(formatMxn(sc.commissionTotal));
  const commSign = escapeHtml(formatMxn(sc.commissionSigning));
  const commDel = escapeHtml(formatMxn(sc.commissionDelivery));
  const ownAnnual = escapeHtml(sc.proQuote ? formatMxn(sc.annualOwnKickback,true) : "Por confirmar");
  const refAnnual = escapeHtml(sc.proQuote ? formatMxn(sc.annualReferredKickback,true) : "Por confirmar");
  
  const depInst = escapeHtml(formatMxn(sc.depositInstallment, true));
  const splitInst = escapeHtml(formatMxn(sc.splitRentInstallment));
  const ownerAdv = escapeHtml(formatMxn(sc.ownerAdvanceSample));
  const safeDemoUrl = escapeHtml(input.demoUrl);
  const carteraSubtitle = input.carteraCustomized
    ? `${sc.ownDealsPerYear} rentas propias + ${sc.referredDealsPerYear} referidas / año`
    : `Escenario de referencia (${sc.ownDealsPerYear} propias + ${sc.referredDealsPerYear} referidas / año)`;

  return `<!doctype html>
<html lang="es-MX">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Resumen comercial tlach.ai — ${agency}</title>
  <style>
    :root { --ink:#0F172A; --muted:#475569; --navy:#1F3A5F; --green:#008069; --line:#E2E8F0; --bg:#F8FAFC; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: var(--ink); background: #F5F4F0; padding: 28px; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 36px 40px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 1px solid var(--line); padding-bottom: 18px; }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
    .meta { font-size: 12px; color: var(--muted); text-align: right; }
    h1 { font-size: 26px; margin: 18px 0 4px; letter-spacing: -0.025em; }
    .sub { font-size: 14px; color: var(--muted); margin: 0 0 22px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .kpi { border-radius: 12px; padding: 18px; color: #fff; }
    .kpi.navy { background: linear-gradient(135deg, #1F3A5F 0%, #0F223B 100%); }
    .kpi.green { background: linear-gradient(135deg, #008069 0%, #035446 100%); }
    .kpi .klabel { font-size: 11.5px; opacity: 0.85; font-weight: 600; }
    .kpi .kval { font-size: 30px; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; margin: 6px 0 4px; }
    .kpi .kfoot { font-size: 12px; opacity: 0.9; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--navy); margin: 24px 0 10px; }
    .box { border: 1px solid var(--line); border-radius: 12px; padding: 14px 16px; background: var(--bg); }
    .box strong { display: block; font-size: 13.5px; margin-bottom: 4px; }
    .box .num { font-size: 19px; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -0.015em; color: var(--ink); }
    .box p { margin: 4px 0 0; font-size: 12px; color: var(--muted); line-height: 1.45; }
    .foot { margin-top: 22px; padding-top: 14px; border-top: 1px solid var(--line); font-size: 12px; color: var(--muted); display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .foot a { color: var(--navy); font-weight: 600; word-break: break-all; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: 0; padding: 16px; max-width: 100%; } }
  </style>
</head>
<body>
  <article class="sheet">
    <div class="top">
      <div>
        <div class="brand">tlach.ai</div>
        <div style="font-size:12px;color:#008069;font-weight:600;margin-top:2px;">El sistema operativo de tus rentas por WhatsApp</div>
      </div>
      <div class="meta">
        <div>Resumen ejecutivo de reunión</div>
        <div>${dateLabel}</div>
      </div>
    </div>

    <h1>Propuesta comercial para ${agency}</h1>
    <p class="sub">Propiedad de referencia: <strong>${prop}</strong> · Renta mensual: <strong>${rTxt} MXN</strong> · Propietario y cartera 100% de tu inmobiliaria.</p>

    <div class="grid2">
      ${input.operationFocus==="administracion"?"":`<div class="kpi navy">
        <div class="klabel">Comisión pactada de ejemplo · adelanto 50/50</div>
        <div class="kval">${commTotal}</div>
        <div class="kfoot">${commSign} firma + ${commDel} primera renta · sujeto a evaluación</div>
      </div>
      `}<div class="kpi green">
        <div class="klabel">Beneficios Pro estimados (cobranza completa)</div>
        <div class="kfoot" style="margin-top:8px">Saldo para futuras Pro</div><div class="kval">${ownAnnual}</div>
        <div class="kfoot">Comisión por referidos</div><div class="kval">${refAnnual}</div>
        <div class="kfoot">${escapeHtml(carteraSubtitle)} · referidos tras dos rentas pagadas.</div>
      </div>
    </div>

    <h2>Financiamientos opcionales (con CLABE SPEI · sujetos a evaluación)</h2>
    <div class="grid3">
      ${input.operationFocus==="administracion"?"":`<div class="box">
        <strong>Depósito financiado</strong>
        <div class="num">3 × ~${depInst}</div>
        <p>Cuotas para el inquilino al alta con Check aprobado.</p>
      </div>
      `}<div class="box">
        <strong>Renta Dividida</strong>
        <div class="num">2 × ${splitInst}</div>
        <p>Pagos quincenales para evitar atrasos y ampliar demanda.</p>
      </div>
      <div class="box">
        <strong>Anticipo de Rentas</strong>
        <div class="num">${ownerAdv}+</div>
        <p>Liquidez opcional para propietarios sin perder la administración.</p>
      </div>
    </div>

    <h2>Planes disponibles</h2>
    <div class="grid2">
      <div class="box">
        <strong>Tu Renta</strong>
        <p>Expediente digital y operación en WhatsApp. Check individual $1,499.99 + IVA, acreditable a Pro.</p>
      </div>
      <div class="box">
        <strong>Tu Renta Pro · ${escapeHtml(priceText(sc.monthlyRent,sc.proPaymentMonths))}</strong>
        <p>${escapeHtml(fullPriceText(sc.monthlyRent))}. Tlachito ilimitado, conciliación y seguimiento automático.</p>
      </div>
    </div>

    <div class="foot">
      <span>CLABE SPEI (Stripe) activa productos y detección automática. Si no los necesitan, pueden pagar como sea.</span>
      <a href="${safeDemoUrl}">${safeDemoUrl}</a>
    </div>
  </article>
</body>
</html>`;
}
