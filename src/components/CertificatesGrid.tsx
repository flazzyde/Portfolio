import React, { useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

export interface StageCertificate {
  id: string;
  company: string;
  title: string;
  verificationUrl: string;
  isIframe: boolean;
  iframeSrc?: string;
}

interface CertificateMeta {
  summary: string;
  focusArea: string;
  topics: string[];
}

const CERTIFICATE_META: Record<string, CertificateMeta> = {
  "cisco-linux-unhatched": {
    summary:
      "Cisco-Nachweis in Zusammenarbeit mit NDG über den sicheren Umgang mit der Linux-Kommandozeile, Systemnavigation und Rechteverwaltung.",
    focusArea: "Linux & Shell",
    topics: [
      "Linux-Kommandozeile & Systemnavigation",
      "Dateiberechtigungen & Eigentümerrechte",
      "Automatisierung durch einfache Skripte",
    ],
  },
  "cisco-iot": {
    summary:
      "Cisco-Zertifizierung zu Grundlagen des Internet of Things, vernetzten Systemen und Intent-Based Networking.",
    focusArea: "Internet of Things",
    topics: [
      "IoT-Architektur & Digitale Transformation",
      "Intent-Based Networking & Gerätevernetzung",
      "Datenanalyse & Sicherheit vernetzter Systeme",
    ],
  },
  "ibm-ai-literacy": {
    summary:
      "Verifizierte IBM SkillsBuild Qualifikation über Funktionsweise, Einsatzfelder und Grenzen moderner KI-Systeme.",
    focusArea: "Künstliche Intelligenz",
    topics: [
      "Grundlagen generativer Modelle",
      "Strukturiertes Prompt Engineering",
      "Einbindung in reale Software-Workflows",
    ],
  },
};

interface CertificatesGridProps {
  certificates: StageCertificate[];
  activeFilter: string;
  onFilterChange: (company: string) => void;
}

export function CertificatesGrid({
  certificates,
  activeFilter,
  onFilterChange,
}: CertificatesGridProps) {
  const shouldReduceMotion = useReducedMotion();
  const [openEmbedId, setOpenEmbedId] = useState<string | null>(null);

  return (
    <div className="w-full">
      {/* Compact Filter Strip */}
      <LayoutGroup id="swiss-cert-filter">
        <div className="border-y border-[#272724] flex items-center justify-between gap-4">
          <div className="flex items-center">
            {["Alle", "Cisco", "IBM"].map((company) => {
              const isActive = activeFilter === company;
              return (
                <button
                  key={company}
                  type="button"
                  onClick={() => onFilterChange(company)}
                  className={`relative px-5 min-h-[44px] inline-flex items-center text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer border-r border-[#272724] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#F4F3EE] ${
                    isActive
                      ? "bg-[#181816] text-[#F4F3EE]"
                      : "text-[#9C9A93] hover:text-[#F4F3EE] hover:bg-[#151513]"
                  }`}
                >
                  <span>{company}</span>
                  {isActive && (
                    <motion.span
                      layoutId="cert-filter-underline"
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
          <span className="hidden sm:inline-block pr-4 font-mono text-[11px] text-[#686660] tabular-nums">
            {String(certificates.length).padStart(2, "0")} verifizierte Nachweise
          </span>
        </div>
      </LayoutGroup>

      {/* 3-Column Swiss Grid Cells */}
      <div className="grid grid-cols-1 md:grid-cols-3 border-l border-[#272724]">
        {certificates.map((cert, idx) => {
          const meta = CERTIFICATE_META[cert.id];
          const isEmbedOpen = openEmbedId === cert.id;

          return (
            <div
              key={cert.id}
              className="border-r border-b border-[#272724] bg-[#131311] p-6 sm:p-7 flex flex-col justify-between gap-6 text-left"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em]">
                  <span className="text-[#E05A2B] tabular-nums">
                    {String(idx + 1).padStart(2, "0")} · {cert.company}
                  </span>
                  {meta && (
                    <span className="text-[#686660]">{meta.focusArea}</span>
                  )}
                </div>

                <h3 className="font-display text-xl font-bold tracking-tight text-[#F4F3EE] leading-snug">
                  {cert.title}
                </h3>

                {meta && (
                  <p className="text-xs sm:text-sm text-[#9C9A93] leading-relaxed">
                    {meta.summary}
                  </p>
                )}

                {meta && (
                  <ul className="pt-3 border-t border-[#272724] space-y-2 text-xs text-[#D0CEC7]">
                    {meta.topics.map((topic) => (
                      <li key={topic} className="flex items-start gap-2">
                        <span className="font-mono text-[#686660] shrink-0">—</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-3 pt-4 border-t border-[#272724]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={cert.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-4 py-2 bg-[#F4F3EE] text-[#111110] text-xs font-semibold hover:bg-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ShieldCheck size={13} />
                    <span>Auf Credly prüfen</span>
                    <ArrowUpRight size={13} />
                  </a>

                  {cert.isIframe && cert.iframeSrc && (
                    <button
                      type="button"
                      aria-expanded={isEmbedOpen}
                      onClick={() =>
                        setOpenEmbedId((prev) => (prev === cert.id ? null : cert.id))
                      }
                      className="min-h-[40px] px-3 py-2 border border-[#272724] text-xs font-mono text-[#9C9A93] hover:text-[#F4F3EE] hover:border-[#F4F3EE] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isEmbedOpen ? "Badge schließen" : "Badge zeigen"}
                    </button>
                  )}
                </div>

                <AnimatePresence initial={false}>
                  {isEmbedOpen && cert.iframeSrc && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden border border-[#272724] bg-white"
                    >
                      <div className="p-3 flex justify-center">
                        <iframe
                          title={`Credly Badge: ${cert.title}`}
                          src={cert.iframeSrc}
                          width={180}
                          height={240}
                          className="border-0"
                          loading="lazy"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
