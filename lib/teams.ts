export type TeamColor = { header: string };

/**
 * Each `espnDisplayName` must match ESPN leaderboard `athlete.displayName`
 * (same strings as https://site.api.espn.com/apis/common/v3/sports/golf/athletes/{id}).
 */
export type RosterPlayer = { espnDisplayName: string };

export type FantasyTeam = {
  id: string;
  name: string;
  color: TeamColor;
  players: RosterPlayer[];
};

export const TEAMS: FantasyTeam[] = [
  {
    id: "erik",
    name: "Erik",
    color: { header: "#d679a1" },
    players: [
      { espnDisplayName: "Tommy Fleetwood" },
      { espnDisplayName: "Rory McIlroy" },
      { espnDisplayName: "Alex Noren" },
      { espnDisplayName: "Ludvig Åberg" },
      { espnDisplayName: "Jason Day" },
      { espnDisplayName: "Chris Gotterup" },
    ],
  },
  {
    id: "scott",
    name: "Scott",
    color: { header: "#217a5c" },
    players: [
      { espnDisplayName: "Casey Jarvis" },
      { espnDisplayName: "Scottie Scheffler" },
      { espnDisplayName: "Justin Rose" },
      { espnDisplayName: "Min Woo Lee" },
      { espnDisplayName: "Harris English" },
      { espnDisplayName: "Hideki Matsuyama" },
    ],
  },
  {
    id: "royce",
    name: "Royce",
    color: { header: "#000000" },
    players: [
      { espnDisplayName: "Jon Rahm" },
      { espnDisplayName: "Cameron Young" },
      { espnDisplayName: "Adam Scott" },
      { espnDisplayName: "Jacob Bridgeman" },
      { espnDisplayName: "Russell Henley" },
      { espnDisplayName: "Viktor Hovland" },
    ],
  },
];

export function playerFullName(p: RosterPlayer): string {
  return p.espnDisplayName;
}
