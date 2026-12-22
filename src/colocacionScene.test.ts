import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { formatMxn } from "./deckEconomics";
import {
  buildPersonalizedJourneyBeats,
  createInitialImmersiveState,
  personalizedProperty,
} from "./immersiveEngine";
import {
  buildColocacionTimeline,
  COLOCACION_DURATION_SEC,
  COLOCACION_MAP_PATH,
  COLOCACION_TIMELINE_SPEC,
  COLOCACION_VTT_PATH,
  isColocacionSyncMessageId,
  resolveColocacionStateAtTime,
  resolvePropertyLabel,
} from "./scenes/colocacionTimeline";

const EXPECTED_BEAT_IDS = [
  "candidato_alta",
  "enlace_visible",
  "documentos_recibidos",
  "check_listo",
  "contrato_firmado",
  "nom151_constancia",
  "entrega_confirmada",
] as const;

const BOUNDARY_RENTS = [
  10500,
  12000,
  19999.99,
  20000,
  40000,
  45000,
  75000,
  23456.78,
] as const;

const FORBIDDEN_PATTERNS = [
  /ámsterdam/i,
  /amsterdam/i,
  /24,500/,
  /24500/,
  /daniela/i,
  /mariana/i,
  /\bcuatro\b/i,
] as const;

function parseVttTimestamp(ts: string): number {
  const [h, m, sMs] = ts.trim().split(":");
  const [s, ms] = sMs.split(".");
  return Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
}

test("Colocación timeline defines exact 7 ordered semantic beats with contiguous duration", () => {
  assert.deepEqual(
    COLOCACION_TIMELINE_SPEC.map((b) => b.id),
    EXPECTED_BEAT_IDS
  );

  for (let i = 0; i < COLOCACION_TIMELINE_SPEC.length; i++) {
    const beat = COLOCACION_TIMELINE_SPEC[i];
    assert.equal(beat.index, i);
    assert.ok(beat.endSec > beat.startSec, `beat ${beat.id} must have positive duration`);
    if (i === 0) {
      assert.equal(beat.startSec, 0);
    } else {
      assert.equal(beat.startSec, COLOCACION_TIMELINE_SPEC[i - 1].endSec);
    }
    assert.ok(beat.vttLines.length >= 1 && beat.vttLines.length <= 2);
  }

  assert.equal(COLOCACION_DURATION_SEC, 42);
});

test("Colocación narration, captions, and VTT are strictly rent-independent and exclude legacy names", () => {
  for (const beat of COLOCACION_TIMELINE_SPEC) {
    const joined = `${beat.markerLabel} ${beat.statusLabel} ${beat.toastLabel ?? ""} ${beat.subtitle} ${beat.vttLines.join(" ")}`;
    for (const pat of FORBIDDEN_PATTERNS) {
      assert.equal(
        pat.test(joined),
        false,
        `Forbidden pattern ${pat} found in beat ${beat.id}: ${joined}`
      );
    }
    assert.equal(/\$\d/.test(beat.subtitle), false, `Subtitle must not hardcode prices: ${beat.subtitle}`);
  }

  const checkBeat = COLOCACION_TIMELINE_SPEC.find((b) => b.id === "check_listo")!;
  assert.match(checkBeat.subtitle, /decidan/i);
  assert.doesNotMatch(checkBeat.subtitle, /aprobación automática|aprobado automáticamente/i);

  const nomBeat = COLOCACION_TIMELINE_SPEC.find((b) => b.id === "nom151_constancia")!;
  assert.match(nomBeat.subtitle, /paso previsto/i);
});

test("Property label resolver matches personalizedProperty for all sample and custom properties", () => {
  const samples = [
    "",
    "   ",
    "Ámsterdam 73 · Condesa",
    "Amsterdam 73",
    "Unidad Lindavista · Depto 4B",
    "Residencial Nápoles 210",
    "Masaryk 114 · Polanco",
  ];
  for (const sample of samples) {
    assert.equal(resolvePropertyLabel({ propertyName: sample }), "Tu propiedad");
    assert.equal(personalizedProperty({ propertyName: sample }), "Tu propiedad");
  }

  assert.equal(
    resolvePropertyLabel({ propertyName: "Torre Reforma 302" }),
    "Torre Reforma 302"
  );
  assert.equal(
    personalizedProperty({ propertyName: "Torre Reforma 302" }),
    "Torre Reforma 302"
  );
});

test("All boundary rents propagate identically across divider, messages, Check PDF, and logs without shifting timestamps", () => {
  for (const rent of BOUNDARY_RENTS) {
    const formatted = formatMxn(rent);
    const timeline = buildColocacionTimeline({
      propertyName: "Ámsterdam 73 · Condesa",
      monthlyRent: rent,
      agencyName: "Tu organización",
    });

    // Timestamps never shift with rent
    assert.deepEqual(
      timeline.map((b) => [b.id, b.startSec, b.endSec]),
      COLOCACION_TIMELINE_SPEC.map((b) => [b.id, b.startSec, b.endSec])
    );

    const endSnap = resolveColocacionStateAtTime(
      { propertyName: "Ámsterdam 73 · Condesa", monthlyRent: rent, agencyName: "Tu organización" },
      COLOCACION_DURATION_SEC
    );

    // Divider reflects exact rent & sanitized property label
    assert.equal(endSnap.messages[0].side, "divider");
    assert.ok(endSnap.messages[0].text.includes(formatted), `Divider missing ${formatted}`);
    assert.doesNotMatch(endSnap.messages[0].text, /ámsterdam|amsterdam/i);

    // Check attachment reflects exact rent & property
    const checkMsg = endSnap.messages.find((m) => m.attachment?.kind === "check_pdf");
    assert.ok(checkMsg?.attachment);
    assert.ok(checkMsg.attachment.subtitle.includes(formatted));
    assert.ok(checkMsg.attachment.subtitle.includes("Tu propiedad"));

    // Contract signed message reflects exact rent
    const contractMsg = endSnap.messages.find((m) => m.id.startsWith("coloc-sync-contrato_firmado-"));
    assert.ok(contractMsg);
    assert.ok(contractMsg.text.includes(formatted));
    assert.ok(contractMsg.cardLines?.some((l) => l.includes(formatted)));

    // No forbidden legacy strings anywhere in reconstructed messages or logs
    const allCopy = [
      ...endSnap.messages.flatMap((m) => [
        m.text,
        m.cardTitle ?? "",
        ...(m.cardLines ?? []),
        m.attachment?.subtitle ?? "",
      ]),
      ...endSnap.logs.map((l) => l.text),
    ].join("\n");

    for (const pat of FORBIDDEN_PATTERNS) {
      assert.equal(pat.test(allCopy), false, `Forbidden pattern ${pat} found for rent ${rent}`);
    }
  }
});

