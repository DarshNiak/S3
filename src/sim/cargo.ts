// Things worth raising from a wreck.
export type Kind = 'piano' | 'oranges' | 'bell' | 'tub' | 'goose' | 'rum' | 'safe' | 'gramophone' | 'lens' | 'oil' | 'gear' | 'chest' | 'statue' | 'cannon' | 'medicine' | 'blankets' | 'soup';
export interface Goods { name: string; mass: number; value: number; r: number; h: number; /** how far below the surface it lies, when more than a metre */ deep?: number }
export const GOODS: Record<Kind, Goods> = {
  piano: { name: 'Grand piano', mass: 1.7, value: 140, r: 0.62, h: 0.95 },
  safe: { name: 'Locked safe', mass: 2.0, value: 160, r: 0.48, h: 0.95 },
  bell: { name: 'Ship’s bell', mass: 1.3, value: 95, r: 0.46, h: 0.95 },
  goose: { name: 'Golden goose', mass: 1.2, value: 120, r: 0.45, h: 1.05 },
  tub: { name: 'Bathtub', mass: 1.0, value: 75, r: 0.6, h: 0.65 },
  oranges: { name: 'Crate of oranges', mass: 0.8, value: 60, r: 0.46, h: 0.7 },
  gramophone: { name: 'Gramophone', mass: 0.6, value: 85, r: 0.4, h: 1.0 },
  rum: { name: 'Barrel of ginger beer', mass: 0.9, value: 65, r: 0.4, h: 0.9 },
  // from the deep
  chest: { name: 'Sea chest', mass: 1.8, value: 240, r: 0.52, h: 0.8, deep: 5 },
  statue: { name: 'Marble mermaid', mass: 2.1, value: 280, r: 0.46, h: 1.35, deep: 6 },
  cannon: { name: 'Bronze cannon', mass: 2.2, value: 260, r: 0.6, h: 0.7, deep: 7 },
  // for people cut off by a storm
  medicine: { name: 'Medicine', mass: 0.6, value: 110, r: 0.42, h: 0.75 },
  blankets: { name: 'Warm blankets', mass: 0.5, value: 90, r: 0.46, h: 0.7 },
  soup: { name: 'Pot of soup', mass: 0.9, value: 100, r: 0.42, h: 0.85 },
  // for a lighthouse
  lens: { name: 'Lighthouse lens', mass: 0.9, value: 90, r: 0.42, h: 1.0 },
  oil: { name: 'Lamp oil', mass: 1.1, value: 50, r: 0.4, h: 0.95 },
  gear: { name: 'Clockwork', mass: 1.0, value: 60, r: 0.45, h: 0.75 },
};
export const HEAVY: Kind[] = ['piano', 'safe', 'bell'], LIGHT: Kind[] = ['goose', 'tub', 'oranges', 'gramophone', 'rum'], DEEP: Kind[] = ['chest', 'statue', 'cannon'], AID: Kind[] = ['medicine', 'blankets', 'soup'];

export interface Load {
  kind: Kind;
  /** sunk: in the water at x, z · hook: on the crane · deck: aboard at x, z in boat space · home: delivered · quay: waiting to be loaded */
  at: 'sunk' | 'hook' | 'deck' | 'home' | 'quay';
  /** the place it goes to (see PLACES) */ to: number;
  x: number; z: number; vx: number; vz: number; face: number;
  /** knocks taken: each costs a little pay */
  knocks: number;
}
export const worth = (l: Load) => Math.round(GOODS[l.kind].value * Math.max(0.5, 1 - 0.1 * l.knocks));
