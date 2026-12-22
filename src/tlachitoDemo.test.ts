import test from "node:test";
import assert from "node:assert/strict";
import { getTlachitoReply, SPANISH_FAQ_ITEMS, TLACHITO_QUICK_PROMPTS, TLACHITO_RENT_PRESETS } from "./tlachitoDemo";

test("Tlachito simulator handles operational WhatsApp prompts accurately", () => {
  const coloc = getTlachitoReply("Agrega a Daniela a Ámsterdam 73");
  assert.equal(coloc.topic, "colocacion");
  assert.ok(coloc.text.includes("$24,500"));
  assert.ok(coloc.cardLines?.some((l) => l.includes("NOM-151")));

  const cobrar = getTlachitoReply("¿Ya pagó la renta de este mes?");
  assert.equal(cobrar.topic, "cobrar");
  assert.ok(cobrar.text.includes("$24,500"));
  assert.ok(cobrar.text.includes("$0"));

  const atender = getTlachitoReply("Daniela reportó una fuga bajo el fregadero");
  assert.equal(atender.topic, "atender");
  assert.equal(atender.action?.action, "approve_visit");
});

test("Tlachito simulator scales adelanto answers to custom rent and reflects 10%/10% kickbacks", () => {
  const adelanto = getTlachitoReply("¿Cómo funciona el adelanto de comisión?", 40000);
  assert.equal(adelanto.topic, "adelanto");
  assert.ok(adelanto.text.includes("$40,000"));
  assert.ok(adelanto.text.includes("$20,000"));
  assert.ok(adelanto.text.includes("CLABE SPEI"));
  assert.ok(adelanto.text.includes("como sea"));
  assert.equal(adelanto.text.includes("1%"), false);

  const kb = getTlachitoReply("¿Cuánto gano de kickback con Pro?");
  assert.equal(kb.topic, "kickbacks");
  assert.ok(kb.text.includes("10%"));
  assert.ok(kb.cardLines?.some(l=>l.includes("$589.90")));
  assert.equal(kb.text.includes("15%"), false);
  assert.equal(kb.text.includes("$633"), false);
});

test("Tlachito simulator answers fianzas, aval and póliza jurídica honestly and scales deposit financing", () => {
  const fianza = getTlachitoReply("¿Piden fianza, aval o póliza jurídica?");
  assert.equal(fianza.topic, "fianzas");
  assert.ok(fianza.text.toLowerCase().includes("no vende fianzas"));
  assert.ok(fianza.text.includes("Check"));
  assert.ok(fianza.text.includes("$8,166.67"));
  assert.ok(fianza.cardLines?.some((l) => l.includes("no aprueba ni garantiza pago")));

  const customFianza = getTlachitoReply("¿Qué pasa si mi cliente no tiene aval ni fianza?", 30000);
  assert.equal(customFianza.topic, "fianzas");
  assert.ok(customFianza.text.includes("$30,000"));
  assert.ok(customFianza.text.includes("$10,000"));

  assert.ok(TLACHITO_QUICK_PROMPTS.some((p) => p.category === "comisiones"));
  assert.ok(TLACHITO_QUICK_PROMPTS.some((p) => p.category === "fianzas"));
});

test("Spanish FAQ covers all critical agency objections without forbidden claims", () => {
  assert.ok(SPANISH_FAQ_ITEMS.length >= 6);
  const joined = SPANISH_FAQ_ITEMS.map((i) => `${i.question} ${i.answer}`).join(" ");
  assert.ok(joined.includes("CLABE SPEI"));
  assert.ok(joined.includes("como sea"));
  assert.ok(joined.includes("10%"));
  assert.ok(joined.includes("NOM-151"));
  assert.ok(joined.includes("primera renta del contrato"));
  assert.equal(joined.includes("1%"), false);
  assert.equal(joined.includes("15%"), false);
  assert.equal(joined.includes("$633"), false);
});

