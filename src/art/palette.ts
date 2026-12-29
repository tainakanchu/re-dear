/** The only colours in the drawings and on the image; the page uses the same tokens. */
export const palette = {
  salmon: "#F0CEC2",
  salmonDeep: "#DFA28F",
  paper: "#F6F4F2",
  white: "#FFFFFF",
  ink: "#262726",
  grey: "#6B6B6A",
  mist: "#D9D7D5",
  fog: "#A9A8A6",
} as const;

export type Tone = (typeof palette)[keyof typeof palette];

/** The one shadow, paper lying on paper: ink, thinned so that it works on white and on salmon. */
export const SHADOW = "rgba(38, 39, 38, 0.16)";
