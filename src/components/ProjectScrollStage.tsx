import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  Maximize2,
  MessageSquare,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import type { ModalProject } from "./ProjectModal";
import { useHorizontalSwipe, useIsDesktop } from "../hooks/useIsDesktop";

type DetailTab = "overview" | "features" | "tech";

interface ProjectScrollStageProps {
  projects: ModalProject[];
  onOpenFullscreen: (project: ModalProject) => void;
  focusProjectId?: string | null;
}

const DETAIL_TABS: Array<{ id: DetailTab; label: string; icon: React.ReactNode }> = [
  { id: "overview", label: "Überblick", icon: <Sparkles size={13} /> },
  { id: "features", label: "Features", icon: <Layers size={13} /> },
  { id: "tech", label: "Technik", icon: <Terminal size={13} /> },
];

function getProjectNote(project: ModalProject): string {
  switch (project.id) {
    case "flazzy-mcp":
      return "Flazzy MCP bildet die kostenlose Brücke zwischen modernen KI-Assistenten und dem echten Web – inklusive transparentem Dashboard ohne Prompt-Logging.";
    case "flazzy-toolbox":
      return "Flazzy Toolbox wurde als datenschutzfreundliche, modulare Windows-Produktivitätszentrale gebaut: Alle Daten verbleiben 100% lokal ohne Account-Zwang.";
    case "cloun":
      return "Die Entwicklung von Cloun wurde offiziell abgebrochen. Das Projekt wird nicht mehr weitergeführt und dient als archivierte Referenz.";
    case "9":
      return "WebAI war eine modulare Plattform für KI-gestützte Web-Services und dient heute als archivierte Code-Referenz.";
    default:
      return "Weitere technische Hintergründe, Lösungsansätze und Code-Details bespreche ich gerne im direkten Gespräch.";
  }
}