test("Deterministic seek, forward/back scrub, and replay produce zero duplicate message IDs", () => {
  const ctx = { propertyName: "Depto Roma 12", monthlyRent: 23456.78, agencyName: "Inmo Norte" };
  const sampleTimes = [0, 5.4, 16.6, 29.2, 42, 11.0, 23.0, 0, 34.8];

  for (const t of sampleTimes) {
    const snap = resolveColocacionStateAtTime(ctx, t);
    const ids = snap.messages.map((m) => m.id);
    assert.equal(new Set(ids).size, ids.length, `Duplicate message IDs at t=${t}`);
    assert.ok(ids.every(isColocacionSyncMessageId));
    assert.equal(snap.checkUnlocked, t >= 16.6);
    assert.equal(snap.placementCompleted, t >= 34.8);
    assert.equal(snap.logs[0].beatId, snap.beat.id, "Bitácora must show newest beat first");
  }

  // Exact same timestamp always returns byte-identical snapshot
  assert.deepEqual(
    resolveColocacionStateAtTime(ctx, 18.2),
    resolveColocacionStateAtTime(ctx, 18.2)
  );
});

test("buildPersonalizedJourneyBeats derives colocacion directly from COLOCACION_TIMELINE_SPEC", () => {
  const state = createInitialImmersiveState({ monthlyRent: 19999.99, propertyName: "Torre Sur 8" });
  const beats = buildPersonalizedJourneyBeats(state, "colocacion");
  assert.equal(beats.length, COLOCACION_TIMELINE_SPEC.length);
  beats.forEach((b, idx) => {
    assert.equal(b.atSec, COLOCACION_TIMELINE_SPEC[idx].startSec);
    assert.equal(b.markerLabel, COLOCACION_TIMELINE_SPEC[idx].markerLabel);
  });
});

test("WebVTT and timing map JSON exist and match COLOCACION_TIMELINE_SPEC verbatim", () => {
  const vttFile = path.join(process.cwd(), "public", COLOCACION_VTT_PATH);
  const mapFile = path.join(process.cwd(), "public", COLOCACION_MAP_PATH);

  assert.equal(fs.existsSync(vttFile), true);
  assert.equal(fs.existsSync(mapFile), true);

  const vttRaw = fs.readFileSync(vttFile, "utf8").trim();
  assert.ok(vttRaw.startsWith("WEBVTT"));
  const blocks = vttRaw.split(/\n\n+/).slice(1);
  assert.equal(blocks.length, COLOCACION_TIMELINE_SPEC.length);

  blocks.forEach((block, idx) => {
    const lines = block.split("\n");
    const [startRaw, endAndSettings] = lines[0].split(" --> ");
    const endRaw = endAndSettings.split(/\s+/)[0];
    const startSec = parseVttTimestamp(startRaw);
    const endSec = parseVttTimestamp(endRaw);
    const textLines = lines.slice(1);

    assert.equal(startSec, COLOCACION_TIMELINE_SPEC[idx].startSec);
    assert.equal(endSec, COLOCACION_TIMELINE_SPEC[idx].endSec);
    assert.ok(textLines.length >= 1 && textLines.length <= 2);
    assert.deepEqual(textLines, [...COLOCACION_TIMELINE_SPEC[idx].vttLines]);
    if (idx > 0) {
      const prevEnd = parseVttTimestamp(blocks[idx - 1].split("\n")[0].split(" --> ")[1].split(/\s+/)[0]);
      assert.ok(startSec >= prevEnd, "VTT cues must not overlap");
    }
  });

  const mapJson = JSON.parse(fs.readFileSync(mapFile, "utf8")) as {
    durationSec: number;
    vttPath: string;
    rentIndependentNarration: boolean;
    beats: Array<{ id: string; index: number; startSec: number; endSec: number; label: string; panelStep: number }>;
  };

  assert.equal(mapJson.durationSec, COLOCACION_DURATION_SEC);
  assert.equal(mapJson.vttPath, COLOCACION_VTT_PATH);
  assert.equal(mapJson.rentIndependentNarration, true);
  assert.equal(mapJson.beats.length, COLOCACION_TIMELINE_SPEC.length);
  mapJson.beats.forEach((entry, idx) => {
    const spec = COLOCACION_TIMELINE_SPEC[idx];
    assert.equal(entry.id, spec.id);
    assert.equal(entry.index, spec.index);
    assert.equal(entry.startSec, spec.startSec);
    assert.equal(entry.endSec, spec.endSec);
    assert.equal(entry.label, spec.markerLabel);
    assert.equal(entry.panelStep, spec.panelStep);
  });
});
