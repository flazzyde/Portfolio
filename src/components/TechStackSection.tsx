import React, { useMemo, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { ModalProject } from "./ProjectModal";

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

interface TechStackSectionProps {
  skills: StageSkillItem[];
  categories: Array<"Alle" | StageSkillCategory>;
  activeFilter: "Alle" | StageSkillCategory;
  onFilterChange: (cat: "Alle" | StageSkillCategory) => void;
  categoryCounts: Record<string, number>;
  projects: ModalProject[];
  onOpenProject: (project: ModalProject) => void;
}

export function TechStackSection({
  skills,
  categories,
  activeFilter,
  onFilterChange,
  categoryCounts,
  projects,
  onOpenProject,
}: TechStackSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

  const visibleSkills = useMemo(() => {
    return skills.filter(
      (s) => activeFilter === "Alle" || s.category === activeFilter
    );
  }, [skills, activeFilter]);

  const matchedProjectsBySkill = useMemo(() => {
    const map: Record<string, ModalProject[]> = {};
    for (const skill of skills) {
      if (skill.matchTokens.length === 0) {
        map[skill.name] = [];
        continue;
      }
      map[skill.name] = projects.filter((p) =>
        p.tech.some((t) => {
          const lower = t.toLowerCase();
          return skill.matchTokens.some((tok) => lower.includes(tok));
        })
      );
    }
    return map;
  }, [skills, projects]);

  return (
    <div className="w-full">
      {/* Filter Strip */}
      <LayoutGroup id="swiss-skill-filter">
        <div className="border-y border-[#272724] flex items-center justify-between overflow-x-auto scrollbar-hide">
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
                    setExpandedSkill(null);
                  }}
                  className={`relative px-4 min-h-[44px] inline-flex items-center gap-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-r border-[#272724] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#F4F3EE] ${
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
                      layoutId="skill-filter-underline"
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
        </div>
      </LayoutGroup>

      {/* Compact Tabular Directory */}
      <div className="divide-y divide-[#272724] border-b border-[#272724]">
        {visibleSkills.map((skill, idx) => {
          const matched = matchedProjectsBySkill[skill.name] ?? [];
          const isOpen = expandedSkill === skill.name;

          return (
            <div key={skill.name} className="text-left">
              <div className="px-4 sm:px-5 py-3.5 hover:bg-[#161614] transition-colors grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline">
                <div className="sm:col-span-4 flex items-baseline gap-3 min-w-0">
                  <span className="font-mono text-[11px] text-[#686660] tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-base font-semibold text-[#F4F3EE] truncate">
                    {skill.name}
                  </span>
                  <span className="font-mono text-[11px] text-[#686660] sm:hidden">
                    {skill.category}
                  </span>
                </div>

                <p className="sm:col-span-6 text-xs text-[#9C9A93] leading-relaxed">
                  {skill.summary}
                </p>

                <div className="sm:col-span-2 flex sm:justify-end">
                  {matched.length > 0 ? (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setExpandedSkill((prev) =>
                          prev === skill.name ? null : skill.name
                        )
                      }
                      className={`font-mono text-[11px] tabular-nums transition-colors cursor-pointer underline underline-offset-4 ${
                        isOpen
                          ? "text-[#E05A2B]"
                          : "text-[#D0CEC7] hover:text-[#E05A2B]"
                      }`}
                    >
                      {matched.length} {matched.length === 1 ? "Projekt" : "Projekte"}
                    </button>
                  ) : (
                    <span className="font-mono text-[11px] text-[#686660]">
                      Workflow
                    </span>
                  )}
                </div>
              </div>

              {isOpen && matched.length > 0 && (
                <div className="px-4 sm:px-5 py-3 bg-[#151513] border-t border-[#272724] flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-[#686660] mr-1">
                    Einsatz in:
                  </span>
                  {matched.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onOpenProject(proj)}
                      className="px-2.5 py-1 border border-[#272724] bg-[#111110] hover:border-[#E05A2B] text-xs text-[#F4F3EE] transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{proj.title}</span>
                      <ArrowUpRight size={11} className="text-[#E05A2B]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
