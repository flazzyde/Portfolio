import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, CheckCircle2, Loader2, MailCheck, Send } from "lucide-react";

interface NewsletterFormProps {
  idPrefix: string;
  onOpenLegal?: (tab: "impressum" | "datenschutz") => void;
  onSubscribed?: () => void;
  confirmedFromLink?: boolean;
  onDismissConfirmed?: () => void;
  autoFocusEmail?: boolean;
}

export function NewsletterForm({
  idPrefix,
  onOpenLegal,
  onSubscribed,
  confirmedFromLink = false,
  onDismissConfirmed,
  autoFocusEmail = false,
}: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!autoFocusEmail) return;
    const t = window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 80);
    return () => window.clearTimeout(t);
  }, [autoFocusEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMessage("Bitte gib eine gültige E-Mail-Adresse ein.");
      return;
    }

    if (!consent) {
      setErrorMessage("Bitte bestätige die Einwilligung gemäß Datenschutzerklärung.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
          consent,
          website,
        }),
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok || !payload?.success) {
        setErrorMessage(
          typeof payload?.message === "string"
            ? payload.message
            : "Anmeldung fehlgeschlagen. Bitte versuche es später erneut."
        );
        return;
      }

      setStatusMessage(
        typeof payload?.message === "string"
          ? payload.message
          : "Bitte prüfe dein Postfach und bestätige deine Anmeldung über den Double-Opt-In-Link."
      );
      setEmail("");
      setConsent(false);
      onSubscribed?.();
    } catch {
      setErrorMessage("Netzwerkfehler bei der Anmeldung. Bitte später erneut versuchen.");
    } finally {
      setSubmitting(false);
    }
  };

  const emailId = `${idPrefix}-newsletter-email`;
  const consentId = `${idPrefix}-newsletter-consent`;

  return (
    <AnimatePresence mode="wait">
      {confirmedFromLink ? (
        <motion.div
          key="confirmed"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          className="p-4 sm:p-5 rounded-2xl border border-emerald-500/35 bg-emerald-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <MailCheck size={18} className="text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-white">
                Newsletter-Anmeldung bestätigt
              </p>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Deine E-Mail-Adresse wurde über Double-Opt-In erfolgreich eingetragen.
              </p>
            </div>
          </div>
          {onDismissConfirmed && (
            <button
              type="button"
              onClick={onDismissConfirmed}
              className="self-start sm:self-center shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-900/70 text-xs font-medium text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors cursor-pointer"
            >
              Schließen
            </button>
          )}
        </motion.div>
      ) : statusMessage ? (
        <motion.div
          key="doi-sent"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          className="p-4 sm:p-5 rounded-2xl border border-emerald-500/35 bg-emerald-950/20 space-y-3"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-white">
                Bitte Bestätigungslink klicken
              </p>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                {statusMessage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-900/70 text-xs font-medium text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors cursor-pointer"
          >
            Weitere Adresse eintragen
          </button>
        </motion.div>
      ) : (
        <form key="newsletter-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Anti-spam honeypot */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl border border-rose-500/40 bg-rose-950/30 text-neutral-100 text-xs flex items-start gap-2.5"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 min-w-0">
              <label htmlFor={emailId} className="sr-only">
                E-Mail-Adresse für den Newsletter
              </label>
              <input
                ref={emailInputRef}
                id={emailId}
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="deine@email.de"
                className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-neutral-900/70 border border-neutral-800 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-emerald-400/70 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[46px] px-6 py-3 rounded-xl bg-white text-black hover:bg-neutral-200 disabled:opacity-50 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              {submitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Sende Link...</span>
                </>
              ) : (
                <>
                  <Send size={14} />
                  <span>Anmelden</span>
                </>
              )}
            </button>
          </div>

          {/* Mandatory non-prechecked GDPR consent */}
          <div className="flex items-start gap-2.5 pt-0.5">
            <input
              id={consentId}
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                if (errorMessage) setErrorMessage(null);
              }}
              className="mt-0.5 h-4 w-4 rounded border-neutral-700 bg-neutral-900 accent-emerald-400 cursor-pointer shrink-0"
            />
            <label
              htmlFor={consentId}
              className="text-xs text-neutral-400 leading-[1.65] cursor-pointer select-none"
            >
              Ich willige ein, per E-Mail Updates zu Projekten und Releases von Odin Dreier (Flazzy.de) über Brevo zu erhalten. Die{" "}
              {onOpenLegal ? (
                <button
                  type="button"
                  onClick={() => onOpenLegal("datenschutz")}
                  className="text-neutral-200 underline underline-offset-4 hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Datenschutzerklärung
                </button>
              ) : (
                <a
                  href="#datenschutz"
                  className="text-neutral-200 underline underline-offset-4 hover:text-emerald-400 transition-colors"
                >
                  Datenschutzerklärung
                </a>
              )}{" "}
              habe ich zur Kenntnis genommen. Widerruf ist jederzeit mit einem Klick in jeder E-Mail möglich.
            </label>
          </div>
        </form>
      )}
    </AnimatePresence>
  );
}
