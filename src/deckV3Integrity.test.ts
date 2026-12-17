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

test("source backup MP4s remain intact alongside new v3 deliverables", () => {
  const backups = [
    "public/assets/demos/demo-colocacion.mp4",
    "public/assets/demos/demo-colocacion-v2.mp4",
    "public/assets/demos/demo-colocacion-v2-rev.mp4",
    "public/assets/demos/demo-administracion.mp4",
    "public/assets/demos/demo-administracion-v2-rev.mp4",
    "public/assets/demos/demo-tu-renta-vs-pro.mp4",
  ];
  const deliverables = [
    "public/assets/demos/demo-colocacion-v3.mp4",
    "public/assets/demos/demo-colocacion-v3.vtt",
    "public/assets/demos/demo-cobrar-v3.mp4",
    "public/assets/demos/demo-cobrar-v3.vtt",
    "public/assets/demos/demo-tu-renta-vs-pro.vtt",
    "public/assets/demos/demo-atender-v3.mp4",
    "public/assets/demos/demo-atender-v3.vtt",
  ];
  for (const p of [...backups, ...deliverables]) {
    assert.equal(fs.existsSync(p), true, `Missing file: ${p}`);
    assert.ok(fs.statSync(p).size > 200, `File unexpectedly small: ${p}`);
  }
});

test("all 4 active MP4s are 1280x720 H.264 + AAC with exact video/audio duration parity", () => {
  const clips = [
    "public/assets/demos/demo-colocacion-v3.mp4",
    "public/assets/demos/demo-cobrar-v3.mp4",
    "public/assets/demos/demo-tu-renta-vs-pro.mp4",
    "public/assets/demos/demo-atender-v3.mp4",
  ];
  for (const mp4 of clips) {
    const out = execSync(
      `ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,duration -of json "${mp4}"`,
      { encoding: "utf8" }
    );
    const data = JSON.parse(out) as { streams: Array<{ codec_type: string; codec_name: string; width?: number; height?: number; duration: string }> };
    const v = data.streams.find((s) => s.codec_type === "video");
    const a = data.streams.find((s) => s.codec_type === "audio");
    assert.ok(v, `${mp4} missing video stream`);
    assert.ok(a, `${mp4} missing audio stream`);
    assert.equal(v.codec_name, "h264", `${mp4} video must be h264`);
    assert.equal(v.width, 1280, `${mp4} width must be 1280`);
    assert.equal(v.height, 720, `${mp4} height must be 720`);
    assert.equal(a.codec_name, "aac", `${mp4} audio must be aac`);
    const diff = Math.abs(parseFloat(v.duration) - parseFloat(a.duration));
    assert.ok(diff < 0.08, `${mp4} video/audio duration drift too high: ${diff}s`);
  }
});

