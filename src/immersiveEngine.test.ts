import {calculateRentalScenario} from "./deckEconomics";
import test from "node:test";
import assert from "node:assert/strict";
import { buildPersonalizedDemoUrl, parseDeckQueryParams } from "./deckEconomics";
import {
  buildExecutiveSummaryFilename,
  buildExecutiveSummaryHtml,
  buildExecutiveSummaryText,
  createExecutiveSummaryInput,
} from "./executiveSummary";
import {
  ACTIVATION_CHECKLIST_STEPS,
  AGENCY_PRESETS,
  appendFaqMenuState,
  applyAgencyPresetState,
  applyOperationProfileState,
  applySceneBeatState,
  applyTlachitoFreeTextState,
  approvePlumberVisitState,
  buildCobrarInteractiveBeats,
  buildPersonalizedShareWhatsAppMessage,
  buildPersonalizedShareWhatsAppUrl,
  buildPlayableMoveBeats,
  buildUserOperationSummaryBeat,
  buildVideoSyncedBeats,
  buildWhatsAppBookingMessage,
  buildWhatsAppBookingUrl,
  consumePlayableButtonsState,
  createInitialImmersiveState,
  createOutgoingUserMessage,
  DEFAULT_BOOKING_WHATSAPP,
  DEMO_VIDEOS,
  ECONOMIC_SEGMENTS,
  FAQ_MENU_OPTIONS,
  getInitialChapterSlide,
  getOperationChapters,
  getPlayableStageMeta,
  getProblemTodayContent,
  LIVE_OBJECTIONS,
  OPERATION_PAINS,
  ORG_OPERATION_PROFILES,
  TOTAL_VIDEO_DURATION,
  updateScenarioState,
} from "./immersiveEngine";

test("initial playable demo opens at stage 0 with Ámsterdam 73 defaults and first move CTA inside WhatsApp", () => {
  const st = createInitialImmersiveState();
  assert.equal(st.playableStage, 0);
  assert.equal(st.propertyName, "Ámsterdam 73");
  assert.equal(st.monthlyRent, 24500);
  assert.equal(st.checkUnlocked, false);
  assert.equal(st.receiptUnlocked, false);
  assert.equal(st.leakUnlocked, false);
  assert.equal(st.visitApproved, false);
  assert.equal(st.messages.length, 2);
  assert.equal(st.messages[1].primaryAction?.kind, "play_next");
  assert.equal(st.messages[1].primaryAction?.nextStage, 1);
  assert.ok(!/prólogo|capítulo/i.test(st.messages[1].text));
  assert.equal(getPlayableStageMeta(st).stepIndex, 1);
});

