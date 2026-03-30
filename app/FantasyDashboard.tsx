"use client";

import { useCallback, useEffect, useState } from "react";
import type { FantasyApiBody } from "@/lib/fantasy-types";
import { abortAfter } from "@/lib/fetch-timeout";
import { TEAMS, playerFullName } from "@/lib/teams";

const POLL_MS = 20_000;
const FETCH_MS = 25_000;

function fallbackBody(error: string): FantasyApiBody {
  const teams = TEAMS.map((t) => ({
    id: t.id,
    name: t.name,
    color: t.color,
    totalPoints: 0,
    players: t.players.map((p) => ({
      name: playerFullName(p),
      rankDisplay: "—",
      points: 0,
    })),
  })).sort((a, b) =>
    b.totalPoints !== a.totalPoints
      ? b.totalPoints - a.totalPoints
      : a.name.localeCompare(b.name)
  );
  return {
    updatedAt: new Date().toISOString(),
    tournamentName: "—",
    eventId: "",
    teams,
    error,
  };
}

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function FantasyDashboard() {
  const [data, setData] = useState<FantasyApiBody | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/fantasy", {
        cache: "no-store",
        signal: abortAfter(FETCH_MS),
      });
      const json = (await res.json()) as FantasyApiBody;
      if (!res.ok) {
        setData(fallbackBody(`Server error (${res.status})`));
        return;
      }
      setData(json);
    } catch (e) {
      const msg =
        e instanceof Error && e.name === "AbortError"
          ? "Request timed out — check connection or try again"
          : "Could not load scores";
      setData(fallbackBody(msg));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <h1 className="title-masters">Masters</h1>
        <p className="title-sub">Fantasy League</p>
      </header>

      <div className="meta-bar">
        {data?.updatedAt ? (
          <span>Updated {formatTime(data.updatedAt)}</span>
        ) : null}
        {loading ? <span>Loading…</span> : null}
      </div>

      {data?.error ? (
        <div className="error-banner">
          Leaderboard unavailable ({data.error}). Check{" "}
          <code>MASTERS_EVENT_ID</code> in
          Vercel env if the tournament id changed.
        </div>
      ) : null}

      <div className="section-label">Standings</div>
      <div>
        {(data?.teams ?? []).map((t) => (
          <div
            key={t.id}
            className="standings-row"
            style={{ background: t.color.header, color: "#fff" }}
          >
            <span>{t.name}</span>
            <span>{t.totalPoints}</span>
          </div>
        ))}
      </div>

      <div className="section-label">Team Performance</div>
      {(data?.teams ?? []).map((t) => (
        <div key={`perf-${t.id}`} className="team-block">
          <div
            className="team-head"
            style={{ background: t.color.header, color: "#fff" }}
          >
            <span>{t.name}</span>
            <span>{t.totalPoints}</span>
          </div>
          <div
            className="player-table"
            style={{ borderColor: t.color.header }}
          >
            {t.players.map((p) => (
              <div
                key={p.name}
                className="player-row"
                style={{ borderTopColor: t.color.header }}
              >
                <span className="player-name">{p.name}</span>
                <span className="player-rank">{p.rankDisplay}</span>
                <span className="player-pts">{p.points}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
