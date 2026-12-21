import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execSync } from "node:child_process";

interface DeckScene {
  slide: number;
  steps: number;
  notes: string;
  body: string;
}

interface ClipDef {
  src: string;
  vtt: string;
  btn: string;
  title: string;
  script: string;
}

function parseVtt(raw: string) {
  const blocks = raw.replace(/\r/g, "").split(/\n\n+/);
  const cues: Array<{ start: number; end: number; lines: string[]; text: string }> = [];
  for (const b of blocks) {
    const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
    const tsIdx = lines.findIndex((l) => l.includes("-->"));
    if (tsIdx === -1) continue;
    const [a, c] = lines[tsIdx].split("-->").map((s) => s.trim().split(/\s+/)[0]);
    const toSec = (s: string) => {
      const p = s.split(":");
      return p.length === 3 ? +p[0] * 3600 + +p[1] * 60 + +p[2] : +p[0] * 60 + +p[1];
    };
    const cueLines = lines.slice(tsIdx + 1);
    cues.push({ start: toSec(a), end: toSec(c), lines: cueLines, text: cueLines.join(" ") });
  }
  return cues;
}

function loadActiveDeck(): { html: string; scenes: DeckScene[]; defaultClips: Record<string, ClipDef> } {
  const html = fs.readFileSync("public/tlach-demo-inmobiliarias-adelanto.html", "utf8");
  const sMarker = "const scenes=";
  const sStart = html.indexOf(sMarker);
  const sEnd = html.indexOf(";\nconst defaultClips=", sStart);
  assert.ok(sStart >= 0 && sEnd > sStart, "scenes JSON block missing");
  const scenes = JSON.parse(html.slice(sStart + sMarker.length, sEnd)) as DeckScene[];

  const cMarker = "const defaultClips=";
  const cStart = html.indexOf(cMarker, sEnd);
  const cEnd = html.indexOf(";\nlet ix=", cStart);
  assert.ok(cStart >= 0 && cEnd > cStart, "defaultClips JSON block missing");
  const defaultClips = JSON.parse(html.slice(cStart + cMarker.length, cEnd)) as Record<string, ClipDef>;
  return { html, scenes, defaultClips };
}

test("source backup MP4s remain intact alongside new v5 deliverables", () => {
  const backups = [
    "public/assets/demos/demo-colocacion.mp4",
    "public/assets/demos/demo-colocacion-v2.mp4",
    "public/assets/demos/demo-colocacion-v2-rev.mp4",
    "public/assets/demos/demo-administracion.mp4",
    "public/assets/demos/demo-administracion-v2-rev.mp4",
    "public/assets/demos/demo-tu-renta-vs-pro.mp4",
  ];
  const deliverables = [
    "public/assets/demos/demo-colocacion-v5.mp4",
    "public/assets/demos/demo-colocacion-v5.vtt",
    "public/assets/demos/demo-cobrar-v5.mp4",
    "public/assets/demos/demo-cobrar-v5.vtt",
    "public/assets/demos/demo-tu-renta-vs-pro-v5.mp4",
    "public/assets/demos/demo-tu-renta-vs-pro-v5.vtt",
    "public/assets/demos/demo-atender-v5.mp4",
    "public/assets/demos/demo-atender-v5.vtt",
    "public/assets/demos/demo-financiamientos-v5.mp4",
    "public/assets/demos/demo-financiamientos-v5.vtt",
    "public/assets/demos/demo-precios-alianza-v5.mp4",
    "public/assets/demos/demo-precios-alianza-v5.vtt",
  ];
  for (const p of [...backups, ...deliverables]) {
    assert.equal(fs.existsSync(p), true, `Missing file: ${p}`);
    assert.ok(fs.statSync(p).size > 200, `File unexpectedly small: ${p}`);
  }
});

