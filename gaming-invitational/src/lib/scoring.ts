// Points for placement-based games (Pummel Party, Jackbox)
export function placementPoints(place: number): number {
  const map: Record<number, number> = { 1: 10, 2: 8, 3: 6, 4: 4, 5: 2, 6: 1 };
  return map[place] ?? 0;
}

// Guitar Hero: rank-based points (MAX(1, 11 - rank))
export function guitarHeroPoints(rank: number): number {
  return Math.max(1, 11 - rank);
}

// Round robin: win=3, draw=1, loss=0
export function roundRobinPoints(wins: number, draws: number): number {
  return wins * 3 + draws;
}
