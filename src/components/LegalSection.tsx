import React, { useState } from "react";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react";
import { Scale, ShieldCheck, Copy, Check, ChevronUp } from "lucide-react";

export type LegalTab = "impressum" | "datenschutz";

interface LegalSectionProps {
  isOpen: boolean;
  activeTab: LegalTab;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}

export function LegalSection({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
}: LegalSectionProps) {
  const [copied, setCopied] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleCopyText = () => {
    const el = document.getElementById("legal-text-container");
    if (el) {
      navigator.clipboard.writeText(el.innerText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section id="legal" className="scroll-mt-24 py-12 px-4 sm:px-6 max-w-7xl mx-auto">
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.div
            key="legal-expanded"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="text-left"
          >
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-10 gap-4 md:gap-8">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-3 tracking-tight text-white">
                  Rechtliches
                </h2>
                <p className="text-neutral-400 max-w-md text-sm sm:text-base leading-relaxed">
                  Impressum nach § 5 DDG und Datenschutzerklärung nach DSGVO.
                </p>
              </div>

              <div className="h-[1px] flex-grow bg-neutral-900 hidden md:block mx-12 mb-3 origin-left" />

              <span className="font-mono text-xs text-neutral-500 hidden md:block mb-2">
                Compliance · 2026
              </span>
            </div>

            {/* Controls Bar: Tabs & Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <LayoutGroup id="legal-tab-slider">
                <div className="inline-flex items-center gap-1 p-1 bg-neutral-900/80 border border-neutral-800/80 rounded-xl">
                  <motion.button
                    type="button"
                    id="legal-tab-impressum"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    onClick={() => onTabChange("impressum")}
                    className={`relative px-4 min-h-[44px] sm:min-h-0 py-2.5 sm:py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                      activeTab === "impressum"
                        ? "text-black font-semibold"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {activeTab === "impressum" && (
                      <motion.span
                        layoutId="legal-tab-active-bg"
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
                  </motion.button>

                  <motion.button
                    type="button"
                    id="legal-tab-datenschutz"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    onClick={() => onTabChange("datenschutz")}
                    className={`relative px-4 min-h-[44px] sm:min-h-0 py-2.5 sm:py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                      activeTab === "datenschutz"
                        ? "text-black font-semibold"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {activeTab === "datenschutz" && (
                      <motion.span
                        layoutId="legal-tab-active-bg"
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
                  </motion.button>
                </div>
              </LayoutGroup>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="min-h-[44px] py-2.5 px-4 rounded-xl border border-neutral-800 text-xs font-medium text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check size={13} className="text-emerald-400" />
                      <span className="text-emerald-400">Kopiert</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      <span>Text kopieren</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] py-2.5 px-4 rounded-xl border border-neutral-800 text-xs font-medium text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronUp size={14} />
                  <span>Schließen</span>
                </button>
              </div>
            </div>

            {/* Main Legal Content Container */}
            <div className="bg-neutral-900/50 rounded-[24px] sm:rounded-[32px] p-5 sm:p-12 md:p-16 border border-neutral-800 relative overflow-hidden text-left">
              {/* Subtle background watermark */}
              <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                <Scale size={280} />
              </div>

              <div className="relative z-10">
                {/* Meta header text */}
                <div className="flex flex-wrap items-center gap-2.5 mb-8 text-xs font-medium text-neutral-400">
                  <span>{activeTab === "impressum" ? "§ 5 DDG · Anbieterkennzeichnung" : "DSGVO · Datenschutz"}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-neutral-500">Stand: 2026</span>
                </div>

                <div id="legal-text-container" className="text-neutral-300 font-sans">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {activeTab === "impressum" ? <ImpressumDetails /> : <DatenschutzDetails />}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-6">
            <button
              type="button"
              onClick={() => {
                onTabChange("impressum");
              }}
              className="inline-flex items-center justify-center gap-2.5 min-h-[44px] px-6 py-3 rounded-xl border border-neutral-800 bg-neutral-950/80 text-neutral-400 hover:text-white hover:border-neutral-600 hover:bg-neutral-900/70 transition-colors font-sans font-medium text-sm cursor-pointer"
            >
              <Scale size={15} />
              <span>Impressum &amp; Datenschutz anzeigen</span>
            </button>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ImpressumDetails() {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-white mb-2">
          Impressum
        </h3>
        <p className="text-xs font-mono uppercase tracking-widest text-neutral-500">
          Angaben gemäß § 5 DDG (Digitale-Dienste-Gesetz)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
          <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-500">
            Diensteanbieter &amp; Verantwortlich
          </h4>
          <p className="text-sm text-neutral-300 leading-relaxed">
            <strong className="text-white font-medium">Odin Dreier</strong><br />
            Postdamm 1<br />
            33129 Delbrück<br />
            Nordrhein-Westfalen, Deutschland
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
          <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-500">
            Kontaktmöglichkeiten
          </h4>
          <p className="text-sm text-neutral-300 leading-relaxed">
            Telefon:{" "}
            <a
              href="tel:+4917677917635"
              className="text-white underline underline-offset-4 hover:text-neutral-300 transition-colors"
            >
              +49 (0) 176 77917635
            </a>
            <br />
            E-Mail:{" "}
            <a
              href="mailto:info@flazzy.de"
              className="text-white underline underline-offset-4 hover:text-neutral-300 transition-colors"
            >
              info@flazzy.de
            </a>
            <br />
            Website:{" "}
            <a
              href="https://flazzy.de"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-neutral-300 transition-colors"
            >
              https://flazzy.de
            </a>
          </p>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
        <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-500">
          Redaktionell Verantwortlicher nach § 18 Abs. 2 MStV
        </h4>
        <p className="text-sm text-neutral-300 leading-relaxed">
          Odin Dreier, Postdamm 1, 33129 Delbrück, Deutschland
        </p>
      </div>

      <div className="space-y-6 pt-4 border-t border-neutral-800/80 text-sm text-neutral-400 leading-relaxed">
        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
            EU-Streitschlichtung
          </h4>
          <p>
            Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{" "}
            <a
              href="https://ec.europa.eu/consumers/odr/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-neutral-300"
            >
              https://ec.europa.eu/consumers/odr/
            </a>
            .<br />
            Unsere E-Mail-Adresse finden Sie oben im Impressum.
          </p>
        </div>

        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
            Verbraucherstreitbeilegung / Universalschlichtungsstelle
          </h4>
          <p>
            Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer
            Verbraucherschlichtungsstelle teilzunehmen.
          </p>
        </div>

        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
            Haftung für Inhalte
          </h4>
          <p className="mb-3">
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

        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
            Haftung für Links
          </h4>
          <p>
            Unser Angebot enthält Links zu externen Websites Dritter (z. B. GitHub, Discord, Credly), auf
            deren Inhalte wir keinen Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der
            jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Rechtswidrige Inhalte waren zum
            Zeitpunkt der Verlinkung nicht erkennbar. Bei Bekanntwerden von Rechtsverletzungen werden wir
            derartige Links umgehend entfernen.
          </p>
        </div>

        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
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
        <h3 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-white mb-2">
          Datenschutzerklärung
        </h3>
        <p className="text-xs font-mono uppercase tracking-widest text-neutral-500">
          Nach DSGVO und TDDDG
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
        <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-500">
          1. Datenschutz auf einen Blick
        </h4>
        <p className="text-sm text-neutral-300 leading-relaxed">
          Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen
          Daten passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen
          Sie persönlich identifiziert werden können.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
        <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-500">
          2. Verantwortliche Stelle
        </h4>
        <p className="text-sm text-neutral-300 leading-relaxed">
          <strong className="text-white font-medium">Odin Dreier</strong><br />
          Postdamm 1<br />
          33129 Delbrück<br />
          Nordrhein-Westfalen, Deutschland<br />
          Telefon:{" "}
          <a
            href="tel:+4917677917635"
            className="text-white underline underline-offset-4 hover:text-neutral-300 transition-colors"
          >
            +49 (0) 176 77917635
          </a>
          <br />
          E-Mail:{" "}
          <a
            href="mailto:info@flazzy.de"
            className="text-white underline underline-offset-4 hover:text-neutral-300 transition-colors"
          >
            info@flazzy.de
          </a>
        </p>
      </div>

      <div className="space-y-6 pt-4 border-t border-neutral-800/80 text-sm text-neutral-400 leading-relaxed">
        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
            3. Allgemeine Pflichtinformationen &amp; Betroffenenrechte
          </h4>
          <p className="mb-3">
            Sie haben jederzeit im Rahmen der geltenden gesetzlichen Bestimmungen der DSGVO folgende Rechte:
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-neutral-300 text-sm">
            <li>Recht auf Auskunft (Art. 15 DSGVO)</li>
            <li>Recht auf Berichtigung (Art. 16 DSGVO)</li>
            <li>Recht auf Löschung (Art. 17 DSGVO)</li>
            <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
            <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</li>
            <li>Recht auf Widerspruch gegen die Datenverarbeitung (Art. 21 DSGVO)</li>
            <li>Beschwerderecht bei einer zuständigen Datenschutz-Aufsichtsbehörde</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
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
              className="text-white underline underline-offset-4 hover:text-neutral-300"
            >
              https://www.cloudflare.com/privacypolicy/
            </a>
          </p>
        </div>

        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
            5. Keine Tracking- oder Werbe-Cookies
          </h4>
          <p>
            Auf dieser Website werden keine Marketing-, Werbe- oder Third-Party-Tracking-Cookies eingesetzt.
            Es werden keine Verhaltens- oder Nutzungsprofile erstellt.
          </p>
        </div>

        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
            6. Kontaktaufnahme per Kontaktformular (Formspree) &amp; E-Mail
          </h4>
          <p className="mb-3">
            Wenn Sie uns über das Kontaktformular oder per E-Mail Anfragen zukommen lassen, werden Ihre Angaben aus dem Anfrageformular inklusive der von Ihnen dort angegebenen Kontaktdaten (wie Name, E-Mail-Adresse, optionale Telefonnummer und Nachrichteninhalt) zwecks Bearbeitung der Anfrage und für den Fall von Anschlussfragen bei uns gespeichert und verarbeitet (Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO).
          </p>
          <p className="mb-3">
            Für die technische Abwicklung und Übermittlung der Kontaktanfragen setzen wir den Dienst <strong>Formspree</strong> (Formspree, Inc., Austin, Texas, USA) ein. Die von Ihnen im Formular eingegebenen Daten werden verschlüsselt an die Server von Formspree übertragen und von dort als E-Mail an uns weitergeleitet. Formspree speichert die Formulardaten zur Übermittlung und Spam-Prävention.
          </p>
          <p className="text-xs text-neutral-500">
            Datenschutzerklärung von Formspree:{" "}
            <a
              href="https://formspree.io/legal/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-neutral-300"
            >
              https://formspree.io/legal/privacy-policy
            </a>
          </p>
        </div>

        <div>
          <h4 className="font-display font-medium text-lg text-white mb-2">
            7. Externe Zertifikats-Badges (Credly)
          </h4>
          <p>
            Zur visuellen Bestätigung verifizierter Qualifikationen binden wir Badges der Plattform Credly Inc.
            ein. Beim Aufruf des Zertifikatsbereichs kann eine Verbindung zu den Servern von Credly aufgebaut
            werden (Art. 6 Abs. 1 lit. f DSGVO). Weitere Informationen:{" "}
            <a
              href="https://www.credly.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 hover:text-neutral-300"
            >
              https://www.credly.com/privacy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
