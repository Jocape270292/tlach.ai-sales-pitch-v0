import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { formatMxn } from "../deckEconomics";
import {
  getProblemTodayContent,
  type OperationFocus,
  type ProblemTodayCard,
} from "../immersiveEngine";

interface ProblemTodayStageProps {
  focus?: OperationFocus;
  monthlyRent?: number;
  monthlyRentalsOperated?: number;
}

const KEYNOTE_EASE = [0.22, 1, 0.36, 1] as const;

function AnimatedCardMetric({
  card,
  delayMs,
}: {
  card: ProblemTodayCard;
  delayMs: number;
}) {
  const prefersReduced = useReducedMotion();
  const target = card.animateNumber;
  const [displayValue, setDisplayValue] = useState<number>(
    prefersReduced || target === undefined ? (target ?? 0) : 0
  );

  useEffect(() => {
    if (target === undefined) return;
    if (prefersReduced) {
      setDisplayValue(target);
      return;
    }

    let rafId = 0;
    let startTime: number | null = null;
    const durationMs = 760;

    const timeoutId = window.setTimeout(() => {
      const tick = (now: number) => {
        if (startTime === null) startTime = now;
        const progress = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayValue(Math.round(target * eased));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, delayMs, prefersReduced]);

  if (target === undefined) {
    return <>{card.metricText}</>;
  }

  if (card.animateCurrency) {
    return <>{formatMxn(displayValue)}</>;
  }

  return (
    <>
      {card.animatePrefix ?? ""}
      {displayValue}
      {card.animateSuffix ?? ""}
    </>
  );
}

export function ProblemTodayStage({
  focus,
  monthlyRent,
  monthlyRentalsOperated,
}: ProblemTodayStageProps) {
  const content = getProblemTodayContent(focus, {
    monthlyRent,
    monthlyRentalsOperated,
  });
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  return (
    <div className="space-y-3">
      {/* Animated Live-Metrics Pain Stage */}
      <div className="divide-y divide-[#ECEFF3] rounded-2xl bg-white border border-[#E4E7EC] shadow-[0_14px_36px_rgba(15,23,42,0.06)] overflow-hidden">
        {content.cards.map((card, idx) => {
          const isSelected = focusedIndex === idx;
          const isDimmed = focusedIndex !== null && focusedIndex !== idx;
          const delaySec = 0.08 + idx * 0.16;

          return (
            <motion.button
              key={`${card.id}-${monthlyRent}-${monthlyRentalsOperated}`}
              type="button"
              onClick={() => setFocusedIndex((cur) => (cur === idx ? null : idx))}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: isDimmed ? 0.52 : 1, y: 0 }}
              transition={{ duration: 0.42, delay: delaySec, ease: KEYNOTE_EASE }}
              className={`w-full text-left px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 transition-colors cursor-pointer ${
                isSelected ? "bg-[#FFF9F8]" : "hover:bg-[#FAFBFD]"
              }`}
            >
              {/* Giant Tabular Pain Metric + Animated Urgency Bar */}
              <div className="sm:w-[162px] shrink-0">
                <div className="text-[22px] sm:text-[25px] font-extrabold text-[#B91C1C] tabular-nums tracking-[-0.03em] leading-none">
                  <AnimatedCardMetric card={card} delayMs={Math.round(delaySec * 1000) + 80} />
                </div>
                <div className="text-[11.5px] font-semibold text-[#64748B] mt-1">
                  {card.metricUnit}
                </div>
                <div
                  className="mt-2 h-[3px] w-full rounded-full bg-[#FDECEC] overflow-hidden"
                  aria-hidden="true"
                >
                  <motion.div
                    className="h-full origin-left rounded-full bg-gradient-to-r from-[#DC2626] to-[#B91C1C]"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: card.meterRatio }}
                    transition={{
                      duration: 0.72,
                      delay: delaySec + 0.18,
                      ease: KEYNOTE_EASE,
                    }}
                  />
                </div>
              </div>

              {/* Human Operational Copy */}
              <div className="min-w-0 flex-1">
                <h2 className="text-[15px] sm:text-[15.5px] font-extrabold text-[#0F172A] tracking-tight leading-snug mb-0.5">
                  {card.title}
                </h2>
                <p className="text-[13px] sm:text-[13.5px] text-[#475569] leading-snug">
                  {card.detail}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Animated Hoy -> Con tlach Contrast Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.44, delay: 0.56, ease: KEYNOTE_EASE }}
        className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#D5EAE2] rounded-2xl bg-[#F3FBF8] border border-[#CBE6DC] overflow-hidden"
      >
        {content.contrast.map((item, idx) => (
          <motion.div
            key={item.after}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.64 + idx * 0.1, ease: KEYNOTE_EASE }}
            className="px-4 py-3"
          >
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[12px] font-semibold text-[#94A3B8] line-through decoration-[#DC2626]/60">
                {item.before}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#008069] shrink-0" aria-hidden="true" />
              <span className="text-[13.5px] font-extrabold text-[#008069] tracking-tight">
                {item.after}
              </span>
            </div>
            <div className="text-[11.5px] font-medium text-[#475569] mt-0.5">{item.note}</div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
