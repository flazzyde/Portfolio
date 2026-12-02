import React, { useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, FolderCode, RotateCcw } from "lucide-react";
import { OdometerNumber } from "./OdometerNumber";

interface ExtensionStat {
  ext: string;
  label: string;
  count: number;
  barClass: string;
  projectCategory?: string;
}

interface SummaryMetric {
  label: string;
  target: number;
  suffix: string;
  baseDelayMs: number;
  maxCycles: number;
  valueClassName?: string;
}

const TOTAL_FILES_REFERENCE = 50490;

const TOP_EXTENSION_STATS: ExtensionStat[] = [
  { ext: ".ts", label: "TypeScript", count: 19658, barClass: "bg-white/90", projectCategory: "Web" },
  { ext: ".js", label: "JavaScript", count: 15888, barClass: "bg-neutral-300/85", projectCategory: "Tools" },
  { ext: ".xml", label: "XML", count: 4597, barClass: "bg-neutral-500/80" },
  { ext: ".h", label: "C / C++ Header", count: 3120, barClass: "bg-neutral-600/85", projectCategory: "Tools" },
  { ext: ".json", label: "JSON", count: 2118, barClass: "bg-neutral-700" },
  { ext: ".py", label: "Python", count: 1791, barClass: "bg-emerald-400/85", projectCategory: "Bots" },
  { ext: ".md", label: "Markdown", count: 1401, barClass: "bg-neutral-700/80" },
  { ext: ".tsx", label: "TypeScript JSX", count: 549, barClass: "bg-emerald-500/70", projectCategory: "Web" },
];

const MAX_EXTENSION_COUNT = TOP_EXTENSION_STATS[0].count;

const OTHER_COUNT =
  TOTAL_FILES_REFERENCE - TOP_EXTENSION_STATS.reduce((sum, item) => sum + item.count, 0);

const SUMMARY_METRICS: SummaryMetric[] = [
  {
    label: "Code-Dateien",
    target: 50000,
    suffix: "+",
    baseDelayMs: 60,
    maxCycles: 2,
  },
  {
    label: "Zeilen gesamt",
    target: 12500000,
    suffix: "+",
    baseDelayMs: 140,
    maxCycles: 2,
  },
  {
    label: "Zeichen",
    target: 500000000,
    suffix: "+",
    baseDelayMs: 220,
    maxCycles: 2,
    valueClassName: "text-lg sm:text-xl xl:text-2xl",
  },
  {
    label: "Code-Volumen",
    target: 30,
    suffix: "+ GB",
    baseDelayMs: 300,
    maxCycles: 2,
  },
];

const formatInt = (value: number) => new Intl.NumberFormat("de-DE").format(value);

