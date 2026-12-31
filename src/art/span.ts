/** From one moment to another: in a film, or on a way that the scroll goes back and forth. */

export type Span = readonly [from: number, to: number];

/** The share of it that is over. */
export const progress = (moment: number, [from, to]: Span): number => Math.min(1, Math.max(0, (moment - from) / (to - from)));

/** Begins and ends slowly, forwards as well as backwards. */
export const gently = (share: number): number => (1 - Math.cos(Math.PI * share)) / 2;
