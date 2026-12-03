import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
  Accessibility,
  Bold,
  BookOpen,
  Contrast,
  EyeOff,
  Focus,
  PauseCircle,
  RotateCcw,
  Type,
  X,
} from "lucide-react";

export type TextScaleOption = "normal" | "large" | "xlarge";

export interface AccessibilitySettings {
  textScale: TextScaleOption;
  highContrast: boolean;
  boldText: boolean;
  noMotion: boolean;
  focusAndSpacing: boolean;
}

export const DEFAULT_A11Y_SETTINGS: AccessibilitySettings = {
  textScale: "normal",
  highContrast: false,
  boldText: false,
  noMotion: false,
  focusAndSpacing: false,
};

const STORAGE_KEY = "flazzy_a11y_settings";

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_A11Y_SETTINGS;
    const parsed = JSON.parse(raw);

    let textScale: TextScaleOption = "normal";
    if (
      parsed?.textScale === "normal" ||
      parsed?.textScale === "large" ||
      parsed?.textScale === "xlarge"
    ) {
      textScale = parsed.textScale;
    } else if (parsed?.largeText === true) {
      textScale = "large";
    }

    return {
      textScale,
      highContrast: Boolean(parsed?.highContrast),
      boldText: Boolean(parsed?.boldText),
      noMotion: Boolean(parsed?.noMotion),
      focusAndSpacing: Boolean(parsed?.focusAndSpacing),
    };
  } catch {
    return DEFAULT_A11Y_SETTINGS;
  }
}