test("4-move playable progression unlocks Check PDF, 50/50 commission, reconciled receipt, leak photo, and finale cleanly", () => {
  let st = createInitialImmersiveState();

  // Move 1 -> Check PDF unlocked
  st = consumePlayableButtonsState(st);
  for (const beat of buildPlayableMoveBeats(st, 1)) {
    st = applySceneBeatState(st, beat);
  }
  assert.equal(st.playableStage, 1);
  assert.equal(st.checkUnlocked, true);
  assert.equal(st.messages.at(-1)?.attachment?.kind, "check_pdf");
  assert.ok(st.messages.at(-1)?.text.includes("para que el propietario decida"));
  assert.ok(!st.messages.at(-1)?.text.includes("Ricardo"));
  assert.equal(st.messages.at(-1)?.primaryAction?.nextStage, 2);

  // Move 2 -> 50/50 commission advanced without cost
  st = consumePlayableButtonsState(st);
  for (const beat of buildPlayableMoveBeats(st, 2)) {
    st = applySceneBeatState(st, beat);
  }
  assert.equal(st.playableStage, 2);
  assert.equal(st.placementCompleted, true);
  assert.ok(!st.messages.at(-1)?.text.includes("NOM-151"));
  assert.ok(st.messages.at(-1)?.cardLines?.some((l) => l.includes("$12,250")));
  assert.ok(st.messages.at(-1)?.cardLines?.includes("$0 costo al domiciliar la renta · Sin cargo al inquilino"));
  assert.equal(st.messages.at(-1)?.primaryAction?.nextStage, 3);

  // Move 3 -> Month 1 rent reconciled + Receipt PDF
  st = consumePlayableButtonsState(st);
  for (const beat of buildPlayableMoveBeats(st, 3)) {
    st = applySceneBeatState(st, beat);
  }
  assert.equal(st.playableStage, 3);
  assert.equal(st.paymentSettled, true);
  assert.equal(st.receiptUnlocked, true);
  assert.equal(st.messages.at(-1)?.attachment?.kind, "receipt_pdf");
  assert.equal(st.messages.at(-1)?.primaryAction?.nextStage, 4);

  // Move 4 -> Month 2 Saturday leak photo -> 1-tap approval -> Stage 5 Finale
  st = consumePlayableButtonsState(st);
  for (const beat of buildPlayableMoveBeats(st, 4)) {
    st = applySceneBeatState(st, beat);
  }
  assert.equal(st.playableStage, 4);
  assert.equal(st.leakUnlocked, true);
  const incidentMsg = st.messages.at(-1);
  assert.equal(incidentMsg?.attachment?.kind, "leak_photo");
  assert.equal(incidentMsg?.primaryAction?.kind, "approve_visit");
  assert.ok(!incidentMsg?.text.includes("Mariana"));

  st = approvePlumberVisitState(st, incidentMsg?.id);
  assert.equal(st.playableStage, 5);
  assert.equal(st.visitApproved, true);
  assert.ok(st.messages.at(-1)?.text.includes("«Visita aprobada»"));
  assert.ok(!st.messages.at(-1)?.text.includes("no reparación concluida"));
  assert.equal(st.messages.at(-1)?.primaryAction?.kind, "open_booking");
  assert.ok(getPlayableStageMeta(st).ctaLabel.includes("Registrarme"));

  // Live call personalization updates agency, property, and rent without toggling carteraCustomized
  assert.equal(st.carteraCustomized, false);
  st = updateScenarioState(st, {
    monthlyRent: 35000,
    agencyName: "Nido Bienes Raíces",
    propertyName: "Masaryk 114",
  });
  assert.equal(st.monthlyRent, 35000);
  assert.equal(st.agencyName, "Nido Bienes Raíces");
  assert.equal(st.propertyName, "Masaryk 114");
  assert.equal(st.carteraCustomized, false);

  // Portfolio simulator update marks carteraCustomized true
  st = updateScenarioState(st, {
    ownDealsPerYear: 15,
    referredDealsPerYear: 10,
    carteraCustomized: true,
  });
  assert.equal(st.carteraCustomized, true);
});

test("WhatsApp quick registration builder formats message, gates portfolio counts, and falls back to DEFAULT_BOOKING_WHATSAPP", () => {
  const msgDefaultCartera = buildWhatsAppBookingMessage({
    contactName: "Carlos Méndez",
    agencyName: "Condesa Homes",
    email: "carlos@condesahomes.mx",
    propertyName: "Ámsterdam 73",
    selectedPlan: "Tu Renta Pro ($4,899)",
    monthlyRent: 35000,
    ownDealsPerYear: 12,
    referredDealsPerYear: 8,
    carteraCustomized: false,
  });
  assert.ok(msgDefaultCartera.includes("registrar mi inmobiliaria Condesa Homes"));
  assert.ok(msgDefaultCartera.includes("Carlos Méndez"));
  assert.ok(msgDefaultCartera.includes("carlos@condesahomes.mx"));
  assert.ok(msgDefaultCartera.includes("Tu Renta Pro ($4,899)"));
  assert.ok(msgDefaultCartera.includes("$35,000/mes"));
  assert.ok(msgDefaultCartera.includes("$17,500 firma + $17,500 primera renta"));
  assert.ok(!msgDefaultCartera.includes("rentas propias/año"));
  assert.ok(!msgDefaultCartera.includes("referidas/año"));

  const msgCustomCartera = buildWhatsAppBookingMessage({
    contactName: "Carlos Méndez",
    agencyName: "Condesa Homes",
    email: "carlos@condesahomes.mx",
    propertyName: "Ámsterdam 73",
    selectedPlan: "Tu Renta Pro ($4,899)",
    monthlyRent: 35000,
    ownDealsPerYear: 15,
    referredDealsPerYear: 10,
    carteraCustomized: true,
  });
  assert.ok(msgCustomCartera.includes("15 rentas propias/año · 10 referidas/año"));

  const urlWithPhone = buildWhatsAppBookingUrl({
    contactName: "Carlos",
    agencyName: "Condesa Homes",
    email: "carlos@condesahomes.mx",
    propertyName: "Ámsterdam 73",
    selectedPlan: "Tu Renta ($0)",
    phone: "+52 55 1234 5678",
    monthlyRent: 24500,
    ownDealsPerYear: 12,
    referredDealsPerYear: 8,
  });
  assert.ok(urlWithPhone.startsWith("https://wa.me/525512345678?text="));

  const urlNoPhone = buildWhatsAppBookingUrl({
    contactName: "Carlos",
    agencyName: "Condesa Homes",
    propertyName: "Ámsterdam 73",
    monthlyRent: 24500,
    ownDealsPerYear: 12,
    referredDealsPerYear: 8,
  });
  assert.ok(urlNoPhone.startsWith(`https://wa.me/${DEFAULT_BOOKING_WHATSAPP}?text=`));
  assert.ok(!urlNoPhone.startsWith("https://wa.me/?text="));
});

