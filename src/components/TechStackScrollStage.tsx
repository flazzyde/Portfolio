import React, { useEffect, useMemo, useRef, useState } from "react";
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
  Box,
  Braces,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Layers,
  Server,
  Sparkles,
  Terminal,
  Database,
  Wrench,
} from "lucide-react";
import type { ModalProject } from "./ProjectModal";
import { useHorizontalSwipe, useIsDesktop } from "../hooks/useIsDesktop";

export type StageSkillCategory = "Frontend" | "Backend & Daten" | "System & DevOps" | "Tools";

export interface StageSkillItem {
  name: string;
  category: StageSkillCategory;
  summary: string;
  icon:
    | "react"
    | "ts"
    | "node"
    | "tailwind"
    | "python"
    | "lua"
    | "debian"
    | "linux"
    | "supabase"
    | "vscode"
    | "antigravity"
    | "docker";
  matchTokens: string[];
}

interface DomainMeta {
  category: StageSkillCategory;
  subtitle: string;
}

const DOMAIN_ORDER: DomainMeta[] = [
  {
    category: "Frontend",
    subtitle: "Moderne Web-Oberflächen, typsichere Komponenten & responsive Dark-UIs.",
  },
  {
    category: "Backend & Daten",
    subtitle: "APIs, Automatisierung, Datenbank-Anbindung und Performance-Scripting.",
  },
  {
    category: "System & DevOps",
    subtitle: "Linux-Administration, Debian-Serverbetrieb und isolierte Container-Setups.",
  },
  {
    category: "Tools",
    subtitle: "Tägliche Entwicklungsumgebung, Git-Workflows und schnelle Iteration.",
  },
];

function renderSkillIcon(icon: StageSkillItem["icon"]) {
  switch (icon) {
    case "react":
      return <Layers size={18} />;
    case "ts":
      return <Braces size={18} />;
    case "tailwind":
      return <Code2 size={18} />;
    case "node":
      return <Server size={18} />;
    case "python":
      return <Cpu size={18} />;
    case "supabase":
      return <Database size={18} />;
    case "lua":
      return <Code2 size={18} />;
    case "linux":
    case "debian":
      return <Terminal size={18} />;
    case "docker":
      return <Box size={18} />;
    case "vscode":
      return <Wrench size={18} />;
    case "antigravity":
      return <Sparkles size={18} />;
  }
}

interface TechStackScrollStageProps {
  skills: StageSkillItem[];
  activeFilter: "Alle" | StageSkillCategory;
  skillProjectCounts: Record<string, number>;
  projects: ModalProject[];
  onOpenProject: (project: ModalProject) => void;
}

