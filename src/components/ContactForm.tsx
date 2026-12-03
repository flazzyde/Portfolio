import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Send,
} from "lucide-react";
import { useCanHover } from "../hooks/useIsDesktop";
import { BetterStackContactWidget } from "./BetterStackStatus";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface TopicOption {
  id: string;
  label: string;
  placeholder: string;
}

const CONTACT_TOPICS: TopicOption[] = [
  {
    id: "general",
    label: "Allgemein",
    placeholder: "Hallo Odin, ich habe eine allgemeine Frage...",
  },
  {
    id: "project",
    label: "Projekt & Technik",
    placeholder: "Hallo Odin, es geht um ein Web-Projekt oder eine technische Umsetzung...",
  },
  {
    id: "tools",
    label: "Tool-Feedback",
    placeholder: "Hallo Odin, ich nutze Flazzy MCP / Toolbox und wollte Feedback geben...",
  },
  {
    id: "infra",
    label: "Infrastruktur",
    placeholder: "Hallo Odin, ich habe eine Frage zu Linux, Hosting oder Systembetrieb...",
  },
];

interface ContactSectionProps {
  onOpenLegal?: (tab: "impressum" | "datenschutz") => void;
}

export function ContactSection({ onOpenLegal }: ContactSectionProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>("general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});

  const shouldReduceMotion = useReducedMotion();
  const canHover = useCanHover();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const spotlightX = useMotionValue(0);
  const spotlightY = useMotionValue(0);
  const spotlightOpacity = useMotionValue(0);
  const smoothGlowOpacity = useSpring(spotlightOpacity, { stiffness: 240, damping: 28 });
  const spotlightBg = useMotionTemplate`radial-gradient(420px circle at ${spotlightX}px ${spotlightY}px, rgba(52, 211, 153, 0.075), rgba(255, 255, 255, 0.035) 48%, transparent 74%)`;

  const activeTopic =
    CONTACT_TOPICS.find((t) => t.id === selectedTopicId) ?? CONTACT_TOPICS[0];

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("info@flazzy.de");
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const validate = (): boolean => {
    const errors: FormErrors = {};
    if (!name.trim()) {
      errors.name = "Bitte gib deinen Namen an.";
    }
    if (!email.trim()) {
      errors.email = "Bitte gib deine E-Mail-Adresse an.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Bitte gib eine gültige E-Mail-Adresse ein.";
    }
    if (!message.trim()) {
      errors.message = "Bitte gib eine Nachricht ein.";
    } else if (message.trim().length < 5) {
      errors.message = "Die Nachricht sollte mindestens 5 Zeichen lang sein.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!validate()) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("https://formspree.io/f/mdekdlgq", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: activeTopic.label,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || "Keine angegeben",
          message: message.trim(),
          _subject: `[${activeTopic.label}] Neue Kontaktanfrage von ${name.trim()} (flazzy.de)`,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setSubmitted(true);
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
        setFieldErrors({});
      } else {
        if (data && Array.isArray(data.errors) && data.errors.length > 0) {
          setErrorMessage(
            data.errors.map((err: { message: string }) => err.message).join(", ")
          );
        } else {
          setErrorMessage(
            "Beim Senden ist ein Fehler aufgetreten. Bitte versuche es später noch einmal oder schreibe direkt an info@flazzy.de."
          );
        }
      }
    } catch {
      setErrorMessage(
        "Netzwerkfehler beim Versenden. Bitte prüfe deine Internetverbindung oder sende eine Direkt-Mail an info@flazzy.de."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !canHover || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    spotlightX.set(e.clientX - rect.left);
    spotlightY.set(e.clientY - rect.top);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !canHover || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    spotlightX.set(e.clientX - rect.left);
    spotlightY.set(e.clientY - rect.top);
    spotlightOpacity.set(1);
  };

  const handlePointerLeave = () => {
    spotlightOpacity.set(0);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative py-14 md:py-22 px-4 sm:px-6 max-w-7xl mx-auto border-t border-neutral-900 scroll-mt-20"
    >
      {/* Section Header */}
      <div className="mb-8 md:mb-12 text-left">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8 pb-5 sm:pb-6">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-emerald-400/90 mb-2">Kontakt</p>
            <h2
              id="contact-heading"
              className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.012em] text-white"
            >
              Kontakt aufnehmen
            </h2>
          </div>
          <p className="text-neutral-400 text-sm sm:text-base leading-relaxed max-w-xl">
            Wähle kurz das passende Thema aus oder schreibe direkt per E-Mail – jede Nachricht erreicht mich ohne Umwege.
          </p>
        </div>
        <motion.div
          aria-hidden="true"
          initial={shouldReduceMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
          className="h-px w-full bg-gradient-to-r from-neutral-800 via-neutral-800/75 to-transparent origin-left"
        />
      </div>

      {/* Rounded Obsidian Split Card */}
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className="relative rounded-[22px] sm:rounded-[28px] border border-neutral-800 bg-neutral-950/95 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden text-left"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/45 to-transparent"
        />

        {!shouldReduceMotion && canHover && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              background: spotlightBg,
              opacity: smoothGlowOpacity,
            }}
          />
        )}

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
          {/* Left Metadata & Live Status Column */}
          <div className="lg:col-span-5 lg:border-r border-b lg:border-b-0 border-neutral-900 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-neutral-900/25">
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-xl font-bold text-white mb-2 tracking-[0.015em]">
                  Direkter Austausch
                </h3>
                <p className="text-neutral-400 text-sm leading-relaxed">
                  Antworten erfolgen in der Regel innerhalb von 24 Stunden – egal ob zu Tools, Code-Details oder neuen Projekten.
                </p>
              </div>

              <dl className="border-t border-neutral-900 divide-y divide-neutral-900 text-xs">
                <div className="py-3.5 flex items-center justify-between gap-3">
                  <dt className="text-neutral-500">E-Mail</dt>
                  <dd className="flex items-center gap-2">
                    <a
                      href="mailto:info@flazzy.de"
                      className="font-mono font-medium text-white hover:text-emerald-400 transition-colors inline-flex items-center gap-1"
                    >
                      <span>info@flazzy.de</span>
                      <ArrowUpRight size={13} className="text-emerald-400" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="E-Mail-Adresse kopieren"
                      className="w-7 h-7 rounded-lg border border-neutral-800 bg-neutral-900/80 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors inline-flex items-center justify-center cursor-pointer"
                    >
                      {copiedEmail ? (
                        <Check size={12} className="text-emerald-400" />
                      ) : (
                        <Copy size={12} />
                      )}
                    </button>
                  </dd>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-neutral-500">Antwortzeit</dt>
                  <dd className="font-mono text-neutral-300">In der Regel &lt; 24 Std.</dd>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-neutral-500">Standort</dt>
                  <dd className="font-mono text-neutral-300">Delbrück, Deutschland</dd>
                </div>
              </dl>

              {/* Better Stack Live Status Widget */}
              <BetterStackContactWidget />
            </div>

            <div className="pt-4 border-t border-neutral-900 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-500">
              {onOpenLegal ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenLegal("impressum")}
                    className="inline-flex items-center gap-1 font-mono text-neutral-300 hover:text-emerald-400 transition-colors cursor-pointer underline underline-offset-4"
                  >
                    <span>Impressum (§ 5 DDG)</span>
                  </button>
                  <span aria-hidden="true" className="text-neutral-700">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenLegal("datenschutz")}
                    className="inline-flex items-center gap-1 font-mono text-neutral-300 hover:text-emerald-400 transition-colors cursor-pointer underline underline-offset-4"
                  >
                    <span>Datenschutz</span>
                  </button>
                </>
              ) : (
                <a
                  href="#impressum"
                  className="inline-flex items-center gap-1 font-mono text-neutral-300 hover:text-emerald-400 transition-colors underline underline-offset-4"
                >
                  <span>Impressum (§ 5 DDG)</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Formspree Form Column */}
          <div className="lg:col-span-7 p-6 sm:p-9">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="py-12 text-left space-y-5"
                >
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400">
                    <CheckCircle2 size={16} />
                    <span>Übermittlung abgeschlossen</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Nachricht erfolgreich gesendet.
                  </h3>
                  <p className="text-neutral-400 text-sm sm:text-base max-w-md leading-relaxed">
                    Vielen Dank für deine Nachricht zum Thema <strong className="text-white">{activeTopic.label}</strong>. Ich melde mich schnellstmöglich zurück.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900/80 hover:border-neutral-600 text-xs font-medium text-white transition-colors cursor-pointer"
                  >
                    Weitere Nachricht senden
                  </button>
                </motion.div>
              ) : (
                <form key="form" onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {errorMessage && (
                    <div
                      role="alert"
                      className="p-4 rounded-xl border border-rose-500/40 bg-rose-950/30 text-neutral-100 text-xs sm:text-sm flex items-start gap-3"
                    >
                      <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Quick Topic Selector */}
                  <div>
                    <div className="text-xs font-medium text-neutral-400 mb-2">
                      Thema wählen
                    </div>
                    <LayoutGroup id="contact-topic-selector">
                      <div
                        role="radiogroup"
                        aria-label="Anfrage-Thema"
                        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-neutral-900/75 border border-neutral-800/80"
                      >
                        {CONTACT_TOPICS.map((topic) => {
                          const isSelected = topic.id === selectedTopicId;
                          return (
                            <button
                              key={topic.id}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => setSelectedTopicId(topic.id)}
                              className={`relative min-h-[38px] sm:min-h-0 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                                isSelected
                                  ? "text-black font-semibold"
                                  : "text-neutral-400 hover:text-white"
                              }`}
                            >
                              {isSelected && (
                                <motion.span
                                  layoutId="contact-topic-pill"
                                  transition={
                                    shouldReduceMotion
                                      ? { duration: 0 }
                                      : { type: "spring", stiffness: 460, damping: 34, mass: 0.75 }
                                  }
                                  className="absolute inset-0 rounded-lg bg-white shadow-sm"
                                />
                              )}
                              <span className="relative z-10">{topic.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="form-name"
                        className="block text-xs font-medium text-neutral-400 mb-2"
                      >
                        Name <span className="text-emerald-400">*</span>
                      </label>
                      <input
                        type="text"
                        id="form-name"
                        name="name"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (fieldErrors.name)
                            setFieldErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="Max Mustermann"
                        disabled={submitting}
                        className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-neutral-900/60 border ${
                          fieldErrors.name
                            ? "border-rose-500/70"
                            : "border-neutral-800 focus:border-neutral-500"
                        } text-white placeholder-neutral-600 text-base sm:text-sm focus:outline-none transition-colors`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="form-email"
                        className="block text-xs font-medium text-neutral-400 mb-2"
                      >
                        E-Mail-Adresse <span className="text-emerald-400">*</span>
                      </label>
                      <input
                        type="email"
                        id="form-email"
                        name="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email)
                            setFieldErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="name@example.com"
                        disabled={submitting}
                        className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-neutral-900/60 border ${
                          fieldErrors.email
                            ? "border-rose-500/70"
                            : "border-neutral-800 focus:border-neutral-500"
                        } text-white placeholder-neutral-600 text-base sm:text-sm focus:outline-none transition-colors`}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="form-phone"
                      className="block text-xs font-medium text-neutral-400 mb-2"
                    >
                      Telefonnummer <span className="text-neutral-500">(optional)</span>
                    </label>
                    <input
                      type="tel"
                      id="form-phone"
                      name="phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+49 176 12345678"
                      disabled={submitting}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-neutral-900/60 border border-neutral-800 focus:border-neutral-500 text-white placeholder-neutral-600 text-base sm:text-sm focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="form-message"
                        className="block text-xs font-medium text-neutral-400"
                      >
                        Nachricht <span className="text-emerald-400">*</span>
                      </label>
                      <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                        {message.length} Zeichen
                      </span>
                    </div>
                    <textarea
                      id="form-message"
                      name="message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (fieldErrors.message)
                          setFieldErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder={activeTopic.placeholder}
                      disabled={submitting}
                      className={`w-full px-4 py-3 rounded-xl bg-neutral-900/60 border ${
                        fieldErrors.message
                          ? "border-rose-500/70"
                          : "border-neutral-800 focus:border-neutral-500"
                      } text-white placeholder-neutral-600 text-base sm:text-sm focus:outline-none transition-colors resize-y min-h-[120px]`}
                    />
                    {fieldErrors.message && (
                      <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.message}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-neutral-900">
                    <p className="font-mono text-[11px] text-neutral-500">
                      SSL-Übertragung via Formspree
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-white text-black font-semibold text-xs px-7 py-3 hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      id="contact-submit-btn"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>Wird gesendet...</span>
                        </>
                      ) : (
                        <>
                          <Send size={14} />
                          <span>Nachricht senden</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