test("in-WhatsApp FAQ menu and free-text triggers stay inside WhatsApp and track explored questions", () => {
  let st = createInitialImmersiveState();
  st = appendFaqMenuState(st, "Claro, ¿qué quieres saber?");
  assert.equal(st.messages.at(-1)?.menuKind, "faq");
  assert.equal(FAQ_MENU_OPTIONS.length, 7);

  const firstFaq = FAQ_MENU_OPTIONS[0];
  st = createOutgoingUserMessage(st, firstFaq.prompt, firstFaq.id);
  st = applyTlachitoFreeTextState(st, firstFaq.prompt);
  assert.deepEqual(st.askedFaqIds, ["faq-cartera"]);
  assert.ok(st.messages.at(-1)?.text.includes("100% de tu inmobiliaria"));
  assert.equal(st.messages.at(-1)?.secondaryAction?.kind, "open_faq_menu");

  st = createOutgoingUserMessage(st, "preguntas frecuentes");
  st = applyTlachitoFreeTextState(st, "preguntas frecuentes");
  assert.equal(st.messages.at(-1)?.menuKind, "faq");
  assert.ok(st.messages.at(-1)?.text.includes("¿Qué quieres saber?"));
});

test("video catalog aligns with verified v5 clips and accurate total duration", () => {
  assert.equal(DEMO_VIDEOS.length, 6);
  assert.equal(TOTAL_VIDEO_DURATION, "3:36");
  assert.deepEqual(
    DEMO_VIDEOS.map((v) => v.duration),
    ["0:44", "0:21", "0:21", "0:24", "0:43", "1:03"]
  );
  assert.equal(DEMO_VIDEOS[0].shortTitle, "01. Colocación");
  assert.equal(DEMO_VIDEOS[5].shortTitle, "06. Precios y alianza");
});

test("personalized demo URL builder and parser round-trip agency, property, rent, optional cartera, and WhatsApp share link", () => {
  const url = buildPersonalizedDemoUrl("https://tlach.ai/demo", {
    agencyName: "Nido Bienes Raíces",
    propertyName: "Masaryk 114",
    monthlyRent: 42000,
    ownDealsPerYear: 18,
    referredDealsPerYear: 9,
    carteraCustomized: false,
    whatsappPhone: "+52 55 9876 5432",
  });
  assert.ok(url.includes("inmobiliaria=Nido+Bienes+Ra%C3%ADces"));
  assert.ok(url.includes("propiedad=Masaryk+114"));
  assert.ok(url.includes("renta=42000"));
  assert.ok(url.includes("whatsapp=525598765432"));
  assert.ok(!url.includes("propias="));
  assert.ok(!url.includes("referidas="));

  const parsed = parseDeckQueryParams(new URL(url).search);
  assert.equal(parsed.agencyName, "Nido Bienes Raíces");
  assert.equal(parsed.propertyName, "Masaryk 114");
  assert.equal(parsed.monthlyRent, 42000);
  assert.equal(parsed.whatsappPhone, "525598765432");

  const urlWithCartera = buildPersonalizedDemoUrl("https://tlach.ai/demo", {
    agencyName: "Nido Bienes Raíces",
    propertyName: "Masaryk 114",
    monthlyRent: 42000,
    ownDealsPerYear: 18,
    referredDealsPerYear: 9,
    carteraCustomized: true,
  });
  assert.ok(urlWithCartera.includes("propias=18"));
  assert.ok(urlWithCartera.includes("referidas=9"));

  const shareMsg = buildPersonalizedShareWhatsAppMessage({
    agencyName: "Nido Bienes Raíces",
    propertyName: "Masaryk 114",
    monthlyRent: 42000,
    demoUrl: url,
  });
  assert.ok(shareMsg.includes("para Nido Bienes Raíces"));
  assert.ok(shareMsg.includes("Masaryk 114 ($42,000/mes)"));
  assert.ok(shareMsg.includes(url));

  const shareWa = buildPersonalizedShareWhatsAppUrl({
    agencyName: "Nido Bienes Raíces",
    propertyName: "Masaryk 114",
    monthlyRent: 42000,
    demoUrl: url,
  });
  assert.ok(shareWa.startsWith("https://wa.me/?text="));
});

