import test from "node:test";
import assert from "node:assert/strict";
import {
  appendFaqMenuState,
  applySceneBeatState,
  applyTlachitoFreeTextState,
  approvePlumberVisitState,
  buildPlayableMoveBeats,
  buildWhatsAppBookingMessage,
  buildWhatsAppBookingUrl,
  consumePlayableButtonsState,
  createInitialImmersiveState,
  createOutgoingUserMessage,
  DEMO_VIDEOS,
  FAQ_MENU_OPTIONS,
  getPlayableStageMeta,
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
  assert.equal(st.messages.at(-1)?.primaryAction?.nextStage, 2);

  // Move 2 -> 50/50 commission advanced without cost
  st = consumePlayableButtonsState(st);
  for (const beat of buildPlayableMoveBeats(st, 2)) {
    st = applySceneBeatState(st, beat);
  }
  assert.equal(st.playableStage, 2);
  assert.equal(st.placementCompleted, true);
  assert.ok(st.messages.at(-1)?.cardLines?.some((l) => l.includes("$12,250")));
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

  st = approvePlumberVisitState(st, incidentMsg?.id);
  assert.equal(st.playableStage, 5);
  assert.equal(st.visitApproved, true);
  assert.ok(st.messages.at(-1)?.text.includes("Visita aprobada (por atender)"));
  assert.ok(st.messages.at(-1)?.text.includes("no reparación concluida"));
  assert.equal(st.messages.at(-1)?.primaryAction?.kind, "open_booking");
  assert.ok(getPlayableStageMeta(st).ctaLabel.includes("Registrarme"));

  // Live call personalization updates agency, property, and rent cleanly
  st = updateScenarioState(st, {
    monthlyRent: 35000,
    ownDealsPerYear: 15,
    referredDealsPerYear: 10,
    agencyName: "Nido Bienes Raíces",
    propertyName: "Masaryk 114",
  });
  assert.equal(st.monthlyRent, 35000);
  assert.equal(st.agencyName, "Nido Bienes Raíces");
  assert.equal(st.propertyName, "Masaryk 114");
});

test("WhatsApp quick registration builder formats message and sanitizes destination phone safely", () => {
  const msg = buildWhatsAppBookingMessage({
    contactName: "Carlos Méndez",
    agencyName: "Condesa Homes",
    email: "carlos@condesahomes.mx",
    propertyName: "Ámsterdam 73",
    selectedPlan: "Tu Renta Pro ($4,899)",
    monthlyRent: 35000,
    ownDealsPerYear: 12,
    referredDealsPerYear: 8,
  });
  assert.ok(msg.includes("registrar mi inmobiliaria Condesa Homes"));
  assert.ok(msg.includes("Carlos Méndez"));
  assert.ok(msg.includes("carlos@condesahomes.mx"));
  assert.ok(msg.includes("Tu Renta Pro ($4,899)"));
  assert.ok(msg.includes("$35,000/mes"));
  assert.ok(msg.includes("$17,500 firma + $17,500 entrega"));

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
  assert.ok(urlNoPhone.startsWith("https://wa.me/?text="));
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
