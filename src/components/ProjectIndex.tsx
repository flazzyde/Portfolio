import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronDown, MessageSquare } from "lucide-react";
import type { ModalProject } from "./ProjectModal";
import { useCanHover, useIsDesktop } from "../hooks/useIsDesktop";

interface ProjectIndexProps {
  projects: ModalProject[];
  categories: string[];
  activeFilter: string;
  onFilterChange: (category: string) => void;
  categoryCounts: Record<string, number>;
  onOpenProject: (project: ModalProject) => void;
}

function getEditorialNote(project: ModalProject): string {
  switch (project.id) {
    case "flazzy-mcp":
      return "Kostenlose Brücke zwischen KI-Assistenten und dem Web – zustandslose Aufrufe ohne Prompt-Logging.";
    case "flazzy-toolbox":
      return "Modulare Windows-Produktivitätszentrale mit 100 % lokaler Datenhaltung ohne Konto und ohne Tracking.";
    case "cloun":
      return "Echtzeit-Kommunikationsplattform mit Servern und Channels; als archivierte Code-Referenz dokumentiert.";
    case "9":
      return "Frühere Plattform für KI-gestützte Web-Services; dient heute als archivierte Referenz.";
    default:
      return "Technische Architektur, Code-Struktur und Live-Umgebung im Detail auf Anfrage.";
  }
}

function getStatusColor(status?: string): string {
  if (!status) return "text-[#9C9A93]";
  if (status.includes("Live")) return "text-[#E05A2B]";
  if (status.includes("Entwicklung")) return "text-[#F4F3EE]";
  return "text-[#686660]";
}

