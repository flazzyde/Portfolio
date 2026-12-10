import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Check, Copy, Scale, ShieldCheck, X } from "lucide-react";

export type LegalTab = "impressum" | "datenschutz";

interface LegalSectionProps {
  isOpen: boolean;
  activeTab: LegalTab;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}

interface TocItem {
  id: string;
  label: string;
}

const IMPRESSUM_TOC: TocItem[] = [
  { id: "imp-anbieter", label: "Diensteanbieter & Kontakt" },
  { id: "imp-verantwortlich", label: "Redaktionell Verantwortlicher" },
  { id: "imp-streit", label: "EU-Streitschlichtung" },
  { id: "imp-haftung-inhalte", label: "Haftung für Inhalte" },
  { id: "imp-haftung-links", label: "Haftung für Links" },
  { id: "imp-urheberrecht", label: "Urheberrecht" },
];

const DATENSCHUTZ_TOC: TocItem[] = [
  { id: "ds-ueberblick", label: "1. Überblick & Verantwortung" },
  { id: "ds-rechte", label: "3. Betroffenenrechte" },
  { id: "ds-cloudflare", label: "4. Hosting (Cloudflare)" },
  { id: "ds-cookies", label: "5. Cookies & Browser-Speicher" },
  { id: "ds-formspree", label: "6. Kontaktformular (Formspree)" },
  { id: "ds-drittanbieter", label: "7. Externe Badges & Status" },
  { id: "ds-newsletter", label: "8. Newsletter (Brevo)" },
];

