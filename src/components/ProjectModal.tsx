import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquare,
  X,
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
}

export function ProjectModal({
  project,
  projects,
  onClose,
}: ProjectModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isOpen = Boolean(project);

  useEffect(() => {
    if (!project) return;
    const idx = projects.findIndex((p) => p.id === project.id);
    setActiveIndex(idx >= 0 ? idx : 0);
  }, [project, projects]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeButtonRef.current?.focus(), 30);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        if (projects.length > 1) {
          e.preventDefault();
          setActiveIndex((prev) => (prev + 1) % projects.length);
        }
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        if (projects.length > 1) {
          e.preventDefault();
          setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, projects.length, onClose]);

  const item = projects[activeIndex] ?? project;

  return (
    <AnimatePresence>
      {project && item && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 md:p-10 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`project-modal-title-${item.id}`}
        >
          <motion.article
            key={item.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-[22px] sm:rounded-[28px] border border-neutral-800 bg-neutral-950/95 shadow-[0_28px_90px_rgba(0,0,0,0.9)] overflow-hidden text-left my-auto max-h-[92dvh] flex flex-col"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"
            />

            {/* Top Bar */}
            <div className="px-5 sm:px-8 py-4 border-b border-neutral-900 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2.5 font-mono text-xs text-neutral-400 min-w-0">
                <span className="text-emerald-400 tabular-nums font-medium">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(Math.max(1, projects.length)).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="text-neutral-700">·</span>
                <span>{item.category}</span>
                {item.platform && (
                  <>
                    <span aria-hidden="true" className="hidden sm:inline text-neutral-700">·</span>
                    <span className="hidden sm:inline text-neutral-500 truncate max-w-[260px]">
                      {item.platform}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {projects.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length)
                      }
                      aria-label="Vorheriges Projekt"
                      className="w-10 h-10 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => (prev + 1) % projects.length)}
                      aria-label="Nächstes Projekt"
                      className="w-10 h-10 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </>
                )}
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Projektansicht schließen"
                  className="w-10 h-10 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors flex items-center justify-center cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1">
              <div className="px-5 sm:px-8 py-6 sm:py-8 border-b border-neutral-900">
                <h2
                  id={`project-modal-title-${item.id}`}
                  className="font-display text-2xl sm:text-4xl font-bold tracking-[0.012em] text-white leading-tight mb-3"
                >
                  {item.title}
                </h2>
                <p className="text-sm sm:text-base text-neutral-300 leading-[1.74] max-w-[66ch]">
                  {item.description}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Details */}
                <div className="lg:col-span-7 lg:border-r border-b lg:border-b-0 border-neutral-900 p-5 sm:p-8 space-y-6">
                  <div>
                    <h3 className="text-xs font-mono text-neutral-500 mb-2.5">
                      Technologien
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {item.tech.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 font-mono text-xs text-neutral-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {item.features && item.features.length > 0 && (
                    <div className="pt-5 border-t border-neutral-900">
                      <h3 className="text-xs font-mono tracking-[0.04em] text-neutral-500 mb-3">
                        Kernfunktionen &amp; Features
                      </h3>
                      <ul className="space-y-3">
                        {item.features.map((feat, fIdx) => (
                          <li
                            key={fIdx}
                            className="text-xs sm:text-sm text-neutral-300 flex items-start gap-2.5 leading-[1.72]"
                          >
                            <CheckCircle2
                              size={14}
                              className="text-emerald-400 shrink-0 mt-1"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.highlights && item.highlights.length > 0 && (
                    <div className="pt-5 border-t border-neutral-900">
                      <h3 className="text-xs font-mono tracking-[0.04em] text-neutral-500 mb-3">
                        Besonderheiten &amp; Architektur
                      </h3>
                      <ul className="space-y-3">
                        {item.highlights.map((h, hIdx) => (
                          <li
                            key={hIdx}
                            className="text-xs sm:text-sm text-neutral-300 flex items-start gap-2.5 leading-[1.72]"
                          >
                            <span className="font-mono text-white shrink-0">✓</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right Metadata + Actions */}
                <div className="lg:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-6 bg-neutral-900/20">
                  <div className="space-y-5">
                    <dl className="divide-y divide-neutral-900 border-y border-neutral-900 text-xs">
                      <div className="py-3 flex items-center justify-between gap-4">
                        <dt className="text-neutral-500">Status</dt>
                        <dd className="flex items-center gap-1.5 font-mono text-white">
                          {item.status?.includes("Abgebrochen") ||
                          item.status?.includes("Eingestellt") ? (
                            <X size={13} className="text-neutral-500" />
                          ) : item.status?.includes("Entwicklung") ? (
                            <Loader2 size={13} className="animate-spin text-amber-400" />
                          ) : (
                            <CheckCircle2 size={13} className="text-emerald-400" />
                          )}
                          <span>{item.status || "Produktiv / Abgeschlossen"}</span>
                        </dd>
                      </div>

                      {item.version && (
                        <div className="py-3 flex items-center justify-between gap-4">
                          <dt className="text-neutral-500">Version</dt>
                          <dd className="font-mono text-white tabular-nums">v{item.version}</dd>
                        </div>
                      )}

                      {item.platform && (
                        <div className="py-3 flex items-center justify-between gap-4">
                          <dt className="text-neutral-500">Plattform</dt>
                          <dd className="text-neutral-300 text-right">{item.platform}</dd>
                        </div>
                      )}
                    </dl>

                    <p className="text-neutral-400 text-xs leading-[1.74]">
                      {item.id === "flazzy-mcp"
                        ? "Flazzy MCP verbindet moderne KI-Assistenten direkt mit dem Web – inklusive transparentem Dashboard ohne Prompt-Logging."
                        : item.id === "flazzy-toolbox"
                        ? "Flazzy Toolbox wurde als modulare Windows-Produktivitätszentrale entwickelt: Alle Daten verbleiben zu 100 % lokal."
                        : item.id === "cloun"
                        ? "Die Entwicklung von Cloun wurde eingestellt. Das Projekt dient als archivierte Echtzeit-Referenz."
                        : item.id === "9"
                        ? "WebAI war eine Plattform für KI-gestützte Web-Services und dient heute als archivierte Referenz."
                        : "Weitere technische Hintergründe und Architektur-Details gebe ich gerne im direkten Austausch weiter."}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {item.link && (
                      <a
                        href={item.link}
                        target={item.link.startsWith("mailto:") ? "_self" : "_blank"}
                        rel="noopener noreferrer"
                        className="min-h-[44px] rounded-xl bg-white text-black px-5 py-3 font-semibold hover:bg-neutral-200 transition-colors text-center flex items-center justify-center gap-2 text-xs"
                      >
                        <span>
                          {item.id === "flazzy-mcp"
                            ? "Website öffnen (mcp.flazzy.de)"
                            : item.id === "flazzy-toolbox"
                            ? "Website & Download (toolbox.flazzy.de)"
                            : item.link.startsWith("mailto:")
                            ? "Kontakt per E-Mail"
                            : "Live-Ansicht öffnen"}
                        </span>
                        <ArrowUpRight size={14} />
                      </a>
                    )}

                    {item.discordInvite && (
                      <a
                        href={item.discordInvite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] rounded-xl bg-[#5865F2] text-white hover:bg-[#4752c4] px-5 py-3 font-semibold transition-colors text-center flex items-center justify-center gap-2 text-xs"
                      >
                        <MessageSquare size={14} />
                        <span>Discord Server öffnen</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