test("all 4 VTT files are valid, <=2 lines/cue, non-overlapping, and free of forbidden claims", () => {
  const vtts = [
    "public/assets/demos/demo-colocacion-v3.vtt",
    "public/assets/demos/demo-cobrar-v3.vtt",
    "public/assets/demos/demo-tu-renta-vs-pro.vtt",
    "public/assets/demos/demo-atender-v3.vtt",
  ];
  const banned = ["4 documentos", "cuatro documentos", "4 archivos", "4/4", "desbloquea", "405", "simulación", "constancia emitida", "folio"];
  for (const p of vtts) {
    const raw = fs.readFileSync(p, "utf8");
    const cues = parseVtt(raw);
    assert.ok(cues.length >= 3, `${p} expected >=3 cues`);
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
  const colText = parseVtt(fs.readFileSync("public/assets/demos/demo-colocacion-v3.vtt", "utf8"))
    .map((c) => c.text)
    .join(" ");
  assert.ok(
    colText.includes("La constancia NOM-151 permite comprobar que el contrato firmado no fue alterado."),
    "Colocación V3 VTT must contain conditional NOM-151 sentence"
  );
});

test("deck preserves approved cover, reorganizes by rental stages, wires all 4 clips + VTTs, and keeps prices/NOM-151 accurate", () => {
  const { html, scenes, defaultClips } = loadActiveDeck();
  assert.equal(scenes.length, 7);

  // Slide 1: Jorge's approved cover preserved
  assert.ok(scenes[0].body.includes("Más rentas,"));
  assert.ok(scenes[0].body.includes("más rápido."));
  assert.ok(scenes[0].body.includes("El sistema operativo de tus rentas por WhatsApp."));
  assert.ok(scenes[0].body.includes("Cierra hoy, cobra puntual"));
  assert.ok(scenes[0].body.includes("y olvídate de perseguir papeles."));

  // Slide 2: Del sí a las llaves
  assert.ok(scenes[1].body.includes("Del sí a las llaves"));
  assert.ok(scenes[1].body.includes("NOM-151"));
  assert.ok(scenes[1].body.includes('data-launch-demo="1"'));

  // Slide 3: Cobrar
  assert.ok(scenes[2].body.includes("Cobrar"));
  assert.ok(scenes[2].body.includes("$24,500"));
  assert.ok(scenes[2].body.includes("$0"));
  assert.ok(scenes[2].body.includes('data-launch-demo="1"'));

  // Slide 4: Tu Renta vs. Tu Renta Pro (right after Cobrar!)
  assert.ok(scenes[3].body.includes("Tu Renta vs. Tu Renta Pro"));
  assert.ok(scenes[3].body.includes("Hasta 4 Checks del mismo cierre"));
  assert.ok(scenes[3].body.includes("Tlachito ilimitado"));
  assert.ok(scenes[3].body.includes('data-launch-demo="1"'));

  // Slide 5: Atender
  assert.ok(scenes[4].body.includes("Atender"));
  assert.ok(scenes[4].body.includes("Visita aprobada (por atender)"));
  assert.ok(scenes[4].body.includes("no es una reparación concluida"));
  assert.ok(scenes[4].body.includes('data-launch-demo="1"'));

  // Slide 6: Financiamientos opcionales (separate from plans)
  assert.ok(scenes[5].body.includes("Financiamientos opcionales"));
  assert.ok(scenes[5].body.includes("APARTE DE LOS PLANES"));
  assert.ok(scenes[5].body.includes("Depósito financiado"));
  assert.ok(scenes[5].body.includes("Renta Dividida"));
  assert.ok(scenes[5].body.includes("Anticipo de Rentas"));
  assert.ok(scenes[5].body.includes("Adelanto de Comisiones"));

  // Slide 7: Prices, incentives, Adelanto distinction, closing CTA (no investment / use of funds)
  assert.ok(scenes[6].body.includes("$4,899"));
  assert.ok(scenes[6].body.includes("$422"));
  assert.ok(scenes[6].body.includes("$1,225"));
  assert.ok(scenes[6].body.includes("$10,000"));
  assert.ok(scenes[6].body.includes("$1,499.99"));
  assert.ok(scenes[6].body.includes("$5,999.99"));
  assert.ok(scenes[6].body.includes("¿Probamos con una renta de tu cartera?"));
  assert.equal(html.toLowerCase().includes("uso de fondos"), false);
  assert.equal(html.toLowerCase().includes("ronda de inversión"), false);

  // Clips wiring & VTT alignment
  assert.equal(defaultClips["2"].src, "/assets/demos/demo-colocacion-v3.mp4");
  assert.equal(defaultClips["2"].vtt, "/assets/demos/demo-colocacion-v3.vtt");
  assert.equal(defaultClips["3"].src, "/assets/demos/demo-cobrar-v3.mp4");
  assert.equal(defaultClips["3"].vtt, "/assets/demos/demo-cobrar-v3.vtt");
  assert.equal(defaultClips["4"].src, "/assets/demos/demo-tu-renta-vs-pro.mp4");
  assert.equal(defaultClips["4"].vtt, "/assets/demos/demo-tu-renta-vs-pro.vtt");
  assert.equal(defaultClips["5"].src, "/assets/demos/demo-atender-v3.mp4");
  assert.equal(defaultClips["5"].vtt, "/assets/demos/demo-atender-v3.vtt");

  for (const k of ["2", "3", "4", "5"]) {
    const vttCues = parseVtt(fs.readFileSync(`public${defaultClips[k].vtt}`, "utf8"));
    for (const c of vttCues) {
      assert.ok(defaultClips[k].script.includes(c.text), `Slide ${k} Ver guion missing cue: ${c.text}`);
    }
  }
});