export function ProjectIndex({
  projects,
  categories,
  activeFilter,
  onFilterChange,
  categoryCounts,
  onOpenProject,
}: ProjectIndexProps) {
  const shouldReduceMotion = useReducedMotion();
  const canHover = useCanHover();
  const isDesktop = useIsDesktop(1024);

  const [showArchive, setShowArchive] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return projects.filter(
      (p) => activeFilter === "Alle" || p.category === activeFilter
    );
  }, [projects, activeFilter]);

  const highlightProjects = useMemo(
    () => filtered.filter((p) => p.highlight),
    [filtered]
  );

  const archiveProjects = useMemo(
    () => (activeFilter === "Alle" ? filtered.filter((p) => !p.highlight) : []),
    [filtered, activeFilter]
  );

  const visibleProjects = useMemo(() => {
    if (activeFilter !== "Alle") return filtered;
    return showArchive ? filtered : highlightProjects;
  }, [activeFilter, filtered, highlightProjects, showArchive]);

  useEffect(() => {
    if (visibleProjects.length === 0) {
      setPreviewId(null);
      return;
    }
    if (!previewId || !visibleProjects.some((p) => p.id === previewId)) {
      setPreviewId(visibleProjects[0].id);
    }
  }, [visibleProjects, previewId]);

  const activePreview =
    visibleProjects.find((p) => p.id === previewId) ?? visibleProjects[0] ?? null;
  const activePreviewIndex = activePreview
    ? visibleProjects.findIndex((p) => p.id === activePreview.id)
    : 0;

  return (
    <div className="w-full">
      {/* Swiss Grid Category Filter Strip */}
      <LayoutGroup id="swiss-project-filter">
        <div className="border-y border-[#272724] flex items-center justify-between gap-6 overflow-x-auto scrollbar-hide">
          <div className="flex items-center">
            {categories.map((cat) => {
              const isActive = activeFilter === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onFilterChange(cat);
                    setExpandedMobileId(null);
                  }}
                  className={`relative px-4 sm:px-5 min-h-[48px] inline-flex items-center gap-2 text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer border-r border-[#272724] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#F4F3EE] ${
                    isActive
                      ? "bg-[#181816] text-[#F4F3EE]"
                      : "text-[#9C9A93] hover:text-[#F4F3EE] hover:bg-[#151513]"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? "text-[#E05A2B]" : "text-[#686660]"
                    }`}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="project-filter-underline"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 520, damping: 38 }
                      }
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E05A2B]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <span className="hidden lg:inline-block pr-4 font-mono text-[11px] text-[#686660] tabular-nums whitespace-nowrap shrink-0">
            {String(visibleProjects.length).padStart(2, "0")} /{" "}
            {String(filtered.length).padStart(2, "0")} Einträge
          </span>
        </div>
      </LayoutGroup>

      {/* Main 12-Column Index + Sticky Preview Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#272724]">
        {/* Left 7 Columns: Typographic Project Rows */}
        <div className="lg:col-span-7 lg:border-r border-[#272724]">
          {/* Table Header Row */}
          <div className="hidden sm:grid grid-cols-12 gap-4 px-4 sm:px-5 py-3 border-b border-[#272724] font-mono text-[11px] uppercase tracking-[0.14em] text-[#686660]">
            <span className="col-span-1">Nr.</span>
            <span className="col-span-5">Projekt</span>
            <span className="col-span-3">Kategorie · Stack</span>
            <span className="col-span-3 text-right">Status / Details</span>
          </div>

          <div>
            {visibleProjects.map((project, idx) => {
              const isSelected = activePreview?.id === project.id;
              const isMobileExpanded = expandedMobileId === project.id;
              const numLabel = String(idx + 1).padStart(2, "0");

              return (
                <div
                  key={project.id}
                  id={`project-${project.id}`}
                  className="border-b border-[#272724] last:border-b-0"
                >
                  <button
                    type="button"
                    onMouseEnter={() => {
                      if (canHover && isDesktop) setPreviewId(project.id);
                    }}
                    onFocus={() => {
                      if (isDesktop) setPreviewId(project.id);
                    }}
                    onClick={() => {
                      if (isDesktop) {
                        onOpenProject(project);
                      } else {
                        setExpandedMobileId((prev) =>
                          prev === project.id ? null : project.id
                        );
                      }
                    }}
                    aria-expanded={!isDesktop ? isMobileExpanded : undefined}
                    className={`group w-full text-left px-4 sm:px-5 py-4 sm:py-5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#F4F3EE] ${
                      isSelected && isDesktop
                        ? "bg-[#181816]"
                        : "hover:bg-[#161614]"
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline">
                      {/* Index */}
                      <div className="sm:col-span-1 flex items-center justify-between sm:block">
                        <span
                          className={`font-mono text-xs tabular-nums transition-colors duration-150 ${
                            isSelected && isDesktop
                              ? "text-[#E05A2B] font-semibold"
                              : "text-[#686660] group-hover:text-[#E05A2B]"
                          }`}
                        >
                          {numLabel}
                        </span>
                        <span className="sm:hidden font-mono text-[11px] text-[#686660]">
                          {project.category}
                        </span>
                      </div>

                      {/* Title */}
                      <div className="sm:col-span-5 min-w-0">
                        <h3 className="font-display text-lg sm:text-[19px] font-semibold tracking-tight text-[#F4F3EE] truncate">
                          {project.title}
                        </h3>
                      </div>

                      {/* Category + Core Tech */}
                      <div className="hidden sm:flex sm:col-span-3 items-center gap-1.5 text-xs text-[#9C9A93] min-w-0">
                        <span className="text-[#F4F3EE]/80 shrink-0">
                          {project.category}
                        </span>
                        <span aria-hidden="true" className="text-[#686660]">
                          /
                        </span>
                        <span className="font-mono text-[11px] text-[#686660] truncate">
                          {project.tech.slice(0, 2).join(", ")}
                        </span>
                      </div>

                      {/* Status + Arrow */}
                      <div className="sm:col-span-3 flex items-center justify-between sm:justify-end gap-2.5">
                        <span
                          className={`font-mono text-[11px] truncate ${getStatusColor(
                            project.status
                          )}`}
                        >
                          {project.status || project.tech[0]}
                        </span>
                        {isDesktop ? (
                          <ArrowUpRight
                            size={14}
                            className={`shrink-0 transition-transform duration-150 ${
                              isSelected
                                ? "text-[#E05A2B] translate-x-0.5 -translate-y-0.5"
                                : "text-[#686660] group-hover:text-[#F4F3EE] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            }`}
                          />
                        ) : (
                          <ChevronDown
                            size={14}
                            className={`shrink-0 text-[#9C9A93] transition-transform duration-150 ${
                              isMobileExpanded ? "rotate-180 text-[#E05A2B]" : ""
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Mobile / Tablet Inline Expansion Preview */}
                  <AnimatePresence initial={false}>
                    {!isDesktop && isMobileExpanded && (
                      <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden bg-[#151513] border-t border-[#272724]"
                      >
                        <div className="px-4 py-5 space-y-4 text-left">
                          <p className="text-sm text-[#D0CEC7] leading-relaxed">
                            {project.description}
                          </p>

                          <div className="text-xs font-mono text-[#9C9A93]">
                            {project.tech.join(" · ")}
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => onOpenProject(project)}
                              className="min-h-[44px] px-4 py-2 bg-[#F4F3EE] text-[#111110] text-xs font-semibold hover:bg-white transition-colors cursor-pointer inline-flex items-center gap-2"
                            >
                              <span>Vollansicht öffnen</span>
                              <ArrowUpRight size={13} />
                            </button>

                            {project.link && (
                              <a
                                href={project.link}
                                target={project.link.startsWith("mailto:") ? "_self" : "_blank"}
                                rel="noopener noreferrer"
                                className="min-h-[44px] px-4 py-2 border border-[#272724] text-[#F4F3EE] hover:border-[#F4F3EE] text-xs font-medium transition-colors inline-flex items-center gap-1.5"
                              >
                                <span>Live</span>
                                <ArrowUpRight size={13} />
                              </a>
                            )}

                            {project.discordInvite && (
                              <a
                                href={project.discordInvite}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[44px] px-4 py-2 border border-[#272724] text-[#9C9A93] hover:text-[#F4F3EE] text-xs font-medium transition-colors inline-flex items-center gap-1.5"
                              >
                                <MessageSquare size={13} />
                                <span>Discord</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Archive Toggle Row when Filter is "Alle" */}
          {activeFilter === "Alle" && archiveProjects.length > 0 && (
            <button
              type="button"
              aria-expanded={showArchive}
              onClick={() => setShowArchive((prev) => !prev)}
              className="w-full px-4 sm:px-5 py-4 border-t border-[#272724] bg-[#141412] hover:bg-[#181816] text-left flex items-center justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#F4F3EE]"
            >
              <span className="font-mono text-xs text-[#9C9A93]">
                {showArchive
                  ? "Erweitertes Projektarchiv einklappen"
                  : `Gesamtes Archiv einblenden (+${archiveProjects.length} weitere Projekte)`}
              </span>
              <ChevronDown
                size={15}
                className={`text-[#E05A2B] transition-transform duration-150 ${
                  showArchive ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </div>

        {/* Right 5 Columns: Sticky Interactive Live Preview Stage (Desktop) */}
        <div className="hidden lg:block lg:col-span-5 bg-[#141412]">
          <div className="sticky top-20 p-7 xl:p-9 min-h-[540px] flex flex-col justify-between">
            {activePreview ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activePreview.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col justify-between h-full space-y-6 text-left"
                >
                  <div className="space-y-5">
                    {/* Preview Header Meta */}
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#272724] font-mono text-[11px] uppercase tracking-[0.14em]">
                      <span className="text-[#9C9A93] tabular-nums">
                        Vorschau · {String(activePreviewIndex + 1).padStart(2, "0")} /{" "}
                        {String(visibleProjects.length).padStart(2, "0")}
                      </span>
                      <span className={getStatusColor(activePreview.status)}>
                        {activePreview.status || activePreview.category}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div className="space-y-3">
                      <div className="text-xs text-[#9C9A93]">
                        <span>{activePreview.category}</span>
                        {activePreview.platform && (
                          <>
                            <span aria-hidden="true" className="mx-2 text-[#686660]">
                              ·
                            </span>
                            <span>{activePreview.platform}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-2xl xl:text-3xl font-bold tracking-tight text-[#F4F3EE] leading-tight">
                        {activePreview.title}
                      </h3>
                      <p className="text-sm text-[#D0CEC7] leading-relaxed">
                        {activePreview.description}
                      </p>
                    </div>

                    {/* Key Specs Definition List */}
                    <dl className="border-t border-[#272724] divide-y divide-[#272724] text-xs">
                      <div className="py-3 grid grid-cols-12 gap-3">
                        <dt className="col-span-4 font-mono text-[#686660] uppercase tracking-wider">
                          Stack
                        </dt>
                        <dd className="col-span-8 font-mono text-[#F4F3EE]">
                          {activePreview.tech.join(" · ")}
                        </dd>
                      </div>

                      {activePreview.version && (
                        <div className="py-3 grid grid-cols-12 gap-3">
                          <dt className="col-span-4 font-mono text-[#686660] uppercase tracking-wider">
                            Release
                          </dt>
                          <dd className="col-span-8 font-mono text-[#F4F3EE] tabular-nums">
                            v{activePreview.version}
                          </dd>
                        </div>
                      )}

                      {(activePreview.highlights?.length || activePreview.features?.length) ? (
                        <div className="py-3 grid grid-cols-12 gap-3">
                          <dt className="col-span-4 font-mono text-[#686660] uppercase tracking-wider">
                            Fokus
                          </dt>
                          <dd className="col-span-8 space-y-1.5 text-[#D0CEC7] leading-relaxed">
                            {(activePreview.highlights && activePreview.highlights.length > 0
                              ? activePreview.highlights
                              : activePreview.features ?? []
                            )
                              .slice(0, 3)
                              .map((point) => (
                                <div key={point} className="flex items-start gap-2">
                                  <span className="font-mono text-[#E05A2B] shrink-0">—</span>
                                  <span>{point}</span>
                                </div>
                              ))}
                          </dd>
                        </div>
                      ) : null}

                      <div className="py-3 grid grid-cols-12 gap-3">
                        <dt className="col-span-4 font-mono text-[#686660] uppercase tracking-wider">
                          Notiz
                        </dt>
                        <dd className="col-span-8 text-[#9C9A93] leading-relaxed">
                          {getEditorialNote(activePreview)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Preview Actions */}
                  <div className="pt-4 border-t border-[#272724] flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenProject(activePreview)}
                      className="min-h-[44px] px-5 py-2.5 bg-[#F4F3EE] text-[#111110] text-xs font-semibold hover:bg-white transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span>Details &amp; Vollansicht</span>
                      <ArrowUpRight size={14} />
                    </button>

                    {activePreview.link && (
                      <a
                        href={activePreview.link}
                        target={activePreview.link.startsWith("mailto:") ? "_self" : "_blank"}
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-4 py-2.5 border border-[#272724] text-[#F4F3EE] hover:border-[#F4F3EE] text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>Live öffnen</span>
                        <ArrowUpRight size={13} />
                      </a>
                    )}

                    {activePreview.discordInvite && (
                      <a
                        href={activePreview.discordInvite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-4 py-2.5 border border-[#272724] text-[#9C9A93] hover:text-[#F4F3EE] hover:border-[#F4F3EE] text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <MessageSquare size={13} />
                        <span>Discord</span>
                      </a>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
