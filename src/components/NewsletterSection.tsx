import React, { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { NewsletterForm } from "./NewsletterForm";

interface NewsletterSectionProps {
  onOpenLegal?: (tab: "impressum" | "datenschutz") => void;
  onSubscribed?: () => void;
}

export function NewsletterSection({ onOpenLegal, onSubscribed }: NewsletterSectionProps) {
  const [confirmedFromLink, setConfirmedFromLink] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("newsletter") === "confirmed") {
        setConfirmedFromLink(true);
        onSubscribed?.();
        const cleanUrl = window.location.pathname + window.location.hash;
        window.history.replaceState(null, "", cleanUrl);
        window.setTimeout(() => {
          document.getElementById("newsletter")?.scrollIntoView({
            behavior: shouldReduceMotion ? "auto" : "smooth",
            block: "center",
          });
        }, 180);
      }
    } catch {
      // ignore URL parsing errors
    }
  }, [shouldReduceMotion, onSubscribed]);

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="relative pb-6 md:pb-10 px-4 sm:px-6 max-w-7xl mx-auto scroll-mt-24"
    >
      <div className="relative rounded-[22px] sm:rounded-[28px] border border-neutral-800 bg-neutral-950/95 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden text-left">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/45 to-transparent"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Left Editorial Summary */}
          <div className="lg:col-span-5 lg:border-r border-b lg:border-b-0 border-neutral-900 p-6 sm:p-8 bg-neutral-900/20 space-y-3">
            <p className="text-xs font-medium tracking-[0.04em] text-emerald-400/90">
              Newsletter · Brevo (EU)
            </p>
            <h2
              id="newsletter-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-[0.015em] text-white"
            >
              Release-Notes &amp; Updates
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 leading-[1.7] max-w-md">
              Gelegentliche Hinweise zu neuen Software-Releases, Tools und Infrastruktur-Beiträgen – ohne Werbung oder Tracking.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-neutral-500">
              <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
              <span>Double-Opt-In per E-Mail</span>
              <span aria-hidden="true" className="text-neutral-700">·</span>
              <span>Jederzeit 1-Klick-Abmeldung</span>
            </div>
          </div>

          {/* Right GDPR Form */}
          <div className="lg:col-span-7 p-6 sm:p-8">
            <NewsletterForm
              idPrefix="section"
              onOpenLegal={onOpenLegal}
              onSubscribed={onSubscribed}
              confirmedFromLink={confirmedFromLink}
              onDismissConfirmed={() => setConfirmedFromLink(false)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
