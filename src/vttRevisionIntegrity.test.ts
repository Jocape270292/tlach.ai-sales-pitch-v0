import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function parseVtt(raw: string) {
  const blocks = raw.replace(/\r/g, "").split(/\n\n+/);
  const cues: Array<{ start: number; end: number; lines: string[]; text: string }> = [];
  for (const b of blocks) {
    const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
    const tsIdx = lines.findIndex((l) => l.includes("-->"));
    if (tsIdx === -1) continue;
    const [a, c] = lines[tsIdx].split("-->").map((s) => s.trim());
    const toSec = (s: string) => {
      const p = s.split(":");
      return p.length === 3 ? +p[0] * 3600 + +p[1] * 60 + +p[2] : +p[0] * 60 + +p[1];
    };
    const cueLines = lines.slice(tsIdx + 1);
    cues.push({ start: toSec(a), end: toSec(c), lines: cueLines, text: cueLines.join(" ") });
  }
  return cues;
}

function norm(s: string) {
  return s.toLowerCase().replace(/[.,;:!?¿¡«»"'()]/g, "").replace(/\s+/g, " ").trim();
}

test("revision MP4 and VTT deliverables exist alongside untouched originals", () => {
  const required = [
    "public/assets/demos/demo-colocacion-v2-rev.mp4",
    "public/assets/demos/demo-colocacion-v2-rev.vtt",
    "public/assets/demos/demo-administracion-v2-rev.mp4",
    "public/assets/demos/demo-administracion-v2-rev.vtt",
    "public/revision-demos-v2.html",
    "public/assets/demos/demo-colocacion.mp4",
    "public/assets/demos/demo-colocacion-v2.mp4",
    "public/assets/demos/demo-administracion.mp4",
  ];
  for (const p of required) {
    assert.equal(fs.existsSync(p), true, `Missing required file: ${p}`);
    assert.ok(fs.statSync(p).size > 200, `File unexpectedly small: ${p}`);
  }
});

test("Colocación V2 rev VTT matches GUION-V2-DEMOS verbatim with <=2 lines/cue and zero forbidden phrases", () => {
  const raw = fs.readFileSync("public/assets/demos/demo-colocacion-v2-rev.vtt", "utf8");
  const cues = parseVtt(raw);
  assert.ok(cues.length >= 10, "Expected clause-split cues");
  for (let i = 0; i < cues.length; i++) {
    assert.ok(cues[i].lines.length <= 2, `Cue ${i + 1} exceeds 2 lines`);
    assert.ok(cues[i].end > cues[i].start, `Cue ${i + 1} invalid span`);
    if (i > 0) assert.ok(cues[i].start >= cues[i - 1].end - 0.01, `Cue ${i + 1} overlaps previous cue`);
  }
  const joined = cues.map((c) => c.text).join(" ");
  for (const banned of ["4 documentos", "cuatro documentos", "4 archivos", "4/4", "405", "simulación"]) {
    assert.equal(joined.toLowerCase().includes(banned), false, `Forbidden term found: ${banned}`);
  }
  const expected =
    "Mariana le pide a Tlachito por WhatsApp que agregue a Daniela a la renta de Ámsterdam 73. " +
    "La candidatura aparece en el panel y Daniela recibe el enlace para subir sus documentos. " +
    "Cuando Daniela termina, el Check reúne lo que se pudo verificar y avisa a Mariana. " +
    "Así, ella y el propietario tienen información para decidir si avanzan. " +
    "Una vez que eligen a Daniela, preparan el contrato por $24,500 al mes. " +
    "Ella y el propietario firman desde su celular. " +
    "Tlachito propone horarios de entrega, Mariana autoriza enviarlos y Daniela elige uno. " +
    "Cuando completan la entrega, la renta queda activa en la misma ficha.";
  assert.equal(norm(joined), norm(expected));
});

test("Administración V2 rev VTT matches GUION-V2-DEMOS verbatim with <=2 lines/cue and zero Pro-unlock claim", () => {
  const raw = fs.readFileSync("public/assets/demos/demo-administracion-v2-rev.vtt", "utf8");
  const cues = parseVtt(raw);
  assert.ok(cues.length >= 8, "Expected clause-split cues");
  for (let i = 0; i < cues.length; i++) {
    assert.ok(cues[i].lines.length <= 2, `Cue ${i + 1} exceeds 2 lines`);
    assert.ok(cues[i].end > cues[i].start, `Cue ${i + 1} invalid span`);
    if (i > 0) assert.ok(cues[i].start >= cues[i - 1].end - 0.01, `Cue ${i + 1} overlaps previous cue`);
  }
  const joined = cues.map((c) => c.text).join(" ");
  for (const banned of ["desbloquea", "405", "simulación", "aprueba crédito"]) {
    assert.equal(joined.toLowerCase().includes(banned), false, `Forbidden term found: ${banned}`);
  }
  const expected =
    "Antes del vencimiento, Tlachito le manda a Daniela un recordatorio por WhatsApp con su enlace de pago. " +
    "Cuando se acredita el pago de $24,500, Daniela recibe su comprobante, Mariana ve el saldo en cero y el cobro queda en el historial de la renta. " +
    "Días después, Daniela reporta una fuga por WhatsApp. " +
    "Tlachito revisa qué dice el contrato, coordina un horario con el plomero y se lo pasa a Mariana para que apruebe la visita. " +
    "La incidencia y la visita quedan registradas en la misma ficha. " +
    "Así, cada pago confirmado va construyendo el historial de la renta. " +
    "Si más adelante alguien solicita financiamiento, ese registro ayuda a evaluarlo.";
  assert.equal(norm(joined), norm(expected));
});