test("LIVE_OBJECTIONS quick-fire prompts resolve inside WhatsApp without altering playableStage", () => {
  assert.equal(LIVE_OBJECTIONS.length, 5);
  let st = createInitialImmersiveState({ monthlyRent: 40000 });
  const initialStage = st.playableStage;

  for (const obj of LIVE_OBJECTIONS) {
    st = createOutgoingUserMessage(st, obj.prompt, obj.id);
    st = applyTlachitoFreeTextState(st, obj.prompt);
    assert.ok(st.askedFaqIds.includes(obj.id));
    assert.equal(st.playableStage, initialStage);
    assert.ok((st.messages.at(-1)?.text.length ?? 0) > 40);
  }
});

test("executive commercial summary generator formats downloadable HTML, plain text, and safe filenames accurately", () => {
  let st = createInitialImmersiveState({
    agencyName: "Nido & Socios <CDMX>",
    propertyName: "Masaryk 114",
    monthlyRent: 36000,
  });
  st = updateScenarioState(st, {
    ownDealsPerYear: 20,
    referredDealsPerYear: 10,
    carteraCustomized: true,
  });

  const input = createExecutiveSummaryInput(st, "https://tlach.ai/demo", "21 de diciembre de 2026");
  const filename = buildExecutiveSummaryFilename(st.agencyName);
  assert.equal(filename, "resumen-comercial-tlach-nido-socios-cdmx.html");

  const text = buildExecutiveSummaryText(input);
  assert.ok(text.includes("Masaryk 114 ($36,000/mes)"));
  assert.ok(text.includes("$36,000 ($18,000 a la firma + $18,000 con la primera renta)"));
  assert.ok(text.includes("20 rentas propias/año + 10 referidas/año"));
  assert.ok(text.includes("$6,899.00"));
  assert.ok(text.includes("$7,588.90"));
  assert.ok(text.includes("$8,278.80"));
  assert.ok(text.includes("Depósito financiado"));
  assert.ok(text.includes("Renta Dividida"));
  assert.ok(text.includes("Anticipo de Rentas"));
  assert.ok(text.includes("CLABE SPEI"));
  assert.ok(text.includes("como sea"));
  assert.equal(text.includes("1%"), false);

  const html = buildExecutiveSummaryHtml(input);
  assert.ok(html.includes("<!doctype html>"));
  assert.ok(html.includes("Nido &amp; Socios &lt;CDMX&gt;"));
  assert.ok(!html.includes("<CDMX>"));
  assert.ok(html.includes("$36,000"));
  assert.ok(html.includes("@media print"));
  assert.ok(html.includes("CLABE SPEI"));
  assert.ok(html.includes("como sea"));
  assert.equal(html.includes("1%"), false);
});

