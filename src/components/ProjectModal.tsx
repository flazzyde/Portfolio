import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  X,
  CheckCircle2,
  Loader2,
  MessageSquare,
  ArrowUpRight,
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

interface ShowcaseSlotProps {
  key?: string | number;
  item: ModalProject;
  index: number;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  setSlotRef: (el: HTMLDivElement | null) => void;
  onClose: () => void;
  shouldReduceMotion: boolean | null;
}

function ShowcaseSlot({
  item,
  index,
  scrollContainerRef,
  setSlotRef,
  onClose,
  shouldReduceMotion,
}: ShowcaseSlotProps) {
  const localSlotRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: localSlotRef,
    container: scrollContainerRef,
    offset: ["start end", "end start"],
  });

  // 0 = entering from bottom, 0.5 = centered in viewport, 1 = exiting top
  const rawScale = useTransform(
    scrollYProgress,
    [0, 0.32, 0.5, 0.68, 1],
    [0.88, 0.97, 1, 0.97, 0.88]
  );
  const rawOpacity = useTransform(
    scrollYProgress,
    [0, 0.24, 0.5, 0.76, 1],
    [0.18, 0.88, 1, 0.88, 0.18]
  );
  const rawY = useTransform(scrollYProgress, [0, 0.5, 1], [44, 0, -44]);

  const scale = useSpring(rawScale, { stiffness: 280, damping: 30, mass: 0.55 });
  const opacity = useSpring(rawOpacity, { stiffness: 280, damping: 30, mass: 0.55 });
  const y = useSpring(rawY, { stiffness: 280, damping: 30, mass: 0.55 });

  const handleRefs = (el: HTMLDivElement | null) => {
    localSlotRef.current = el;
    setSlotRef(el);
  };

  return (
    <div
      ref={handleRefs}
      data-project-index={index}
      onClick={onClose}
      className="min-h-[86dvh] sm:min-h-[92dvh] w-full snap-start sm:snap-center flex items-center justify-center px-3.5 sm:px-8 lg:px-12 py-12 sm:py-16"
    >
      <motion.article
        style={
          shouldReduceMotion
            ? undefined
            : {
                scale,
                opacity,
                y,
              }
        }
        onClick={(e) => e.stopPropagation()}
        aria-labelledby={`project-modal-title-${item.id}`}
        className="relative w-full max-w-4xl rounded-[24px] sm:rounded-[32px] border border-neutral-800 bg-neutral-950 shadow-[0_30px_90px_rgba(0,0,0,0.85)] text-left overflow-hidden will-change-transform"
      >
        {/* Subtle top edge light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        {/* Card Header */}
        <div className="px-5 sm:px-10 pt-5 sm:pt-8 pb-4 sm:pb-5 border-b border-neutral-900">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-400 mb-2">
            <span>{item.category}</span>
            {item.platform && (
              <>
                <span aria-hidden="true" className="text-neutral-700">·</span>
                <span className="text-neutral-500">{item.platform}</span>
              </>
            )}
          </div>
          <h2
            id={`project-modal-title-${item.id}`}
            className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight"
          >
            {item.title}
          </h2>
        </div>

        {/* Full Project Details Body */}
        <div className="px-5 sm:px-10 py-5 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                {item.description}
              </p>

              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-500 mb-3">
                  Eingesetzte Technologien
                </h3>
                <div className="flex flex-wrap gap-2">
                  {item.tech.map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800/90 text-xs font-mono text-neutral-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {item.features && item.features.length > 0 && (
                <div className="p-5 sm:p-6 rounded-2xl bg-neutral-900/40 border border-neutral-800/90">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-4 flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-white" />
                    Kernfunktionen &amp; Features
                  </h3>
                  <ul className="space-y-2.5">
                    {item.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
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
                      item.status?.includes("Abgebrochen") ||
                      item.status?.includes("Eingestellt")
                        ? "text-neutral-400"
                        : item.status?.includes("Entwicklung")
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {item.status?.includes("Abgebrochen") ||
                    item.status?.includes("Eingestellt") ? (
                      <X size={16} className="text-neutral-500" />
                    ) : item.status?.includes("Entwicklung") ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}
                    <span className="text-xs sm:text-sm font-medium">
                      {item.status || "Abgeschlossen / Im Einsatz"}
                    </span>
                  </div>

                  {item.version && (
                    <div className="mt-4 pt-3.5 border-t border-neutral-800/80 flex items-center justify-between gap-4 text-xs">
                      <span className="text-neutral-500 font-medium">Version</span>
                      <span className="font-mono text-neutral-300 tabular-nums">
                        v{item.version}
                      </span>
                    </div>
                  )}

                  {item.platform && (
                    <div className="mt-3.5 pt-3.5 border-t border-neutral-800/80 flex items-center justify-between gap-4 text-xs">
                      <span className="text-neutral-500 font-medium">Plattform</span>
                      <span className="text-neutral-300 text-right">{item.platform}</span>
                    </div>
                  )}
                </div>

                {item.highlights && item.highlights.length > 0 && (
                  <div className="p-5 rounded-2xl bg-neutral-900/35 border border-neutral-800/90">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-3">
                      Besonderheiten &amp; Architektur
                    </h3>
                    <ul className="space-y-2.5">
                      {item.highlights.map((h, hIdx) => (
                        <li
                          key={hIdx}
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
                  {item.id === "flazzy-mcp"
                    ? "Flazzy MCP bildet die kostenlose Brücke zwischen modernen KI-Assistenten und dem echten Web – inklusive transparentem Dashboard ohne Prompt-Logging."
                    : item.id === "flazzy-toolbox"
                    ? "Flazzy Toolbox wurde als datenschutzfreundliche, modulare Windows-Produktivitätszentrale gebaut: Alle Daten verbleiben 100% lokal ohne Account-Zwang."
                    : item.id === "cloun"
                    ? "Die Entwicklung von Cloun wurde offiziell abgebrochen. Das Projekt wird nicht mehr weitergeführt und dient als archivierte Referenz."
                    : item.id === "9"
                    ? "WebAI war eine modulare Plattform für KI-gestützte Web-Services und dient heute als archivierte Code-Referenz."
                    : "Weitere technische Hintergründe, Lösungsansätze und Code-Details bespreche ich gerne im direkten Gespräch."}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {item.link && (
                  <a
                    href={item.link}
                    target={item.link.startsWith("mailto:") ? "_self" : "_blank"}
                    rel="noopener noreferrer"
                    className="min-h-[44px] bg-white text-black px-5 py-3 rounded-xl font-semibold hover:bg-neutral-200 transition-colors text-center flex items-center justify-center gap-2 text-sm"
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
                    <ArrowUpRight size={15} />
                  </a>
                )}

                {item.discordInvite && (
                  <a
                    href={item.discordInvite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] bg-[#5865F2] text-white px-5 py-3 rounded-xl font-semibold hover:bg-[#4752c4] transition-colors text-center flex items-center justify-center gap-2 text-sm"
                  >
                    <MessageSquare size={15} />
                    <span>Discord Server joinen</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function ProjectModal({
  project,
  projects,
  onClose,
}: ProjectModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const wasOpenRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);

  const isOpen = Boolean(project);

  // Lock page scroll and focus close button when overlay opens
  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Jump immediately to clicked project on open without overriding subsequent user scrolling
  useEffect(() => {
    if (!project) return;
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;

    const targetIdx = projects.findIndex((item) => item.id === project.id);
    const resolvedIdx = targetIdx >= 0 ? targetIdx : 0;
    setActiveIndex(resolvedIdx);

    requestAnimationFrame(() => {
      const targetSlot = slotRefs.current[resolvedIdx];
      if (targetSlot) {
        targetSlot.scrollIntoView({ behavior: "auto", block: "center" });
      }
    });
  }, [project, projects]);

  // Observe which project card is currently centered in view
  useEffect(() => {
    if (!isOpen) return;
    const root = scrollContainerRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            const idxAttr = entry.target.getAttribute("data-project-index");
            if (idxAttr !== null) {
              const parsed = Number(idxAttr);
              if (!Number.isNaN(parsed)) {
                setActiveIndex(parsed);
              }
            }
          }
        }
      },
      {
        root,
        threshold: [0.45, 0.7],
      }
    );

    slotRefs.current.forEach((slot) => {
      if (slot) observer.observe(slot);
    });

    return () => observer.disconnect();
  }, [isOpen, projects.length]);

  // Keyboard shortcuts: Escape to close, Arrow keys to scroll cleanly to adjacent card
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        const nextIdx = Math.min(projects.length - 1, activeIndex + 1);
        if (nextIdx !== activeIndex) {
          e.preventDefault();
          slotRefs.current[nextIdx]?.scrollIntoView({
            behavior: shouldReduceMotion ? "auto" : "smooth",
            block: "center",
          });
        }
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        const prevIdx = Math.max(0, activeIndex - 1);
        if (prevIdx !== activeIndex) {
          e.preventDefault();
          slotRefs.current[prevIdx]?.scrollIntoView({
            behavior: shouldReduceMotion ? "auto" : "smooth",
            block: "center",
          });
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, activeIndex, projects.length, onClose, shouldReduceMotion]);

  slotRefs.current.length = projects.length;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-snap-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Projekt-Showcase"
        >
          {/* Fixed Top-Right Close & Position Controls */}
          <div className="fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] sm:top-6 sm:right-6 z-30 flex items-center gap-2.5 sm:gap-3">
            {projects.length > 1 && (
              <span className="font-mono text-xs text-neutral-300 tabular-nums px-2.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/90 backdrop-blur-md">
                {activeIndex + 1} / {projects.length}
              </span>
            )}
            <span className="hidden sm:inline-block font-mono text-[11px] text-neutral-500 border border-neutral-800 bg-neutral-950/90 backdrop-blur-md rounded-xl px-2.5 py-1.5">
              ESC
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Showcase schließen"
              className="w-11 h-11 rounded-xl border border-neutral-700/90 bg-neutral-950/90 text-neutral-300 hover:text-white hover:border-neutral-500 hover:bg-neutral-900 backdrop-blur-md shadow-lg transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <X size={18} />
            </button>
          </div>

          {/* Smooth Scroll-Animated Vertical Container */}
          <div
            ref={scrollContainerRef}
            className="h-[100dvh] w-full overflow-y-auto snap-y snap-proximity pb-[env(safe-area-inset-bottom)]"
          >
            {projects.map((item, idx) => (
              <ShowcaseSlot
                key={item.id}
                item={item}
                index={idx}
                scrollContainerRef={scrollContainerRef}
                setSlotRef={(el) => {
                  slotRefs.current[idx] = el;
                }}
                onClose={onClose}
                shouldReduceMotion={shouldReduceMotion}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
