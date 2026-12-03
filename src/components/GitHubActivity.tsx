import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ArrowUpRight, BarChart3, CalendarDays, Flame, GitCommitHorizontal, RefreshCw } from "lucide-react";
import { OdometerNumber } from "./OdometerNumber";
import { useCanHover } from "../hooks/useIsDesktop";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface GitHubUser {
  login: string;
  name: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
}

interface GitHubRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
}

interface CachedActivity {
  timestamp: number;
  user: GitHubUser;
  totalLastYear: number;
  contributions: ContributionDay[];
  repos: GitHubRepo[];
}

interface GitHubActivityProps {
  githubUrl: string;
}

type TimeRange = "3m" | "6m" | "12m";
type ViewMode = "heatmap" | "monthly";

const CACHE_TTL_MS = 10 * 60 * 1000;

const TIME_RANGES: Array<{ id: TimeRange; label: string; weeks: number }> = [
  { id: "3m", label: "3 Monate", weeks: 13 },
  { id: "6m", label: "6 Monate", weeks: 26 },
  { id: "12m", label: "12 Monate", weeks: 53 },
];

function extractUsername(url: string): string {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split("/").filter(Boolean);
    return segments[0] || "";
  } catch {
    return url.replace(/^https?:\/\/(www\.)?github\.com\//i, "").split("/")[0] || "";
  }
}

function formatDateGerman(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "heute";
  if (diffDays === 1) return "gestern";
  if (diffDays < 30) return `vor ${diffDays} Tagen`;
  const diffMonths = Math.floor(diffDays / 30);
  return diffMonths === 1 ? "vor 1 Monat" : `vor ${diffMonths} Monaten`;
}

function getLevelClass(level: number): string {
  switch (level) {
    case 1:
      return "bg-emerald-950/90 border-emerald-900/70";
    case 2:
      return "bg-emerald-800/75 border-emerald-700/60";
    case 3:
      return "bg-emerald-600/90 border-emerald-500/70";
    case 4:
      return "bg-emerald-400 border-emerald-300";
    default:
      return "bg-neutral-900/90 border-neutral-800/80";
  }
}