test("Tlachito simulator answers every Spanish FAQ question directly inside the iPhone showcase", () => {
  const cartera = getTlachitoReply("¿tlach me quita a mi propietario o se queda con mi cartera?");
  assert.equal(cartera.topic, "cartera");
  assert.ok(cartera.text.includes("100% de tu inmobiliaria"));

  const planes = getTlachitoReply("¿Cuál es la diferencia práctica entre Tu Renta y Tu Renta Pro?");
  assert.equal(planes.topic, "planes");
  assert.ok(planes.text.includes("$5,899.00"));
  assert.ok(planes.text.includes("CLABE SPEI"));
  assert.equal(planes.text.includes("1%"), false);
  assert.equal(planes.action?.slide, 5);

  const nom = getTlachitoReply("¿Qué papel tiene la constancia NOM-151?");
  assert.equal(nom.topic, "nom151");
  assert.ok(nom.text.includes("paso previsto"));
  assert.ok(nom.text.includes("no se emite"));

  const checkQ = getTlachitoReply("¿El Check aprueba al inquilino o garantiza el pago de la renta?");
  assert.equal(checkQ.topic, "fianzas");
  assert.ok(checkQ.text.includes("evidencia"));
  assert.ok(checkQ.text.includes("nunca aprueba en automático"));

  const fin = getTlachitoReply("¿Los financiamientos opcionales se aprueban en automático?");
  assert.equal(fin.topic, "fianzas");
  assert.ok(fin.text.toLowerCase().includes("no se aprueban en automático"));
});

test("Tlachito routes natural broker commission and non-payment phrasing accurately", () => {
  const cobroComision = getTlachitoReply("¿Cómo cobro mi comisión?", 35000);
  assert.equal(cobroComision.topic, "adelanto");
  assert.ok(cobroComision.text.includes("$35,000"));
  assert.ok(cobroComision.text.includes("$17,500"));

  const noPaga = getTlachitoReply("¿Qué pasa si el inquilino no paga la renta?");
  assert.equal(noPaga.topic, "fianzas");
  assert.ok(noPaga.text.toLowerCase().includes("no vende fianzas"));
  assert.ok(noPaga.text.includes("Check"));

  const anticipoProp = getTlachitoReply("¿Cómo funciona el anticipo de rentas para el propietario?");
  assert.equal(anticipoProp.topic, "fianzas");
  assert.ok(anticipoProp.text.includes("Anticipo al propietario"));
  assert.equal(anticipoProp.action?.slide, 6);

  const speiChoice = getTlachitoReply("¿Es obligatorio pagar por CLABE SPEI o pueden pagar como sea?");
  assert.equal(speiChoice.topic, "cobrar");
  assert.ok(speiChoice.text.includes("CLABE SPEI"));
  assert.ok(speiChoice.text.includes("Stripe"));
  assert.ok(speiChoice.text.includes("como sea"));
  assert.equal(speiChoice.text.includes("1%"), false);
  assert.equal(speiChoice.action?.slide, 3);

  const colocAction = getTlachitoReply("Agrega a Daniela a Ámsterdam 73");
  assert.ok(colocAction.action?.label.includes("0:44"));
  const cobrarAction = getTlachitoReply("¿Ya pagó la renta de este mes?");
  assert.equal(cobrarAction.action?.label, "Ver escena de Cobrar");
  assert.equal(cobrarAction.action?.slide, 3);

  const faqTrigger = getTlachitoReply("preguntas frecuentes");
  assert.equal(faqTrigger.topic, "intro");
  assert.equal(faqTrigger.showFaqMenu, true);
  assert.ok(faqTrigger.text.includes("¿Qué quieres saber?"));

  const holaTrigger = getTlachitoReply("hola");
  assert.equal(holaTrigger.showFaqMenu, true);

  assert.deepEqual([...TLACHITO_RENT_PRESETS], [18000, 24500, 35000, 50000]);
});
