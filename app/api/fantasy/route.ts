import { NextResponse } from "next/server";
import {
  buildEspnNameMap,
  competitorToFantasyRow,
  fetchEspnLeaderboard,
  lookupCompetitor,
} from "@/lib/espn";
import type {
  FantasyApiBody,
  FantasyPlayerRow,
  FantasyTeamResult,
} from "@/lib/fantasy-types";
import { TEAMS, playerFullName } from "@/lib/teams";

export const dynamic = "force-dynamic";

function defaultEventId(): string {
  return process.env.MASTERS_EVENT_ID?.trim() || "401811941";
}

export async function GET() {
  const eventId = defaultEventId();
  try {
    const { tournamentName, competitors } = await fetchEspnLeaderboard(eventId);
    const map = buildEspnNameMap(competitors);

    const teams: FantasyTeamResult[] = TEAMS.map((t) => {
      const players: FantasyPlayerRow[] = t.players.map((p) => {
        const c = lookupCompetitor(map, p);
        const row = competitorToFantasyRow(c);
        return {
          name: playerFullName(p),
          rankDisplay: row.rankDisplay,
          points: row.points,
        };
      });
      const totalPoints = players.reduce((s, r) => s + r.points, 0);
      return {
        id: t.id,
        name: t.name,
        color: t.color,
        totalPoints,
        players,
      };
    }).sort((a, b) =>
      b.totalPoints !== a.totalPoints
        ? b.totalPoints - a.totalPoints
        : a.name.localeCompare(b.name)
    );

    const body: FantasyApiBody = {
      updatedAt: new Date().toISOString(),
      tournamentName,
      eventId,
      teams,
    };
    return NextResponse.json(body);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    const body: FantasyApiBody = {
      updatedAt: new Date().toISOString(),
      tournamentName: "—",
      eventId,
      teams: TEAMS.map((t) => ({
        id: t.id,
        name: t.name,
        color: t.color,
        totalPoints: 0,
        players: t.players.map((p) => ({
          name: playerFullName(p),
          rankDisplay: "—",
          points: 0,
        })),
      })),
      error: message,
    };
    return NextResponse.json(body, { status: 200 });
  }
}
