import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  X,
  CheckCircle2,
  Loader2,
  MessageSquare,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export interface ModalProject {
  id: string;
  title: string;
  description: string;
  tech: string[];
  category: string;
  link?: string;
  github?: string;
  status?: string;
  discordInvite?: string;
  featured?: boolean;
  highlight?: boolean;
  platform?: string;
  version?: string;
  features?: string[];
  highlights?: string[];
}

interface ProjectModalProps {
  project: ModalProject | null;
  projects: ModalProject[];
  onClose: () => void;
  onSelectProject: (project: ModalProject) => void;
}

export function ProjectModal({
  project,
  projects,
  onClose,
  onSelectProject,
}: ProjectModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const currentIndex = project
    ? projects.findIndex((item) => item.id === project.id)
    : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < projects.length - 1;

  useEffect(() => {
    if (!project) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft" && hasPrev) {
        e.preventDefault();
        onSelectProject(projects[currentIndex - 1]);
      } else if (e.key === "ArrowRight" && hasNext) {
        e.preventDefault();
        onSelectProject(projects[currentIndex + 1]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, currentIndex, hasPrev, hasNext, projects, onClose, onSelectProject]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            key={project.id}
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.97, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: 8 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.24,
              ease: [0.16, 1, 0.3, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-[24px] sm:rounded-[32px] border border-neutral-800 bg-neutral-950 shadow-[0_30px_90px_rgba(0,0,0,0.85)] text-left"
          >
            {/* Subtle top edge light */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />

            {/* Sticky Modal Header */}
            <div className="sticky top-0 z-20 flex items-start justify-between gap-4 px-6 sm:px-10 pt-6 sm:pt-8 pb-5 bg-neutral-950/95 backdrop-blur-md border-b border-neutral-900">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-400 mb-2">
                  <span>{project.category}</span>
                  {project.platform && (
                    <>
                      <span aria-hidden="true" className="text-neutral-700">·</span>
                      <span className="text-neutral-500">{project.platform}</span>
                    </>
                  )}
                </div>
                <h2
                  id="project-modal-title"
                  className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight"
                >
                  {project.title}
                </h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden sm:inline-block font-mono text-[11px] text-neutral-500 border border-neutral-800 rounded-lg px-2 py-1">
                  ESC
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Modal schließen"
                  className="w-10 h-10 rounded-xl border border-neutral-800 bg-neutral-900/70 text-neutral-400 hover:text-white hover:border-neutral-600 hover:bg-neutral-900 transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Content Body */}
            <div className="px-6 sm:px-10 py-6 sm:py-8 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                {/* Left Column */}
                <div className="lg:col-span-7 space-y-6">
                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                    {project.description}
                  </p>

                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-3">
                      Eingesetzte Technologien
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800/90 text-xs font-mono text-neutral-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {project.features && project.features.length > 0 && (
                    <div className="p-5 sm:p-6 rounded-2xl bg-neutral-900/40 border border-neutral-800/90">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-4 flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-white" />
                        Kernfunktionen &amp; Features
                      </h3>
                      <ul className="space-y-2.5">
                        {project.features.map((feat, idx) => (
                          <li
                            key={idx}
                            className="text-xs sm:text-sm text-neutral-300 flex items-start gap-2.5 leading-relaxed"
                          >
                            <span className="text-neutral-600 font-mono text-xs mt-0.5">•</span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right Column */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                  <div className="space-y-5">
                    <div className="p-5 rounded-2xl bg-neutral-900/50 border border-neutral-800/90">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-3">
                        Projektstatus
                      </h3>
                      <div
                        className={`flex items-center gap-2 ${
                          project.status?.includes("Abgebrochen") ||
                          project.status?.includes("Eingestellt")
                            ? "text-neutral-400"
                            : project.status?.includes("Entwicklung")
                            ? "text-amber-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {project.status?.includes("Abgebrochen") ||
                        project.status?.includes("Eingestellt") ? (
                          <X size={16} className="text-neutral-500" />
                        ) : project.status?.includes("Entwicklung") ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={16} />
                        )}
                        <span className="text-xs sm:text-sm font-medium">
                          {project.status || "Abgeschlossen / Im Einsatz"}
                        </span>
                      </div>

                      {project.version && (
                        <div className="mt-4 pt-3.5 border-t border-neutral-800/80 flex items-center justify-between gap-4 text-xs">
                          <span className="text-neutral-500 font-medium">Version</span>
                          <span className="font-mono text-neutral-300 tabular-nums">
                            v{project.version}
                          </span>
                        </div>
                      )}

                      {project.platform && (
                        <div className="mt-3.5 pt-3.5 border-t border-neutral-800/80 flex items-center justify-between gap-4 text-xs">
                          <span className="text-neutral-500 font-medium">Plattform</span>
                          <span className="text-neutral-300 text-right">{project.platform}</span>
                        </div>
                      )}
                    </div>

                    {project.highlights && project.highlights.length > 0 && (
                      <div className="p-5 rounded-2xl bg-neutral-900/35 border border-neutral-800/90">
                        <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-3">
                          Besonderheiten &amp; Architektur
                        </h3>
                        <ul className="space-y-2.5">
                          {project.highlights.map((h, idx) => (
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

                    <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">
                      {project.id === "flazzy-mcp"
                        ? "Flazzy MCP bildet die kostenlose Brücke zwischen modernen KI-Assistenten und dem echten Web – inklusive transparentem Dashboard ohne Prompt-Logging."
                        : project.id === "flazzy-toolbox"
                        ? "Flazzy Toolbox wurde als datenschutzfreundliche, modulare Windows-Produktivitätszentrale gebaut: Alle Daten verbleiben 100% lokal ohne Account-Zwang."
                        : project.id === "cloun"
                        ? "Die Entwicklung von Cloun wurde offiziell abgebrochen. Das Projekt wird nicht mehr weitergeführt und dient als archivierte Referenz."
                        : project.id === "9"
                        ? "WebAI war eine modulare Plattform für KI-gestützte Web-Services und dient heute als archivierte Code-Referenz."
                        : "Weitere technische Hintergründe, Lösungsansätze und Code-Details bespreche ich gerne im direkten Gespräch."}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    {project.link && (
                      <a
                        href={project.link}
                        target={project.link.startsWith("mailto:") ? "_self" : "_blank"}
                        rel="noopener noreferrer"
                        className="bg-white text-black px-5 py-3 rounded-xl font-semibold hover:bg-neutral-200 transition-colors text-center flex items-center justify-center gap-2 text-sm"
                      >
                        <span>
                          {project.id === "flazzy-mcp"
                            ? "Website öffnen (mcp.flazzy.de)"
                            : project.id === "flazzy-toolbox"
                            ? "Website & Download (toolbox.flazzy.de)"
                            : project.link.startsWith("mailto:")
                            ? "Kontakt per E-Mail"
                            : "Live-Ansicht öffnen"}
                        </span>
                        <ArrowUpRight size={15} />
                      </a>
                    )}

                    {project.discordInvite && (
                      <a
                        href={project.discordInvite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#5865F2] text-white px-5 py-3 rounded-xl font-semibold hover:bg-[#4752c4] transition-colors text-center flex items-center justify-center gap-2 text-sm"
                      >
                        <MessageSquare size={15} />
                        <span>Discord Server joinen</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Prev/Next Navigation */}
            {projects.length > 1 && currentIndex >= 0 && (
              <div className="flex items-center justify-between gap-4 px-6 sm:px-10 py-4 border-t border-neutral-900 bg-neutral-950/90">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={() => hasPrev && onSelectProject(projects[currentIndex - 1])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-800 text-xs font-medium text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                >
                  <ChevronLeft size={14} />
                  <span>Vorheriges</span>
                </button>

                <span className="font-mono text-xs text-neutral-500 tabular-nums">
                  {currentIndex + 1} / {projects.length}
                </span>

                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={() => hasNext && onSelectProject(projects[currentIndex + 1])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-800 text-xs font-medium text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                >
                  <span>Nächstes</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
