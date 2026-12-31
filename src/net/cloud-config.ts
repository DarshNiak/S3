// The Firebase project that keeps careers. Both values are public by design: they only say where to knock, the rules in
// firestore.rules decide who gets in. While they are empty the game keeps careers on the device only and offers no sign-in.
export interface CloudConfig { apiKey: string; projectId: string; /** other addresses, for the tests */ auth?: string; token?: string; store?: string }
export const CLOUD: CloudConfig = { apiKey: '', projectId: '' };