export function LegalSection({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
}: LegalSectionProps) {
  const [copied, setCopied] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const scrollPaneRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const tocItems = useMemo(
    () => (activeTab === "impressum" ? IMPRESSUM_TOC : DATENSCHUTZ_TOC),
    [activeTab]
  );

  const [activeSectionId, setActiveSectionId] = useState<string>(tocItems[0].id);

  // Reset active section and scroll position when tab switches or modal opens
  useEffect(() => {
    if (!isOpen) return;
    setActiveSectionId(tocItems[0].id);
    if (scrollPaneRef.current) {
      scrollPaneRef.current.scrollTop = 0;
    }
  }, [activeTab, isOpen, tocItems]);

  // Body scroll lock, Escape close, initial focus
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  const handleCopyText = () => {
    const el = document.getElementById("legal-text-container");
    if (el) {
      navigator.clipboard.writeText(el.innerText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    const container = scrollPaneRef.current;
    const target = document.getElementById(sectionId);
    if (!container || !target) return;

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const offsetTop = targetRect.top - containerRect.top + container.scrollTop - 20;

    container.scrollTo({
      top: Math.max(0, offsetTop),
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  };

  const handlePaneScroll = () => {
    const container = scrollPaneRef.current;
    if (!container) return;

    const containerTop = container.getBoundingClientRect().top;
    let currentId = tocItems[0].id;

    for (const item of tocItems) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      const offsetFromTop = el.getBoundingClientRect().top - containerTop;
      if (offsetFromTop <= 96) {
        currentId = item.id;
      }
    }

    setActiveSectionId((prev) => (prev === currentId ? prev : currentId));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="legal-modal-backdrop"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-heading"
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 md:p-10"
        >
          <motion.div
            key="legal-modal-card"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-[22px] sm:rounded-[28px] border border-neutral-800 bg-neutral-950/95 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden text-left"
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-7 py-4 border-b border-neutral-900 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-neutral-950/95">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <h2 id="legal-modal-heading" className="sr-only">
                  Rechtliche Hinweise: Impressum und Datenschutz
                </h2>

                <LayoutGroup id="legal-modal-tabs">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-900/80 border border-neutral-800/80">
                    <button
                      type="button"
                      id="legal-tab-impressum"
                      onClick={() => onTabChange("impressum")}
                      className={`relative px-3.5 sm:px-4 min-h-[36px] py-1.5 rounded-lg inline-flex items-center gap-2 text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === "impressum"
                          ? "text-black font-semibold"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {activeTab === "impressum" && (
                        <motion.span
                          layoutId="legal-modal-tab-active"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 460, damping: 34, mass: 0.75 }
                          }
                          className="absolute inset-0 rounded-lg bg-white shadow-sm"
                        />
                      )}
                      <Scale size={13} className="relative z-10" />
                      <span className="relative z-10">Impressum</span>
                    </button>

                    <button
                      type="button"
                      id="legal-tab-datenschutz"
                      onClick={() => onTabChange("datenschutz")}
                      className={`relative px-3.5 sm:px-4 min-h-[36px] py-1.5 rounded-lg inline-flex items-center gap-2 text-xs font-medium transition-colors cursor-pointer ${
                        activeTab === "datenschutz"
                          ? "text-black font-semibold"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {activeTab === "datenschutz" && (
                        <motion.span
                          layoutId="legal-modal-tab-active"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 460, damping: 34, mass: 0.75 }
                          }
                          className="absolute inset-0 rounded-lg bg-white shadow-sm"
                        />
                      )}
                      <ShieldCheck size={13} className="relative z-10" />
                      <span className="relative z-10">Datenschutz</span>
                    </button>
                  </div>
                </LayoutGroup>

                <span className="hidden md:inline-block text-xs font-mono text-neutral-500">
                  {activeTab === "impressum"
                    ? "§ 5 DDG · Anbieterkennzeichnung"
                    : "DSGVO · TDDDG"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="min-h-[38px] py-1.5 px-3 sm:px-3.5 rounded-xl border border-neutral-800 bg-neutral-900/70 text-xs font-medium text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check size={13} className="text-emerald-400" />
                      <span className="text-emerald-400">Kopiert</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      <span className="hidden sm:inline">Text kopieren</span>
                      <span className="sm:hidden">Kopieren</span>
                    </>
                  )}
                </button>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Rechtliches schließen"
                  className="min-h-[38px] min-w-[38px] px-2.5 rounded-xl border border-neutral-800 bg-neutral-900/70 text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer"
                >
                  <X size={16} />
                  <span className="hidden sm:inline">Schließen</span>
                </button>
              </div>
            </div>

            {/* Mobile Horizontal TOC Jump Bar */}
            <nav
              aria-label="Inhaltsverzeichnis"
              className="lg:hidden px-4 py-2.5 border-b border-neutral-900 bg-neutral-900/35 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0"
            >
              {tocItems.map((item) => {
                const isActive = activeSectionId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "bg-white text-black font-semibold"
                        : "bg-neutral-900/80 text-neutral-400 hover:text-white border border-neutral-800/80"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Split Body: Desktop Left TOC + Right Scrollable Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-hidden">
              {/* Desktop Left TOC Sidebar */}
              <aside className="hidden lg:flex lg:col-span-4 flex-col justify-between border-r border-neutral-900 bg-neutral-900/25 p-6 overflow-y-auto">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <p className="text-xs font-mono text-emerald-400/90">
                      Inhaltsverzeichnis
                    </p>
                    <span className="text-[11px] font-mono text-neutral-500">
                      Stand: 2026
                    </span>
                  </div>

                  <nav aria-label="Inhaltsverzeichnis" className="space-y-1.5">
                    {tocItems.map((item) => {
                      const isActive = activeSectionId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => scrollToSection(item.id)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer border ${
                            isActive
                              ? "bg-neutral-900 border-neutral-700 text-white"
                              : "border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/45"
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
                            />
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="mt-8 pt-5 border-t border-neutral-800/80 space-y-2 text-xs text-neutral-500">
                  <p className="text-neutral-400 font-medium">Direkter Kontakt</p>
                  <p className="leading-relaxed">
                    Bei rechtlichen Rückfragen oder Auskunftsersuchen nach DSGVO:
                  </p>
                  <a
                    href="mailto:info@flazzy.de"
                    className="inline-block font-mono text-neutral-300 hover:text-emerald-400 transition-colors"
                  >
                    info@flazzy.de
                  </a>
                </div>
              </aside>

              {/* Right Scrollable Document Pane */}
              <div
                ref={scrollPaneRef}
                onScroll={handlePaneScroll}
                className="lg:col-span-8 overflow-y-auto p-5 sm:p-8 md:p-10"
              >
                <div id="legal-text-container" className="text-neutral-300 font-sans">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {activeTab === "impressum" ? (
                        <ImpressumDetails />
                      ) : (
                        <DatenschutzDetails />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ImpressumDetails() {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-[0.015em] text-white mb-2">
          Impressum
        </h3>
        <p className="text-xs font-mono tracking-[0.03em] text-neutral-500">
          Angaben gemäß § 5 DDG (Digitale-Dienste-Gesetz)
        </p>
      </div>

      <div id="imp-anbieter" className="scroll-mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 sm:p-6 rounded-2xl border border-neutral-800/80 bg-neutral-900/35 space-y-2.5">
          <h4 className="text-xs font-mono tracking-[0.04em] text-neutral-500">
            Diensteanbieter &amp; Verantwortlich
          </h4>
          <p className="text-sm text-neutral-300 leading-[1.72]">
            <strong className="text-white font-medium">Odin Dreier</strong>
            <br />
            Postdamm 1
            <br />
            33129 Delbrück
            <br />
            Nordrhein-Westfalen, Deutschland
          </p>
        </div>

        <div className="p-5 sm:p-6 rounded-2xl border border-neutral-800/80 bg-neutral-900/35 space-y-2.5">
          <h4 className="text-xs font-mono tracking-[0.04em] text-neutral-500">
            Kontaktmöglichkeiten
          </h4>
          <p className="text-sm text-neutral-300 leading-[1.72]">
            Telefon:{" "}
            <a
              href="tel:+4917677917635"
              className="text-white underline underline-offset-4 hover:text-emerald-400 transition-colors"
            >
              +49 (0) 176 77917635
            </a>
            <br />
            E-Mail:{" "}
            <a
              href="mailto:info@flazzy.de"
              className="text-white underline underline-offset-4 hover:text-emerald-400 transition-colors"
            >
              info@flazzy.de
            </a>
            <br />
            Website:{" "}
            <a
              href="https://flazzy.de"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-emerald-400 transition-colors"
            >
              https://flazzy.de
            </a>
          </p>
        </div>
      </div>

      <div
        id="imp-verantwortlich"
        className="scroll-mt-5 p-5 sm:p-6 rounded-2xl border border-neutral-800/80 bg-neutral-900/35 space-y-2.5"
      >
        <h4 className="text-xs font-mono tracking-[0.04em] text-neutral-500">
          Redaktionell Verantwortlicher nach § 18 Abs. 2 MStV
        </h4>
        <p className="text-sm text-neutral-300 leading-[1.72]">
          Odin Dreier, Postdamm 1, 33129 Delbrück, Deutschland
        </p>
      </div>

      <div className="space-y-7 pt-5 border-t border-neutral-900 text-sm text-neutral-300/90 leading-[1.78] max-w-[66ch]">
        <div id="imp-streit" className="scroll-mt-5 space-y-5">
          <div>
            <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
              EU-Streitschlichtung
            </h4>
            <p>
              Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{" "}
              <a
                href="https://ec.europa.eu/consumers/odr/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline underline-offset-4 hover:text-emerald-400"
              >
                https://ec.europa.eu/consumers/odr/
              </a>
              .
              <br />
              Unsere E-Mail-Adresse finden Sie oben im Impressum.
            </p>
          </div>

          <div>
            <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
              Verbraucherstreitbeilegung / Universalschlichtungsstelle
            </h4>
            <p>
              Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer
              Verbraucherschlichtungsstelle teilzunehmen.
            </p>
          </div>
        </div>

        <div id="imp-haftung-inhalte" className="scroll-mt-5">
          <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
            Haftung für Inhalte
          </h4>
          <p className="mb-3.5">
            Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den
            allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht
            verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen
            zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
          </p>
          <p>
            Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen
            Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt
            der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden
            Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.
          </p>
        </div>

        <div id="imp-haftung-links" className="scroll-mt-5">
          <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
            Haftung für Links
          </h4>
          <p>
            Unser Angebot enthält Links zu externen Websites Dritter (z. B. GitHub, Discord, Credly,
            Better Stack / status.flazzy.de), auf deren Inhalte wir keinen Einfluss haben. Für die Inhalte der
            verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich.
            Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkenbar. Bei Bekanntwerden von
            Rechtsverletzungen werden wir derartige Links umgehend entfernen.
          </p>
        </div>

        <div id="imp-urheberrecht" className="scroll-mt-5">
          <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
            Urheberrecht
          </h4>
          <p>
            Die durch den Seitenbetreiber erstellten Inhalte, Codes und Werke auf diesen Seiten unterliegen
            dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der
            Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des
            Autors bzw. Erstellers.
          </p>
        </div>
      </div>
    </div>
  );
}

function DatenschutzDetails() {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-[0.015em] text-white mb-2">
          Datenschutzerklärung
        </h3>
        <p className="text-xs font-mono tracking-[0.03em] text-neutral-500">
          Nach DSGVO und TDDDG
        </p>
      </div>

      <div id="ds-ueberblick" className="scroll-mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 sm:p-6 rounded-2xl border border-neutral-800/80 bg-neutral-900/35 space-y-2.5">
          <h4 className="text-xs font-mono tracking-[0.04em] text-neutral-500">
            1. Datenschutz auf einen Blick
          </h4>
          <p className="text-sm text-neutral-300 leading-[1.72]">
            Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen
            Daten passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen
            Sie persönlich identifiziert werden können.
          </p>
        </div>

        <div className="p-5 sm:p-6 rounded-2xl border border-neutral-800/80 bg-neutral-900/35 space-y-2.5">
          <h4 className="text-xs font-mono tracking-[0.04em] text-neutral-500">
            2. Verantwortliche Stelle
          </h4>
          <p className="text-sm text-neutral-300 leading-[1.72]">
            <strong className="text-white font-medium">Odin Dreier</strong>
            <br />
            Postdamm 1, 33129 Delbrück, Deutschland
            <br />
            Telefon:{" "}
            <a
              href="tel:+4917677917635"
              className="text-white underline underline-offset-4 hover:text-emerald-400 transition-colors"
            >
              +49 (0) 176 77917635
            </a>
            <br />
            E-Mail:{" "}
            <a
              href="mailto:info@flazzy.de"
              className="text-white underline underline-offset-4 hover:text-emerald-400 transition-colors"
            >
              info@flazzy.de
            </a>
          </p>
        </div>
      </div>

      <div className="space-y-7 pt-5 border-t border-neutral-900 text-sm text-neutral-300/90 leading-[1.78] max-w-[66ch]">
        <div id="ds-rechte" className="scroll-mt-5">
          <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
            3. Allgemeine Pflichtinformationen &amp; Betroffenenrechte
          </h4>
          <p className="mb-3.5">
            Sie haben jederzeit im Rahmen der geltenden gesetzlichen Bestimmungen der DSGVO folgende Rechte:
          </p>
          <ul className="list-disc list-inside space-y-2 text-neutral-300 text-sm leading-[1.72]">
            <li>Recht auf Auskunft (Art. 15 DSGVO)</li>
            <li>Recht auf Berichtigung (Art. 16 DSGVO)</li>
            <li>Recht auf Löschung (Art. 17 DSGVO)</li>
            <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
            <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</li>
            <li>Recht auf Widerspruch gegen die Datenverarbeitung (Art. 21 DSGVO)</li>
            <li>Beschwerderecht bei einer zuständigen Datenschutz-Aufsichtsbehörde</li>
          </ul>
        </div>

        <div id="ds-cloudflare" className="scroll-mt-5">
          <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
            4. Hosting &amp; Content Delivery Network (Cloudflare)
          </h4>
          <p className="mb-3">
            Wir hosten unsere Website und nutzen ein Content Delivery Network (CDN) sowie Sicherheitsdienste des Anbieters <strong>Cloudflare</strong> (Cloudflare Inc., 101 Townsend St., San Francisco, CA 94107, USA).
          </p>
          <p className="mb-3">
            Cloudflare sorgt für schnelle weltweite Ladezeiten und schützt unsere Website vor Cyber-Angriffen (wie DDoS-Attacken). Technisch bedingt wird der Datenverkehr zwischen Ihrem Browser und unserer Website über die weltweiten Server von Cloudflare geroutet. Hierbei erfasst Cloudflare automatisch Verbindungs- und Protokolldaten (unter anderem Browsertyp, Betriebssystem, IP-Adresse, Zugriffszeiten und Referrer-URL).
          </p>
          <p className="mb-3">
            Die Rechtsgrundlage für den Einsatz von Cloudflare ist Art. 6 Abs. 1 lit. f DSGVO. Wir haben ein berechtigtes Interesse an einer stabilen, sicheren und schnellen Auslieferung unserer Website. Die Datenübermittlung in die USA erfolgt unter Einhaltung des EU-US Data Privacy Frameworks sowie auf Basis der Standardvertragsklauseln der EU-Kommission.
          </p>
          <p className="text-xs text-neutral-500">
            Datenschutzerklärung von Cloudflare:{" "}
            <a
              href="https://www.cloudflare.com/privacypolicy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-emerald-400"
            >
              https://www.cloudflare.com/privacypolicy/
            </a>
          </p>
        </div>

        <div id="ds-cookies" className="scroll-mt-5">
          <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
            5. Keine Tracking- oder Werbe-Cookies (Lokale Einstellungen)
          </h4>
          <p className="mb-3.5">
            Auf dieser Website werden keine Marketing-, Werbe- oder Third-Party-Tracking-Cookies eingesetzt.
            Es werden keine Verhaltens- oder Nutzungsprofile erstellt.
          </p>
          <p>
            Sofern Sie im Barrierefreiheit-Menü persönliche Darstellungsoptionen (z. B. Schriftgröße,
            Kontrastmodus oder reduzierte Bewegung) auswählen, werden diese ausschließlich lokal im
            Browser-Speicher (<span className="font-mono text-neutral-300">localStorage</span>) gesichert.
            Für öffentliche GitHub- und Systemstatus-Abrufe wird zudem ein kurzlebiger Zwischenspeicher
            (<span className="font-mono text-neutral-300">sessionStorage</span>) genutzt, um unnötige
            API-Anfragen zu vermeiden. Eine Übermittlung dieser lokalen Speicherwerte an uns erfolgt nicht.
          </p>
        </div>

        <div id="ds-formspree" className="scroll-mt-5">
          <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
            6. Kontaktaufnahme per Kontaktformular (Formspree) &amp; E-Mail
          </h4>
          <p className="mb-3.5">
            Wenn Sie uns über das Kontaktformular oder per E-Mail Anfragen zukommen lassen, werden Ihre Angaben aus dem Anfrageformular inklusive der von Ihnen dort angegebenen Kontaktdaten (wie Name, E-Mail-Adresse, gewählter Themenbereich, optionale Telefonnummer und Nachrichteninhalt) zwecks Bearbeitung der Anfrage und für den Fall von Anschlussfragen bei uns gespeichert und verarbeitet (Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO).
          </p>
          <p className="mb-3.5">
            Für die technische Abwicklung und Übermittlung der Kontaktanfragen setzen wir den Dienst <strong>Formspree</strong> (Formspree, Inc., Austin, Texas, USA) ein. Die von Ihnen im Formular eingegebenen Daten werden verschlüsselt an die Server von Formspree übertragen und von dort als E-Mail an uns weitergeleitet. Formspree speichert die Formulardaten zur Übermittlung und Spam-Prävention.
          </p>
          <p className="text-xs text-neutral-500">
            Datenschutzerklärung von Formspree:{" "}
            <a
              href="https://formspree.io/legal/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-emerald-400"
            >
              https://formspree.io/legal/privacy-policy
            </a>
          </p>
        </div>

        <div id="ds-drittanbieter" className="scroll-mt-5 space-y-3.5">
          <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
            7. Externe Zertifikats-Badges (Credly), GitHub &amp; Systemstatus (Better Stack)
          </h4>
          <p>
            Zur visuellen Bestätigung verifizierter Qualifikationen binden wir Badges der Plattform{" "}
            <strong>Credly Inc.</strong> ein. Beim Aufruf des Zertifikatsbereichs kann eine Verbindung zu den
            Servern von Credly aufgebaut werden (Art. 6 Abs. 1 lit. f DSGVO). Weitere Informationen:{" "}
            <a
              href="https://www.credly.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-emerald-400"
            >
              https://www.credly.com/privacy
            </a>
          </p>
          <p>
            Zur Anzeige öffentlicher Entwicklungsaktivitäten und der Live-Systemverfügbarkeit unter{" "}
            <span className="font-mono text-neutral-300">status.flazzy.de</span> werden beim Laden der
            entsprechenden Bereiche Statusdaten über die öffentliche Schnittstelle von{" "}
            <strong>GitHub</strong> sowie das Status-Widget bzw. die Status-API von{" "}
            <strong>Better Stack</strong> (Better Stack Inc.) abgerufen (Art. 6 Abs. 1 lit. f DSGVO,
            berechtigtes Interesse an transparenter Betriebsinformation). Dabei wird technisch bedingt Ihre
            IP-Adresse an die jeweiligen Server übermittelt. Datenschutzerklärung von Better Stack:{" "}
            <a
              href="https://betterstack.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-emerald-400"
            >
              https://betterstack.com/privacy
            </a>
          </p>
        </div>

        <div id="ds-newsletter" className="scroll-mt-5 space-y-3.5">
          <h4 className="font-display font-medium tracking-[0.015em] text-lg text-white mb-2.5">
            8. Newsletter-Versand über Brevo (Double-Opt-In)
          </h4>
          <p>
            Wenn Sie unseren Newsletter abonnieren, verarbeiten wir Ihre eingegebene E-Mail-Adresse ausschließlich
            zum Versand von Release-Notes, Projekt-Updates und technischen Informationen auf Grundlage Ihrer
            ausdrücklichen Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 7 Abs. 2 UWG).
          </p>
          <p>
            Die Anmeldung erfolgt über ein strenges <strong>Double-Opt-In-Verfahren</strong>: Nach dem Absenden
            des Formulars erhalten Sie eine Bestätigungs-E-Mail mit einem persönlichen Bestätigungslink. Erst
            nach Aktivierung dieses Links wird Ihre Adresse endgültig in die Versandliste aufgenommen; Anmelde-
            und Bestätigungszeitpunkt werden als Nachweis der Einwilligung protokolliert.
          </p>
          <p>
            Für den technischen Versand setzen wir den europäischen Dienstleister <strong>Brevo</strong>{" "}
            (Sendinblue GmbH, Köpenicker Straße 126, 10179 Berlin / Brevo SAS, Paris, Frankreich) auf Basis
            eines Auftragsverarbeitungsvertrags (Art. 28 DSGVO) ein. Ihre Einwilligung können Sie jederzeit
            mit Wirkung für die Zukunft über den Abmeldelink am Ende jeder E-Mail oder per Nachricht an{" "}
            <a
              href="mailto:info@flazzy.de"
              className="text-white underline underline-offset-4 hover:text-emerald-400"
            >
              info@flazzy.de
            </a>{" "}
            widerrufen. Datenschutzerklärung von Brevo:{" "}
            <a
              href="https://www.brevo.com/de/legal/privacypolicy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-emerald-400"
            >
              https://www.brevo.com/de/legal/privacypolicy/
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