const formatPercent = (count: number) =>
  ((count / TOTAL_FILES_REFERENCE) * 100).toLocaleString("de-DE", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

interface CodingStatsProps {
  onFilterProjectsByCategory?: (category: string) => void;
}

export function CodingStats({ onFilterProjectsByCategory }: CodingStatsProps = {}) {
  const [hoveredExt, setHoveredExt] = useState<string | null>(null);
  const [pinnedExt, setPinnedExt] = useState<string | null>(null);
  const [animationRunId, setAnimationRunId] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.12 });

  const focusedExtKey = hoveredExt ?? pinnedExt;
  const activeExtension = focusedExtKey
    ? TOP_EXTENSION_STATS.find((item) => item.ext === focusedExtKey) ?? null
    : null;

  const togglePin = (ext: string) => {
    setPinnedExt((prev) => (prev === ext ? null : ext));
  };

  const handleReplay = () => {
    setAnimationRunId((prev) => prev + 1);
  };

  return (
    <motion.div
      ref={containerRef}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mt-6 sm:mt-8 rounded-3xl border border-neutral-800/90 bg-neutral-950/75 p-5 sm:p-8 text-left"
      id="coding-drive-stats"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white shrink-0">
            <FolderCode size={18} />
          </div>
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
              Codebasis-Statistik
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400">
              Gesamtübersicht{" "}
              <span aria-hidden="true" className="mx-1.5 text-neutral-700">·</span>
              ohne <span className="font-mono text-neutral-300">node_modules</span>,{" "}
              <span className="font-mono text-neutral-300">.venv</span>,{" "}
              <span className="font-mono text-neutral-300">dist</span> &amp;{" "}
              <span className="font-mono text-neutral-300">build</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 self-start sm:self-auto">
          <span className="font-mono text-xs text-neutral-500 tabular-nums whitespace-nowrap">
            Top {TOP_EXTENSION_STATS.length} Code-Endungen
          </span>
          <button
            type="button"
            onClick={handleReplay}
            className="group inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3.5 sm:px-3 py-2.5 sm:py-1.5 rounded-xl border border-neutral-800 bg-neutral-900/60 hover:border-neutral-600 hover:bg-neutral-900 text-xs font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Zahlen- und Balken-Animation erneut abspielen"
          >
            <motion.span
              key={`icon-${animationRunId}`}
              initial={shouldReduceMotion || animationRunId === 0 ? false : { rotate: -360 }}
              animate={{ rotate: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex"
            >
              <RotateCcw size={12} />
            </motion.span>
            <span>Neu abspielen</span>
          </button>
        </div>
      </div>

      {/* 4 Animated Odometer Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {SUMMARY_METRICS.map((metric, idx) => (
          <motion.div
            key={metric.label}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={isInView ? { opacity: 1, y: 0 } : undefined}
            transition={{
              duration: 0.4,
              delay: shouldReduceMotion ? 0 : idx * 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="rounded-2xl border border-neutral-900 hover:border-neutral-800 bg-neutral-900/35 p-4 transition-colors"
          >
            <div className="text-xs text-neutral-500 mb-1.5">{metric.label}</div>
            <div
              className={`font-display font-bold text-white ${
                metric.valueClassName ?? "text-xl sm:text-2xl"
              }`}
            >
              <OdometerNumber
                value={metric.target}
                suffix={metric.suffix}
                active={isInView}
                runId={animationRunId}
                baseDelayMs={metric.baseDelayMs}
                digitStaggerMs={55}
                baseCycles={1}
                maxCycles={metric.maxCycles}
                stiffness={62}
                damping={15}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Proportional Language Distribution Bar with Staggered Build & Interactive Focus */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 mb-2 min-h-[24px]">
          <span>Größte Code-Endungen {pinnedExt ? "· Klick zum Lösen" : "· Klick für Details"}</span>
          <div className="flex flex-wrap items-center gap-2">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={activeExtension ? activeExtension.ext : "default"}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -3 }}
                transition={{ duration: 0.12, ease: "easeOut" }}
                className={`font-mono tabular-nums ${
                  activeExtension ? "text-white" : "text-neutral-400"
                }`}
              >
                {activeExtension
                  ? `${activeExtension.ext} (${activeExtension.label}) · ${formatInt(activeExtension.count)} Dateien (${formatPercent(activeExtension.count)} %)`
                  : "50.000+ Dateien gesamt"}
              </motion.span>
            </AnimatePresence>

            {activeExtension?.projectCategory && onFilterProjectsByCategory && (
              <button
                type="button"
                onClick={() => onFilterProjectsByCategory(activeExtension.projectCategory!)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-neutral-700 bg-neutral-900 text-[11px] font-medium text-neutral-200 hover:text-white hover:border-neutral-500 transition-colors cursor-pointer"
              >
                <span>Kategorie {activeExtension.projectCategory}</span>
                <ArrowUpRight size={11} />
              </button>
            )}
          </div>
        </div>

        <div
          className="h-3 w-full rounded-full overflow-hidden bg-neutral-900/90 flex gap-[2px] p-[2px]"
          role="group"
          aria-label="Proportionale Verteilung der größten Programmiersprachen und Code-Endungen"
        >
          {TOP_EXTENSION_STATS.map((item, idx) => {
            const widthPct = (item.count / TOTAL_FILES_REFERENCE) * 100;
            const isActive = focusedExtKey === item.ext;
            const isDimmed = focusedExtKey !== null && !isActive;

            return (
              <button
                key={`${item.ext}-${animationRunId}`}
                type="button"
                onClick={() => togglePin(item.ext)}
                onMouseEnter={() => setHoveredExt(item.ext)}
                onFocus={() => setHoveredExt(item.ext)}
                onMouseLeave={() => setHoveredExt(null)}
                onBlur={() => setHoveredExt(null)}
                style={{ width: `${Math.max(widthPct, 1.1)}%` }}
                className={`relative h-full rounded-[2px] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/70 transition-[opacity,transform] duration-150 ${
                  isActive
                    ? "opacity-100 scale-y-125"
                    : isDimmed
                    ? "opacity-30"
                    : "opacity-100"
                }`}
                aria-label={`${item.ext} (${item.label}): ${formatInt(item.count)} Dateien, ${formatPercent(item.count)} Prozent`}
                title={`${item.ext}: ${formatInt(item.count)} Dateien (${formatPercent(item.count)} %)`}
              >
                <motion.span
                  initial={shouldReduceMotion ? false : { scaleX: 0 }}
                  animate={isInView ? { scaleX: 1 } : undefined}
                  transition={{
                    duration: 0.45,
                    delay: shouldReduceMotion ? 0 : 0.14 + idx * 0.055,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`block h-full w-full origin-left ${item.barClass}`}
                />
              </button>
            );
          })}

          <div
            key={`other-${animationRunId}`}
            style={{ width: `${(OTHER_COUNT / TOTAL_FILES_REFERENCE) * 100}%` }}
            className={`h-full rounded-[2px] overflow-hidden transition-opacity duration-150 ${
              focusedExtKey !== null ? "opacity-30" : "opacity-100"
            }`}
            title={`Weitere Endungen: ${formatInt(OTHER_COUNT)} Dateien`}
          >
            <motion.span
              initial={shouldReduceMotion ? false : { scaleX: 0 }}
              animate={isInView ? { scaleX: 1 } : undefined}
              transition={{
                duration: 0.4,
                delay: shouldReduceMotion ? 0 : 0.14 + TOP_EXTENSION_STATS.length * 0.055,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="block h-full w-full origin-left bg-neutral-800"
            />
          </div>
        </div>
      </div>

      {/* Top Code Extensions Grid with Staggered Bars & Synchronized Hover / Click Pin */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {TOP_EXTENSION_STATS.map((item, idx) => {
          const isHighlighted = focusedExtKey === item.ext;
          const isPinned = pinnedExt === item.ext;
          const isDimmed = focusedExtKey !== null && !isHighlighted;
          const relativeFillRatio = item.count / MAX_EXTENSION_COUNT;

          return (
            <motion.button
              key={item.ext}
              type="button"
              onClick={() => togglePin(item.ext)}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={
                isInView
                  ? {
                      opacity: isDimmed ? 0.55 : 1,
                      y: isHighlighted && !shouldReduceMotion ? -2 : 0,
                    }
                  : undefined
              }
              transition={{
                duration: 0.28,
                delay: shouldReduceMotion || focusedExtKey !== null ? 0 : 0.18 + idx * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              onMouseEnter={() => setHoveredExt(item.ext)}
              onFocus={() => setHoveredExt(item.ext)}
              onMouseLeave={() => setHoveredExt(null)}
              onBlur={() => setHoveredExt(null)}
              aria-pressed={isPinned}
              className={`relative overflow-hidden rounded-xl border min-h-[48px] px-3.5 pt-2.5 pb-3 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/70 ${
                isHighlighted
                  ? "border-neutral-500/80 bg-neutral-900/85"
                  : "border-neutral-900 bg-neutral-900/30 hover:border-neutral-800"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-3.5 rounded-[2px] shrink-0 transition-transform duration-150 ${
                      item.barClass
                    } ${isHighlighted ? "scale-y-110" : ""}`}
                  />
                  <span className="font-mono text-xs font-medium text-neutral-200 truncate">
                    {item.ext}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono text-xs tabular-nums">
                  <OdometerNumber
                    value={item.count}
                    active={isInView}
                    runId={animationRunId}
                    baseDelayMs={160 + idx * 45}
                    digitStaggerMs={32}
                    baseCycles={1}
                    maxCycles={1}
                    stiffness={85}
                    damping={18}
                    className="text-neutral-200"
                  />
                  <span className="text-[11px] text-neutral-500 hidden sm:inline">
                    {formatPercent(item.count)}%
                  </span>
                </div>
              </div>

              {/* Proportional Share Hairline Indicator */}
              <div
                aria-hidden="true"
                className="mt-2.5 h-[2px] w-full rounded-full bg-neutral-900 overflow-hidden"
              >
                <motion.div
                  key={`tile-bar-${item.ext}-${animationRunId}`}
                  initial={shouldReduceMotion ? false : { scaleX: 0 }}
                  animate={isInView ? { scaleX: relativeFillRatio } : undefined}
                  transition={{
                    duration: 0.65,
                    delay: shouldReduceMotion ? 0 : 0.25 + idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`h-full w-full origin-left ${item.barClass} ${
                    isHighlighted ? "opacity-100" : "opacity-75"
                  }`}
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