test("agency presets, pre-demo operation questionnaire profile, and 3-step activation checklist adapt stage-0 WhatsApp and numbers accurately", () => {
  assert.equal(AGENCY_PRESETS.length, 4);
  assert.equal(ORG_OPERATION_PROFILES.length, 4);
  assert.equal(ORG_OPERATION_PROFILES[0].id, "independiente");
  assert.equal(ECONOMIC_SEGMENTS.length, 4);
  assert.equal(ECONOMIC_SEGMENTS[0].id, "popular");
  assert.ok(ECONOMIC_SEGMENTS[0].defaultRent < 12000);
  assert.equal(OPERATION_PAINS.length, 4);
  assert.equal(ACTIVATION_CHECKLIST_STEPS.length, 3);

  let st = createInitialImmersiveState();
  st = applyAgencyPresetState(st, "lujo");
  assert.equal(st.propertyName, "Masaryk 114 · Polanco");
  assert.equal(st.monthlyRent, 68000);
  assert.equal(st.ownDealsPerYear, 10);
  assert.equal(st.referredDealsPerYear, 6);
  assert.equal(st.carteraCustomized, true);
  assert.ok(st.messages[0].text.includes("MASARYK 114 · POLANCO"));
  assert.ok(st.messages[1].text.includes("$68,000/mes"));

  st = applyOperationProfileState(st, {
    agencyName: "Nido Gestión Patrimonial",
    propertyName: "Unidad Lindavista · Depto 4B",
    monthlyRent: 9500,
    monthlyRentalsOperated: 35,
    orgProfileId: "administradora",
    economicSegmentId: "popular",
    operationFocus: "administracion",
    primaryPain: "cobranza",
  });
  assert.equal(st.agencyName, "Nido Gestión Patrimonial");
  assert.equal(st.propertyName, "Unidad Lindavista · Depto 4B");
  assert.equal(st.monthlyRent, 9500);
  assert.equal(st.monthlyRentalsOperated, 35);
  assert.equal(st.ownDealsPerYear, 0);
  assert.equal(st.referredDealsPerYear, 0);
  assert.equal(st.orgProfileId, "administradora");
  assert.equal(st.economicSegmentId, "popular");
  assert.equal(st.primaryPain, "cobranza");
  assert.ok(st.messages[1].text.includes("$9,500/mes"));
  assert.ok(st.messages[1].text.includes("35 rentas/mes"));
  assert.ok(st.messages[1].text.includes("para toda tu cartera"));
});

test("homologated 5-act chronology locks Acts 01-04 to Amsterdam 73 ($24,500) and bridges Act 05 to user operation", () => {
  const adminChapters = getOperationChapters("administracion");
  assert.equal(adminChapters.length, 6);
  assert.deepEqual(
    adminChapters.map((c) => c.label),
    ["Hoy", "Cobrar", "Atender", "Tu Renta vs Pro", "Mercado", "Tu operación"]
  );
  const ambasChapters = getOperationChapters("ambas");
  assert.equal(ambasChapters.length, 8);
  assert.deepEqual(
    ambasChapters.map((c) => c.label),
    ["Hoy", "Colocación", "Cobrar", "Atender", "Tu Renta vs Pro", "Mercado", "Financiamientos", "Tu operación"]
  );
  const colocChapters = getOperationChapters("colocacion");
  assert.deepEqual(
    colocChapters.map((c) => c.label),
    ["Hoy", "Colocación", "Tu Renta vs Pro", "Mercado", "Financiamientos", "Tu operación"]
  );
  assert.deepEqual(
    colocChapters.map((c) => c.code),
    ["01", "02", "03", "04", "05", "06"]
  );
  assert.equal(getInitialChapterSlide("administracion"), 0);
  assert.equal(getInitialChapterSlide("colocacion"), 0);
  assert.equal(getInitialChapterSlide("ambas"), 0);

  const colocProblem = getProblemTodayContent("colocacion", {
    monthlyRent: 28000,
    monthlyRentalsOperated: 6,
  });
  const adminProblem = getProblemTodayContent("administracion", {
    monthlyRent: 28000,
    monthlyRentalsOperated: 25,
  });
  const ambasProblem = getProblemTodayContent("ambas", {
    monthlyRent: 28000,
    monthlyRentalsOperated: 10,
  });
  assert.equal(colocProblem.cards.length, 3);
  assert.equal(adminProblem.cards.length, 3);
  assert.equal(ambasProblem.cards.length, 3);
  assert.equal(colocProblem.contrast.length, 3);
  assert.equal(adminProblem.contrast.length, 3);
  assert.equal(ambasProblem.contrast.length, 3);
  assert.equal(colocProblem.cards[1].animateNumber, 168000);
  assert.equal(adminProblem.cards[0].animateNumber, 700000);
  assert.equal(ambasProblem.cards[1].animateNumber, 280000);
  assert.notEqual(colocProblem.headline, adminProblem.headline);

  let st = createInitialImmersiveState();
  st = applyOperationProfileState(st, {
    agencyName: "Nido Gestión",
    propertyName: "Unidad Lindavista · Depto 4B",
    monthlyRent: 9500,
    monthlyRentalsOperated: 35,
    orgProfileId: "administradora",
    economicSegmentId: "popular",
    operationFocus: "administracion",
    primaryPain: "cobranza",
  });

  // Acts 01-04 video-synced beats ALWAYS match Ámsterdam 73 ($24,500) in the videos
  const colBeats = buildVideoSyncedBeats(st, "colocacion");
  assert.ok(colBeats.length >= 4);
  for (let i = 1; i < colBeats.length; i++) {
    assert.ok(colBeats[i].atSec > colBeats[i - 1].atSec);
  }
  assert.ok(colBeats[0].text.includes("Ámsterdam 73"));
  assert.ok(colBeats[0].text.includes("$24,500"));
  assert.ok(colBeats.some((b) => b.attachment?.kind === "check_pdf"));

  const cobBeats = buildVideoSyncedBeats(st, "cobrar");
  assert.ok(
    cobBeats.some(
      (b) => b.attachment?.kind === "receipt_pdf" && b.attachment.subtitle.includes("$24,500")
    )
  );

  const ateBeats = buildVideoSyncedBeats(st, "atender");
  assert.ok(ateBeats.some((b) => b.attachment?.kind === "leak_photo"));
  assert.ok(ateBeats.some((b) => b.primaryAction?.kind === "approve_visit"));

  // Act 05 summary beat projects the user's real segment, rent, and monthly volume
  const userSummary = buildUserOperationSummaryBeat(st);
  assert.ok(userSummary.cardLines?.some((l) => l.includes("$9,500/mes")));
  assert.ok(userSummary.cardLines?.some((l) => l.includes("35 rentas")));
  assert.ok(userSummary.cardLines?.some((l) => l.includes("$332,500/mes")));
});

