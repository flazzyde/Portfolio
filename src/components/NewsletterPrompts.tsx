import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Mail, X } from "lucide-react";

interface NewsletterInlineInviteProps {
  id?: string;
  label: string;
  buttonText?: string;
  onOpen: () => void;
}

export function NewsletterInlineInvite({
  id,
  label,
  buttonText = "Updates erhalten",
  onOpen,
}: NewsletterInlineInviteProps) {
  return (
    <div id={id} className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="py-4 px-4 sm:px-5 rounded-2xl border border-neutral-900 bg-neutral-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
        <div className="flex items-center gap-3 min-w-0">
          <Mail size={15} className="text-emerald-400 shrink-0" />
          <p className="text-xs sm:text-sm text-neutral-300 leading-snug">
            {label}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpen}
          className="self-start sm:self-auto min-h-[40px] px-4 py-2 rounded-xl border border-neutral-800 bg-neutral-900/70 hover:bg-neutral-900 hover:border-emerald-400/50 text-xs font-medium text-neutral-200 hover:text-white inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{buttonText}</span>
        </button>
      </div>
    </div>
  );
}

interface NewsletterFloatingPromptProps {
  visible: boolean;
  onOpen: () => void;
  onDismiss: () => void;
}

export function NewsletterFloatingPrompt({
  visible,
  onOpen,
  onDismiss,
}: NewsletterFloatingPromptProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="newsletter-floating-prompt"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.5rem)] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-[5.25rem] sm:right-6 z-40 inline-flex items-center rounded-full border border-neutral-800 bg-neutral-950/92 backdrop-blur-md shadow-[0_14px_38px_rgba(0,0,0,0.75)] overflow-hidden"
          role="region"
          aria-label="Newsletter Schnellzugriff"
          id="newsletter-floating-prompt"
        >
          <button
            type="button"
            onClick={onOpen}
            className="min-h-[40px] pl-3.5 pr-2.5 py-2 inline-flex items-center gap-2 text-xs font-medium text-neutral-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Mail size={14} className="text-emerald-400 shrink-0" />
            <span>Updates</span>
          </button>
          <span aria-hidden="true" className="w-px h-4 bg-neutral-800 shrink-0" />
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Newsletter-Hinweis ausblenden"
            className="min-w-[38px] min-h-[40px] pr-2.5 pl-2 inline-flex items-center justify-center text-neutral-500 hover:text-white transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
