// Points for placement-based games (Pummel Party)
export function placementPoints(place: number): number {
  const map: Record<number, number> = { 1: 10, 2: 8, 3: 6, 4: 4, 5: 2, 6: 1 };
  return map[place] ?? 0;
}

// Reduced points for Jackbox (quicker games)
export function jackboxPoints(place: number): number {
  const map: Record<number, number> = { 1: 4, 2: 3, 3: 2, 4: 1, 5: 0, 6: 0 };
  return map[place] ?? 0;
}

// Guitar Hero: rank-based points (MAX(1, 8 - rank))
export function guitarHeroPoints(rank: number): number {
  return Math.max(1, 8 - rank);
}

// Round robin: win=1, draw=0, loss=0
export function roundRobinPoints(wins: number): number {
  return wins;
}
