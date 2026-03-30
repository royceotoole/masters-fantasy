export type FantasyPlayerRow = {
  name: string;
  rankDisplay: string;
  points: number;
};

export type FantasyTeamResult = {
  id: string;
  name: string;
  color: { header: string };
  totalPoints: number;
  players: FantasyPlayerRow[];
};

export type FantasyApiBody = {
  updatedAt: string;
  tournamentName: string;
  eventId: string;
  teams: FantasyTeamResult[];
  error?: string;
};