export function GitHubActivity({ githubUrl }: GitHubActivityProps) {
  const username = useMemo(() => extractUsername(githubUrl), [githubUrl]);
  const shouldReduceMotion = useReducedMotion();
  const canHover = useCanHover();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.12 });

  const [loading, setLoading] = useState(true);
  const [errorType, setErrorType] = useState<"not-found" | "rate-limit" | "network" | null>(null);
  const [activity, setActivity] = useState<Omit<CachedActivity, "timestamp"> | null>(null);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [pinnedDay, setPinnedDay] = useState<ContributionDay | null>(null);
  const [hoveredMonthKey, setHoveredMonthKey] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("12m");
  const [viewMode, setViewMode] = useState<ViewMode>("heatmap");
  const [refreshTick, setRefreshTick] = useState(0);

  const spotlightX = useMotionValue(0);
  const spotlightY = useMotionValue(0);
  const spotlightOpacity = useMotionValue(0);
  const smoothGlowOpacity = useSpring(spotlightOpacity, { stiffness: 240, damping: 28 });
  const spotlightBg = useMotionTemplate`radial-gradient(420px circle at ${spotlightX}px ${spotlightY}px, rgba(52, 211, 153, 0.08), rgba(255, 255, 255, 0.03) 48%, transparent 74%)`;

  useEffect(() => {
    if (!username) {
      setLoading(false);
      setErrorType("not-found");
      return;
    }

    const cacheKey = `flazzy_gh_activity_${username.toLowerCase()}`;

    if (refreshTick === 0) {
      try {
        const raw = sessionStorage.getItem(cacheKey);
        if (raw) {
          const parsed: CachedActivity = JSON.parse(raw);
          if (Date.now() - parsed.timestamp < CACHE_TTL_MS) {
            setActivity({
              user: parsed.user,
              totalLastYear: parsed.totalLastYear,
              contributions: parsed.contributions,
              repos: parsed.repos,
            });
            setErrorType(null);
            setLoading(false);
            return;
          }
        }
      } catch {
        // ignore storage errors
      }
    }

    const controller = new AbortController();
    let active = true;

    async function loadGitHubData() {
      setLoading(true);
      setErrorType(null);

      try {
        const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
          signal: controller.signal,
          headers: { Accept: "application/vnd.github+json" },
        });

        if (userRes.status === 404) {
          if (active) setErrorType("not-found");
          return;
        }
        if (userRes.status === 403 || userRes.status === 429) {
          if (active) setErrorType("rate-limit");
          return;
        }
        if (!userRes.ok) {
          if (active) setErrorType("network");
          return;
        }

        const userData: GitHubUser = await userRes.json();

        const [contribRes, reposRes] = await Promise.all([
          fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`, {
            signal: controller.signal,
          }).catch(() => null),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=12`,
            {
              signal: controller.signal,
              headers: { Accept: "application/vnd.github+json" },
            }
          ).catch(() => null),
        ]);

        let contributions: ContributionDay[] = [];
        let totalLastYear = 0;

        if (contribRes && contribRes.ok) {
          const contribJson = await contribRes.json();
          if (Array.isArray(contribJson?.contributions)) {
            contributions = contribJson.contributions;
            totalLastYear =
              typeof contribJson?.total?.lastYear === "number"
                ? contribJson.total.lastYear
                : contributions.reduce((sum, d) => sum + (d.count || 0), 0);
          }
        }

        let repos: GitHubRepo[] = [];
        if (reposRes && reposRes.ok) {
          const repoJson = await reposRes.json();
          if (Array.isArray(repoJson)) {
            repos = repoJson.filter((r: GitHubRepo) => !r.fork).slice(0, 3);
          }
        }

        const nextData = {
          user: userData,
          totalLastYear,
          contributions,
          repos,
        };

        if (active) {
          setActivity(nextData);
          setErrorType(null);
          try {
            const payload: CachedActivity = { ...nextData, timestamp: Date.now() };
            sessionStorage.setItem(cacheKey, JSON.stringify(payload));
          } catch {
            // ignore storage errors
          }
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (active) setErrorType("network");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadGitHubData();

    return () => {
      active = false;
      controller.abort();
    };
  }, [username, refreshTick]);

  const allWeeks = useMemo(() => {
    if (!activity?.contributions?.length) return [];
    const days = activity.contributions;
    const firstDate = new Date(`${days[0].date}T00:00:00`);
    const leadingEmpty = Number.isNaN(firstDate.getTime()) ? 0 : firstDate.getDay();

    const padded: Array<ContributionDay | null> = [
      ...Array.from({ length: leadingEmpty }, () => null),
      ...days,
    ];

    const grouped: Array<Array<ContributionDay | null>> = [];
    for (let i = 0; i < padded.length; i += 7) {
      grouped.push(padded.slice(i, i + 7));
    }
    return grouped;
  }, [activity]);

  const visibleWeeks = useMemo(() => {
    if (!allWeeks.length) return [];
    const cfg = TIME_RANGES.find((r) => r.id === timeRange);
    if (!cfg || timeRange === "12m" || allWeeks.length <= cfg.weeks) return allWeeks;
    return allWeeks.slice(-cfg.weeks);
  }, [allWeeks, timeRange]);

  const visibleDays = useMemo(() => {
    const out: ContributionDay[] = [];
    for (const week of visibleWeeks) {
      for (const d of week) {
        if (d) out.push(d);
      }
    }
    return out;
  }, [visibleWeeks]);

  const derivedStats = useMemo(() => {
    let total = 0;
    let activeDays = 0;
    let longestStreak = 0;
    let runningStreak = 0;
    let peakDay: ContributionDay | null = null;

    for (const day of visibleDays) {
      total += day.count;
      if (day.count > 0) {
        activeDays += 1;
        runningStreak += 1;
        if (runningStreak > longestStreak) longestStreak = runningStreak;
      } else {
        runningStreak = 0;
      }
      if (!peakDay || day.count > peakDay.count) {
        peakDay = day;
      }
    }

    return {
      total,
      activeDays,
      longestStreak,
      peakDay: peakDay && peakDay.count > 0 ? peakDay : null,
    };
  }, [visibleDays]);

  const monthlySeries = useMemo(() => {
    if (!visibleDays.length) return [];
    const map = new Map<
      string,
      { key: string; label: string; fullLabel: string; count: number; activeDays: number }
    >();
    const shortFmt = new Intl.DateTimeFormat("de-DE", { month: "short" });
    const fullFmt = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric" });

    for (const day of visibleDays) {
      const monthKey = day.date.slice(0, 7);
      let entry = map.get(monthKey);
      if (!entry) {
        const dt = new Date(`${day.date}T00:00:00`);
        entry = {
          key: monthKey,
          label: Number.isNaN(dt.getTime()) ? monthKey : shortFmt.format(dt).replace(".", ""),
          fullLabel: Number.isNaN(dt.getTime()) ? monthKey : fullFmt.format(dt),
          count: 0,
          activeDays: 0,
        };
        map.set(monthKey, entry);
      }
      entry.count += day.count;
      if (day.count > 0) entry.activeDays += 1;
    }

    return Array.from(map.values());
  }, [visibleDays]);

  const maxMonthlyCount = useMemo(
    () => Math.max(1, ...monthlySeries.map((m) => m.count)),
    [monthlySeries]
  );

  const hasLiveGrid = Boolean(!loading && !errorType && activity && visibleWeeks.length > 0);

  const monthLabels = useMemo(() => {
    if (!hasLiveGrid) return [];
    const labels: Array<{ weekIndex: number; label: string }> = [];
    let lastMonth = -1;
    const formatter = new Intl.DateTimeFormat("de-DE", { month: "short" });

    visibleWeeks.forEach((week, idx) => {
      const firstValidDay = week.find((d) => d !== null);
      if (!firstValidDay) return;
      const date = new Date(`${firstValidDay.date}T00:00:00`);
      const month = date.getMonth();
      if (month !== lastMonth) {
        labels.push({ weekIndex: idx, label: formatter.format(date).replace(".", "") });
        lastMonth = month;
      }
    });
    return labels;
  }, [hasLiveGrid, visibleWeeks]);

  useEffect(() => {
    if (hasLiveGrid && viewMode === "heatmap" && scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
    }
  }, [hasLiveGrid, visibleWeeks.length, viewMode, timeRange]);

  const dataReadyInView = Boolean(isInView && !loading && !errorType && activity);
  const activeDay = hoveredDay ?? pinnedDay;
  const activeMonth = monthlySeries.find((m) => m.key === hoveredMonthKey) ?? null;

  const topRepoLanguage = useMemo(() => {
    if (!activity?.repos?.length) return null;
    const counts = new Map<string, number>();
    for (const r of activity.repos) {
      if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
    }
    let best: string | null = null;
    let bestCount = 0;
    for (const [lang, cnt] of counts.entries()) {
      if (cnt > bestCount) {
        best = lang;
        bestCount = cnt;
      }
    }
    return best;
  }, [activity]);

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
    <div
      ref={containerRef}
      className="mt-14 md:mt-20 pt-10 md:pt-14 border-t border-neutral-900 text-left"
      id="github-activity"
    >
      {/* Section Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 sm:pb-6">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-emerald-400/90 mb-1.5">
              GitHub Live-Feed
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.015em] text-white">
              Commit-Aktivität
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1.5 max-w-xl">
              Echte Beiträge, Serien und zuletzt aktive Repositories direkt von GitHub.
            </p>
          </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <LayoutGroup id="gh-time-range">
            <div
              role="tablist"
              aria-label="Zeitraum der GitHub-Aktivität"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-900/80 border border-neutral-800/80"
            >
              {TIME_RANGES.map((range) => {
                const isSelected = timeRange === range.id;
                return (
                  <button
                    key={range.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setTimeRange(range.id);
                      setPinnedDay(null);
                      setHoveredMonthKey(null);
                    }}
                    className={`relative min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? "text-black font-semibold"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="gh-range-pill"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 460, damping: 34, mass: 0.75 }
                        }
                        className="absolute inset-0 rounded-lg bg-white shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{range.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          {errorType && !loading && (
            <button
              type="button"
              onClick={() => setRefreshTick((t) => t + 1)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-neutral-800 bg-neutral-900/70 text-xs font-medium text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors cursor-pointer shrink-0"
              aria-label="GitHub-Daten erneut laden"
            >
              <RefreshCw size={13} />
              <span>Erneut laden</span>
            </button>
          )}

          <a
            href={activity?.user.html_url || githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-neutral-800 bg-neutral-950/90 hover:border-neutral-600 text-xs font-mono text-neutral-200 hover:text-white transition-colors shrink-0 whitespace-nowrap"
          >
            <span>@{activity?.user.login || username}</span>
            <ArrowUpRight size={14} className="text-emerald-400" />
          </a>
        </div>
        </div>
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-neutral-800 via-neutral-800/75 to-transparent"
        />
      </div>

      {/* Interactive Obsidian Stage Card */}
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className="relative rounded-[22px] sm:rounded-[28px] border border-neutral-800 bg-neutral-950/95 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"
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

        {loading ? (
          <div className="relative z-10 h-[240px] flex items-center justify-center text-xs font-mono text-neutral-500">
            Lade Live-Daten von @{username || "github"}...
          </div>
        ) : errorType || !hasLiveGrid ? (
          <div className="relative z-10 px-6 py-12 text-center text-xs sm:text-sm text-neutral-400">
            {errorType === "rate-limit"
              ? "Das öffentliche GitHub-API-Kontingent ist vorübergehend ausgeschöpft. Besuche das Profil direkt über den Link oben rechts."
              : "Die GitHub-Aktivität konnte aktuell nicht geladen werden."}
          </div>
        ) : (
          <div className="relative z-10">
            {/* Top 3-Column Metric Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border-b border-neutral-900 divide-y sm:divide-y-0 sm:divide-x divide-neutral-900">
              <div className="px-5 sm:px-7 py-4 sm:py-5">
                <div className="flex items-center gap-2 text-xs text-neutral-500 mb-1.5">
                  <GitCommitHorizontal size={13} className="text-emerald-400 shrink-0" />
                  <span>Beiträge im Zeitraum</span>
                </div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-display text-2xl sm:text-3xl font-bold text-white">
                    <OdometerNumber
                      value={derivedStats.total}
                      active={dataReadyInView}
                      runId={TIME_RANGES.findIndex((r) => r.id === timeRange)}
                      baseDelayMs={50}
                      digitStaggerMs={40}
                      baseCycles={1}
                      maxCycles={1}
                      stiffness={85}
                      damping={18}
                    />
                  </span>
                  <span className="font-mono text-xs text-neutral-500 tabular-nums">
                    an {derivedStats.activeDays} aktiven Tagen
                  </span>
                </div>
              </div>

              <div className="px-5 sm:px-7 py-4 sm:py-5">
                <div className="flex items-center gap-2 text-xs text-neutral-500 mb-1.5">
                  <Flame size={13} className="text-emerald-400 shrink-0" />
                  <span>Längste Serie &amp; Peak</span>
                </div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-display text-2xl sm:text-3xl font-bold text-white">
                    <OdometerNumber
                      value={derivedStats.longestStreak}
                      suffix=" Tage"
                      active={dataReadyInView}
                      runId={TIME_RANGES.findIndex((r) => r.id === timeRange)}
                      baseDelayMs={120}
                      digitStaggerMs={40}
                      baseCycles={1}
                      maxCycles={1}
                      stiffness={85}
                      damping={18}
                    />
                  </span>
                  {derivedStats.peakDay && (
                    <span className="font-mono text-xs text-neutral-500 tabular-nums">
                      Rekord: {derivedStats.peakDay.count}/Tag
                    </span>
                  )}
                </div>
              </div>

              <div className="px-5 sm:px-7 py-4 sm:py-5">
                <div className="flex items-center gap-2 text-xs text-neutral-500 mb-1.5">
                  <CalendarDays size={13} className="text-emerald-400 shrink-0" />
                  <span>Öffentliche Repositories</span>
                </div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-display text-2xl sm:text-3xl font-bold text-white">
                    <OdometerNumber
                      value={activity?.user.public_repos ?? 0}
                      active={dataReadyInView}
                      baseDelayMs={180}
                      digitStaggerMs={40}
                      baseCycles={1}
                      maxCycles={1}
                      stiffness={85}
                      damping={18}
                    />
                  </span>
                  {topRepoLanguage && (
                    <span className="font-mono text-xs text-neutral-500">
                      Fokus: {topRepoLanguage}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Chart Control Toolbar */}
            <div className="px-5 sm:px-7 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="font-mono text-xs text-neutral-400 min-h-[20px]">
                <AnimatePresence mode="popLayout" initial={false}>
                  {viewMode === "heatmap" ? (
                    <motion.span
                      key={activeDay ? activeDay.date : "heatmap-idle"}
                      initial={shouldReduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="inline-block"
                    >
                      {activeDay ? (
                        <span>
                          <span className="text-white font-semibold tabular-nums">
                            {activeDay.count}
                          </span>{" "}
                          {activeDay.count === 1 ? "Beitrag" : "Beiträge"} am{" "}
                          <span className="text-neutral-200">{formatDateGerman(activeDay.date)}</span>
                          {pinnedDay && (
                            <span className="text-emerald-400 ml-2">· Fixiert</span>
                          )}
                        </span>
                      ) : derivedStats.peakDay ? (
                        <span>
                          Aktivster Tag:{" "}
                          <span className="text-neutral-200 tabular-nums">
                            {derivedStats.peakDay.count} Beiträge
                          </span>{" "}
                          am {formatDateGerman(derivedStats.peakDay.date)} · Feld hovern oder klicken
                        </span>
                      ) : (
                        <span>Fahre über ein Feld für Tagesdetails.</span>
                      )}
                    </motion.span>
                  ) : (
                    <motion.span
                      key={activeMonth ? activeMonth.key : "month-idle"}
                      initial={shouldReduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="inline-block"
                    >
                      {activeMonth ? (
                        <span>
                          <span className="text-neutral-200">{activeMonth.fullLabel}</span>
                          <span aria-hidden="true" className="mx-2 text-neutral-700">·</span>
                          <span className="text-white font-semibold tabular-nums">
                            {activeMonth.count}
                          </span>{" "}
                          Beiträge an{" "}
                          <span className="text-neutral-200 tabular-nums">
                            {activeMonth.activeDays}
                          </span>{" "}
                          Tagen
                        </span>
                      ) : (
                        <span>Monatliche Verteilung im gewählten Zeitraum · Balken hovern</span>
                      )}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <LayoutGroup id="gh-view-mode">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-900/80 border border-neutral-800/80">
                  {[
                    { id: "heatmap" as const, label: "Matrix", icon: <CalendarDays size={12} /> },
                    { id: "monthly" as const, label: "Monate", icon: <BarChart3 size={12} /> },
                  ].map((mode) => {
                    const active = viewMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setViewMode(mode.id)}
                        className={`relative min-h-[34px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                          active ? "text-white" : "text-neutral-500 hover:text-neutral-200"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="gh-view-bg"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 450, damping: 34 }
                            }
                            className="absolute inset-0 rounded-lg bg-neutral-800 border border-neutral-700/80"
                          />
                        )}
                        <span className="relative z-10 text-emerald-400">{mode.icon}</span>
                        <span className="relative z-10">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            </div>

            {/* Visualization Area */}
            <div className="px-5 sm:px-7 pb-5">
              <AnimatePresence mode="wait" initial={false}>
                {viewMode === "heatmap" ? (
                  <motion.div
                    key={`heatmap-${timeRange}`}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div
                      ref={scrollContainerRef}
                      className="overflow-x-auto pb-2 scrollbar-hide"
                    >
                      <div className="inline-block min-w-full">
                        {/* Month Labels */}
                        <div className="flex gap-[4px] mb-1.5 text-[10px] font-mono text-neutral-500">
                          {visibleWeeks.map((_, idx) => {
                            const found = monthLabels.find((m) => m.weekIndex === idx);
                            return (
                              <div
                                key={idx}
                                className={`${
                                  timeRange === "3m"
                                    ? "w-[18px] sm:w-[22px]"
                                    : timeRange === "6m"
                                    ? "w-[14px] sm:w-[16px]"
                                    : "w-[11px] sm:w-[13px]"
                                } shrink-0 overflow-visible`}
                              >
                                {found ? (
                                  <span className="whitespace-nowrap inline-block">{found.label}</span>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>

                        {/* Interactive Contribution Matrix */}
                        <div className="flex gap-[4px]">
                          {visibleWeeks.map((week, weekIdx) => (
                            <motion.div
                              key={weekIdx}
                              initial={shouldReduceMotion ? false : { opacity: 0 }}
                              animate={isInView ? { opacity: 1 } : undefined}
                              transition={{
                                duration: 0.2,
                                delay: shouldReduceMotion ? 0 : weekIdx * 0.005,
                              }}
                              className="flex flex-col gap-[4px] shrink-0"
                            >
                              {week.map((day, dayIdx) => {
                                const sizeClass =
                                  timeRange === "3m"
                                    ? "w-[18px] h-[18px] sm:w-[22px] sm:h-[22px]"
                                    : timeRange === "6m"
                                    ? "w-[14px] h-[14px] sm:w-[16px] sm:h-[16px]"
                                    : "w-[11px] h-[11px] sm:w-[13px] sm:h-[13px]";

                                if (!day) {
                                  return (
                                    <div
                                      key={`empty-${weekIdx}-${dayIdx}`}
                                      className={sizeClass}
                                      aria-hidden="true"
                                    />
                                  );
                                }

                                const isPinned = pinnedDay?.date === day.date;

                                return (
                                  <button
                                    key={day.date}
                                    type="button"
                                    onClick={() =>
                                      setPinnedDay((prev) =>
                                        prev?.date === day.date ? null : day
                                      )
                                    }
                                    onMouseEnter={() => setHoveredDay(day)}
                                    onFocus={() => setHoveredDay(day)}
                                    onMouseLeave={() => setHoveredDay(null)}
                                    onBlur={() => setHoveredDay(null)}
                                    aria-label={`${day.count} ${
                                      day.count === 1 ? "Beitrag" : "Beiträge"
                                    } am ${formatDateGerman(day.date)}`}
                                    className={`${sizeClass} rounded-[3px] border transition-transform duration-100 hover:scale-125 focus:scale-125 focus:outline-none focus-visible:ring-1 focus-visible:ring-white cursor-pointer ${getLevelClass(
                                      day.level
                                    )} ${isPinned ? "ring-1 ring-white scale-125" : ""}`}
                                  />
                                );
                              })}
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-end gap-1.5 text-[11px] font-mono text-neutral-500">
                      <span>Weniger</span>
                      {[0, 1, 2, 3, 4].map((lvl) => (
                        <span
                          key={lvl}
                          aria-hidden="true"
                          className={`w-[11px] h-[11px] rounded-[3px] border ${getLevelClass(lvl)}`}
                        />
                      ))}
                      <span>Mehr</span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`monthly-${timeRange}`}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="pt-2 pb-1"
                  >
                    <div
                      className="grid items-end gap-2 sm:gap-3 h-[148px] pt-6 px-2 rounded-2xl bg-neutral-900/35 border border-neutral-900"
                      style={{
                        gridTemplateColumns: `repeat(${Math.max(1, monthlySeries.length)}, minmax(0, 1fr))`,
                      }}
                    >
                      {monthlySeries.map((month, idx) => {
                        const ratio = Math.max(0.06, month.count / maxMonthlyCount);
                        const isHovered = hoveredMonthKey === month.key;

                        return (
                          <button
                            key={month.key}
                            type="button"
                            onMouseEnter={() => setHoveredMonthKey(month.key)}
                            onFocus={() => setHoveredMonthKey(month.key)}
                            onMouseLeave={() => setHoveredMonthKey(null)}
                            onBlur={() => setHoveredMonthKey(null)}
                            aria-label={`${month.fullLabel}: ${month.count} Beiträge`}
                            className="group relative h-full flex flex-col justify-end items-center gap-1.5 pb-2 cursor-pointer focus:outline-none"
                          >
                            <span
                              className={`font-mono text-[10px] tabular-nums transition-colors ${
                                isHovered ? "text-white font-semibold" : "text-neutral-500"
                              }`}
                            >
                              {month.count}
                            </span>
                            <div className="w-full max-w-[34px] flex-1 flex items-end">
                              <motion.span
                                initial={shouldReduceMotion ? false : { scaleY: 0 }}
                                animate={{ scaleY: ratio }}
                                transition={{
                                  duration: 0.45,
                                  delay: shouldReduceMotion ? 0 : idx * 0.03,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className={`block w-full h-full origin-bottom rounded-t-md transition-colors ${
                                  isHovered
                                    ? "bg-emerald-400"
                                    : month.count === maxMonthlyCount
                                    ? "bg-emerald-500/85"
                                    : "bg-neutral-700/80 group-hover:bg-emerald-500/70"
                                }`}
                              />
                            </div>
                            <span
                              className={`font-mono text-[10px] transition-colors ${
                                isHovered ? "text-neutral-200" : "text-neutral-500"
                              }`}
                            >
                              {month.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Recently Updated Public Repositories Strip */}
            {activity && activity.repos.length > 0 && (
              <div className="border-t border-neutral-900">
                <div className="px-5 sm:px-7 pt-4 pb-2 flex items-center justify-between text-xs text-neutral-500">
                  <span>Zuletzt aktive Repositories</span>
                  <span className="font-mono text-[11px] tabular-nums">
                    Top {activity.repos.length} nach Push
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-900">
                  {activity.repos.map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group px-5 sm:px-7 py-4 sm:py-5 hover:bg-neutral-900/45 transition-colors flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-display text-base font-semibold text-white group-hover:text-emerald-300 transition-colors truncate">
                            {repo.name}
                          </span>
                          <ArrowUpRight
                            size={14}
                            className="text-neutral-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0"
                          />
                        </div>
                        {repo.description && (
                          <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                            {repo.description}
                          </p>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-neutral-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 tabular-nums">
                        {repo.language && (
                          <>
                            <span className="text-neutral-300">{repo.language}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        {repo.stargazers_count > 0 && (
                          <>
                            <span>{repo.stargazers_count} Stars</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span>Aktualisiert {formatRelativeDate(repo.pushed_at)}</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
