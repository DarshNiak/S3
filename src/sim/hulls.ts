// The boats of a career. The best one in the crew is open to everyone.
export interface Hull { name: string; cost: number; /** the rank that may buy it */ rank: number; note: string; /** engine power */ push: number; /** how much rough water it takes before it slows */ sea: number; /** speed kept with a boat in tow */ tow: number; /** speed kept among ice floes */ ice: number }
export const HULLS: Hull[] = [
  { name: 'Old lugger', cost: 0, rank: 0, note: 'Small, brave, and yours', push: 1, sea: 0.15, tow: 0.62, ice: 0.3 },
  { name: 'Tugboat', cost: 4000, rank: 3, note: 'Tows with ease and shrugs off a swell', push: 1.12, sea: 0.5, tow: 0.95, ice: 0.42 },
  { name: 'Cutter', cost: 12000, rank: 5, note: 'A quarter faster, even in rough water', push: 1.6, sea: 0.9, tow: 0.85, ice: 0.5 },
  { name: 'Icebreaker', cost: 25000, rank: 6, note: 'Nothing slows it, not even the frozen north', push: 1.75, sea: 1.6, tow: 1, ice: 1 },
];
