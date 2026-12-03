import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ArrowUpRight, Code2, FileCode2, RotateCcw } from "lucide-react";
import { OdometerNumber } from "./OdometerNumber";
import { useCanHover } from "../hooks/useIsDesktop";

interface BreakdownItem {
  id: string;
  keyLabel: string;
  label: string;
  roleNote: string;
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
}

type StatsViewMode = "languages" | "extensions";

const TOTAL_FILES_REFERENCE = 50490;

const EXTENSION_STATS: BreakdownItem[] = [
  {
    id: ".ts",
    keyLabel: ".ts",
    label: "TypeScript",
    roleNote: "Web-Plattformen, APIs, MCP-Server und typsichere Backends.",
    count: 19658,
    barClass: "bg-white",
    projectCategory: "Web",
  },
  {
    id: ".js",
    keyLabel: ".js",
    label: "JavaScript",
    roleNote: "Node.js-Skripte, Desktop-Module und leichte Web-Services.",
    count: 15888,
    barClass: "bg-emerald-400",
    projectCategory: "Tools",
  },
  {
    id: ".xml",
    keyLabel: ".xml",
    label: "XML & Manifeste",
    roleNote: "Konfigurationen, UI-Layouts und plattformspezifische Schemas.",
    count: 4597,
    barClass: "bg-neutral-400",
  },
  {
    id: ".h",
    keyLabel: ".h",
    label: "C / C++ Header",
    roleNote: "Systemnahe Desktop-Bibliotheken und Native-Erweiterungen.",
    count: 3120,
    barClass: "bg-neutral-500",
    projectCategory: "Tools",
  },
  {
    id: ".json",
    keyLabel: ".json",
    label: "JSON",
    roleNote: "Strukturierte Projektkonfiguration, Paketlisten und Datenmodelle.",
    count: 2118,
    barClass: "bg-neutral-600",
  },
  {
    id: ".py",
    keyLabel: ".py",
    label: "Python",
    roleNote: "Discord-Bots, Automatisierungs-Skripte und Flask-Backends.",
    count: 1791,
    barClass: "bg-emerald-600",
    projectCategory: "Bots",
  },
  {
    id: ".md",
    keyLabel: ".md",
    label: "Markdown",
    roleNote: "Technische Dokumentation, Changelogs und Architektur-Notizen.",
    count: 1401,
    barClass: "bg-neutral-700",
  },
  {
    id: ".tsx",
    keyLabel: ".tsx",
    label: "TypeScript JSX",
    roleNote: "React-Interfaces, modulare UI-Views und interaktive Tools.",
    count: 549,
    barClass: "bg-emerald-300",
    projectCategory: "Web",
  },
];

const LANGUAGE_GROUP_STATS: BreakdownItem[] = [
  {
    id: "ts-react",
    keyLabel: "TS / TSX",
    label: "TypeScript & React",
    roleNote: "Kern aller modernen Web-Apps, Dashboards und MCP-Schnittstellen.",
    count: 19658 + 549,
    barClass: "bg-white",
    projectCategory: "Web",
  },
  {
    id: "js-node",
    keyLabel: "JS / Node",
    label: "JavaScript",
    roleNote: "Automatisierung, Electron-Desktop-Logik und Express-Dienste.",
    count: 15888,
    barClass: "bg-emerald-400",
    projectCategory: "Tools",
  },
  {
    id: "config-docs",
    keyLabel: "XML / JSON / MD",
    label: "Struktur & Doku",
    roleNote: "Saubere Trennung von Konfiguration, Schemas und Dokumentation.",
    count: 4597 + 2118 + 1401,
    barClass: "bg-neutral-500",
  },
  {
    id: "cpp-native",
    keyLabel: "C / C++",
    label: "System & Header",
    roleNote: "Performance-kritische Desktop- und System-Integrationen.",
    count: 3120,
    barClass: "bg-neutral-600",
    projectCategory: "Tools",
  },
  {
    id: "python",
    keyLabel: "Python",
    label: "Python",
    roleNote: "Modularer Bot-Betrieb, KI-Workflows und Server-Skripte.",
    count: 1791,
    barClass: "bg-emerald-600",
    projectCategory: "Bots",
  },
];

