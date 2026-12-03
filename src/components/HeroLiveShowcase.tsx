import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Maximize2,
  Server,
  Terminal,
} from "lucide-react";
import type { ModalProject } from "./ProjectModal";

type PreviewTab = "overview" | "architecture" | "stack";

interface HeroLiveShowcaseProps {
  projects: ModalProject[];
  onOpenProject: (project: ModalProject) => void;
}

const FEATURED_IDS = ["flazzy-mcp", "flazzy-toolbox", "4"];

interface FlowNode {
  label: string;
  sub: string;
}

function getArchitectureFlow(projectId: string): FlowNode[] {
  switch (projectId) {
    case "flazzy-mcp":
      return [
        { label: "KI-Client", sub: "Claude · Cursor" },
        { label: "Streamable HTTP", sub: "OAuth & Bearer" },
        { label: "20 Live-Tools", sub: "Web · GitHub · Box" },
      ];
    case "flazzy-toolbox":
      return [
        { label: "Desktop Hotkey", sub: "Strg+K · Tray" },
        { label: "Webview Plugins", sub: "Modular & Lokal" },
        { label: "100% Offline", sub: "Backups & SHA-256" },
      ];
    default:
      return [
        { label: "Debian Host", sub: "System & Firewall" },
        { label: "Docker Runtime", sub: "Isolierte Services" },
        { label: "Pterodactyl", sub: "Panel & Backups" },
      ];
  }
}

