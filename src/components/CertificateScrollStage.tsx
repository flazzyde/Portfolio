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
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { useHorizontalSwipe, useIsDesktop } from "../hooks/useIsDesktop";

export interface StageCertificate {
  id: string;
  company: string;
  title: string;
  verificationUrl: string;
  isIframe: boolean;
  iframeSrc?: string;
}

type CertTab = "topics" | "verification";

interface CertificateMeta {
  summary: string;
  focusArea: string;
  topics: string[];
}

const CERTIFICATE_META: Record<string, CertificateMeta> = {
  "cisco-linux-unhatched": {
    summary:
      "Cisco-Nachweis in Zusammenarbeit mit NDG über den sicheren Umgang mit der Linux-Kommandozeile, Systemnavigation und Rechteverwaltung.",
    focusArea: "Linux & Shell-Grundlagen",
    topics: [
      "Linux-Kommandozeile & Shell-Navigation",
      "Datei- & Verzeichnisverwaltung im System",
      "Dateiberechtigungen & Eigentümerrechte",
      "Automatisierung durch einfache Shell-Skripte",
    ],
  },
  "cisco-iot": {
    summary:
      "Cisco-Zertifizierung zu Grundlagen des Internet of Things, vernetzten Systemen, Datenanalyse und Intent-Based Networking.",
    focusArea: "Internet of Things & Vernetzung",
    topics: [
      "IoT-Architektur, Sensoren & Digitale Transformation",
      "Vernetzung & Intent-Based Networking",
      "Datenanalyse, KI/ML im IoT-Kontext",
      "Sicherheitsanforderungen vernetzter Geräte",
    ],
  },
  "ibm-ai-literacy": {
    summary:
      "Verifizierte IBM SkillsBuild Qualifikation rund um Funktionsweise, Einsatzfelder und Grenzen moderner KI-Systeme.",
    focusArea: "Künstliche Intelligenz & Praxis",
    topics: [
      "Grundlagen generativer KI-Modelle",
      "Strukturiertes Prompt Engineering",
      "Verantwortungsvoller & sicherer KI-Einsatz",
      "Einbindung in reale Software-Workflows",
    ],
  },
};

interface CertificateScrollStageProps {
  certificates: StageCertificate[];
}