test("interactive Act 02 Cobrar stage emits plain-Spanish CLABE SPEI (Stripe) and Pago libre beats synced with WhatsApp", () => {
  const step0 = buildCobrarInteractiveBeats("spei-step-0");
  assert.equal(step0.length, 2);
  assert.ok(step0[1].text.includes("CLABE"));
  assert.ok(step0[1].text.includes("0021 8090 1400 7324 51"));
  assert.ok(step0[1].text.includes("no hace falta mandar captura"));

  const step1 = buildCobrarInteractiveBeats("spei-step-1");
  assert.equal(step1.length, 1);
  assert.equal(step1[0].side, "out");
  assert.ok(step1[0].text.includes("SPEI"));
  assert.ok(step1[0].text.includes("$24,500"));

  const step2 = buildCobrarInteractiveBeats("spei-step-2");
  assert.equal(step2.length, 1);
  assert.equal(step2[0].attachment?.kind, "receipt_pdf");
  assert.equal(step2[0].stagePatch?.paymentSettled, true);
  assert.equal(step2[0].stagePatch?.receiptUnlocked, true);
  assert.ok(step2[0].text.includes("Saldo en $0"));

  const libre = buildCobrarInteractiveBeats("pago-libre");
  assert.equal(libre.length, 1);
  assert.ok(libre[0].text.includes("como ya lo hacen hoy"));
  assert.ok(libre[0].cardLines?.some((l) => l.includes("como sea")));
});



test("same revised price applies to WhatsApp, summary, share URL and commercial scenario", () => {
  let st = createInitialImmersiveState({monthlyRent:15000, ownDealsPerYear:10,referredDealsPerYear:5,proPaymentMonths:6});
  st=updateScenarioState(st,{carteraCustomized:true});
  const input=createExecutiveSummaryInput(st,"https://tlach.ai/demo");
  const summary=buildExecutiveSummaryText(input);
  assert.ok(summary.includes("$5,878.80"));
  assert.ok(summary.includes("$2,939.40"));
  assert.ok(summary.includes("plazos=6"));
  const chat=applyTlachitoFreeTextState(st,"¿Cuánto gano de kickback?", "10:00");
  assert.ok(chat.messages.at(-1)?.text.includes("$5,878.80"));
});

test("personal conversation never mixes the example property or historical messages", () => {
  let st=createInitialImmersiveState({agencyName:"Rendara",monthlyRent:15000});
  st=applySceneBeatState(st, buildUserOperationSummaryBeat(st), "10:00");
  assert.equal(st.messages.at(-1)?.conversation,"operation");
  assert.equal(st.messages.at(-1)?.operationSummary,true);
  assert.ok(st.messages.at(-1)?.text.includes("Rendara"));
  assert.ok(!st.messages.at(-1)?.text.includes("Ámsterdam"));
  assert.ok(st.messages.filter(m=>m.conversation==="operation").length===1);
  st=applyTlachitoFreeTextState(st,"¿Cómo cobro una renta?", "10:01","operation");
  const personal = st.messages.filter(m=>m.conversation==="operation");
  assert.equal(personal.length,2);
  assert.ok(personal.every(m=>!/Ámsterdam|Daniela/.test(m.text)));
  assert.equal(st.paymentSettled,false);
  st=updateScenarioState(st,{monthlyRent:30000});
  assert.ok(st.messages.find(m=>m.operationSummary)?.cardLines?.some(l=>l.includes("$30,000")));
});