export function ProjectScrollStage({
  projects,
  onOpenFullscreen,
  focusProjectId = null,
}: ProjectScrollStageProps) {
  const shouldReduceMotion = useReducedMotion();
  const isDesktop = useIsDesktop(1024);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const mobileRailRef = useRef<HTMLDivElement | null>(null);
  const jumpLockTimeoutRef = useRef<number | null>(null);
  const isProgrammaticJumpRef = useRef(false);
  const hasMountedMobileRailRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");

  const spotlightX = useMotionValue(0);
  const spotlightY = useMotionValue(0);
  const spotlightOpacity = useMotionValue(0);
  const smoothGlowOpacity = useSpring(spotlightOpacity, {
    stiffness: 240,
    damping: 28,
  });
  const spotlightBg = useMotionTemplate`radial-gradient(420px circle at ${spotlightX}px ${spotlightY}px, rgba(255, 255, 255, 0.055), transparent 72%)`;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const projectsKey = projects.map((p) => p.id).join("|");
  useEffect(() => {
    isProgrammaticJumpRef.current = false;
    setActiveIndex(0);
  }, [projectsKey]);

  useEffect(() => {
    if (!focusProjectId) return;
    const foundIdx = projects.findIndex((p) => p.id === focusProjectId);
    if (foundIdx >= 0) {
      setActiveIndex(foundIdx);
    }
  }, [focusProjectId, projects]);

  useEffect(() => {
    return () => {
      if (jumpLockTimeoutRef.current) {
        window.clearTimeout(jumpLockTimeoutRef.current);
      }
    };
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isDesktop || isProgrammaticJumpRef.current || projects.length <= 1) return;
    const clamped = Math.min(0.9999, Math.max(0, latest));
    const nextIdx = Math.min(
      projects.length - 1,
      Math.max(0, Math.floor(clamped * projects.length))
    );
    setActiveIndex((prev) => (prev !== nextIdx ? nextIdx : prev));
  });

  useEffect(() => {
    if (!hasMountedMobileRailRef.current) {
      hasMountedMobileRailRef.current = true;
      return;
    }
    const container = mobileRailRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>(
      `[data-mobile-rail-idx="${activeIndex}"]`
    );
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeIndex, shouldReduceMotion]);

  const jumpToProject = (idx: number) => {
    const clampedIdx = Math.min(projects.length - 1, Math.max(0, idx));
    setActiveIndex(clampedIdx);

    if (!isDesktop) return;

    const trackEl = trackRef.current;
    if (!trackEl || projects.length <= 1) return;

    const rect = trackEl.getBoundingClientRect();
    const scrollableSpan = rect.height - window.innerHeight;
    if (scrollableSpan <= 0) return;

    const trackTop = rect.top + window.scrollY;
    const targetProgress =
      clampedIdx === 0
        ? 0.02
        : clampedIdx === projects.length - 1
        ? 0.98
        : (clampedIdx + 0.5) / projects.length;

    const targetY = trackTop + targetProgress * scrollableSpan;

    isProgrammaticJumpRef.current = true;
    if (jumpLockTimeoutRef.current) {
      window.clearTimeout(jumpLockTimeoutRef.current);
    }

    const releaseLock = () => {
      isProgrammaticJumpRef.current = false;
      window.removeEventListener("scrollend", releaseLock);
    };
    window.addEventListener("scrollend", releaseLock, { once: true });
    jumpLockTimeoutRef.current = window.setTimeout(releaseLock, 1050);

    window.scrollTo({
      top: targetY,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  const safeIndex = Math.min(activeIndex, Math.max(0, projects.length - 1));
  const activeProject = projects[safeIndex];
  const isMultiProject = projects.length > 1;

  const swipeHandlers = useHorizontalSwipe(
    () => {
      if (safeIndex < projects.length - 1) jumpToProject(safeIndex + 1);
    },
    () => {
      if (safeIndex > 0) jumpToProject(safeIndex - 1);
    },
    !isDesktop && isMultiProject
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    spotlightX.set(e.clientX - rect.left);
    spotlightY.set(e.clientY - rect.top);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    spotlightX.set(e.clientX - rect.left);
    spotlightY.set(e.clientY - rect.top);
    spotlightOpacity.set(1);
  };

  const handlePointerLeave = () => {
    spotlightOpacity.set(0);
  };

  if (!activeProject) return null;

  const trackStyle =
    isDesktop && isMultiProject
      ? { minHeight: `calc(100vh + ${(projects.length - 1) * 46}vh)` }
      : undefined;

  return (
    <div ref={trackRef} style={trackStyle} className="relative w-full">
      <div
        className={
          isDesktop && isMultiProject
            ? "sticky top-20 min-h-[calc(100dvh-6rem)] flex items-center py-6"
            : "py-1"
        }
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-8 items-start lg:items-center">
          {/* Mobile Horizontal Selector Rail */}
          {isMultiProject && (
            <div className="lg:hidden w-full">
              <div
                ref={mobileRailRef}
                className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide"
              >
                {projects.map((item, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      data-mobile-rail-idx={idx}
                      initial={shouldReduceMotion ? false : { opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.28,
                        delay: shouldReduceMotion ? 0 : idx * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={() => jumpToProject(idx)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-2 ${
                        isActive
                          ? "bg-white text-black border-white font-semibold"
                          : "bg-neutral-950/80 text-neutral-400 border-neutral-800 hover:text-white hover:border-neutral-700"
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive ? "text-black/60" : "text-neutral-500"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{item.title}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Desktop Side Index Rail with Vertical Scroll Progress */}
          {isMultiProject && (
            <aside
              aria-label="Projekt-Auswahl"
              className="hidden lg:flex lg:col-span-4 gap-4 items-stretch"
            >
              <div
                aria-hidden="true"
                className="relative w-[2px] rounded-full bg-neutral-900 overflow-hidden shrink-0 my-1"
              >
                <motion.div
                  style={{ scaleY: shouldReduceMotion ? 1 : smoothProgress }}
                  className="w-full h-full bg-white origin-top"
                />
              </div>

              <LayoutGroup id="sticky-project-rail">
                <div className="flex-1 flex flex-col gap-1.5">
                  {projects.map((item, idx) => {
                    const isActive = idx === safeIndex;
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        initial={shouldReduceMotion ? false : { opacity: 0, x: -16 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.36,
                          delay: shouldReduceMotion ? 0 : idx * 0.055,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        onClick={() => jumpToProject(idx)}
                        className={`relative w-full text-left px-4 py-3 rounded-2xl transition-colors cursor-pointer group ${
                          isActive
                            ? "text-white"
                            : "text-neutral-500 hover:text-neutral-200"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sticky-project-rail-active"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 380, damping: 32, mass: 0.75 }
                            }
                            className="absolute inset-0 rounded-2xl bg-neutral-900/85 border border-neutral-700/80"
                          />
                        )}
                        <motion.div
                          animate={shouldReduceMotion ? undefined : { x: isActive ? 5 : 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="relative z-10 flex items-start gap-3"
                        >
                          <span
                            className={`font-mono text-xs tabular-nums pt-0.5 transition-colors ${
                              isActive
                                ? "text-white font-semibold"
                                : "text-neutral-600 group-hover:text-neutral-400"
                            }`}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-display font-semibold truncate">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-neutral-500 truncate mt-0.5">
                              {item.category}
                              {item.status ? ` · ${item.status}` : ""}
                            </div>
                          </div>
                        </motion.div>
                      </motion.button>
                    );
                  })}
                </div>
              </LayoutGroup>
            </aside>
          )}

          {/* Centered Interactive Project Presentation Card */}
          <div className={isMultiProject ? "lg:col-span-8" : "lg:col-span-12 max-w-4xl mx-auto w-full"}>
            <article
              ref={cardRef}
              aria-label={activeProject.title}
              onPointerMove={handlePointerMove}
              onPointerEnter={handlePointerEnter}
              onPointerLeave={handlePointerLeave}
              {...swipeHandlers}
              className="relative rounded-[22px] sm:rounded-[32px] border border-neutral-800 bg-neutral-950/95 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden text-left"
            >
              {!shouldReduceMotion && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[inherit]"
                  style={{
                    background: spotlightBg,
                    opacity: smoothGlowOpacity,
                  }}
                />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />

              {/* Card Header */}
              <div className="relative z-10 px-5 sm:px-9 pt-5 sm:pt-8 pb-4 sm:pb-5 border-b border-neutral-900">
                <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-neutral-400 min-w-0">
                    <span>{activeProject.category}</span>
                    {activeProject.platform && (
                      <>
                        <span aria-hidden="true" className="text-neutral-700">·</span>
                        <span className="text-neutral-500 truncate max-w-[200px] sm:max-w-none">
                          {activeProject.platform}
                        </span>
                      </>
                    )}
                    {activeProject.status && (
                      <>
                        <span aria-hidden="true" className="text-neutral-700">·</span>
                        <span
                          className={
                            activeProject.status.includes("Abgebrochen") ||
                            activeProject.status.includes("Eingestellt")
                              ? "text-neutral-500"
                              : activeProject.status.includes("Entwicklung")
                              ? "text-amber-400"
                              : "text-emerald-400"
                          }
                        >
                          {activeProject.status}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {isMultiProject && (
                      <span className="font-mono text-xs text-neutral-500 tabular-nums">
                        {String(safeIndex + 1).padStart(2, "0")} /{" "}
                        {String(projects.length).padStart(2, "0")}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenFullscreen(activeProject)}
                      className="min-h-[38px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-800 bg-neutral-900/70 text-[11px] font-medium text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors cursor-pointer whitespace-nowrap"
                      aria-label={`${activeProject.title} im Vollbild öffnen`}
                    >
                      <Maximize2 size={12} />
                      <span>Vollbild</span>
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.h3
                    key={activeProject.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[0.015em] text-white leading-tight break-words"
                  >
                    {activeProject.title}
                  </motion.h3>
                </AnimatePresence>

                {/* Interactive Detail Tabs */}
                <LayoutGroup id="stage-detail-tabs">
                  <div className="mt-4 sm:mt-5 inline-flex max-w-full overflow-x-auto scrollbar-hide items-center gap-1 p-1 rounded-xl bg-neutral-900/80 border border-neutral-800/80">
                    {DETAIL_TABS.map((tab) => {
                      const isTabActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id)}
                          className={`relative min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            isTabActive
                              ? "text-black font-semibold"
                              : "text-neutral-400 hover:text-white"
                          }`}
                        >
                          {isTabActive && (
                            <motion.span
                              layoutId="stage-tab-pill"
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
              </div>

              {/* Card Interactive Content Body */}
              <div className="relative z-10 px-5 sm:px-9 py-5 sm:py-7 lg:min-h-[300px] flex flex-col justify-between">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={`${activeProject.id}-${activeTab}`}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4 sm:space-y-5"
                  >
                    {activeTab === "overview" && (
                      <>
                        <p className="text-sm sm:text-base text-neutral-200 leading-relaxed">
                          {activeProject.description}
                        </p>

                        <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                          {getProjectNote(activeProject)}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
                          <div className="p-3 sm:p-3.5 rounded-2xl bg-neutral-900/45 border border-neutral-800/80">
                            <div className="text-[11px] font-mono text-neutral-500 mb-1">
                              Status
                            </div>
                            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-200">
                              {activeProject.status?.includes("Abgebrochen") ||
                              activeProject.status?.includes("Eingestellt") ? (
                                <X size={13} className="text-neutral-500 shrink-0" />
                              ) : activeProject.status?.includes("Entwicklung") ? (
                                <Loader2 size={13} className="text-amber-400 animate-spin shrink-0" />
                              ) : (
                                <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                              )}
                              <span className="truncate">
                                {activeProject.status || "Abgeschlossen"}
                              </span>
                            </div>
                          </div>

                          <div className="p-3 sm:p-3.5 rounded-2xl bg-neutral-900/45 border border-neutral-800/80">
                            <div className="text-[11px] font-mono text-neutral-500 mb-1">
                              Plattform
                            </div>
                            <div className="text-xs font-medium text-neutral-200 truncate">
                              {activeProject.platform || "Web / Cross-Platform"}
                            </div>
                          </div>

                          <div className="p-3 sm:p-3.5 rounded-2xl bg-neutral-900/45 border border-neutral-800/80">
                            <div className="text-[11px] font-mono text-neutral-500 mb-1">
                              Version
                            </div>
                            <div className="text-xs font-mono font-medium text-neutral-200 tabular-nums">
                              {activeProject.version ? `v${activeProject.version}` : "Release"}
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {activeTab === "features" && (
                      <div className="space-y-4">
                        {activeProject.features && activeProject.features.length > 0 ? (
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                            {activeProject.features.map((feat, idx) => (
                              <motion.li
                                key={feat}
                                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.22,
                                  delay: shouldReduceMotion ? 0 : idx * 0.04,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className="p-3.5 rounded-2xl bg-neutral-900/40 border border-neutral-800/80 text-xs sm:text-sm text-neutral-300 flex items-start gap-2.5 leading-relaxed"
                              >
                                <CheckCircle2
                                  size={14}
                                  className="text-emerald-400 shrink-0 mt-0.5"
                                />
                                <span>{feat}</span>
                              </motion.li>
                            ))}
                          </ul>
                        ) : (
                          <div className="p-5 rounded-2xl bg-neutral-900/40 border border-neutral-800/80 space-y-2">
                            <p className="text-sm text-neutral-300 leading-relaxed">
                              {activeProject.description}
                            </p>
                            <p className="text-xs text-neutral-500">
                              Fokus auf stabile Architektur, praxisnahen Einsatz und klare Benutzerführung.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === "tech" && (
                      <div className="space-y-4 sm:space-y-5">
                        <div>
                          <div className="text-xs font-mono text-neutral-500 mb-2.5">
                            Eingesetzte Technologien
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {activeProject.tech.map((t, idx) => (
                              <motion.span
                                key={t}
                                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{
                                  duration: 0.18,
                                  delay: shouldReduceMotion ? 0 : idx * 0.03,
                                }}
                                className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-200"
                              >
                                {t}
                              </motion.span>
                            ))}
                          </div>
                        </div>

                        {activeProject.highlights && activeProject.highlights.length > 0 && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900/35 border border-neutral-800/80">
                            <div className="text-xs font-mono text-neutral-400 mb-3">
                              Architektur &amp; Besonderheiten
                            </div>
                            <ul className="space-y-2">
                              {activeProject.highlights.map((h, idx) => (
                                <li
                                  key={idx}
                                  className="text-xs sm:text-sm text-neutral-300 flex items-start gap-2.5 leading-relaxed"
                                >
                                  <span className="text-white text-xs font-bold mt-0.5">✓</span>
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Card Bottom Action Bar */}
                <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-neutral-900 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {isMultiProject && (
                      <>
                        <button
                          type="button"
                          disabled={safeIndex === 0}
                          onClick={() => jumpToProject(safeIndex - 1)}
                          aria-label="Vorheriges Projekt"
                          className="w-11 h-11 lg:w-9 lg:h-9 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 disabled:opacity-30 disabled:pointer-events-none transition-colors flex items-center justify-center cursor-pointer"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          type="button"
                          disabled={safeIndex === projects.length - 1}
                          onClick={() => jumpToProject(safeIndex + 1)}
                          aria-label="Nächstes Projekt"
                          className="w-11 h-11 lg:w-9 lg:h-9 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 disabled:opacity-30 disabled:pointer-events-none transition-colors flex items-center justify-center cursor-pointer"
                        >
                          <ChevronRight size={16} />
                        </button>
                        <span className="text-xs text-neutral-500 ml-1">
                          <span className="lg:hidden">Wischen oder tippen</span>
                          <span className="hidden lg:inline">
                            {safeIndex < projects.length - 1
                              ? "Runterscrollen für nächstes Projekt"
                              : "Ende der Highlights"}
                          </span>
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                    {activeProject.discordInvite && (
                      <a
                        href={activeProject.discordInvite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-none min-h-[44px] bg-[#5865F2] text-white px-4 py-2.5 rounded-xl text-xs font-semibold hover:bg-[#4752c4] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <MessageSquare size={14} />
                        <span>Discord</span>
                      </a>
                    )}

                    {activeProject.link && (
                      <a
                        href={activeProject.link}
                        target={activeProject.link.startsWith("mailto:") ? "_self" : "_blank"}
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-none min-h-[44px] bg-white text-black px-4 py-2.5 rounded-xl text-xs font-semibold hover:bg-neutral-200 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <span>
                          {activeProject.id === "flazzy-mcp"
                            ? "Website öffnen"
                            : activeProject.id === "flazzy-toolbox"
                            ? "Website & Download"
                            : activeProject.link.startsWith("mailto:")
                            ? "Kontakt per E-Mail"
                            : "Live-Ansicht"}
                        </span>
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
