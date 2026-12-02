import React, { useEffect, useMemo } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

interface OdometerDigitProps {
  key?: string | number;
  digit: number;
  cycles: number;
  delayMs: number;
  active: boolean;
  runId: number;
  stiffness: number;
  damping: number;
}

function OdometerDigit({
  digit,
  cycles,
  delayMs,
  active,
  runId,
  stiffness,
  damping,
}: OdometerDigitProps) {
  const shouldReduceMotion = useReducedMotion();
  const totalSlots = (cycles + 1) * 10;
  const targetSlot = cycles * 10 + digit;
  const targetPercent = (targetSlot / totalSlots) * 100;

  const targetY = useMotionValue(shouldReduceMotion ? targetPercent : 0);
  const springY = useSpring(targetY, {
    stiffness,
    damping,
    mass: 0.9,
    restDelta: 0.001,
  });
  const yTransform = useTransform(springY, (latest) => `-${latest}%`);

  useEffect(() => {
    if (shouldReduceMotion) {
      targetY.jump(targetPercent);
      springY.jump(targetPercent);
      return;
    }

    if (!active) {
      targetY.jump(0);
      springY.jump(0);
      return;
    }

    targetY.jump(0);
    springY.jump(0);

    const timer = window.setTimeout(() => {
      targetY.set(targetPercent);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [active, runId, targetPercent, delayMs, shouldReduceMotion, targetY, springY]);

  const slots = useMemo(
    () => Array.from({ length: totalSlots }, (_, idx) => idx % 10),
    [totalSlots]
  );

  return (
    <span
      className="relative inline-block h-[1.2em] leading-[1.2em] w-[1ch] overflow-hidden align-middle"
      aria-hidden="true"
    >
      <motion.span
        style={{ y: yTransform }}
        className="flex flex-col w-full will-change-transform"
      >
        {slots.map((n, idx) => (
          <span
            key={idx}
            className="flex h-[1.2em] leading-[1.2em] w-full shrink-0 items-center justify-center select-none"
          >
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export interface OdometerNumberProps {
  key?: string | number;
  value: number;
  suffix?: string;
  active: boolean;
  runId?: number;
  baseDelayMs?: number;
  digitStaggerMs?: number;
  baseCycles?: number;
  maxCycles?: number;
  stiffness?: number;
  damping?: number;
  className?: string;
}

const formatGermanInt = (value: number) => new Intl.NumberFormat("de-DE").format(value);

export function OdometerNumber({
  value,
  suffix = "",
  active,
  runId = 0,
  baseDelayMs = 0,
  digitStaggerMs = 55,
  baseCycles = 1,
  maxCycles = 2,
  stiffness = 65,
  damping = 15,
  className = "",
}: OdometerNumberProps) {
  const formatted = useMemo(() => formatGermanInt(value), [value]);
  const tokens = useMemo(() => formatted.split(""), [formatted]);

  let digitCounter = 0;

  return (
    <span className={`inline-flex items-center font-mono tabular-nums leading-none ${className}`}>
      <span className="sr-only">
        {formatted}
        {suffix}
      </span>
      <span className="inline-flex items-center" aria-hidden="true">
        {tokens.map((char, idx) => {
          if (/^\d$/.test(char)) {
            const currentDigitIdx = digitCounter;
            digitCounter += 1;
            const cycles = Math.min(
              maxCycles,
              baseCycles + (currentDigitIdx >= 2 ? 1 : 0)
            );
            return (
              <OdometerDigit
                key={`d-${idx}`}
                digit={Number(char)}
                cycles={cycles}
                delayMs={baseDelayMs + currentDigitIdx * digitStaggerMs}
                active={active}
                runId={runId}
                stiffness={stiffness}
                damping={damping}
              />
            );
          }

          return (
            <span
              key={`sep-${idx}`}
              className="inline-flex h-[1.2em] items-center justify-center leading-none select-none"
            >
              {char}
            </span>
          );
        })}
        {suffix ? (
          <span className="inline-flex h-[1.2em] items-center leading-none whitespace-pre select-none">
            {suffix}
          </span>
        ) : null}
      </span>
    </span>
  );
}
