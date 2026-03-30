/** Position 1–50 → fantasy points. Outside top 50 → 0. */
const POINTS_BY_POSITION: Record<number, number> = {
  1: 60, 2: 53, 3: 49, 4: 47, 5: 46, 6: 45, 7: 44, 8: 43, 9: 42, 10: 41,
  11: 40, 12: 39, 13: 38, 14: 37, 15: 36, 16: 35, 17: 34, 18: 33, 19: 32, 20: 31,
  21: 30, 22: 29, 23: 28, 24: 27, 25: 26, 26: 25, 27: 24, 28: 23, 29: 22, 30: 21,
  31: 20, 32: 19, 33: 18, 34: 17, 35: 16, 36: 15, 37: 14, 38: 13, 39: 12, 40: 11,
  41: 10, 42: 9, 43: 8, 44: 7, 45: 6, 46: 5, 47: 4, 48: 3, 49: 2, 50: 1,
};

export function pointsForLeaderboardPosition(rank: number | null): number {
  if (rank === null || rank < 1 || rank > 50) return 0;
  return POINTS_BY_POSITION[rank] ?? 0;
}

/** Parse ESPN display like "T9", "1", "-" → numeric rank for scoring (tie uses tie position). */
export function parseRankFromEspn(
  positionDisplay: string | undefined,
  positionId: string | undefined,
  isCut: boolean
): number | null {
  if (isCut) return null;
  const raw = (positionDisplay || "").trim();
  if (!raw || raw === "–" || raw === "-") return null;
  const match = raw.match(/^T?(\d+)/i);
  if (match) return parseInt(match[1], 10);
  if (positionId && /^\d+$/.test(positionId)) return parseInt(positionId, 10);
  return null;
}
