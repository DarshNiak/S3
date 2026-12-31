declare const __VERSION__: string;
export const GAME_NAME = 'Harbour Lights';
export const VERSION = typeof __VERSION__ === 'string' ? __VERSION__ : 'test';
/** Every storage name starts with this: all games on darshniak.github.io share one browser storage area. */
export const STORE = 'harbour-lights';
