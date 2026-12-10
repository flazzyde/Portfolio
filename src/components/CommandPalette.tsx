import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Award,
  Bell,
  Code2,
  FolderCode,
  Github,
  Mail,
  Search,
  Terminal,
  X,
} from "lucide-react";
import type { ModalProject } from "./ProjectModal";

export interface CommandPaletteAction {
  id: string;
  group: "Bereiche" | "Projekte";
  label: string;
  subtitle: string;
  keywords: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ModalProject[];
  onJumpToSection: (sectionId: string) => void;
  onOpenProject: (project: ModalProject) => void;
  onOpenNewsletter?: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  projects,
  onJumpToSection,
  onOpenProject,
  onOpenNewsletter,
}: CommandPaletteProps) {
  const shouldReduceMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  const allActions = useMemo<CommandPaletteAction[]>(() => {
    const sections: CommandPaletteAction[] = [
      {
        id: "sec-work",
        group: "Bereiche",
        label: "Projekt-Verzeichnis",
        subtitle: "Alle Eigenentwicklungen mit Live-Vorschau",
        keywords: "projekte arbeit showcase work",
        icon: <Terminal size={14} className="text-neutral-300" />,
        onSelect: () => onJumpToSection("work"),
      },
      {
        id: "sec-certs",
        group: "Bereiche",
        label: "Zertifikate",
        subtitle: "Cisco Networking, Cybersecurity & IBM AI Literacy",
        keywords: "zertifikate cisco ibm credly",
        icon: <Award size={14} className="text-neutral-300" />,
        onSelect: () => onJumpToSection("certificates"),
      },
      {
        id: "sec-skills",
        group: "Bereiche",
        label: "Tech Stack & Codebasis",
        subtitle: "Sprachen, Infrastruktur & Statistik",
        keywords: "skills tech stack technologien",
        icon: <Code2 size={14} className="text-neutral-300" />,
        onSelect: () => onJumpToSection("skills"),
      },
      {
        id: "sec-github",
        group: "Bereiche",
        label: "GitHub-Aktivität",
        subtitle: "Contribution-Matrix & zuletzt aktive Repositories",
        keywords: "github commits heatmap repositories",
        icon: <Github size={14} className="text-neutral-300" />,
        onSelect: () => onJumpToSection("github-activity"),
      },
      {
        id: "sec-stats",
        group: "Bereiche",
        label: "Codebasis-Statistik",
        subtitle: "Dateien, Zeilen, Zeichen und Programmiersprachen",
        keywords: "statistik codebasis zahlen",
        icon: <FolderCode size={14} className="text-neutral-300" />,
        onSelect: () => onJumpToSection("coding-drive-stats"),
      },
      {
        id: "sec-contact",
        group: "Bereiche",
        label: "Kontakt aufnehmen",
        subtitle: "Formular oder direkt info@flazzy.de",
        keywords: "kontakt mail nachricht",
        icon: <Mail size={14} className="text-neutral-300" />,
        onSelect: () => onJumpToSection("contact"),
      },
      {
        id: "sec-newsletter",
        group: "Bereiche",
        label: "Newsletter abonnieren",
        subtitle: "Release-Notes & Updates per Double-Opt-In",
        keywords: "newsletter updates releases abo brevo mail",
        icon: <Bell size={14} className="text-emerald-400" />,
        onSelect: () => {
          if (onOpenNewsletter) {
            onOpenNewsletter();
          } else {
            onJumpToSection("newsletter");
          }
        },
      },
    ];

    const projectActions: CommandPaletteAction[] = projects.map((proj) => ({
      id: `proj-${proj.id}`,
      group: "Projekte",
      label: proj.title,
      subtitle: `${proj.category} · ${proj.tech.slice(0, 3).join(" · ")}`,
      keywords: `${proj.title} ${proj.category} ${proj.tech.join(" ")} ${proj.description}`,
      icon: <Terminal size={14} className="text-neutral-400" />,
      onSelect: () => onOpenProject(proj),
    }));

    return [...sections, ...projectActions];
  }, [projects, onJumpToSection, onOpenProject, onOpenNewsletter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allActions.slice(0, 12);
    return allActions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [allActions, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[activeIdx]) {
      e.preventDefault();
      const target = filtered[activeIdx];
      onClose();
      target.onSelect();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="command-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-[min(14vh,120px)] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Schnellzugriff"
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4, scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-xl rounded-2xl border border-neutral-800 bg-neutral-950/95 shadow-[0_28px_90px_rgba(0,0,0,0.9)] overflow-hidden text-left"
          >
            {/* Search Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-900">
              <Search size={16} className="text-emerald-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Projekt, Bereich oder Technologie suchen..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
                aria-label="Schnellzugriff Suche"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Schnellzugriff schließen"
                className="w-8 h-8 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[58vh] overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-xs font-mono text-neutral-500">
                  Keine passenden Einträge für „{query}“
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const selected = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        onClose();
                        item.onSelect();
                      }}
                      className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? "bg-neutral-900/85 text-white"
                          : "text-neutral-300 hover:bg-neutral-900/50"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center shrink-0">
                          {item.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-medium truncate">
                            {item.label}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500 truncate">
                            {item.group} · {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <ArrowRight
                        size={14}
                        className={`shrink-0 transition-opacity ${
                          selected ? "opacity-100 text-emerald-400" : "opacity-0"
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="px-4 py-2.5 border-t border-neutral-900 bg-neutral-950 flex items-center justify-between text-[11px] font-mono text-neutral-500">
              <span>↑↓ Navigieren · Enter Ausführen</span>
              <span>Esc Schließen</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
