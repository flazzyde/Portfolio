import React, { useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle2, AlertTriangle, RefreshCw, Activity } from "lucide-react";

const STATUS_PAGE_URL = "https://status.flazzy.de";
const STATUS_JSON_URL = "https://status.flazzy.de/index.json";
const STATUS_BADGE_URL = "https://status.flazzy.de/de/badge?theme=dark";
const CACHE_KEY = "flazzy_betterstack_status_v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

export type AggregateState = "operational" | "degraded" | "downtime" | "maintenance" | "unknown";

export interface BetterStackResource {
  id: string;
  name: string;
  status: string;
  availability: number | null;
}

export interface BetterStackSnapshot {
  aggregateState: AggregateState;
  updatedAt: string | null;
  resources: BetterStackResource[];
}

interface CachedPayload {
  timestamp: number;
  data: BetterStackSnapshot;
}

function normalizeAggregateState(raw?: string | null): AggregateState {
  const val = (raw ?? "").toLowerCase();
  if (val === "operational") return "operational";
  if (val.includes("degraded") || val.includes("partial")) return "degraded";
  if (val.includes("maintenance")) return "maintenance";
  if (val.includes("down") || val.includes("outage")) return "downtime";
  return "unknown";
}

function getStateMeta(state: AggregateState): {
  label: string;
  badgeTextClass: string;
  dotClass: string;
} {
  switch (state) {
    case "operational":
      return {
        label: "Alle Systeme betriebsbereit",
        badgeTextClass: "text-emerald-400",
        dotClass: "bg-emerald-400",
      };
    case "degraded":
      return {
        label: "Teilweise eingeschränkt",
        badgeTextClass: "text-amber-400",
        dotClass: "bg-amber-400",
      };
    case "maintenance":
      return {
        label: "Wartungsarbeiten aktiv",
        badgeTextClass: "text-amber-300",
        dotClass: "bg-amber-300",
      };
    case "downtime":
      return {
        label: "Aktuelle Systemstörung",
        badgeTextClass: "text-rose-400",
        dotClass: "bg-rose-400",
      };
    default:
      return {
        label: "Status prüfen",
        badgeTextClass: "text-neutral-300",
        dotClass: "bg-neutral-500",
      };
  }
}

function formatAvailability(avail: number | null): string | null {
  if (typeof avail !== "number" || Number.isNaN(avail)) return null;
  return `${(avail * 100).toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} %`;
}

function useBetterStackStatus() {
  const [data, setData] = useState<BetterStackSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (tick === 0) {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed: CachedPayload = JSON.parse(raw);
          if (Date.now() - parsed.timestamp < CACHE_TTL_MS && parsed.data) {
            setData(parsed.data);
            setError(false);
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

    async function load() {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch(STATUS_JSON_URL, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error("Status fetch failed");
        const json = await res.json();

        const aggregateState = normalizeAggregateState(
          json?.data?.attributes?.aggregate_state
        );
        const updatedAt: string | null = json?.data?.attributes?.updated_at ?? null;
        const included: unknown[] = Array.isArray(json?.included) ? json.included : [];

        const resources: BetterStackResource[] = included
          .filter(
            (item: any) =>
              item &&
              item.type === "status_page_resource" &&
              item.attributes?.public_name
          )
          .slice(0, 4)
          .map((item: any) => ({
            id: String(item.id),
            name: String(item.attributes.public_name),
            status: String(item.attributes.status ?? "operational"),
            availability:
              typeof item.attributes.availability === "number"
                ? item.attributes.availability
                : null,
          }));

        const snapshot: BetterStackSnapshot = {
          aggregateState,
          updatedAt,
          resources,
        };

        if (active) {
          setData(snapshot);
          setError(false);
          try {
            const payload: CachedPayload = { timestamp: Date.now(), data: snapshot };
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
          } catch {
            // ignore storage errors
          }
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [tick]);

  return { data, loading, error, refresh: () => setTick((t) => t + 1) };
}

export function BetterStackContactWidget() {
  const { data, loading, error, refresh } = useBetterStackStatus();
  const state = data?.aggregateState ?? "unknown";
  const meta = getStateMeta(state);

  return (
    <div className="rounded-2xl border border-neutral-800/80 bg-neutral-900/45 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {state === "operational" ? (
            <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
          ) : error ? (
            <Activity size={14} className="text-neutral-400 shrink-0" />
          ) : (
            <AlertTriangle size={14} className={`${meta.badgeTextClass} shrink-0`} />
          )}
          <span className="text-xs font-medium text-neutral-300 truncate">
            Systemstatus · Better Stack
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {error && !loading && (
            <button
              type="button"
              onClick={refresh}
              aria-label="Systemstatus neu laden"
              className="w-7 h-7 rounded-lg border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors flex items-center justify-center cursor-pointer"
            >
              <RefreshCw size={11} />
            </button>
          )}
          <a
            href={STATUS_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-mono text-neutral-400 hover:text-emerald-400 transition-colors"
          >
            <span>status.flazzy.de</span>
            <ArrowUpRight size={12} />
          </a>
        </div>
      </div>

      {loading ? (
        <div className="text-xs font-mono text-neutral-500">
          Prüfe Live-Status...
        </div>
      ) : error || !data ? (
        <a
          href={STATUS_PAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-300 hover:text-white transition-colors"
        >
          <span>Live-Statusseite direkt öffnen</span>
          <ArrowUpRight size={12} className="text-emerald-400" />
        </a>
      ) : (
        <div className="space-y-2.5">
          <div className={`text-xs font-semibold ${meta.badgeTextClass}`}>
            {meta.label}
          </div>

          {data.resources.length > 0 && (
            <div className="divide-y divide-neutral-800/70 border-t border-neutral-800/70 pt-1">
              {data.resources.map((res) => {
                const availText = formatAvailability(res.availability);
                const isUp = res.status.toLowerCase() === "operational";
                return (
                  <div
                    key={res.id}
                    className="py-1.5 flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span className="text-neutral-300 truncate">{res.name}</span>
                    <span className="font-mono tabular-nums text-neutral-400 shrink-0">
                      {availText ? `${availText} · ` : ""}
                      <span className={isUp ? "text-emerald-400" : "text-amber-400"}>
                        {isUp ? "Online" : "Hinweis"}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function BetterStackFooterBadge() {
  return (
    <div className="inline-flex flex-wrap items-center gap-2.5">
      <div
        className="relative h-[30px] w-[224px] overflow-hidden rounded-lg border border-neutral-800/90 bg-neutral-900/60"
        style={{ colorScheme: "normal" }}
      >
        <iframe
          src={STATUS_BADGE_URL}
          title="Flazzy Systemstatus über Better Stack"
          width="250"
          height="30"
          loading="lazy"
          className="border-0 h-[30px] w-[250px] pointer-events-none"
          style={{ colorScheme: "normal" }}
        />
        <a
          href={STATUS_PAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Live-Systemstatus auf status.flazzy.de öffnen"
          className="absolute inset-0 z-10 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        />
      </div>
    </div>
  );
}
