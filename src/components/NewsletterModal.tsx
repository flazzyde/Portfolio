import React, { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ShieldCheck, X } from "lucide-react";
import { NewsletterForm } from "./NewsletterForm";

interface NewsletterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLegal?: (tab: "impressum" | "datenschutz") => void;
  onSubscribed?: () => void;
  suspendClose?: boolean;
}

export function NewsletterModal({
  isOpen,
  onClose,
  onOpenLegal,
  onSubscribed,
  suspendClose = false,
}: NewsletterModalProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !suspendClose) {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose, suspendClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="newsletter-modal-backdrop"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !suspendClose) {
              onClose();
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="newsletter-modal-heading"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            key="newsletter-modal-card"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-[22px] sm:rounded-[28px] border border-neutral-800 bg-neutral-950/95 shadow-[0_28px_90px_rgba(0,0,0,0.9)] overflow-hidden text-left"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/45 to-transparent"
            />

            <div className="p-6 sm:p-8 space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium tracking-[0.04em] text-emerald-400/90">
                    Newsletter · Brevo (EU)
                  </p>
                  <h2
                    id="newsletter-modal-heading"
                    className="font-display text-2xl sm:text-3xl font-bold tracking-[0.015em] text-white"
                  >
                    Release-Notes &amp; Updates
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Newsletter-Fenster schließen"
                  className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 rounded-xl border border-transparent hover:border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-900/80 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="h-px w-full bg-gradient-to-r from-neutral-800 via-neutral-800/75 to-transparent" />

              <p className="text-xs sm:text-sm text-neutral-400 leading-[1.7]">
                Gelegentliche Benachrichtigungen über neue Eigenentwicklungen, Releases und Linux-Infrastruktur auf Flazzy.de – ohne Werbung, ohne Tracking.
              </p>

              <NewsletterForm
                idPrefix="modal"
                onOpenLegal={onOpenLegal}
                onSubscribed={onSubscribed}
                autoFocusEmail
              />

              <div className="pt-2 border-t border-neutral-900 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-neutral-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
                  <span>Double-Opt-In per E-Mail</span>
                </span>
                <span>Jederzeit mit 1 Klick abmeldbar</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