export function CertificateScrollStage({
  certificates,
}: CertificateScrollStageProps) {
  const shouldReduceMotion = useReducedMotion();
  const isDesktop = useIsDesktop(1024);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const mobileRailRef = useRef<HTMLDivElement | null>(null);
  const jumpLockTimeoutRef = useRef<number | null>(null);
  const isProgrammaticJumpRef = useRef(false);
  const hasMountedMobileRailRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<CertTab>("topics");

  const spotlightX = useMotionValue(0);
  const spotlightY = useMotionValue(0);
  const spotlightOpacity = useMotionValue(0);
  const smoothGlowOpacity = useSpring(spotlightOpacity, {
    stiffness: 240,
    damping: 28,
  });
  const spotlightBg = useMotionTemplate`radial-gradient(400px circle at ${spotlightX}px ${spotlightY}px, rgba(255, 255, 255, 0.055), transparent 72%)`;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const certsKey = certificates.map((c) => c.id).join("|");
  useEffect(() => {
    isProgrammaticJumpRef.current = false;
    setActiveIndex(0);
  }, [certsKey]);

  useEffect(() => {
    return () => {
      if (jumpLockTimeoutRef.current) {
        window.clearTimeout(jumpLockTimeoutRef.current);
      }
    };
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isDesktop || isProgrammaticJumpRef.current || certificates.length <= 1) return;
    const clamped = Math.min(0.9999, Math.max(0, latest));
    const nextIdx = Math.min(
      certificates.length - 1,
      Math.max(0, Math.floor(clamped * certificates.length))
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
      `[data-cert-mobile-idx="${activeIndex}"]`
    );
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeIndex, shouldReduceMotion]);

  const jumpToCert = (idx: number) => {
    const clampedIdx = Math.min(certificates.length - 1, Math.max(0, idx));
    setActiveIndex(clampedIdx);

    if (!isDesktop) return;

    const trackEl = trackRef.current;
    if (!trackEl || certificates.length <= 1) return;

    const rect = trackEl.getBoundingClientRect();
    const scrollableSpan = rect.height - window.innerHeight;
    if (scrollableSpan <= 0) return;

    const trackTop = rect.top + window.scrollY;
    const targetProgress =
      clampedIdx === 0
        ? 0.02
        : clampedIdx === certificates.length - 1
        ? 0.98
        : (clampedIdx + 0.5) / certificates.length;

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

  const safeIndex = Math.min(activeIndex, Math.max(0, certificates.length - 1));
  const isMultiCert = certificates.length > 1;

  const swipeHandlers = useHorizontalSwipe(
    () => {
      if (safeIndex < certificates.length - 1) jumpToCert(safeIndex + 1);
    },
    () => {
      if (safeIndex > 0) jumpToCert(safeIndex - 1);
    },
    !isDesktop && isMultiCert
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

  if (certificates.length === 0) {
    return (
      <div className="text-neutral-500 text-sm text-center py-12">
        Noch keine Zertifikate gelistet
      </div>
    );
  }

  const activeCert = certificates[safeIndex];
  const meta = CERTIFICATE_META[activeCert.id] ?? {
    summary: "Verifizierte Qualifikation über Credly.",
    focusArea: activeCert.company,
    topics: [],
  };

  const trackStyle =
    isDesktop && isMultiCert
      ? { minHeight: `calc(100vh + ${(certificates.length - 1) * 44}vh)` }
      : undefined;

  return (
    <div ref={trackRef} style={trackStyle} className="relative w-full">
      <div
        className={
          isDesktop && isMultiCert
            ? "sticky top-20 min-h-[calc(100dvh-6rem)] flex items-center py-6"
            : "py-1"
        }
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-8 items-start lg:items-center">
          {/* Mobile Horizontal Selector */}
          {isMultiCert && (
            <div className="lg:hidden w-full">
              <div
                ref={mobileRailRef}
                className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide"
              >
                {certificates.map((cert, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={cert.id}
                      type="button"
                      data-cert-mobile-idx={idx}
                      onClick={() => jumpToCert(idx)}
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
                      <span>{cert.company}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Desktop Side Index Rail with Vertical Progress */}
          {isMultiCert && (
            <aside
              aria-label="Zertifikate-Auswahl"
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

              <LayoutGroup id="sticky-cert-rail">
                <div className="flex-1 flex flex-col gap-1.5">
                  {certificates.map((cert, idx) => {
                    const isActive = idx === safeIndex;
                    return (
                      <button
                        key={cert.id}
                        type="button"
                        onClick={() => jumpToCert(idx)}
                        className={`relative w-full text-left px-4 py-3.5 rounded-2xl transition-colors cursor-pointer group ${
                          isActive
                            ? "text-white"
                            : "text-neutral-500 hover:text-neutral-200"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sticky-cert-rail-active"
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
                            <div className="text-sm font-display font-semibold line-clamp-1">
                              {cert.title}
                            </div>
                            <div className="text-[11px] text-neutral-500 truncate mt-0.5">
                              {cert.company} · Credly verifiziert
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

          {/* Centered Certificate Presentation Card */}
          <div className={isMultiCert ? "lg:col-span-8" : "lg:col-span-12 max-w-4xl mx-auto w-full"}>
            <article
              ref={cardRef}
              aria-label={activeCert.title}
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

              <div className="relative z-10 p-5 sm:p-9">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-8 items-center">
                  {/* Live Credly Badge Frame */}
                  <div className="md:col-span-4 flex justify-center">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.a
                        key={activeCert.id}
                        href={activeCert.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`${activeCert.title} – Auf Credly verifizieren`}
                        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="relative flex items-center justify-center overflow-hidden w-[166px] h-[256px] sm:w-[184px] sm:h-[296px] rounded-2xl border border-neutral-800 bg-neutral-900/40 hover:border-neutral-600 transition-colors select-none cursor-pointer"
                      >
                        <div className="w-[150px] h-[270px] relative overflow-hidden flex items-center justify-center pointer-events-none scale-[0.88] sm:scale-100">
                          <iframe
                            name="acclaim-badge"
                            frameBorder="0"
                            id={`stage-badge-${activeCert.id}`}
                            scrolling="no"
                            src={activeCert.iframeSrc}
                            style={{ width: "150px", height: "270px" }}
                            title={activeCert.title}
                            className="bg-transparent filter drop-shadow-md pointer-events-none"
                          />
                        </div>
                      </motion.a>
                    </AnimatePresence>
                  </div>

                  {/* Details & Interactive Tabs */}
                  <div className="md:col-span-8 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 sm:mb-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-neutral-400">
                          <span>{activeCert.company}</span>
                          <span aria-hidden="true" className="text-neutral-700">·</span>
                          <span className="text-emerald-400">Verifiziert</span>
                        </div>
                        {isMultiCert && (
                          <span className="font-mono text-xs text-neutral-500 tabular-nums">
                            {String(safeIndex + 1).padStart(2, "0")} /{" "}
                            {String(certificates.length).padStart(2, "0")}
                          </span>
                        )}
                      </div>

                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.h3
                          key={`cert-title-${activeCert.id}`}
                          initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                          transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                          className="font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-[0.015em] text-white leading-snug mb-4 break-words"
                        >
                          {activeCert.title}
                        </motion.h3>
                      </AnimatePresence>

                      {/* Detail Tabs */}
                      <LayoutGroup id="cert-stage-tabs">
                        <div className="mb-4 sm:mb-5 inline-flex max-w-full overflow-x-auto scrollbar-hide items-center gap-1 p-1 rounded-xl bg-neutral-900/80 border border-neutral-800/80">
                          {[
                            { id: "topics" as const, label: "Schwerpunkte", icon: <Award size={13} /> },
                            { id: "verification" as const, label: "Nachweis", icon: <ShieldCheck size={13} /> },
                          ].map((tab) => {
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
                                    layoutId="cert-stage-tab-pill"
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

                      <div className="lg:min-h-[168px]">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.div
                            key={`${activeCert.id}-${activeTab}`}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                          >
                            {activeTab === "topics" ? (
                              <div className="space-y-3.5 sm:space-y-4">
                                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                                  {meta.summary}
                                </p>
                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  {meta.topics.map((topic) => (
                                    <li
                                      key={topic}
                                      className="p-2.5 rounded-xl bg-neutral-900/45 border border-neutral-800/80 text-xs text-neutral-300 flex items-start gap-2"
                                    >
                                      <CheckCircle2
                                        size={13}
                                        className="text-emerald-400 shrink-0 mt-0.5"
                                      />
                                      <span>{topic}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="p-3.5 rounded-2xl bg-neutral-900/45 border border-neutral-800/80">
                                  <div className="text-[11px] font-mono text-neutral-500 mb-1">
                                    Aussteller
                                  </div>
                                  <div className="text-sm font-semibold text-white">
                                    {activeCert.company}
                                  </div>
                                </div>
                                <div className="p-3.5 rounded-2xl bg-neutral-900/45 border border-neutral-800/80">
                                  <div className="text-[11px] font-mono text-neutral-500 mb-1">
                                    Fachbereich
                                  </div>
                                  <div className="text-sm font-medium text-neutral-200">
                                    {meta.focusArea}
                                  </div>
                                </div>
                                <div className="sm:col-span-2 p-3.5 rounded-2xl bg-neutral-900/45 border border-neutral-800/80 flex items-center justify-between gap-4">
                                  <div>
                                    <div className="text-[11px] font-mono text-neutral-500 mb-0.5">
                                      Status
                                    </div>
                                    <div className="text-xs sm:text-sm text-emerald-400 font-medium">
                                      Öffentlich über Credly prüfbar
                                    </div>
                                  </div>
                                  <ShieldCheck size={18} className="text-emerald-400 shrink-0" />
                                </div>
                              </div>
                            )}
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Footer Controls */}
                    <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-neutral-900 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {isMultiCert && (
                          <>
                            <button
                              type="button"
                              disabled={safeIndex === 0}
                              onClick={() => jumpToCert(safeIndex - 1)}
                              aria-label="Vorheriges Zertifikat"
                              className="w-11 h-11 lg:w-9 lg:h-9 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 disabled:opacity-30 disabled:pointer-events-none transition-colors flex items-center justify-center cursor-pointer"
                            >
                              <ChevronLeft size={16} />
                            </button>
                            <button
                              type="button"
                              disabled={safeIndex === certificates.length - 1}
                              onClick={() => jumpToCert(safeIndex + 1)}
                              aria-label="Nächstes Zertifikat"
                              className="w-11 h-11 lg:w-9 lg:h-9 rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 disabled:opacity-30 disabled:pointer-events-none transition-colors flex items-center justify-center cursor-pointer"
                            >
                              <ChevronRight size={16} />
                            </button>
                            <span className="text-xs text-neutral-500 ml-1">
                              <span className="lg:hidden">Wischen oder tippen</span>
                              <span className="hidden lg:inline">
                                {safeIndex < certificates.length - 1
                                  ? "Weiter scrollen für nächstes Zertifikat"
                                  : "Alle Zertifikate durchgesehen"}
                              </span>
                            </span>
                          </>
                        )}
                      </div>

                      <a
                        href={activeCert.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto min-h-[44px] bg-white text-black px-4 py-2.5 rounded-xl text-xs font-semibold hover:bg-neutral-200 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <span>Auf Credly verifizieren</span>
                        <ArrowUpRight size={14} />
                      </a>
                    </div>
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