export function applyAccessibilityClasses(settings: AccessibilitySettings) {
  const root = document.documentElement;
  root.classList.toggle("a11y-scale-lg", settings.textScale === "large");
  root.classList.toggle("a11y-scale-xl", settings.textScale === "xlarge");
  root.classList.toggle("a11y-contrast", settings.highContrast);
  root.classList.toggle("a11y-bold", settings.boldText);
  root.classList.toggle("a11y-no-motion", settings.noMotion);
  root.classList.toggle("a11y-focus-reading", settings.focusAndSpacing);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

function countActiveSettings(settings: AccessibilitySettings): number {
  return (
    (settings.textScale !== "normal" ? 1 : 0) +
    (settings.highContrast ? 1 : 0) +
    (settings.boldText ? 1 : 0) +
    (settings.noMotion ? 1 : 0) +
    (settings.focusAndSpacing ? 1 : 0)
  );
}

interface PresetItem {
  id: string;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  settings: AccessibilitySettings;
}

const PRESETS: PresetItem[] = [
  {
    id: "reading",
    label: "Lesefokus",
    subtitle: "Große Schrift & Zeilenabstand",
    icon: <BookOpen size={14} />,
    settings: {
      textScale: "large",
      boldText: true,
      focusAndSpacing: true,
      highContrast: false,
      noMotion: false,
    },
  },
  {
    id: "calm",
    label: "Ruhige Ansicht",
    subtitle: "Ohne Motion & klarer Kontrast",
    icon: <EyeOff size={14} />,
    settings: {
      textScale: "normal",
      noMotion: true,
      highContrast: true,
      boldText: false,
      focusAndSpacing: false,
    },
  },
  {
    id: "contrast",
    label: "Max. Kontrast",
    subtitle: "Starker Kontrast & Fokusrahmen",
    icon: <Contrast size={14} />,
    settings: {
      textScale: "normal",
      highContrast: true,
      boldText: true,
      focusAndSpacing: true,
      noMotion: false,
    },
  },
];

function isSameSettings(a: AccessibilitySettings, b: AccessibilitySettings): boolean {
  return (
    a.textScale === b.textScale &&
    a.highContrast === b.highContrast &&
    a.boldText === b.boldText &&
    a.noMotion === b.noMotion &&
    a.focusAndSpacing === b.focusAndSpacing
  );
}

type BooleanSettingKey = Exclude<keyof AccessibilitySettings, "textScale">;

interface ToggleOption {
  key: BooleanSettingKey;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const OPTIONS: ToggleOption[] = [
  {
    key: "highContrast",
    label: "Hoher Kontrast",
    description: "Verstärkt Linien, Fokus & Textkontrast",
    icon: <Contrast size={15} />,
  },
  {
    key: "boldText",
    label: "Fette Schrift",
    description: "Erhöht die Schriftstärke auf der Seite",
    icon: <Bold size={15} />,
  },
  {
    key: "noMotion",
    label: "Keine Animationen",
    description: "Pausiert Bewegungen & Übergänge",
    icon: <PauseCircle size={15} />,
  },
  {
    key: "focusAndSpacing",
    label: "Fokus & Lesehilfe",
    description: "Deutliche Fokusrahmen & mehr Zeilenabstand",
    icon: <Focus size={15} />,
  },
];

const TEXT_SCALES: Array<{ id: TextScaleOption; label: string; percent: string }> = [
  { id: "normal", label: "Normal", percent: "100%" },
  { id: "large", label: "Groß", percent: "110%" },
  { id: "xlarge", label: "Extra", percent: "120%" },
];

interface AccessibilityMenuProps {
  settings: AccessibilitySettings;
  onChange: (next: AccessibilitySettings) => void;
  hideMobileTrigger?: boolean;
}

export function AccessibilityMenu({
  settings,
  onChange,
  hideMobileTrigger = false,
}: AccessibilityMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const desktopContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const activeCount = countActiveSettings(settings);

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

  const toggleBooleanKey = (key: BooleanSettingKey) => {
    onChange({
      ...settings,
      [key]: !settings[key],
    });
  };

  const handlePresetClick = (preset: PresetItem) => {
    if (isSameSettings(settings, preset.settings)) {
      onChange(DEFAULT_A11Y_SETTINGS);
    } else {
      onChange(preset.settings);
    }
  };

  const renderPanelContent = (scopePrefix: string) => (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-900">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center shrink-0">
            <Accessibility size={15} className="text-emerald-400" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-sm font-semibold text-white leading-tight">
              Barrierefreiheit
            </div>
            <div className="font-mono text-[11px] text-neutral-500 tabular-nums leading-tight mt-0.5">
              {activeCount > 0 ? `${activeCount} aktiv` : "Standard"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_A11Y_SETTINGS)}
              className="inline-flex items-center gap-1 px-2.5 min-h-[34px] sm:min-h-0 py-1 rounded-lg border border-neutral-800 bg-neutral-900/80 text-[11px] font-medium text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors cursor-pointer"
            >
              <RotateCcw size={11} />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Barrierefreiheit-Menü schließen"
            className="w-8 h-8 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors flex items-center justify-center cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div>
        <div className="text-[11px] font-medium text-neutral-500 mb-2">
          Schnell-Profile
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {PRESETS.map((preset) => {
            const active = isSameSettings(settings, preset.settings);
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => handlePresetClick(preset)}
                title={preset.subtitle}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer flex flex-col gap-1.5 ${
                  active
                    ? "bg-neutral-900/95 border-emerald-400/60 text-white"
                    : "bg-neutral-900/40 border-neutral-800/80 text-neutral-300 hover:bg-neutral-900/75 hover:border-neutral-700"
                }`}
              >
                <span className={active ? "text-emerald-400" : "text-neutral-400"}>
                  {preset.icon}
                </span>
                <span className="text-[11px] font-semibold leading-tight truncate">
                  {preset.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Step Text Scale Segmented Control */}
      <div>
        <div className="flex items-center justify-between text-[11px] mb-2">
          <span className="font-medium text-neutral-500 inline-flex items-center gap-1.5">
            <Type size={12} />
            <span>Schriftgröße</span>
          </span>
          <span className="font-mono text-neutral-400 tabular-nums">
            {TEXT_SCALES.find((s) => s.id === settings.textScale)?.percent}
          </span>
        </div>

        <LayoutGroup id={`a11y-scale-${scopePrefix}`}>
          <div
            role="radiogroup"
            aria-label="Schriftgröße wählen"
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-neutral-900/80 border border-neutral-800/80"
          >
            {TEXT_SCALES.map((scale) => {
              const selected = settings.textScale === scale.id;
              return (
                <button
                  key={scale.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    onChange({
                      ...settings,
                      textScale: scale.id,
                    })
                  }
                  className={`relative min-h-[36px] sm:min-h-0 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selected ? "text-black font-semibold" : "text-neutral-400 hover:text-white"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId={`a11y-scale-pill-${scopePrefix}`}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 460, damping: 34, mass: 0.75 }
                      }
                      className="absolute inset-0 rounded-lg bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{scale.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Individual Toggle Switches */}
      <div className="space-y-1.5">
        {OPTIONS.map((opt) => {
          const enabled = settings[opt.key];
          return (
            <button
              key={opt.key}
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => toggleBooleanKey(opt.key)}
              className={`w-full min-h-[46px] flex items-center justify-between gap-3 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                enabled
                  ? "bg-neutral-900/85 border-neutral-700/80 text-white"
                  : "bg-neutral-900/35 border-neutral-800/70 text-neutral-300 hover:bg-neutral-900/60 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className={`mt-0.5 shrink-0 ${
                    enabled ? "text-emerald-400" : "text-neutral-500"
                  }`}
                >
                  {opt.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold leading-snug">{opt.label}</div>
                  <div className="text-[11px] text-neutral-500 leading-snug">
                    {opt.description}
                  </div>
                </div>
              </div>

              <span
                aria-hidden="true"
                className={`relative w-9 h-5 rounded-full border shrink-0 transition-colors ${
                  enabled
                    ? "bg-emerald-400 border-emerald-300"
                    : "bg-neutral-950 border-neutral-700"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full transition-transform ${
                    enabled
                      ? "translate-x-4 bg-black"
                      : "translate-x-0 bg-neutral-500"
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>

      {/* Subtle Persistence Note */}
      <div className="pt-2 border-t border-neutral-900 text-[11px] text-neutral-500 text-center">
        Speicherung lokal im Browser · Keine Cookies
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Bottom Sheet (< 640px) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="a11y-mobile-backdrop"
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setIsOpen(false)}
            className="sm:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Barrierefreiheit-Einstellungen"
              className="relative w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950/95 shadow-2xl p-4 text-left overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"
              />
              {renderPanelContent("mobile")}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Left Floating Trigger + Desktop Obsidian Popover */}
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
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-label="Barrierefreiheit-Einstellungen"
              className="hidden sm:block absolute bottom-[calc(100%+12px)] left-0 w-[360px] rounded-2xl border border-neutral-800 bg-neutral-950/95 backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] p-4 text-left overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"
              />
              {renderPanelContent("desktop")}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="Barrierefreiheit öffnen"
          id="accessibility-toggle-btn"
          className={`relative h-11 sm:h-12 min-w-[44px] inline-flex items-center justify-center gap-2 px-3 sm:px-4 rounded-full border backdrop-blur-md shadow-2xl transition-colors cursor-pointer ${
            isOpen || activeCount > 0
              ? "bg-neutral-900/95 border-neutral-500 text-white"
              : "bg-neutral-900/90 border-neutral-800 text-neutral-300 hover:border-neutral-500 hover:bg-neutral-800 hover:text-white"
          }`}
        >
          <Accessibility size={16} className={activeCount > 0 ? "text-emerald-400" : ""} />
          <span className="hidden sm:inline text-xs font-medium whitespace-nowrap">
            Barrierefreiheit
          </span>
          {activeCount > 0 && (
            <span className="font-mono text-[11px] font-bold tabular-nums rounded-full bg-emerald-400 text-black px-1.5 py-0.5 leading-none">
              {activeCount}
            </span>
          )}
        </button>
      </div>
    </>
  );
}