test("all 6 active v5 MP4s are 1280x720 24fps H.264 Main + AAC with exact parity, zero dead silence gaps, and clean tails", () => {
  const clips = [
    "public/assets/demos/demo-colocacion-v5.mp4",
    "public/assets/demos/demo-cobrar-v5.mp4",
    "public/assets/demos/demo-tu-renta-vs-pro-v5.mp4",
    "public/assets/demos/demo-atender-v5.mp4",
    "public/assets/demos/demo-financiamientos-v5.mp4",
    "public/assets/demos/demo-precios-alianza-v5.mp4",
  ];
  for (const mp4 of clips) {
    const out = execSync(
      `ffprobe -v error -show_entries stream=codec_type,codec_name,profile,width,height,r_frame_rate,duration -of json "${mp4}"`,
      { encoding: "utf8" }
    );
    const data = JSON.parse(out) as {
      streams: Array<{
        codec_type: string;
        codec_name: string;
        profile?: string;
        width?: number;
        height?: number;
        r_frame_rate?: string;
        duration: string;
      }>;
    };
    const v = data.streams.find((s) => s.codec_type === "video");
    const a = data.streams.find((s) => s.codec_type === "audio");
    assert.ok(v, `${mp4} missing video stream`);
    assert.ok(a, `${mp4} missing audio stream`);
    assert.equal(v.codec_name, "h264", `${mp4} video must be h264`);
    assert.equal(v.profile, "Main", `${mp4} video must use H.264 Main profile`);
    assert.equal(v.width, 1280, `${mp4} width must be 1280`);
    assert.equal(v.height, 720, `${mp4} height must be 720`);
    assert.equal(v.r_frame_rate, "24/1", `${mp4} must be true 24fps`);
    assert.equal(a.codec_name, "aac", `${mp4} audio must be aac`);
    const diff = Math.abs(parseFloat(v.duration) - parseFloat(a.duration));
    assert.ok(diff < 0.08, `${mp4} video/audio duration drift too high: ${diff}s`);

    const sil = execSync(
      `ffmpeg -i "${mp4}" -af silencedetect=n=-50dB:d=1.5 -f null - 2>&1 || true`,
      { encoding: "utf8" }
    );
    assert.equal(sil.includes("silence_duration"), false, `${mp4} contains dead silence gap >1.5s @ -50dB`);

    const tailVol = execSync(
      `ffmpeg -hide_banner -sseof -0.95 -i "${mp4}" -af volumedetect -f null - 2>&1`,
      { encoding: "utf8" }
    );
    const maxMatch = tailVol.match(/max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
    assert.ok(maxMatch, `${mp4} missing tail max_volume reading`);
    assert.ok(
      parseFloat(maxMatch[1]) <= -60,
      `${mp4} has trailing audio noise/burst in final 0.95s (max_volume=${maxMatch[1]} dB)`
    );
  }
});

test("all 6 v5 VTT files are valid, <=2 lines/cue, non-overlapping, free of forbidden claims, and Pro v5 has no silent tail", () => {
  const vtts = [
    "public/assets/demos/demo-colocacion-v5.vtt",
    "public/assets/demos/demo-cobrar-v5.vtt",
    "public/assets/demos/demo-tu-renta-vs-pro-v5.vtt",
    "public/assets/demos/demo-atender-v5.vtt",
    "public/assets/demos/demo-financiamientos-v5.vtt",
    "public/assets/demos/demo-precios-alianza-v5.vtt",
  ];
  const banned = ["4 documentos", "cuatro documentos", "4 archivos", "4/4", "desbloquea", "405", "simulación", "constancia emitida", "folio"];
  for (const p of vtts) {
    const raw = fs.readFileSync(p, "utf8");
    const cues = parseVtt(raw);
    assert.ok(cues.length >= 4, `${p} expected >=4 cues`);
    for (let i = 0; i < cues.length; i++) {
      assert.ok(cues[i].lines.length <= 2, `${p} cue ${i + 1} exceeds 2 lines`);
      assert.ok(cues[i].end > cues[i].start, `${p} cue ${i + 1} invalid span`);
      if (i > 0) assert.ok(cues[i].start >= cues[i - 1].end - 0.01, `${p} cue ${i + 1} overlaps previous`);
    }
    const lower = cues.map((c) => c.text).join(" ").toLowerCase();
    for (const term of banned) {
      assert.equal(lower.includes(term), false, `${p} contains forbidden term: ${term}`);
    }
  }
  const colText = parseVtt(fs.readFileSync("public/assets/demos/demo-colocacion-v5.vtt", "utf8"))
    .map((c) => c.text)
    .join(" ");
  assert.ok(
    colText.includes("la constancia NOM-151 es el paso previsto para comprobar que el contrato firmado no fue alterado."),
    "Colocación V5 VTT must contain honest NOM-151 planned-step sentence"
  );
  const proCues = parseVtt(fs.readFileSync("public/assets/demos/demo-tu-renta-vs-pro-v5.vtt", "utf8"));
  assert.ok(proCues[proCues.length - 1].end >= 22.0, "Tu Renta vs. Pro V5 must eliminate long silent tail");
});

test("deck preserves approved cover, uses 9 airy product-demo-first slides, wires all 6 v5 clips + VTTs + ::cue CSS, and keeps prices/NOM-151 accurate", () => {
  const { html, scenes, defaultClips } = loadActiveDeck();
  assert.equal(scenes.length, 9);
  assert.ok(html.includes("#clip-video::cue"), "Deck must style video::cue for subtitle readability");

  // Slide 1: Jorge's approved cover preserved
  assert.ok(scenes[0].body.includes("Más rentas,"));
  assert.ok(scenes[0].body.includes("más rápido."));
  assert.ok(scenes[0].body.includes("El sistema operativo de tus rentas por WhatsApp."));
  assert.ok(scenes[0].body.includes("Cierra hoy, cobra puntual"));
  assert.ok(scenes[0].body.includes("y olvídate de perseguir papeles."));

  // Slide 2: Del sí a las llaves (with embedded real video preview)
  assert.ok(scenes[1].body.includes("Del sí a las llaves"));
  assert.ok(scenes[1].body.includes("NOM-151"));
  assert.ok(scenes[1].body.includes('data-launch-demo="1"'));
  assert.ok(scenes[1].body.includes("data:image/jpeg;base64,"));

  // Slide 3: Cobra a tiempo, sin perseguir (with embedded real video preview, no eyebrow)
  assert.ok(scenes[2].body.includes("Cobra a tiempo, sin perseguir"));
  assert.ok(scenes[2].body.includes("$24,500"));
  assert.ok(scenes[2].body.includes("$0"));
  assert.ok(scenes[2].body.includes('data-launch-demo="1"'));
  assert.ok(scenes[2].body.includes("data:image/jpeg;base64,"));

  // Slide 4: Incidencias bajo tu control (completes unbroken operational story before Plans)
  assert.ok(scenes[3].body.includes("Incidencias bajo tu control"));
  assert.ok(scenes[3].body.includes("Visita aprobada (por atender)"));
  assert.ok(scenes[3].body.includes("no es una reparación concluida"));
  assert.ok(scenes[3].body.includes('data-launch-demo="1"'));
  assert.ok(scenes[3].body.includes("data:image/jpeg;base64,"));

  // Slide 5: Tu Renta vs. Tu Renta Pro (clear narrative bridge after Día 1 -> Mes 2)
  assert.ok(scenes[4].body.includes("Tu Renta vs. Tu Renta Pro"));
  assert.ok(scenes[4].body.includes("Solo orden"));
  assert.ok(scenes[4].body.includes("Hasta 4 Checks del mismo cierre"));
  assert.ok(scenes[4].body.includes("Tlachito ilimitado"));
  assert.ok(scenes[4].body.includes('data-launch-demo="1"'));
  assert.ok(scenes[4].body.includes("data:image/jpeg;base64,"));

  // Slide 6: Financiamientos opcionales
  assert.ok(scenes[5].body.includes("Financiamientos opcionales"));
  assert.ok(scenes[5].body.includes("Aparte de los planes"));
  assert.ok(scenes[5].body.includes("Depósito financiado"));
  assert.ok(scenes[5].body.includes("Renta Dividida"));
  assert.ok(scenes[5].body.includes("primera renta del contrato"));
  assert.ok(scenes[5].body.includes("Anticipo de Rentas"));
  assert.equal(scenes[5].body.includes("Adelanto de Comisiones"), false, "Slide 6 should not include Adelanto de Comisiones");
  assert.ok(scenes[5].body.includes('data-launch-demo="1"'));
  assert.ok(scenes[5].body.includes('data-open-calc="1"'));
  assert.ok(scenes[5].body.includes("data:image/jpeg;base64,"));

  // Slide 7: Adelanto de Comisiones (placed BEFORE Kickbacks)
  assert.ok(scenes[6].body.includes("Adelanto de Comisiones"));
  assert.ok(scenes[6].body.includes("$24,500"));
  assert.ok(scenes[6].body.includes("$12,250"));
  assert.ok(scenes[6].body.includes("domicilias la renta"));
  assert.ok(scenes[6].body.includes('data-open-calc="1"'));
  assert.ok(scenes[6].body.includes('data-launch-demo="1"'));
  assert.ok(scenes[6].body.includes("data:image/jpeg;base64,"));

  // Slide 8: Kickbacks en Pro (10% own + 10% referred, zero 15%/$633)
  assert.ok(scenes[7].body.includes("$4,899"));
  assert.ok(scenes[7].body.includes("$422"));
  assert.ok(scenes[7].body.includes("10%"));
  assert.ok(scenes[7].body.includes("canal referido"));
  assert.equal(scenes[7].body.includes("$633"), false, "Slide 8 must not contain outdated $633");
  assert.equal(scenes[7].body.includes("15%"), false, "Slide 8 must not contain outdated 15%");
  assert.ok(scenes[7].body.includes("$1,499.99"));
  assert.ok(scenes[7].body.includes("$5,999.99"));
  assert.ok(scenes[7].body.includes('data-launch-demo="1"'));
  assert.ok(scenes[7].body.includes('data-open-calc="1"'));
  assert.ok(scenes[7].body.includes("data:image/jpeg;base64,"));

  // Slide 9: Dedicated Próximamente (credit line) + Keynote Closing CTA (unified split with real video preview)
  assert.ok(scenes[8].body.toLowerCase().includes("línea de crédito"));
  assert.ok(scenes[8].body.includes("¿Probamos con una"));
  assert.ok(scenes[8].body.includes("renta de tu cartera?"));
  assert.ok(scenes[8].body.includes('data-open-booking="1"'));
  assert.ok(scenes[8].body.includes('data-open-chat="intro"'));
  assert.ok(scenes[8].body.includes('data-open-faq="1"'));
  assert.ok(scenes[8].body.includes("data:image/jpeg;base64,"));
  assert.equal(html.toLowerCase().includes("uso de fondos"), false);
  assert.equal(html.toLowerCase().includes("ronda de inversión"), false);

  // Clips wiring & VTT alignment synced to new 4-act order (v5, clips 2-7)
  assert.equal(defaultClips["2"].src, "/assets/demos/demo-colocacion-v5.mp4");
  assert.equal(defaultClips["2"].vtt, "/assets/demos/demo-colocacion-v5.vtt");
  assert.equal(defaultClips["3"].src, "/assets/demos/demo-cobrar-v5.mp4");
  assert.equal(defaultClips["3"].vtt, "/assets/demos/demo-cobrar-v5.vtt");
  assert.equal(defaultClips["4"].src, "/assets/demos/demo-atender-v5.mp4");
  assert.equal(defaultClips["4"].vtt, "/assets/demos/demo-atender-v5.vtt");
  assert.equal(defaultClips["5"].src, "/assets/demos/demo-tu-renta-vs-pro-v5.mp4");
  assert.equal(defaultClips["5"].vtt, "/assets/demos/demo-tu-renta-vs-pro-v5.vtt");
  assert.equal(defaultClips["6"].src, "/assets/demos/demo-financiamientos-v5.mp4");
  assert.equal(defaultClips["6"].vtt, "/assets/demos/demo-financiamientos-v5.vtt");
  assert.equal(defaultClips["7"].src, "/assets/demos/demo-precios-alianza-v5.mp4");
  assert.equal(defaultClips["7"].vtt, "/assets/demos/demo-precios-alianza-v5.vtt");

  for (const k of ["2", "3", "4", "5", "6", "7"]) {
    const vttCues = parseVtt(fs.readFileSync(`public${defaultClips[k].vtt}`, "utf8"));
    for (const c of vttCues) {
      assert.ok(defaultClips[k].script.includes(c.text), `Slide ${k} Ver guion missing cue: ${c.text}`);
    }
  }

  // Interactive async WhatsApp upgrades: live calculator, 6-chapter playlist, booking CTA, Tlachito WhatsApp demo + in-chat FAQ, mobile-first stage
  assert.ok(html.includes('id="calc-modal"'), "Deck must include interactive calculator modal");
  assert.ok(html.includes('id="booking-modal"'), "Deck must include booking/Calendly CTA modal");
  assert.ok(html.includes('id="clip-chapters"'), "Deck must include interactive 6-chapter playlist");
  assert.ok(html.includes('id="chat-modal"'), "Deck must include interactive WhatsApp Tlachito simulator modal");
  assert.equal(html.includes('id="faq-modal"'), false, "FAQ must live natively inside WhatsApp instead of a separate dialog");
  assert.ok(html.includes("¿Qué quieres saber?"), "WhatsApp Tlachito must greet with interactive '¿Qué quieres saber?' FAQ menu");
  assert.ok(html.includes("wa-menu-item"), "WhatsApp chat must render interactive in-bubble FAQ menu buttons");
  assert.ok(html.includes('id="mobile-stage"'), "Deck must include native mobile-first stage");

  // Audit regression guards
  assert.ok(html.includes(".reveal.visible{opacity:1;transform:translateY(0);pointer-events:auto}"), "Visible reveals must restore pointer-events:auto");
  assert.ok(html.includes('id="vshadow"'), "SVG defs must define #vshadow filter used by video preview cards");
  assert.ok(html.includes('!$("chat-modal").hidden'), "Global keydown shortcuts must ignore input when chat modal is open");
  assert.ok(html.includes("grid-template-columns:minmax(0,1fr)"), "Mobile Tlachito stage must constrain column width with minmax(0,1fr)");

  // Clip titles & real MP4 durations match ffprobe values
  assert.ok(defaultClips["4"].title.startsWith("Demo 03 · Atender"), `Clip 4 title must start with Demo 03 · Atender, got ${defaultClips["4"].title}`);
  assert.ok(defaultClips["5"].title.startsWith("Demo 04 · Tu Renta"), `Clip 5 title must start with Demo 04 · Tu Renta, got ${defaultClips["5"].title}`);
  assert.equal((defaultClips["2"] as ClipDef & { duration?: string }).duration, "0:44");
  assert.equal((defaultClips["3"] as ClipDef & { duration?: string }).duration, "0:21");
  assert.equal((defaultClips["4"] as ClipDef & { duration?: string }).duration, "0:21");
  assert.equal((defaultClips["5"] as ClipDef & { duration?: string }).duration, "0:24");
  assert.equal((defaultClips["6"] as ClipDef & { duration?: string }).duration, "0:43");
  assert.equal((defaultClips["7"] as ClipDef & { duration?: string }).duration, "1:03");
  assert.ok(scenes[8].body.includes(">3:36<"), "Slide 9 total duration badge must be 3:36");

  // Metadata synced to Ámsterdam 73
  const meta = JSON.parse(fs.readFileSync("metadata.json", "utf8")) as { description?: string };
  assert.ok(meta.description?.includes("Ámsterdam 73"), "metadata.json must reference Ámsterdam 73");
  assert.equal(meta.description?.includes("405"), false, "metadata.json must not reference legacy Depto. 405");
});