export function HeroLiveShowcase({ projects, onOpenProject }: HeroLiveShowcaseProps) {
  const shouldReduceMotion = useReducedMotion();

  const showcaseProjects = useMemo(() => {
    const picked = FEATURED_IDS.map((id) => projects.find((p) => p.id === id)).filter(
      (p): p is ModalProject => Boolean(p)
    );
    return picked.length >= 2 ? picked : projects.slice(0, 3);
  }, [projects]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<PreviewTab>("overview");

  const safeIndex = Math.min(activeIndex, Math.max(0, showcaseProjects.length - 1));
  const activeProject = showcaseProjects[safeIndex];

  if (!activeProject) return null;

  const flowNodes = getArchitectureFlow(activeProject.id);
  const bulletSource =
    activeProject.highlights && activeProject.highlights.length > 0
      ? activeProject.highlights
      : activeProject.features ?? [];

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      className="relative flex flex-col justify-between h-full rounded-[24px] sm:rounded-[28px] border border-neutral-800/90 bg-neutral-950/90 shadow-[0_28px_90px_rgba(0,0,0,0.8)] overflow-hidden text-left"
    >
      {/* Top Emerald-White Hairline Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/55 to-transparent"
      />

      {/* Top Project Selector Bar */}
      <div className="relative z-10 px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 border-b border-neutral-900/90 flex items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Live-Vorschau Projekte"
          className="flex items-center gap-1 p-1 rounded-xl bg-neutral-900/80 border border-neutral-800/80 overflow-x-auto scrollbar-hide max-w-full"
        >
          {showcaseProjects.map((proj, idx) => {
            const isSelected = idx === safeIndex;
            const shortLabel =
              proj.id === "4" ? "Debian & Docker" : proj.title;
            return (
              <button
                key={proj.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-white text-black font-semibold shadow-sm"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isSelected ? "text-black/60" : "text-neutral-500"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{shortLabel}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden sm:inline-block font-mono text-[11px] text-neutral-500 tabular-nums whitespace-nowrap shrink-0">
          {String(safeIndex + 1).padStart(2, "0")} /{" "}
          {String(showcaseProjects.length).padStart(2, "0")}
        </span>
      </div>

      {/* Main Live Stage Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-between px-5 sm:px-6 py-5 sm:py-6 gap-5">
        <div className="space-y-4">
          {/* Clean Unboxed Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-neutral-300 font-medium">{activeProject.category}</span>
              {activeProject.platform && (
                <>
                  <span aria-hidden="true" className="text-neutral-700">·</span>
                  <span className="text-neutral-500 truncate max-w-[190px] sm:max-w-none">
                    {activeProject.platform}
                  </span>
                </>
              )}
            </div>
            {activeProject.status && (
              <span
                className={`font-mono text-[11px] ${
                  activeProject.status.includes("Live")
                    ? "text-emerald-400"
                    : activeProject.status.includes("Entwicklung")
                    ? "text-amber-400"
                    : "text-neutral-400"
                }`}
              >
                {activeProject.status}
              </span>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeProject.id}
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="space-y-2"
            >
              <h2 className="sr-only">Interaktive Projektvorschau</h2>
              <h3 className="font-display text-2xl sm:text-[26px] font-bold tracking-[0.015em] text-white">
                {activeProject.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed line-clamp-3">
                {activeProject.description}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Sub-Tabs */}
          <div
            role="tablist"
            aria-label="Projekt-Ansicht wählen"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-900/60 border border-neutral-800/80"
          >
            {[
              { id: "overview" as const, label: "Überblick", icon: <Layers size={12} /> },
              { id: "architecture" as const, label: "Architektur", icon: <Server size={12} /> },
              { id: "stack" as const, label: "Stack", icon: <Terminal size={12} /> },
            ].map((tab) => {
              const isTabActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isTabActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap border ${
                    isTabActive
                      ? "bg-neutral-800 border-neutral-700/80 text-white"
                      : "border-transparent text-neutral-500 hover:text-neutral-200"
                  }`}
                >
                  <span className="inline-flex text-emerald-400/90">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Tab Body */}
          <div className="min-h-[148px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${activeProject.id}-${activeTab}`}
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.14 }}
              >
                {activeTab === "overview" && (
                  <div className="space-y-3">
                    {/* 3-Node Architectural Flow Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      {flowNodes.map((node, i) => (
                        <div
                          key={node.label}
                          className="relative rounded-xl bg-neutral-900/50 border border-neutral-800/80 px-3 py-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="font-mono text-[10px] text-emerald-400 tabular-nums">
                              0{i + 1}
                            </span>
                            {i < flowNodes.length - 1 && (
                              <span
                                aria-hidden="true"
                                className="hidden sm:inline-block text-[10px] font-mono text-neutral-600"
                              >
                                →
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-semibold text-neutral-100 truncate">
                            {node.label}
                          </div>
                          <div className="text-[11px] text-neutral-500 truncate mt-0.5">
                            {node.sub}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400">
                      <span className="text-neutral-500">Kernstack:</span>
                      <span className="font-mono text-neutral-300">
                        {activeProject.tech.join(" · ")}
                      </span>
                    </div>
                  </div>
                )}

                {activeTab === "architecture" && (
                  <ul className="space-y-2 pt-1">
                    {(bulletSource.length > 0
                      ? bulletSource.slice(0, 3)
                      : [activeProject.description]
                    ).map((point) => (
                      <li
                        key={point}
                        className="text-xs text-neutral-300 flex items-start gap-2.5 leading-relaxed"
                      >
                        <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab === "stack" && (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {activeProject.tech.map((tech) => (
                        <div
                          key={tech}
                          className="px-3 py-2 rounded-xl bg-neutral-900/55 border border-neutral-800/80 font-mono text-xs text-neutral-200 truncate"
                        >
                          {tech}
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-neutral-500 font-mono">
                      {activeProject.version
                        ? `Release v${activeProject.version}`
                        : "Produktiv im eigenen Setup"}
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="pt-3.5 border-t border-neutral-900 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setActiveIndex((i) => (i - 1 + showcaseProjects.length) % showcaseProjects.length)
              }
              aria-label="Vorheriges Vorschau-Projekt"
              className="w-10 h-10 sm:w-8 sm:h-8 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => (i + 1) % showcaseProjects.length)}
              aria-label="Nächstes Vorschau-Projekt"
              className="w-10 h-10 sm:w-8 sm:h-8 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors flex items-center justify-center cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenProject(activeProject)}
              className="min-h-[40px] sm:min-h-0 px-3.5 py-2 rounded-xl border border-neutral-800 bg-neutral-900/70 hover:border-neutral-600 hover:text-white text-xs font-medium text-neutral-200 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Maximize2 size={12} />
              <span>Details öffnen</span>
            </button>
            {activeProject.link && (
              <a
                href={activeProject.link}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] sm:min-h-0 px-3.5 py-2 rounded-xl bg-white text-black hover:bg-neutral-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Live</span>
                <ArrowUpRight size={13} />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
