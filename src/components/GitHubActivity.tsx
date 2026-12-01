import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Github, ArrowUpRight, RefreshCw, GitCommitHorizontal } from "lucide-react";
import { OdometerNumber } from "./OdometerNumber";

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

const CACHE_TTL_MS = 10 * 60 * 1000;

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
      return "bg-emerald-950/90 border-emerald-900/60";
    case 2:
      return "bg-emerald-800/80 border-emerald-700/50";
    case 3:
      return "bg-emerald-600/85 border-emerald-500/60";
    case 4:
      return "bg-emerald-400 border-emerald-300/70";
    default:
      return "bg-neutral-900/90 border-neutral-800/70";
  }
}

export function GitHubActivity({ githubUrl }: GitHubActivityProps) {
  const username = useMemo(() => extractUsername(githubUrl), [githubUrl]);
  const shouldReduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(cardRef, { once: true, amount: 0.1 });

  const [loading, setLoading] = useState(true);
  const [errorType, setErrorType] = useState<"not-found" | "rate-limit" | "network" | null>(null);
  const [activity, setActivity] = useState<Omit<CachedActivity, "timestamp"> | null>(null);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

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

  // Group contributions into Sunday-Saturday weeks (like GitHub's heatmap)
  const weeks = useMemo(() => {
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

  const monthLabels = useMemo(() => {
    if (!weeks.length) return [];
    const labels: Array<{ weekIndex: number; label: string }> = [];
    let lastMonth = -1;
    const formatter = new Intl.DateTimeFormat("de-DE", { month: "short" });

    weeks.forEach((week, idx) => {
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
  }, [weeks]);

  useEffect(() => {
    if (!loading && weeks.length > 0 && scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
    }
  }, [loading, weeks.length]);

  const activeDaysCount = useMemo(() => {
    if (!activity?.contributions?.length) return 0;
    return activity.contributions.filter((d) => d.count > 0).length;
  }, [activity]);

  const dataReadyInView = Boolean(isInView && !loading && !errorType && activity);

  return (
    <motion.div
      ref={cardRef}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mt-8 sm:mt-10 rounded-3xl border border-neutral-800/90 bg-neutral-950/75 p-6 sm:p-8"
      id="github-activity"
    >
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white shrink-0">
            <Github size={18} />
          </div>
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
              GitHub-Aktivität
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400">
              {activity ? (
                <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <OdometerNumber
                    value={activity.totalLastYear}
                    active={dataReadyInView}
                    baseDelayMs={60}
                    digitStaggerMs={45}
                    baseCycles={1}
                    maxCycles={1}
                    stiffness={85}
                    damping={18}
                    className="text-neutral-200 font-medium"
                  />{" "}
                  <span>Beiträge in den letzten 12 Monaten</span>
                  <span aria-hidden="true" className="mx-1 text-neutral-700">·</span>
                  <OdometerNumber
                    value={activeDaysCount}
                    active={dataReadyInView}
                    baseDelayMs={140}
                    digitStaggerMs={45}
                    baseCycles={1}
                    maxCycles={1}
                    stiffness={85}
                    damping={18}
                    className="text-neutral-200 font-medium"
                  />{" "}
                  <span>aktive Tage</span>
                  <span aria-hidden="true" className="mx-1 text-neutral-700">·</span>
                  <OdometerNumber
                    value={activity.user.public_repos}
                    active={dataReadyInView}
                    baseDelayMs={220}
                    digitStaggerMs={45}
                    baseCycles={1}
                    maxCycles={1}
                    stiffness={85}
                    damping={18}
                    className="text-neutral-200 font-medium"
                  />{" "}
                  <span>öffentliche Repositories</span>
                </span>
              ) : (
                <span>Live-Daten über die GitHub API (@{username || "github"})</span>
              )}
            </p>
          </div>
        </div>

        <a
          href={activity?.user.html_url || githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white border border-neutral-800 hover:border-neutral-600 bg-neutral-900/60 px-3.5 py-2 rounded-xl transition-colors w-fit shrink-0"
        >
          <span>@{activity?.user.login || username}</span>
          <ArrowUpRight size={14} />
        </a>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="py-4 space-y-3" aria-busy="true" aria-label="Lade GitHub-Aktivität">
          <div className="h-[104px] w-full rounded-xl bg-neutral-900/60 animate-pulse" />
          <div className="flex justify-between items-center">
            <div className="h-3.5 w-44 rounded bg-neutral-900/70 animate-pulse" />
            <div className="h-3.5 w-24 rounded bg-neutral-900/70 animate-pulse" />
          </div>
        </div>
      )}

      {/* Error / Empty Honest State (No Mock Data) */}
      {!loading && errorType && (
        <div className="rounded-2xl border border-neutral-900 bg-neutral-900/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-neutral-200">
              {errorType === "not-found"
                ? `GitHub-Profil „@${username}“ aktuell nicht gefunden`
                : errorType === "rate-limit"
                ? "GitHub-API-Anfragelimit kurzzeitig erreicht"
                : "GitHub-Aktivitätsdaten konnten nicht geladen werden"}
            </p>
            <p className="text-xs text-neutral-500 leading-relaxed max-w-2xl">
              {errorType === "not-found"
                ? "Die öffentliche GitHub-API hat für diesen Benutzernamen keine Daten zurückgeliefert. Sobald ein aktives öffentliches Profil hinterlegt ist, erscheint hier automatisch der Contribution-Graph."
                : "Bitte versuche es in einem Moment erneut oder öffne das Profil direkt auf GitHub."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-800 bg-neutral-950 text-xs font-medium text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors cursor-pointer shrink-0 w-fit"
          >
            <RefreshCw size={13} />
            <span>Erneut prüfen</span>
          </button>
        </div>
      )}

      {/* Real Contribution Heatmap + Recent Repos */}
      {!loading && !errorType && activity && (
        <div className="space-y-6">
          {weeks.length > 0 ? (
            <div>
              <div
                ref={scrollContainerRef}
                className="overflow-x-auto pb-2 scrollbar-hide"
              >
                <div className="inline-block min-w-full">
                  {/* Month Labels */}
                  <div className="flex gap-[3px] mb-1.5 text-[10px] font-mono text-neutral-500 pl-0">
                    {weeks.map((_, idx) => {
                      const found = monthLabels.find((m) => m.weekIndex === idx);
                      return (
                        <div key={idx} className="w-[11px] sm:w-[12px] shrink-0 overflow-visible">
                          {found ? (
                            <motion.span
                              initial={shouldReduceMotion ? false : { opacity: 0 }}
                              animate={dataReadyInView ? { opacity: 1 } : undefined}
                              transition={{
                                duration: 0.25,
                                delay: shouldReduceMotion ? 0 : idx * 0.011,
                              }}
                              className="whitespace-nowrap inline-block"
                            >
                              {found.label}
                            </motion.span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>

                  {/* Contribution Grid with Left-to-Right Column Wave Reveal */}
                  <div className="flex gap-[3px]">
                    {weeks.map((week, weekIdx) => (
                      <motion.div
                        key={weekIdx}
                        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.72, y: 4 }}
                        animate={dataReadyInView ? { opacity: 1, scale: 1, y: 0 } : undefined}
                        transition={{
                          duration: 0.28,
                          delay: shouldReduceMotion ? 0 : weekIdx * 0.011,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="flex flex-col gap-[3px] shrink-0"
                      >
                        {week.map((day, dayIdx) =>
                          day ? (
                            <button
                              key={day.date}
                              type="button"
                              onMouseEnter={() => setHoveredDay(day)}
                              onFocus={() => setHoveredDay(day)}
                              onMouseLeave={() => setHoveredDay(null)}
                              onBlur={() => setHoveredDay(null)}
                              aria-label={`${day.count} ${day.count === 1 ? "Beitrag" : "Beiträge"} am ${formatDateGerman(day.date)}`}
                              className={`w-[11px] h-[11px] sm:w-[12px] sm:h-[12px] rounded-[3px] border transition-transform duration-150 hover:scale-125 focus:scale-125 focus:outline-none focus:ring-1 focus:ring-white/60 ${getLevelClass(day.level)}`}
                            />
                          ) : (
                            <div
                              key={`empty-${weekIdx}-${dayIdx}`}
                              className="w-[11px] h-[11px] sm:w-[12px] sm:h-[12px]"
                              aria-hidden="true"
                            />
                          )
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Hover Readout + Legend */}
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-neutral-500">
                <div className="font-mono min-h-[18px] text-neutral-400">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={hoveredDay ? hoveredDay.date : "idle"}
                      initial={shouldReduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="inline-block"
                    >
                      {hoveredDay ? (
                        <span>
                          <span className="text-white font-medium tabular-nums">
                            {hoveredDay.count}
                          </span>{" "}
                          {hoveredDay.count === 1 ? "Beitrag" : "Beiträge"} am{" "}
                          {formatDateGerman(hoveredDay.date)}
                        </span>
                      ) : (
                        <span>Fahre über ein Feld, um die Tagesaktivität zu sehen.</span>
                      )}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 shrink-0">
                  <span>Weniger</span>
                  {[0, 1, 2, 3, 4].map((lvl) => (
                    <span
                      key={lvl}
                      aria-hidden="true"
                      className={`w-[10px] h-[10px] rounded-[2px] border ${getLevelClass(lvl)}`}
                    />
                  ))}
                  <span>Mehr</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Keine öffentlichen Beitragsdaten für die letzten 12 Monate verfügbar.
            </p>
          )}

          {/* Recently Updated Public Repositories with Staggered Entrance */}
          {activity.repos.length > 0 && (
            <div className="pt-5 border-t border-neutral-900">
              <div className="text-xs font-medium text-neutral-400 mb-3 flex items-center gap-2">
                <GitCommitHorizontal size={14} className="text-neutral-500" />
                <span>Zuletzt aktive Repositories</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {activity.repos.map((repo, idx) => (
                  <motion.a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={dataReadyInView ? { opacity: 1, y: 0 } : undefined}
                    whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                    transition={{
                      duration: 0.36,
                      delay: shouldReduceMotion ? 0 : 0.22 + idx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group p-4 rounded-2xl border border-neutral-900 bg-neutral-900/30 hover:border-neutral-700 hover:bg-neutral-900/60 transition-colors flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-semibold text-neutral-200 group-hover:text-white truncate">
                          {repo.name}
                        </span>
                        <ArrowUpRight
                          size={13}
                          className="text-neutral-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0"
                        />
                      </div>
                      {repo.description && (
                        <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                          {repo.description}
                        </p>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-neutral-500 flex items-center gap-2 pt-1">
                      {repo.language && (
                        <>
                          <span className="text-neutral-400">{repo.language}</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>Aktualisiert {formatRelativeDate(repo.pushed_at)}</span>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
