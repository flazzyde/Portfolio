import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Accessibility, Bold, Contrast, PauseCircle, RotateCcw, Type, X } from "lucide-react";

export interface AccessibilitySettings {
  noMotion: boolean;
  boldText: boolean;
  largeText: boolean;
  highContrast: boolean;
}

export const DEFAULT_A11Y_SETTINGS: AccessibilitySettings = {
  noMotion: false,
  boldText: false,
  largeText: false,
  highContrast: false,
};

const STORAGE_KEY = "flazzy_a11y_settings";

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_A11Y_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      noMotion: Boolean(parsed?.noMotion),
      boldText: Boolean(parsed?.boldText),
      largeText: Boolean(parsed?.largeText),
      highContrast: Boolean(parsed?.highContrast),
    };
  } catch {
    return DEFAULT_A11Y_SETTINGS;
  }
}

export function applyAccessibilityClasses(settings: AccessibilitySettings) {
  const root = document.documentElement;
  root.classList.toggle("a11y-no-motion", settings.noMotion);
  root.classList.toggle("a11y-bold", settings.boldText);
  root.classList.toggle("a11y-large", settings.largeText);
  root.classList.toggle("a11y-contrast", settings.highContrast);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

interface AccessibilityMenuProps {
  settings: AccessibilitySettings;
  onChange: (next: AccessibilitySettings) => void;
  hideMobileTrigger?: boolean;
}

interface ToggleOption {
  key: keyof AccessibilitySettings;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const OPTIONS: ToggleOption[] = [
  {
    key: "noMotion",
    label: "Keine Animationen",
    description: "Deaktiviert Bewegungen & Scroll-Effekte",
    icon: <PauseCircle size={16} />,
  },
  {
    key: "boldText",
    label: "Fette Schrift",
    description: "Erhöht die Schriftstärke auf der Seite",
    icon: <Bold size={16} />,
  },
  {
    key: "largeText",
    label: "Größere Schrift",
    description: "Skaliert Texte für leichteres Lesen",
    icon: <Type size={16} />,
  },
  {
    key: "highContrast",
    label: "Hoher Kontrast",
    description: "Verstärkt Konturen, Fokus & Textkontrast",
    icon: <Contrast size={16} />,
  },
];

export function AccessibilityMenu({
  settings,
  onChange,
  hideMobileTrigger = false,
}: AccessibilityMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const desktopContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const activeCount = Object.values(settings).filter(Boolean).length;

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        desktopContainerRef.current &&
        !desktopContainerRef.current.contains(e.target as Node) &&
        window.innerWidth >= 640
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const toggleKey = (key: keyof AccessibilitySettings) => {
    onChange({
      ...settings,
      [key]: !settings[key],
    });
  };

  const renderPanelContent = () => (
    <>
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-neutral-900">
        <div className="flex items-center gap-2">
          <Accessibility size={16} className="text-white" />
          <span className="font-display text-sm font-semibold text-white">
            Barrierefreiheit
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_A11Y_SETTINGS)}
              className="inline-flex items-center gap-1 px-2.5 min-h-[36px] sm:min-h-0 py-1.5 rounded-lg text-[11px] font-medium text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
            >
              <RotateCcw size={11} />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Barrierefreiheit-Menü schließen"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors flex items-center justify-center cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {OPTIONS.map((opt) => {
          const enabled = settings[opt.key];
          return (
            <button
              key={opt.key}
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => toggleKey(opt.key)}
              className={`w-full min-h-[48px] flex items-center justify-between gap-3 p-3 sm:p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                enabled
                  ? "border-neutral-600 bg-neutral-900 text-white"
                  : "border-neutral-900 bg-neutral-900/35 text-neutral-300 hover:border-neutral-800 hover:bg-neutral-900/60"
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className={`mt-0.5 shrink-0 ${
                    enabled ? "text-white" : "text-neutral-400"
                  }`}
                >
                  {opt.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold leading-snug">
                    {opt.label}
                  </div>
                  <div className="text-[11px] text-neutral-500 leading-snug">
                    {opt.description}
                  </div>
                </div>
              </div>

              <span
                aria-hidden="true"
                className={`relative w-10 h-5 rounded-full shrink-0 transition-colors ${
                  enabled ? "bg-white" : "bg-neutral-800"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-transform ${
                    enabled
                      ? "translate-x-5 bg-black"
                      : "translate-x-0 bg-neutral-400"
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Centered Bottom Sheet Overlay (< 640px) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="a11y-mobile-backdrop"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsOpen(false)}
            className="sm:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Barrierefreiheit-Einstellungen"
              className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950/95 backdrop-blur-xl shadow-2xl p-4 text-left"
            >
              {renderPanelContent()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Bottom-Left Trigger + Desktop Anchored Popover */}
      <div
        ref={desktopContainerRef}
        className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] sm:bottom-6 sm:left-6 z-40 ${
          hideMobileTrigger ? "hidden lg:block" : ""
        }`}
      >
        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="a11y-desktop-popover"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-label="Barrierefreiheit-Einstellungen"
              className="hidden sm:block absolute bottom-[calc(100%+12px)] left-0 w-[320px] rounded-2xl border border-neutral-800 bg-neutral-950/95 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] p-4 text-left"
            >
              {renderPanelContent()}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="Barrierefreiheit öffnen"
          id="accessibility-toggle-btn"
          className={`relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 px-3 sm:px-4 rounded-full border shadow-2xl backdrop-blur-md transition-colors cursor-pointer ${
            isOpen || activeCount > 0
              ? "bg-neutral-900 border-neutral-600 text-white"
              : "bg-neutral-900/90 border-neutral-800 text-neutral-300 hover:border-neutral-500 hover:bg-neutral-800 hover:text-white"
          }`}
        >
          <Accessibility size={18} />
          <span className="hidden sm:inline text-xs font-medium whitespace-nowrap">
            Barrierefreiheit
          </span>
          {activeCount > 0 && (
            <span className="font-mono text-[11px] font-bold tabular-nums bg-white text-black px-1.5 py-0.5 rounded-full leading-none">
              {activeCount}
            </span>
          )}
        </button>
      </div>
    </>
  );
}
