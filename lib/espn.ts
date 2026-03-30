import { abortAfter } from "@/lib/fetch-timeout";
import { parseRankFromEspn, pointsForLeaderboardPosition } from "./scoring";
import type { RosterPlayer } from "./teams";

const ESPN_LEADERBOARD =
  "https://site.api.espn.com/apis/site/v2/sports/golf/leaderboard";

export type EspnCompetitor = {
  athlete?: { displayName?: string; shortName?: string };
  status?: {
    displayValue?: string;
    type?: { id?: string; name?: string; shortDetail?: string };
    position?: { id?: string; displayName?: string; isTie?: boolean };
  };
};

function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\./g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isCutOrWorse(c: EspnCompetitor): boolean {
  const t = c.status?.type;
  const name = t?.name || "";
  const short = t?.shortDetail || "";
  if (name === "STATUS_CUT") return true;
  if (/cut/i.test(short)) return true;
  if (c.status?.displayValue === "CUT") return true;
  if (name === "STATUS_WITHDRAWN" || name === "STATUS_DISQUALIFIED")
    return true;
  return false;
}

export function buildEspnNameMap(competitors: EspnCompetitor[]): Map<string, EspnCompetitor> {
  const map = new Map<string, EspnCompetitor>();
  for (const c of competitors) {
    const dn = c.athlete?.displayName;
    if (dn) map.set(normalizeName(dn), c);
  }
  return map;
}

export function lookupCompetitor(
  map: Map<string, EspnCompetitor>,
  player: RosterPlayer
): EspnCompetitor | undefined {
  const key = normalizeName(player.espnDisplayName);
  return map.get(key);
}

export function competitorToFantasyRow(c: EspnCompetitor | undefined): {
  rankDisplay: string;
  points: number;
} {
  if (!c) {
    return { rankDisplay: "—", points: 0 };
  }
  const cut = isCutOrWorse(c);
  const pos = c.status?.position;
  const display = pos?.displayName;
  const rank = parseRankFromEspn(display, pos?.id, cut);
  const rankDisplay = cut ? "CUT" : display && display !== "–" ? display : "—";
  const points = pointsForLeaderboardPosition(rank);
  return { rankDisplay, points };
}

export async function fetchEspnLeaderboard(eventId: string): Promise<{
  tournamentName: string;
  competitors: EspnCompetitor[];
}> {
  const url = `${ESPN_LEADERBOARD}?league=pga&event=${encodeURIComponent(eventId)}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "masters-fantasy/1.0" },
    cache: "no-store",
    signal: abortAfter(12_000),
  });
  if (!res.ok) {
    throw new Error(`ESPN HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    events?: Array<{
      name?: string;
      competitions?: Array<{ competitors?: EspnCompetitor[] }>;
    }>;
  };
  const ev = data.events?.[0];
  const name = ev?.name ?? "Tournament";
  const competitors = ev?.competitions?.[0]?.competitors ?? [];
  return { tournamentName: name, competitors };
}