const SUMMARY_METRICS: SummaryMetric[] = [
  {
    label: "Code-Dateien",
    target: 50000,
    suffix: "+",
    baseDelayMs: 60,
    maxCycles: 2,
  },
  {
    label: "Zeilen Code",
    target: 12500000,
    suffix: "+",
    baseDelayMs: 140,
    maxCycles: 2,
  },
  {
    label: "Zeichen gesamt",
    target: 500000000,
    suffix: "+",
    baseDelayMs: 220,
    maxCycles: 2,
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
  const [viewMode, setViewMode] = useState<StatsViewMode>("languages");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [animationRunId, setAnimationRunId] = useState(0);

  const shouldReduceMotion = useReducedMotion();
  const canHover = useCanHover();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.12 });

  const spotlightX = useMotionValue(0);
  const spotlightY = useMotionValue(0);
  const spotlightOpacity = useMotionValue(0);
  const smoothGlowOpacity = useSpring(spotlightOpacity, { stiffness: 240, damping: 28 });
  const spotlightBg = useMotionTemplate`radial-gradient(420px circle at ${spotlightX}px ${spotlightY}px, rgba(255, 255, 255, 0.055), rgba(52, 211, 153, 0.04) 48%, transparent 74%)`;

  const items = viewMode === "languages" ? LANGUAGE_GROUP_STATS : EXTENSION_STATS;
  const maxItemCount = items[0]?.count ?? 1;
  const coveredCount = items.reduce((sum, item) => sum + item.count, 0);
  const otherCount = Math.max(0, TOTAL_FILES_REFERENCE - coveredCount);

  const focusedId = hoveredId ?? pinnedId;
  const activeItem =
    (focusedId ? items.find((i) => i.id === focusedId) : null) ?? items[0];

  const handleTogglePin = (id: string) => {
    setPinnedId((prev) => (prev === id ? null : id));
  };

  const handleReplay = () => {
    setAnimationRunId((prev) => prev + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !canHover || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    spotlightX.set(e.clientX - rect.left);
    spotlightY.set(e.clientY - rect.top);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !canHover || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    spotlightX.set(e.clientX - rect.left);
    spotlightY.set(e.clientY - rect.top);
    spotlightOpacity.set(1);
  };

  const handlePointerLeave = () => {
    spotlightOpacity.set(0);
  };

  return (
    <div
      ref={containerRef}
      className="mt-8 sm:mt-10 text-left"
      id="coding-drive-stats"
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className="relative rounded-[22px] sm:rounded-[28px] border border-neutral-800 bg-neutral-950/95 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        {!shouldReduceMotion && canHover && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              background: spotlightBg,
              opacity: smoothGlowOpacity,
            }}
          />
        )}

        <div className="relative z-10">
          {/* Header Bar */}
          <div className="px-5 sm:px-7 py-5 border-b border-neutral-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.04em] text-emerald-400/90 mb-1">
                Codebasis-Auswertung
              </p>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[0.015em] text-white">
                  Volumen &amp; Sprachen
                </h3>
                <span className="text-xs text-neutral-500">
                  Ohne <span className="font-mono text-neutral-400">node_modules</span>,{" "}
                  <span className="font-mono text-neutral-400">.venv</span>,{" "}
                  <span className="font-mono text-neutral-400">dist</span> &amp;{" "}
                  <span className="font-mono text-neutral-400">build</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <LayoutGroup id="coding-stats-mode">
                <div
                  role="tablist"
                  aria-label="Ansicht der Codebasis-Statistik"
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-900/80 border border-neutral-800/80"
                >
                  {[
                    { id: "languages" as const, label: "Sprachen", icon: <Code2 size={12} /> },
                    { id: "extensions" as const, label: "Dateitypen", icon: <FileCode2 size={12} /> },
                  ].map((tab) => {
                    const active = viewMode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setViewMode(tab.id);
                          setHoveredId(null);
                          setPinnedId(null);
                        }}
                        className={`relative min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                          active ? "text-black font-semibold" : "text-neutral-400 hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="coding-stats-pill"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 460, damping: 34, mass: 0.75 }
                            }
                            className="absolute inset-0 rounded-lg bg-white shadow-sm"
                          />
                        )}
                        <span className="relative z-10 inline-flex">{tab.icon}</span>
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-900/70 hover:border-neutral-600 text-xs font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer shrink-0"
                aria-label="Zahlen- und Balken-Animation erneut abspielen"
              >
                <motion.span
                  key={`icon-${animationRunId}`}
                  initial={shouldReduceMotion || animationRunId === 0 ? false : { rotate: -360 }}
                  animate={{ rotate: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex"
                >
                  <RotateCcw size={12} />
                </motion.span>
                <span>Replay</span>
              </button>
            </div>
          </div>

          {/* 4-Column Hairline KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-neutral-900">
            {SUMMARY_METRICS.map((metric, idx) => (
              <div
                key={metric.label}
                className={`px-5 sm:px-7 py-4 sm:py-5 border-neutral-900 ${
                  idx % 2 === 1 ? "border-l" : ""
                } ${idx >= 2 ? "border-t lg:border-t-0" : ""} ${
                  idx > 0 ? "lg:border-l" : ""
                }`}
              >
                <div className="text-xs text-neutral-500 mb-1.5">{metric.label}</div>
                <div className="font-display text-lg sm:text-2xl font-bold text-white truncate">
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
              </div>
            ))}
          </div>

          {/* Interactive Split Body */}
          <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left: Proportional Spectrum Bar + Active Detail Inspector */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs text-neutral-500 mb-2.5">
                  <span>Proportionale Verteilung</span>
                  <span className="font-mono text-[11px] tabular-nums text-neutral-400">
                    {formatInt(TOTAL_FILES_REFERENCE)} Dateien
                  </span>
                </div>

                <div
                  className="h-3.5 w-full rounded-lg overflow-hidden bg-neutral-900 flex gap-px p-[1px] border border-neutral-800/80"
                  role="group"
                  aria-label="Proportionale Verteilung der Codebasis"
                >
                  {items.map((item, idx) => {
                    const widthPct = (item.count / TOTAL_FILES_REFERENCE) * 100;
                    const isFocused = activeItem.id === item.id;
                    const isDimmed = focusedId !== null && focusedId !== item.id;

                    return (
                      <button
                        key={`${viewMode}-${item.id}-${animationRunId}`}
                        type="button"
                        onClick={() => handleTogglePin(item.id)}
                        onMouseEnter={() => setHoveredId(item.id)}
                        onFocus={() => setHoveredId(item.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onBlur={() => setHoveredId(null)}
                        style={{ width: `${Math.max(widthPct, 1.8)}%` }}
                        className={`relative h-full overflow-hidden rounded-[4px] cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white transition-opacity duration-150 ${
                          isDimmed ? "opacity-30" : isFocused ? "opacity-100" : "opacity-85"
                        }`}
                        aria-label={`${item.label}: ${formatInt(item.count)} Dateien`}
                      >
                        <motion.span
                          initial={shouldReduceMotion ? false : { scaleX: 0 }}
                          animate={isInView ? { scaleX: 1 } : undefined}
                          transition={{
                            duration: 0.45,
                            delay: shouldReduceMotion ? 0 : 0.1 + idx * 0.04,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={`block h-full w-full origin-left ${item.barClass}`}
                        />
                      </button>
                    );
                  })}

                  {otherCount > 0 && (
                    <div
                      key={`other-${viewMode}-${animationRunId}`}
                      style={{ width: `${(otherCount / TOTAL_FILES_REFERENCE) * 100}%` }}
                      className={`h-full overflow-hidden rounded-[4px] transition-opacity duration-150 ${
                        focusedId !== null ? "opacity-30" : "opacity-100"
                      }`}
                      title={`Weitere Endungen: ${formatInt(otherCount)} Dateien`}
                    >
                      <motion.span
                        initial={shouldReduceMotion ? false : { scaleX: 0 }}
                        animate={isInView ? { scaleX: 1 } : undefined}
                        transition={{
                          duration: 0.4,
                          delay: shouldReduceMotion ? 0 : 0.1 + items.length * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="block h-full w-full origin-left bg-neutral-800"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Active Item Inspector */}
              <div className="pt-4 border-t border-neutral-900">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={`${viewMode}-${activeItem.id}`}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
                      <span className="font-mono text-neutral-300">
                        {activeItem.keyLabel}
                        {pinnedId === activeItem.id ? " · Fixiert" : ""}
                      </span>
                      <span className="font-mono tabular-nums text-emerald-400 font-medium">
                        {formatPercent(activeItem.count)} % Anteil
                      </span>
                    </div>

                    <div>
                      <div className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                        {activeItem.label}
                      </div>
                      <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed mt-1.5">
                        {activeItem.roleNote}
                      </p>
                    </div>

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                      <div className="font-mono text-xs text-neutral-300 tabular-nums">
                        <span className="text-white font-semibold">
                          {formatInt(activeItem.count)}
                        </span>{" "}
                        analysierte Dateien
                      </div>

                      {activeItem.projectCategory && onFilterProjectsByCategory && (
                        <button
                          type="button"
                          onClick={() => onFilterProjectsByCategory(activeItem.projectCategory!)}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-900/75 hover:border-neutral-600 text-xs font-medium text-neutral-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>{activeItem.projectCategory}-Projekte</span>
                          <ArrowUpRight size={13} className="text-emerald-400" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Right: Interactive Ranked Breakdown Rows */}
            <div className="lg:col-span-7 divide-y divide-neutral-900 border-t lg:border-t-0 border-neutral-900">
              {items.map((item, idx) => {
                const isSelected = activeItem.id === item.id;
                const isPinned = pinnedId === item.id;
                const isDimmed = focusedId !== null && !isSelected;
                const fillRatio = item.count / maxItemCount;

                return (
                  <button
                    key={`${viewMode}-row-${item.id}`}
                    type="button"
                    onClick={() => handleTogglePin(item.id)}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onFocus={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onBlur={() => setHoveredId(null)}
                    aria-pressed={isPinned}
                    className={`group w-full py-3 px-3 -mx-3 sm:px-4 sm:-mx-4 rounded-xl text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white ${
                      isSelected ? "bg-neutral-900/65" : "hover:bg-neutral-900/40"
                    } ${isDimmed ? "opacity-50" : "opacity-100"}`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-xs font-medium text-white shrink-0">
                          {item.keyLabel}
                        </span>
                        <span className="text-xs text-neutral-400 truncate">
                          {item.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 font-mono text-xs tabular-nums">
                        <span className="text-neutral-200">
                          <OdometerNumber
                            value={item.count}
                            active={isInView}
                            runId={animationRunId}
                            baseDelayMs={110 + idx * 35}
                            digitStaggerMs={28}
                            baseCycles={1}
                            maxCycles={1}
                            stiffness={85}
                            damping={18}
                          />
                        </span>
                        <span className="text-neutral-500 w-12 text-right">
                          {formatPercent(item.count)}%
                        </span>
                      </div>
                    </div>

                    <div
                      aria-hidden="true"
                      className="h-1.5 w-full rounded-full bg-neutral-900 overflow-hidden"
                    >
                      <motion.div
                        key={`row-bar-${viewMode}-${item.id}-${animationRunId}`}
                        initial={shouldReduceMotion ? false : { scaleX: 0 }}
                        animate={isInView ? { scaleX: fillRatio } : undefined}
                        transition={{
                          duration: 0.55,
                          delay: shouldReduceMotion ? 0 : 0.15 + idx * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`h-full w-full origin-left rounded-full ${item.barClass}`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