test("personalized live journey uses the prospect rent and no hardcoded recorded example", async()=>{
 const {buildPersonalizedJourneyBeats,personalizedProperty}=await import("./immersiveEngine");
 const st=createInitialImmersiveState({agencyName:"Rendara",monthlyRent:15000,propertyName:"Tu propiedad"});
 const coloc=buildPersonalizedJourneyBeats(st,"colocacion");
 const atender=buildPersonalizedJourneyBeats(st,"atender");
 const fin=buildPersonalizedJourneyBeats(st,"financiamientos");
 const cob=["spei-step-0","spei-step-1","spei-step-2"].flatMap(k=>buildCobrarInteractiveBeats(k as any,st));
 for(const steps of [coloc,atender,fin,cob]){
  const text=JSON.stringify(steps);
  assert.ok(text.includes("$15,000"));
  assert.ok(!/Ámsterdam|Amsterdam|24,500/.test(text));
 }
 assert.ok(JSON.stringify(fin).includes("$5,000.00"));
 assert.ok(JSON.stringify(fin).includes("$7,500.00"));
 assert.equal(personalizedProperty(st),"Tu propiedad");
});

test("Tu Renta vs Pro has an independent chapter and switches the same rent in WhatsApp",async()=>{
 const {buildPlanPreviewMessages}=await import("./immersiveEngine");
 const st=createInitialImmersiveState({monthlyRent:17000});
 const basic=buildPlanPreviewMessages(st,"basic");
 const pro=buildPlanPreviewMessages(st,"pro");
 assert.ok(basic.every(m=>m.conversation==="plans"));
 assert.ok(pro.every(m=>m.conversation==="plans"));
 assert.ok(JSON.stringify(basic).includes("$17,000"));
 assert.ok(JSON.stringify(pro).includes("$17,000"));
 assert.ok(JSON.stringify(basic).includes("asistencia limitada"));
 assert.ok(JSON.stringify(pro).includes("ilimitado"));
 assert.ok(JSON.stringify(pro).includes("conciliará"));
 for(const focus of ["administracion","colocacion","ambas"] as const) {
   const ch=getOperationChapters(focus);
   const i=ch.findIndex(c=>c.label==="Tu Renta vs Pro");
   assert.ok(i>0&&i<ch.findIndex(c=>c.label==="Tu operación"));
 }
});

test("profile boundaries apply to chapters, videos and placement plan examples",async()=>{
 const {getOperationChapters,getProfileVideos,buildPlanPreviewMessages}=await import("./immersiveEngine");
 const coloc=getOperationChapters("colocacion").map(c=>c.slide);
 const admin=getOperationChapters("administracion").map(c=>c.slide);
 assert.ok(!coloc.includes(3)&&!coloc.includes(4));
 assert.ok(!admin.includes(1)&&!admin.includes(5));
 assert.deepEqual(getProfileVideos("colocacion"),["colocacion","planes","financiamientos"]);
 assert.deepEqual(getProfileVideos("administracion"),["cobrar","atender","planes"]);
 const st={...createInitialImmersiveState({monthlyRent:17000}),operationFocus:"colocacion" as const};
 assert.ok(!JSON.stringify(buildPlanPreviewMessages(st,"pro")).includes("conciliará"));
});

test("editing a monthly rent preserves the exact pricing bracket boundary and profile",()=>{
 const st={...createInitialImmersiveState({monthlyRent:18500}),operationFocus:"colocacion" as const};
 const next=updateScenarioState(st,{monthlyRent:19999.99});
 assert.equal(next.monthlyRent,19999.99);
 assert.equal(next.operationFocus,"colocacion");
 assert.equal(calculateRentalScenario(next).proQuote?.net,4899);
 assert.equal(calculateRentalScenario(updateScenarioState(next,{monthlyRent:20000})).proQuote?.net,5899);
});