export function TechStackScrollStage({
  skills,
  activeFilter,
  skillProjectCounts,
  projects,
  onOpenProject,
}: TechStackScrollStageProps) {
  const shouldReduceMotion = useReducedMotion();
  const isDesktop = useIsDesktop(1024);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const mobileRailRef = useRef<HTMLDivElement | null>(null);
  const jumpLockTimeoutRef = useRef<number | null>(null);
  const isProgrammaticJumpRef = useRef(false);
  const hasMountedMobileRailRef = useRef(false);

  const domains = useMemo(() => {
    const allowed =
      activeFilter === "Alle"
        ? DOMAIN_ORDER
        : DOMAIN_ORDER.filter((d) => d.category === activeFilter);

    return allowed
      .map((meta) => ({
        ...meta,
        items: skills.filter((s) => s.category === meta.category),
      }))
      .filter((group) => group.items.length > 0);
  }, [skills, activeFilter]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [focusedSkillName, setFocusedSkillName] = useState<string>("");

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

  const domainsKey = domains.map((d) => d.category).join("|");
  useEffect(() => {
    isProgrammaticJumpRef.current = false;
    setActiveIndex(0);
  }, [domainsKey]);

  const safeIndex = Math.min(activeIndex, Math.max(0, domains.length - 1));
  const activeDomain = domains[safeIndex];

  useEffect(() => {
    if (!activeDomain) return;
    if (!activeDomain.items.some((i) => i.name === focusedSkillName)) {
      setFocusedSkillName(activeDomain.items[0]?.name ?? "");
    }
  }, [activeDomain, focusedSkillName]);

  useEffect(() => {
    return () => {
      if (jumpLockTimeoutRef.current) {
        window.clearTimeout(jumpLockTimeoutRef.current);
      }
    };
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isDesktop || isProgrammaticJumpRef.current || domains.length <= 1) return;
    const clamped = Math.min(0.9999, Math.max(0, latest));
    const nextIdx = Math.min(
      domains.length - 1,
      Math.max(0, Math.floor(clamped * domains.length))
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
      `[data-skill-mobile-idx="${activeIndex}"]`
    );
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeIndex, shouldReduceMotion]);

  const jumpToDomain = (idx: number) => {
    const clampedIdx = Math.min(domains.length - 1, Math.max(0, idx));
    setActiveIndex(clampedIdx);

    if (!isDesktop) return;

    const trackEl = trackRef.current;
    if (!trackEl || domains.length <= 1) return;

    const rect = trackEl.getBoundingClientRect();
    const scrollableSpan = rect.height - window.innerHeight;
    if (scrollableSpan <= 0) return;

    const trackTop = rect.top + window.scrollY;
    const targetProgress =
      clampedIdx === 0
        ? 0.02
        : clampedIdx === domains.length - 1
        ? 0.98
        : (clampedIdx + 0.5) / domains.length;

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

  const isMultiDomain = domains.length > 1;

  const swipeHandlers = useHorizontalSwipe(
    () => {
      if (safeIndex < domains.length - 1) jumpToDomain(safeIndex + 1);
    },
    () => {
      if (safeIndex > 0) jumpToDomain(safeIndex - 1);
    },
    !isDesktop && isMultiDomain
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

  if (!activeDomain) return null;

  const focusedSkill =
    activeDomain.items.find((s) => s.name === focusedSkillName) ?? activeDomain.items[0];

  const matchingProjects = focusedSkill?.matchTokens.length
    ? projects.filter((p) =>
        p.tech.some((t) => {
          const lower = t.toLowerCase();
          return focusedSkill.matchTokens.some((tok) => lower.includes(tok));
        })
      )
    : [];

  const trackStyle =
    isDesktop && isMultiDomain
      ? { minHeight: `calc(100vh + ${(domains.length - 1) * 44}vh)` }
      : undefined;

  return (
    <div ref={trackRef} style={trackStyle} className="relative w-full">
      <div
        className={
          isDesktop && isMultiDomain
            ? "sticky top-20 min-h-[calc(100dvh-6rem)] flex items-center py-6"
            : "py-1"
        }
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-8 items-start lg:items-center">
          {/* Mobile Horizontal Domain Selector */}
          {isMultiDomain && (
            <div className="lg:hidden w-full">
              <div
                ref={mobileRailRef}
                className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide"
              >
                {domains.map((dom, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={dom.category}
                      type="button"
                      data-skill-mobile-idx={idx}
                      onClick={() => jumpToDomain(idx)}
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
                      <span>{dom.category}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Desktop Side Domain Rail */}
          {isMultiDomain && (
            <aside
              aria-label="Tech-Stack-Bereiche"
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

              <LayoutGroup id="sticky-skill-rail">
                <div className="flex-1 flex flex-col gap-1.5">
                  {domains.map((dom, idx) => {
                    const isActive = idx === safeIndex;
                    return (
                      <button
                        key={dom.category}
                        type="button"
                        onClick={() => jumpToDomain(idx)}
                        className={`relative w-full text-left px-4 py-3.5 rounded-2xl transition-colors cursor-pointer group ${
                          isActive
                            ? "text-white"
                            : "text-neutral-500 hover:text-neutral-200"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sticky-skill-rail-active"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 380, damping: 32, mass: 0.75 }
                            }
                            className="absolute inset-0 rounded-2xl bg-neutral-900/85 border border-neutral-700/80"
                          />
                        )}
                        <div className="relative z-10 flex items-start gap-3">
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
                              {dom.category}
                            </div>
                            <div className="text-[11px] text-neutral-500 truncate mt-0.5">
                              {dom.items.map((i) => i.name).join(" · ")}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            </aside>
          )}

          {/* Centered Interactive Domain Card */}
          <div className={isMultiDomain ? "lg:col-span-8" : "lg:col-span-12 max-w-4xl mx-auto w-full"}>
            <div
              ref={cardRef}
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

              {/* Header */}
              <div className="relative z-10 px-5 sm:px-9 pt-5 sm:pt-8 pb-4 sm:pb-5 border-b border-neutral-900">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="text-xs font-medium text-neutral-400">
                    Kompetenzbereich · {activeDomain.items.length}{" "}
                    {activeDomain.items.length === 1 ? "Technologie" : "Technologien"}
                  </span>
                  {isMultiDomain && (
                    <span className="font-mono text-xs text-neutral-500 tabular-nums">
                      {String(safeIndex + 1).padStart(2, "0")} /{" "}
                      {String(domains.length).padStart(2, "0")}
                    </span>
                  )}
                </div>

                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={activeDomain.category}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.015em] text-white">
                      {activeDomain.category}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-400 mt-1.5">
                      {activeDomain.subtitle}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Interactive Skill Selector + Focus Detail */}
              <div className="relative z-10 px-5 sm:px-9 py-5 sm:py-7 space-y-4 sm:space-y-5">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={`grid-${activeDomain.category}`}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    className={`grid gap-2.5 sm:gap-3 ${
                      activeDomain.items.length === 2
                        ? "grid-cols-1 sm:grid-cols-2"
                        : activeDomain.items.length === 4
                        ? "grid-cols-1 sm:grid-cols-2"
                        : "grid-cols-1 sm:grid-cols-3"
                    }`}
                  >
                    {activeDomain.items.map((skill) => {
                      const isSelected = focusedSkill?.name === skill.name;
                      const count = skillProjectCounts[skill.name] ?? 0;

                      return (
                        <button
                          key={skill.name}
                          type="button"
                          onClick={() => setFocusedSkillName(skill.name)}
                          className={`min-h-[64px] p-3.5 sm:p-4 rounded-2xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                            isSelected
                              ? "border-neutral-500 bg-neutral-900/90 text-white"
                              : "border-neutral-900 bg-neutral-900/35 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900/60"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`p-2 rounded-xl border ${
                                isSelected
                                  ? "border-neutral-700 bg-neutral-800 text-white"
                                  : "border-neutral-800 bg-neutral-900 text-neutral-400"
                              }`}
                            >
                              {renderSkillIcon(skill.icon)}
                            </span>
                            {count > 0 && (
                              <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                                {count} {count === 1 ? "Projekt" : "Projekte"}
                              </span>
                            )}
                          </div>
                          <div>
                            <div className="font-display text-sm sm:text-base font-semibold">
                              {skill.name}
                            </div>
                            <p className="text-xs text-neutral-400 line-clamp-2 mt-0.5 leading-relaxed">
                              {skill.summary}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>

                {/* Focused Skill Project Context Strip */}
                {focusedSkill && (
                  <div className="p-4 sm:p-5 rounded-2xl border border-neutral-800/80 bg-neutral-900/35">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-mono text-neutral-400">
                        Fokus: <span className="text-white font-semibold">{focusedSkill.name}</span>
                      </span>
                      <span className="text-[11px] font-mono text-neutral-500 tabular-nums">
                        {matchingProjects.length > 0
                          ? `${matchingProjects.length} verknüpfte Projekte`
                          : "Basis-Tooling & Alltag"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed mb-3">
                      {focusedSkill.summary}
                    </p>
                    {matchingProjects.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        {matchingProjects.slice(0, 4).map((proj) => (
                          <button
                            key={proj.id}
                            type="button"
                            onClick={() => onOpenProject(proj)}
                            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/80 hover:border-neutral-600 text-xs text-neutral-300 hover:text-white transition-colors cursor-pointer"
                          >
                            <span>{proj.title}</span>
                            <ArrowUpRight size={12} />
                          </button>
                        ))}
                        {matchingProjects.length > 4 && (
                          <span className="text-xs font-mono text-neutral-500 px-1">
                            +{matchingProjects.length - 4} weitere
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom Controls */}
                {isMultiDomain && (
                  <div className="pt-3 border-t border-neutral-900 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safeIndex === 0}
                        onClick={() => jumpToDomain(safeIndex - 1)}
                        aria-label="Vorheriger Bereich"
                        className="w-11 h-11 lg:w-9 lg:h-9 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 disabled:opacity-30 disabled:pointer-events-none transition-colors flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        disabled={safeIndex === domains.length - 1}
                        onClick={() => jumpToDomain(safeIndex + 1)}
                        aria-label="Nächster Bereich"
                        className="w-11 h-11 lg:w-9 lg:h-9 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 disabled:opacity-30 disabled:pointer-events-none transition-colors flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight size={16} />
                      </button>
                      <span className="text-xs text-neutral-500 ml-1">
                        <span className="lg:hidden">Wischen oder tippen</span>
                        <span className="hidden lg:inline">
                          {safeIndex < domains.length - 1
                            ? "Weiter scrollen für nächsten Bereich"
                            : "Direkt weiter zu GitHub & Codebasis"}
                        </span>
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
