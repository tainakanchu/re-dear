/**
 * The pictures on the stamps: original drawings in a 100 x 100 box, light from the upper left.
 * The top right corner stays quiet, the year is printed there.
 */
import { box, disc, fill, line, n, oval, poly, turned } from "./draw.ts";
import { palette, type Tone } from "./palette.ts";
import { person } from "./people.ts";
import type { Shape } from "./scene.ts";

const { salmon: S, salmonDeep: D, paper: P, white: W, ink: K, grey: G, mist: M, fog: F } = palette;

export interface Motif {
  ground: Tone;
  /** Colour of the year, legible over the top right corner. */
  year: Tone;
  shapes: readonly Shape[];
}

const range = <T>(count: number, make: (i: number) => T): T[] => Array.from({ length: count }, (_, i) => make(i));

/** A line of handwriting that cannot be read: small waves from x, y. */
const scribble = (x: number, y: number, waves: number): string => `M${n(x)} ${n(y)}q1.5-1.7 3 0${"t3 0".repeat(waves - 1)}`;

const mic: Motif = {
  ground: K,
  year: P,
  shapes: [
    fill(G, poly(-2, -2, 17, -2, 95, 85, 20, 85)),
    fill(D, box(-2, 84, 104, 20)),
    fill(S, oval(57, 91.5, 37, 6)),
    line(K, 1.9, "M69 78C77 83 90 80 90 88S76 95 104 97"),
    line(K, 3, "M57.6 62V92"),
    fill(K, oval(57.6, 92.4, 13, 2.8)),
    turned(
      -36,
      36,
      33,
      fill(W, "M28.4 48H43.6L41.2 88Q41 90.4 38.8 90.4H33.2Q31 90.4 30.8 88Z"),
      fill(F, "M38.6 48H43.6L41.2 88Q41 90.4 38.8 90.4H37Z"),
      fill(K, box(32.6, 55, 3, 6.6, 1.5), box(27.4, 66.4, 17.2, 6.2, 1.8)),
      fill(S, box(25.4, 44, 21.2, 6.8, 2)),
      fill(D, "M39 44H44.6A2 2 0 0 1 46.6 46V48.8A2 2 0 0 1 44.6 50.8H39Z"),
      fill(F, "M21.6 40A17 17 0 1 1 50.4 40Q49 44.6 45.4 44.6H26.6Q23 44.6 21.6 40Z"),
      fill(P, "M20 36.6A17 17 0 0 1 38.6 14.2A23 23 0 0 0 25.8 41.6Q21.8 41.8 20 36.6Z"),
      fill(G, "M52.9 33.6A17 17 0 0 1 50.4 40Q49 44.6 45.4 44.6H37C45 42.8 50.4 39 52.9 33.6Z"),
      line(G, 0.9, "M36 14V44.4M28 16.2C24 25 24 36 27.6 44.4M44 16.2C48 25 48 36 44.4 44.4M20.4 24.4C30 28 42 28 51.6 24.4M19.4 33.4C30 37.2 42 37.2 52.6 33.4M25.6 17.8C32 20 40 20 46.4 17.8"),
    ),
  ],
};

const envelope: Motif = {
  ground: S,
  year: K,
  shapes: [
    turned(
      -5,
      50,
      54,
      fill(D, poly(18, 54, 92, 54, 92, 95, 18, 95)),
      fill(P, "M13 49L44.8 14.4Q50 9.2 55.2 14.4L87 49Z"),
      // The lining of the flap goes on inside the pocket.
      fill(K, "M19.4 48L46.6 18.4Q50 15 53.4 18.4L80.6 48Z", poly(13, 49, 87, 49, 53, 73, 47, 73)),
      turned(
        4,
        50,
        50,
        fill(M, poly(33, 28, 72, 28, 72, 80, 33, 80)),
        fill(W, box(31, 26, 39, 56)),
        line(K, 1.4, "M36 35.6c1.4-3.4 3.4-3.4 2.4 0s1.6 1.2 2.4-.6 2.4-1.6 1.6.4 1.8 1 2.8-.6 2.2-1 1.6.6 1.8.8 2.8 0 3 .6 5-.6"),
        line(F, 1.2, scribble(36, 43, 9), scribble(36, 49.6, 8), scribble(36, 56.2, 9)),
      ),
      fill(P, "M13 49L47 73L13 90Z"),
      fill(M, "M87 49L53 73L87 90Z"),
      fill(W, "M13 90L46.4 66.6Q50 64.2 53.6 66.6L87 90Z"),
      line(F, 0.6, "M13 90L46.4 66.6Q50 64.2 53.6 66.6L87 90"),
    ),
  ],
};

const lens = (x: number): Shape[] => [
  fill(S, disc(x, 46, 17)),
  fill(D, `M${x - 16.4} 50.6H${x + 16.4}A17 17 0 0 1 ${x - 16.4} 50.6Z`),
  fill(P, `M${x - 17} 46A17 17 0 0 1 ${x} 29L${x - 1.6} 34.4A11.6 11.6 0 0 0 ${x - 11.6} 46Z`),
];

const spectacles: Motif = {
  ground: M,
  year: K,
  shapes: [
    fill(F, box(-2, 55, 104, 48)),
    // The shadow starts where the rims stand and falls to the right.
    fill(
      M,
      "M56.4 71.1C61.5 74.5 58.1 77.2 48.7 77.2C39.3 77.2 27.5 74.5 22.4 71.1C17.2 67.7 20.6 65 30 65C39.4 65 51.2 67.7 56.4 71.1Z",
      "M96.3 71.1C101.5 74.5 98.1 77.2 88.7 77.2C79.3 77.2 67.5 74.5 62.4 71.1C57.2 67.7 60.6 65 70 65C79.4 65 91.2 67.7 96.3 71.1Z",
    ),
    line(
      G,
      3.4,
      "M56.4 71.1C61.5 74.5 58.1 77.2 48.7 77.2C39.3 77.2 27.5 74.5 22.4 71.1C17.2 67.7 20.6 65 30 65C39.4 65 51.2 67.7 56.4 71.1Z",
      "M96.3 71.1C101.5 74.5 98.1 77.2 88.7 77.2C79.3 77.2 67.5 74.5 62.4 71.1C57.2 67.7 60.6 65 70 65C79.4 65 91.2 67.7 96.3 71.1Z",
      "M57.6 72.4L62.6 71.8",
    ),
    line(G, 3, "M13 41C14.4 33 18 26 24.4 20.4M87 41C85.6 33 82 26 75.6 20.4"),
    ...lens(30),
    ...lens(70),
    ...person(29, 57, 15, K, "wave"),
    ...person(71, 57, 15, K, "wave", -1),
    line(K, 4.8, disc(30, 46, 17), disc(70, 46, 17)),
    line(K, 4.6, "M47 43.4Q50 39.4 53 43.4"),
    line(K, 4.4, "M13.6 41L11 40M86.4 41L89 40"),
  ],
};

const lemon: Motif = {
  ground: F,
  year: K,
  shapes: [
    fill(M, box(-2, 74, 104, 30)),
    fill(F, poly(56, 90, 102, 82, 102, 93, 60, 96)),
    fill(S, poly(66, 89.4, 92, 85, 92, 89.6, 70, 92.6)),
    fill(M, "M28 24L34.6 88Q35 93 40 93H58Q63 93 63.4 88L70 24Z"),
    fill(S, "M29.8 41L34.6 88Q35 93 40 93H58Q63 93 63.4 88L68.2 41Z"),
    fill(D, "M57 41Q59 72 51.6 93H58Q63 93 63.4 88L68.2 41Z"),
    fill(P, oval(49, 41, 19.2, 4)),
    // A long bar spoon, seen through the glass and shifted a little by the water.
    line(K, 2.6, "M24 3L40.6 41M42 41L51 67"),
    fill(K, oval(53.2, 74.6, 4.2, 8, -18)),
    turned(-14, 40, 53, fill(W, box(33.5, 46.5, 13, 13, 1.6)), fill(P, box(40.4, 46.5, 6.1, 13, 1.6))),
    turned(20, 58, 56, fill(W, box(52.4, 50.4, 11, 11, 1.6)), fill(M, box(58.4, 50.4, 5, 11, 1.6))),
    fill(W, disc(42, 70, 1.3), disc(45.4, 79, 1), disc(40.6, 83, 0.8), disc(60, 72, 1)),
    line(W, 1.9, "M34 32L38.4 80"),
    line(W, 1.7, oval(49, 24, 21, 4.4)),
    fill(D, disc(70, 33, 15.6)),
    fill(W, disc(70, 33, 13.4)),
    fill(
      S,
      ...range(8, (i) => {
        const from = (i * Math.PI) / 4 + 0.16;
        const to = from + Math.PI / 4 - 0.22;
        const at = (angle: number, r: number) => `${n(70 + r * Math.cos(angle))} ${n(33 + r * Math.sin(angle))}`;
        return `M${at((from + to) / 2, 2.3)}L${at(from, 11.5)}A11.5 11.5 0 0 1 ${at(to, 11.5)}Z`;
      }),
    ),
  ],
};

/** A warm bulb that hangs from a string at y. */
const bulb = (x: number, y: number): Shape[] => [
  line(F, 0.7, `M${x} ${n(y)}V${n(y + 2.8)}`),
  fill(S, disc(x, y + 5.2, 2.5)),
  fill(W, disc(x - 0.6, y + 5.1, 1.2)),
];

const glass: Motif = {
  ground: K,
  year: P,
  shapes: [
    line(F, 0.9, "M-2 11.4C22 27 62 29 102 16.6"),
    ...bulb(8, 17),
    ...bulb(25, 22.2),
    ...bulb(43, 24.3),
    ...bulb(61, 24.3),
    ...bulb(80, 21.8),
    fill(S, oval(50, 84, 58, 18)),
    fill(D, "M58 90L106 82V104H88Z", "M22 88L48 92L40 97Z"),
    // A small flat bottle, the kind that goes into a coat pocket.
    fill(F, "M12 54Q12 49 17 47.4L20.4 46V40H28.6V46L32 47.4Q37 49 37 54V84Q37 88 33 88H16Q12 88 12 84Z"),
    fill(D, "M13.6 58H35.4V83.6Q35.4 86.4 32.6 86.4H16.4Q13.6 86.4 13.6 83.6Z"),
    fill(S, "M13.6 58H24V86.4H16.4Q13.6 86.4 13.6 83.6Z"),
    fill(P, box(20, 34.6, 9, 6.6, 1)),
    fill(M, "M25 34.6H28A1 1 0 0 1 29 35.6V40.2A1 1 0 0 1 28 41.2H25Z"),
    fill(P, box(16.6, 64, 15.8, 14, 0.8)),
    line(F, 1, "M19.6 68.4H29.4M19.6 71.4H27.4"),
    line(W, 1.5, "M15.4 54.4V60"),
    fill(G, "M43 39L46.4 87Q46.8 92 52 92H74Q79.2 92 79.6 87L83 39Z"),
    fill(D, "M44.7 60L46.4 83Q46.8 87 52 87H74Q79.2 87 79.6 83L81.3 60Z"),
    fill(S, "M44.7 60L46.4 83Q46.8 87 52 87H60Q56 74 58 60Z"),
    fill(F, "M46.4 84L46.7 87.6Q47.2 92 52 92H74Q78.8 92 79.3 87.6L79.6 84Q78 87 74 87H52Q48 87 46.4 84Z"),
    fill(P, oval(63, 60, 18.4, 3.8)),
    turned(-13, 56, 63, fill(W, box(48.4, 53.4, 15.4, 15.4, 2)), fill(M, box(57.6, 53.4, 6.2, 15.4, 2))),
    turned(17, 71, 68, fill(P, box(64.6, 61, 12.4, 12.4, 2)), fill(M, box(71.6, 61, 5.4, 12.4, 2))),
    line(P, 1.9, oval(63, 39, 20, 4.4)),
    line(W, 2, "M48.2 47L50.6 78"),
  ],
};

/** Lit windows of a building, row by row, where `lit` has a 1. */
const windows = (x: number, y: number, columns: number, dx: number, dy: number, lit: string): string =>
  [...lit].map((on, i) => (on === "1" ? box(x + (i % columns) * dx, y + Math.floor(i / columns) * dy, 2.6, 3.4) : "")).join("");

/** A water tank of stainless steel on a roof at y. */
const tank = (x: number, y: number): Shape[] => [
  fill(P, `M${x} ${y}V${n(y - 5.6)}Q${n(x + 2.4)} ${n(y - 7.8)} ${n(x + 4.8)} ${n(y - 5.6)}V${y}Z`),
  fill(F, `M${x + 3} ${y}V${n(y - 6.6)}Q${n(x + 4.1)} ${n(y - 6.2)} ${n(x + 4.8)} ${n(y - 5.6)}V${y}Z`),
  fill(G, box(x + 1.6, y - 7.7, 1.6, 1.2)),
  line(G, 0.5, `M${x} ${n(y - 3.8)}H${n(x + 4.8)}M${x} ${y - 2}H${n(x + 4.8)}`),
];

/** An upright shop sign on two brackets; squares stand for its characters. */
const shopSign = (x: number, y: number, w: number, h: number, ground: Tone, mark: Tone): Shape[] => {
  const side = w / 2;
  const step = w * 0.92;
  const count = Math.floor((h - 1.6) / step);
  const top = y + (h - (count - 1) * step - side) / 2;
  return [
    line(K, 0.9, `M${n(x - 1.6)} ${y + 3}H${x}M${n(x - 1.6)} ${y + h - 3}H${x}`),
    fill(ground, box(x, y, w, h, 0.5)),
    fill(mark, ...range(count, (i) => box(x + side / 2, top + i * step, side, side))),
  ];
};

const skyline: Motif = {
  ground: S,
  year: K,
  shapes: [
    fill(P, disc(23, 22, 10), disc(42, 12, 0.9), disc(52, 21, 0.8), disc(58, 9, 0.8), disc(8, 9, 0.8), disc(66, 26, 0.7)),
    fill(D, "M-2 58H10V102H-2Z", "M20 50H22V46H27V50H32V102H20Z", box(45, 46, 14, 56), "M69 50H71V46.4H77V50H83V102H69Z"),
    fill(G, poly(2, 66, 7, 62, 7, 102, 2, 102), poly(28, 40, 33, 36, 33, 102, 28, 102), poly(52, 60, 57, 56, 57, 102, 52, 102), poly(80, 43, 85, 39, 85, 102, 80, 102)),
    fill(K, box(7, 62, 18, 40), box(33, 36, 17, 66), box(57, 56, 17, 46), box(85, 39, 17, 63)),
    // On the roofs: a stair head, steel tanks and a shed of corrugated iron.
    fill(K, box(33, 31.6, 6.4, 5)),
    ...tank(40, 36),
    ...tank(45, 36),
    fill(G, box(59, 51.6, 8, 4.6)),
    fill(P, poly(57.6, 52.6, 68, 49.4, 68, 50.8, 57.6, 54)),
    ...tank(68.6, 56),
    // Two on a roof, looking at the moon.
    fill(K, "M10.6 62.4V58.4Q10.6 56 12.8 56T15 58.4V62.4Z", disc(12.9, 54.1, 1.9), "M15.6 62.4V58.8Q15.6 56.6 17.6 56.6T19.6 58.8V62.4Z", disc(17, 54.8, 1.8)),
    fill(P, windows(10, 67, 3, 4.9, 6.2, "101011110010011101"), windows(35.8, 41.4, 3, 4.4, 6, "010110011001101010110011001010"), windows(88.4, 44, 2, 5, 6, "101101100111011010")),
    fill(S, windows(60, 61, 3, 4.8, 6.2, "110001101010110011")),
    ...shopSign(26.4, 70, 5.4, 24, W, K),
    ...shopSign(51.6, 44, 5.6, 27, W, D),
    ...shopSign(75.6, 63, 5.4, 22, D, W),
  ],
};

type Edge = readonly [x: number, top: number, foot: number];

/** A house front along a street, from its near to its far edge, two windows wide. */
const front = (tone: Tone, light: Tone, rows: number, [x0, top0, foot0]: Edge, [x1, top1, foot1]: Edge): Shape[] => {
  const point = (u: number, v: number) => {
    const [top, foot] = [top0 + (top1 - top0) * u, foot0 + (foot1 - foot0) * u];
    return [x0 + (x1 - x0) * u, top + (foot - top) * v];
  };
  const pane = (u: number, v: number, dv: number) =>
    poly(...point(u, v), ...point(u + 0.21, v), ...point(u + 0.21, v + dv), ...point(u, v + dv));
  return [
    fill(tone, poly(x0, top0, x1, top1, x1, foot1, x0, foot0)),
    fill(light, ...range(rows * 2, (i) => pane(0.14 + (i % 2) * 0.4, 0.1 + (Math.floor(i / 2) * 0.62) / rows, 0.34 / rows))),
  ];
};

/** Half the width of the road in the picture at height y. */
const halfRoad = (y: number): number => 3 + (47 * (y - 41.6)) / 60.4;

/** A stripe along the road between two heights; `at` and `wide` are fractions of half the road. */
const stripe = (from: number, to: number, at: number, wide: number): string =>
  poly(...[from, to].flatMap((y) => [50 + halfRoad(y) * (at - wide), y]), ...[to, from].flatMap((y) => [50 + halfRoad(y) * (at + wide), y]));

/** An arrow painted in a lane: heights of its tip, its neck and its tail. */
const laneArrow = (side: 1 | -1, tip: number, neck: number, tail: number): string => {
  const at = (out: number, y: number) => [50 + side * halfRoad(y) * (0.54 + out * 0.3), y];
  return poly(...at(0, tip), ...at(0.62, neck), ...at(0.2, neck), ...at(0.2, tail), ...at(-0.2, tail), ...at(-0.2, neck), ...at(-0.62, neck));
};

/** Somebody in a coat, seen from the side, holding something out; stands on y = 81. */
const giver = (x: number, facing: 1 | -1, coat: Tone, shade: Tone, trousers: Tone): Shape[] => {
  const p = (...at: number[]) => at.map((value, i) => n(i % 2 ? 81 + value * 0.88 : x + value * facing * 0.88)).join(" ");
  return [
    fill(trousers, `M${p(-3.2, -18)}L${p(3, -18)}L${p(2.6, -2)}L${p(0.2, -2)}L${p(-0.2, -14)}L${p(-1.6, -2)}L${p(-4, -2)}Z`),
    fill(W, `M${p(0, -3)}L${p(3, -3)}Q${p(4.8, -2.4, 4.8, 0)}L${p(0, 0)}Z`, `M${p(-4.2, -3)}L${p(-1.2, -3)}Q${p(0.4, -2.4, 0.4, 0)}L${p(-4.2, 0)}Z`),
    fill(coat, `M${p(-3.6, -28)}Q${p(-3.4, -31.4, 0, -31.4)}Q${p(3.2, -31.4, 3.4, -28)}L${p(4, -14)}L${p(-4.6, -14)}Z`),
    fill(shade, `M${p(-3.6, -28)}Q${p(-3.4, -31.4, -1.4, -31.4)}L${p(-1.8, -14)}L${p(-4.6, -14)}Z`),
    fill(S, box(x - 1.1, 50.4, 2.2, 3.6), disc(x + 0.44 * facing, 48.8, 2.7)),
    fill(K, `M${p(2.6, -38.4)}Q${p(2, -41.2, -0.6, -41.2)}Q${p(-4, -41, -3.6, -36)}Q${p(-3.2, -34, -1.4, -34)}L${p(-0.8, -37.6)}Q${p(1.2, -37.4, 2.6, -38.4)}Z`),
    line(coat, 2, `M${p(0.4, -27.6)}L${p(3, -22)}L${p(6.4, -22.8)}`),
  ];
};

const road: Motif = {
  ground: F,
  year: K,
  shapes: [
    ...front(M, F, 3, [29, 24, 58.4], [40, 31.6, 48]),
    ...front(M, F, 3, [71, 28, 58.4], [60, 33.4, 48]),
    ...front(G, P, 4, [15, 20, 71], [29, 27, 58.4]),
    ...front(G, P, 4, [85, 16, 71], [71, 23.4, 58.4]),
    ...front(D, W, 4, [-2, 6, 88], [15, 14, 71]),
    ...front(D, W, 4, [102, 20, 88], [85, 25.6, 71]),
    fill(W, poly(24.6, 30, 30, 32, 30, 50, 24.6, 50.6), poly(76, 27, 70.4, 29.4, 70.4, 45, 76, 45.6)),
    fill(K, ...range(4, (i) => box(26.2, 34 + i * 4, 2.4, 2.4))),
    fill(D, ...range(3, (i) => box(72, 31.4 + i * 4.2, 2.6, 2.6))),
    fill(S, poly(40, 47.6, 47, 41.6, 53, 41.6, 60, 47.6, 104, 90, 104, 104, -4, 104, -4, 90)),
    fill(K, poly(47, 41.6, 53, 41.6, 100, 102, 0, 102)),
    // A road with traffic both ways: a coloured line in the middle, everybody keeps to the right.
    fill(P, stripe(48, 102, -1.05, 0.012), stripe(48, 102, 1.05, 0.012)),
    fill(D, ...[[43.4, 45.4], [47.4, 50.4], [53.6, 58.4], [63.4, 70], [77, 85.6], [94, 104]].map(([from, to]) => stripe(from!, to!, 0, 0.085))),
    fill(P, laneArrow(1, 71, 82, 97), laneArrow(-1, 96, 84.6, 71)),
    // Two people in the middle, one hands the other a book.
    fill(G, poly(42, 81, 48, 80, 62, 85.6, 56, 87.4), poly(55, 81, 61, 80, 75, 85.6, 69, 87.4)),
    ...giver(43, 1, W, M, F),
    ...giver(57, -1, D, D, M),
    fill(W, poly(47.4, 57.4, 52, 56.8, 52.8, 63, 48.2, 63.6)),
    fill(D, poly(47.4, 57.4, 48.5, 57.2, 49.3, 63.4, 48.2, 63.6)),
  ],
};

const lips: Motif = {
  ground: G,
  year: P,
  shapes: [
    // The sun comes up behind them.
    fill(S, disc(49, 46, 15.4)),
    line(
      S,
      1.5,
      ...range(7, (i) => {
        const angle = Math.PI + ((i + 1) * Math.PI) / 8;
        const at = (r: number) => `${n(49 + r * Math.cos(angle))} ${n(46 + r * Math.sin(angle))}`;
        return `M${at(20)}L${at(26)}`;
      }),
    ),
    fill(K, box(-2, 62.8, 104, 40)),
    fill(
      D,
      "M16 62.6C22 58.4 28.8 49.8 37 46.4C42.2 44.2 45.9 46 49 49.8C52.1 46 55.8 44.2 61 46.4C69.2 49.8 76 58.4 82 62.6C74.6 62.4 67.2 60.4 60.4 60.8C55.2 61 52.8 63.4 49 63.4C45.2 63.4 42.8 61 37.6 60.8C30.8 60.4 23.4 62.4 16 62.6Z",
      "M19.6 65C27.4 65.6 33.6 63.6 38.8 63.8C43.2 64 45.4 66 49 66C52.6 66 54.8 64 59.2 63.8C64.4 63.6 70.6 65.6 78.4 65C73.6 75.6 63.4 86 49 86C34.6 86 24.4 75.6 19.6 65Z",
    ),
    fill(S, "M26 57.6C30.6 53.4 34 51 38.4 50.2C41.6 49.6 43.6 50.6 45.4 52.6C38.6 53 32 54.6 26 57.6Z", "M31 71.8C38 70.4 44.4 72.4 50 72.4C44.4 76 36.6 76 31 71.8Z"),
    line(G, 1.1, "M30 47.6L32.6 53.6M37.6 44.4L39 51M44.6 45.4L45.2 52M53.4 45.4L52.8 52M60.4 44.4L59 51M68 47.6L65.4 53.6M74.6 53L70.8 57.6M23.4 53L27.2 57.6"),
    line(
      K,
      1.1,
      "M28 79.4L32.6 73M34.4 83.6L37.2 76M41.4 86.4L42.6 78.4M48.6 87.6V79.4M56 86.6L54.8 78.4M63 83.8L60.2 76M69.6 79L65.4 72.8",
      "M35 65L36 69.4M44 66.4L44.4 70.8M54 66.4L53.6 70.8M63 65L62 69.4",
    ),
  ],
};

/** A cloud made of round puffs, moved by dx, dy. */
const puffs = (dx: number, dy: number): string =>
  box(36 + dx, 44 + dy, 38, 26) +
  [[33, 55, 14], [46, 43, 16.4], [64, 45, 15], [77, 57, 12], [63, 64, 13.4], [46, 65, 13.4]].map(([x, y, r]) => disc(x! + dx, y! + dy, r!)).join("");

const cloud: Motif = {
  ground: S,
  year: K,
  shapes: [
    fill(D, disc(27, 31, 15)),
    fill(D, puffs(3.6, 4.4)),
    fill(M, puffs(0, 0)),
    fill(W, puffs(-1.3, -1.5)),
    // Words that are still being thought.
    line(G, 1.7, scribble(34, 47.8, 13), scribble(34, 56.2, 13), scribble(34, 64.6, 8)),
    fill(D, disc(31.8, 82.8, 3.6), disc(23.8, 86.8, 2.2)),
    fill(W, disc(30, 80.8, 3.6), disc(22.4, 85.2, 2.2)),
    fill(K, disc(12, 88.4, 5.4), "M-1 104V101.4Q1 95.6 8.4 95.2H15.6Q23 95.6 25 101.4V104Z"),
  ],
};

const chair = (x: number, y: number, tone: string, light: string, lean: number): Shape[] => [
  line(tone, 2.4, `M${x - 8} ${y + 3}L${x - 9} ${y + 24}M${x + 8} ${y + 3}L${x + 9} ${y + 24}`),
  line(
    tone,
    3.2,
    `M${x - 11.4} ${y}C${n(x - 13.6 + lean)} ${y - 23} ${n(x - 12.6 + lean)} ${y - 38} ${n(x + lean)} ${y - 38}S${n(x + 13.6 + lean)} ${y - 23} ${x + 11.4} ${y}`,
  ),
  line(
    tone,
    2.3,
    `M${x - 5} ${y}C${n(x - 6.6 + lean)} ${y - 16} ${n(x - 5.8 + lean)} ${y - 27} ${n(x + lean)} ${y - 27}S${n(x + 6.6 + lean)} ${y - 16} ${x + 5} ${y}`,
  ),
  line(tone, 3.2, `M${x - 12} ${y + 4}C${x - 12.4} ${y + 17} ${x - 13.4} ${y + 25} ${x - 16} ${y + 33}M${x + 12} ${y + 4}C${x + 12.4} ${y + 17} ${x + 13.4} ${y + 25} ${x + 16} ${y + 33}`),
  fill(tone, oval(x, y + 2, 16.4, 5.4)),
  fill(light, oval(x, y, 15.8, 4.6)),
];

const chairShadow = (x: number, y: number): Shape[] => [
  fill(D, oval(x + 26, y + 37.4, 15, 2.6)),
  line(D, 2.4, `M${x - 16} ${y + 33}L${x + 16} ${y + 37.6}M${x + 16} ${y + 33}L${x + 38} ${y + 37}M${x - 9} ${y + 24}L${x + 14} ${y + 36}M${x + 9} ${y + 24}L${x + 32} ${y + 36}`),
];

/** A paper hat with a pompon that stands on x, y. */
const partyHat = (x: number, y: number, lean: number): Shape =>
  turned(
    lean,
    x,
    y,
    fill(S, `M${n(x - 6.4)} ${y}L${x} ${y - 16}L${n(x + 6.4)} ${y}Q${x} ${n(y + 2.6)} ${n(x - 6.4)} ${y}Z`),
    fill(D, `M${x} ${y - 16}L${n(x + 6.4)} ${y}Q${n(x + 3.4)} ${n(y + 1.4)} ${x + 1} ${n(y + 1.3)}Z`),
    fill(K, disc(x - 2.6, y - 4.6, 1.1), disc(x + 1.2, y - 8.6, 1), disc(x + 2.8, y - 3, 1.1)),
    fill(W, disc(x, y - 16.4, 2.2)),
  );

const chairs: Motif = {
  ground: G,
  year: P,
  shapes: [
    // The party is over: bulbs on the wall, two hats, a little paper streamer.
    line(K, 0.9, "M-2 5Q18 18 38 12T67 8.6"),
    fill(K, disc(67, 8.6, 1)),
    fill(P, disc(7, 11.4, 1.9), disc(18, 14.8, 1.9), disc(30, 15.2, 1.9), disc(42, 12, 1.9), disc(53, 11, 1.9), disc(62.6, 11, 1.9)),
    fill(S, box(-2, 62, 104, 42)),
    ...chairShadow(29, 56),
    ...chairShadow(71, 56),
    ...chair(29, 56, K, G, -2.5),
    ...chair(71, 56, W, P, 2.5),
    partyHat(27, 57.4, -8),
    partyHat(73, 57.4, 8),
    line(W, 1.2, "M8 93q2-2.4 4 0t4 0 4 0"),
    line(K, 1.2, "M50 95q2-2.4 4 0t4 0"),
  ],
};

const zebra = (count: number, x: number, y: number, long: number, down = false): string =>
  range(count, (i) => (down ? box(x, y + i * 10, long, 5.4) : box(x + i * 10, y, 5.4, long))).join("");

const walker = (x: number, y: number, coat: string, facing: 1 | -1): Shape[] => [
  line(K, 1.6, `M${x + 1} ${y}L${x + 9} ${y + 3.4}`),
  ...person(x, y, 18, K, "walk", facing),
  fill(coat, `M${x - 3} ${n(y - 11.6)}Q${x - 2.8} ${n(y - 14)} ${x} ${n(y - 14)}T${x + 3} ${n(y - 11.6)}L${x + 3.8} ${n(y - 5)}H${x - 3.8}Z`),
];

const crossing: Motif = {
  ground: G,
  year: K,
  shapes: [
    turned(
      14,
      50,
      50,
      fill(P, zebra(3, 18, 0, 17), zebra(5, 26, 88, 17), zebra(4, -2, 22, 17, true), zebra(6, 84, 24, 17, true)),
      // One way runs across the middle, from corner to corner.
      turned(-51.6, 37, 48.5, fill(P, zebra(8, 0.4, 39, 19))),
      fill(S, box(-50, -50, 62, 64, 8), box(62, -50, 76, 67, 8), box(-50, 80, 64, 72, 8), box(76, 88, 62, 64, 8)),
      fill(D, box(-50, -50, 55, 57, 5), box(98, -50, 55, 60, 5), box(-50, 87, 57, 57, 5), box(83, 95, 55, 57, 5)),
    ),
    ...walker(35, 25, S, 1),
    ...walker(56, 38, W, 1),
    ...walker(80, 47, D, -1),
    ...walker(14, 51, D, 1),
    ...walker(38, 54, D, -1),
    ...walker(60, 68, S, 1),
    ...walker(24, 70, W, 1),
    ...walker(80, 80, S, 1),
    ...walker(46, 95, D, -1),
  ],
};

/** A cube seen from the front, a little from above and from the right. */
const cube = (x: number, y: number, front: Tone, top: Tone, side: Tone): Shape[] => [
  fill(front, box(x, y, 15, 15)),
  fill(top, poly(x, y, x + 5.6, y - 5, x + 20.6, y - 5, x + 15, y)),
  fill(side, poly(x + 15, y, x + 20.6, y - 5, x + 20.6, y + 10, x + 15, y + 15)),
];

const blocks: Motif = {
  ground: F,
  year: K,
  shapes: [
    fill(M, box(-2, 78, 104, 26)),
    fill(F, poly(70, 92, 92, 84, 104, 84, 104, 95, 78, 97)),
    // Four, three, two and one.
    ...cube(10, 77, D, S, G),
    ...cube(25, 77, S, P, D),
    ...cube(40, 77, G, F, K),
    ...cube(55, 77, S, P, D),
    ...cube(10, 62, S, P, D),
    ...cube(25, 62, W, W, M),
    ...cube(40, 62, D, S, G),
    ...cube(10, 47, G, F, K),
    ...cube(25, 47, S, P, D),
    ...cube(10, 32, W, W, M),
    // The next one is on its way to its place.
    { ...line(W, 1.1, box(55.8, 62.8, 13.6, 13.6)), dash: [2, 2.1] },
    ...cube(60, 36, K, G, K),
    line(G, 0.6, "M75 36.4V50.6"),
  ],
};

/** The mirrors of the ball by tone: brighter towards the light, with a few that happen to flash. */
const mirrors = (cx: number, cy: number, r: number): [string, string][] => {
  const tones = new Map<string, string>();
  const rows = 14;
  for (let i = 0; i < rows; i++) {
    const from = -Math.PI / 2 + (Math.PI * i) / rows;
    const to = from + Math.PI / rows;
    const count = Math.max(4, Math.round(rows * Math.cos((from + to) / 2)));
    for (let j = 0; j < count; j++) {
      const left = -Math.PI / 2 + (Math.PI * j) / count;
      const right = left + Math.PI / count;
      const at = (lat: number, lon: number) => [cx + r * Math.cos(lat) * Math.sin(lon), cy + r * Math.sin(lat)] as const;
      const lon = (left + right) / 2;
      const lat = (from + to) / 2;
      const light = Math.cos(lat) * (0.55 * Math.cos(lon) - 0.55 * Math.sin(lon)) - 0.6 * Math.sin(lat);
      const value = light + (((i * 7 + j * 13) % 11) / 11 - 0.5) * 0.7;
      const tone = value > 0.85 ? W : value > 0.5 ? S : value > 0.2 ? F : value > -0.15 ? D : G;
      tones.set(tone, (tones.get(tone) ?? "") + poly(...at(from, left), ...at(from, right), ...at(to, right), ...at(to, left)));
    }
  }
  return [...tones];
};

const mirrorball: Motif = {
  ground: K,
  year: P,
  shapes: [
    line(F, 1.6, "M46 -2V20"),
    fill(F, box(41.6, 15, 8.8, 6, 1)),
    ...mirrors(46, 53, 34).map(([tone, d]): Shape => ({ kind: "path", d, fill: tone, stroke: K, width: 0.7 })),
    fill(S, poly(6, 12, 12, 10, 13.4, 16, 7.4, 18), poly(87, 38, 93.4, 39.4, 92, 46, 86, 44.6), poly(83, 78, 90.6, 81, 87.6, 89, 80, 85.6), poly(4, 80, 10.4, 77, 12.6, 83.4, 6, 86.4)),
    fill(G, poly(21, 5, 25.4, 4, 26.6, 8.6, 22, 9.6), poly(90, 60, 94.6, 61, 93.6, 65.8, 89, 64.8), poly(1.6, 45, 6, 44, 7, 49, 2.6, 50), poly(66, 91, 71.4, 93, 69.4, 98, 64, 96), poly(24, 93, 29.4, 91, 31.4, 96, 26, 98)),
  ],
};

const car: Motif = {
  ground: K,
  year: P,
  shapes: [
    // Through the windscreen: a low sun, hills, and the own lane to the right of the centre line.
    fill(S, "M21 20H79Q85 20 86.6 25.6L95.4 56Q97.4 63 90 63H10Q2.6 63 4.6 56L13.4 25.6Q15 20 21 20Z"),
    fill(P, "M53 45A11 11 0 0 1 75 45Z"),
    fill(D, "M7.8 45C16 38 24 37 32 41C40 36.6 47 39 53 45H75C80 41 86 40.6 91.2 41.6L95.4 56Q97.4 63 90 63H10Q2.6 63 4.6 56Z"),
    fill(G, poly(48.6, 45, 51.4, 45, 78, 63, 8, 63)),
    line(D, 1.6, "M49.6 46.6L47.4 50M46 52.2L39.4 62.4"),
    line(P, 0.9, "M51.6 46.2L74.6 62.4"),
    line(G, 1.6, "M50 13V20"),
    fill(F, box(35, 14, 30, 11, 4.6)),
    fill(P, box(36.6, 15.4, 26.8, 8.2, 3.4)),
    line(K, 1.5, "M42 20.6Q44.4 17 46.8 20.6M53.2 20.6Q55.6 17 58 20.6"),
    fill(G, "M-2 66Q50 57 102 66V102H-2Z"),
    fill(F, "M-2 66Q50 57 102 66V67.8Q50 58.8 -2 67.8Z"),
    // The driver sits on the left, both hands on the wheel.
    line(P, 3.4, oval(28, 76, 20.4, 16.4)),
    line(K, 6, "M17 88L9.6 70.6M39 88L46.4 70.6"),
    fill(S, disc(9.4, 69.6, 2.9), disc(46.6, 69.6, 2.9)),
    fill(K, disc(28, 54, 8), disc(28, 44.4, 3.4)),
    fill(K, "M24.4 56H31.6V68C38.4 69.2 42.6 74 43.4 84V102H12.6V84C13.4 74 17.6 69.2 24.4 68Z"),
    fill(K, "M63.8 59.6Q62.4 47.6 72 47.6T80.2 59.6Q80.4 63.4 78 64.4H66Q63.6 63.4 63.8 59.6Z"),
    fill(K, "M68.6 58H75.4V68C82 69.2 86.6 74 87.4 84V102H56.6V84C57.4 74 62 69.2 68.6 68Z"),
    fill(G, box(-2, 91, 104, 13)),
    fill(F, box(-2, 90, 104, 1.6)),
  ],
};

const rabbit: Motif = {
  ground: K,
  year: P,
  shapes: [
    // The first light of the day, or the last.
    fill(S, disc(12, 60, 10.6)),
    fill(G, "M-2 74V66Q10 55 26 60Q44 66 62 60T102 62V74Z"),
    fill(D, box(-2, 72, 104, 32)),
    fill(K, oval(63, 90, 28, 7.6)),
    fill(G, "M35.6 88.2A28 7.6 0 0 1 90.4 88.2A31 6.2 0 0 0 35.6 88.2Z"),
    fill(
      W,
      "M36 82C33.6 82 33 78.8 35.6 78C34.6 69 35.4 59 39.4 53.4C32 53.4 28.4 50.4 28.8 46.6C29.4 41.4 33.6 37.8 38.6 36.8C34.4 28 32.2 17.6 34.8 10.4C40.4 14.6 44 24.6 44.2 33.8C45.8 25.6 49.2 16.4 55 12C56 20.6 52.4 31 49 37.6C52.8 41 53.2 46.6 51.2 50.6C61 52.6 70 61 70.8 73C71.2 78.6 69.4 82 65 82Z",
    ),
    fill(M, "M65 82C52.6 82 49.6 75.6 53 69.4C56 64 62.6 63 67 65.8C69.4 68 70.6 70.4 70.8 73C71.2 78.6 69.4 82 65 82Z"),
    fill(S, "M36 14.4C39.6 19 41.6 26 41.8 33.4C39 28 36.4 20.8 36 14.4Z", "M53.4 16.4C53 23 50.6 30.4 47.4 35.8C47.6 28.8 49.6 21.8 53.4 16.4Z"),
    fill(W, disc(71.4, 77, 4.8)),
    fill(K, disc(37, 44, 1.5)),
    line(M, 1, "M43 82C42.4 77 43.4 71 46 67"),
  ],
};

/** Lengths of the twelve pipes: the longest are outside, like two folded wings. */
const PIPES = [58, 53, 47.4, 41.4, 35.4, 30, 30, 35.4, 41.4, 47.4, 53, 58];
const pipeX = (i: number): number => 14.6 + i * 6;
const pipes = (dx: number, dy: number): string[] => PIPES.map((length, i) => box(pipeX(i) + dx, 25 + dy, 5.5, length, 1.6));

const paixiao: Motif = {
  ground: S,
  year: K,
  shapes: [
    turned(
      -6,
      50,
      52,
      fill(D, ...pipes(3.6, 4.6)),
      fill(W, ...pipes(0, 0)),
      fill(M, ...PIPES.map((length, i) => `M${n(pipeX(i) + 3.5)} 26V${n(25 + length)}H${n(pipeX(i) + 3.9)}Q${n(pipeX(i) + 5.5)} ${n(25 + length)} ${n(pipeX(i) + 5.5)} ${n(23.4 + length)}V26Z`)),
      fill(K, ...PIPES.map((_, i) => oval(pipeX(i) + 2.75, 26.4, 2.1, 1.3))),
      fill(K, box(12.8, 35, 75.1, 4.8, 1)),
      fill(G, box(12.8, 35, 75.1, 1.5, 0.7)),
      fill(K, poly(12.8, 66.6, 47.4, 45.6, 53.2, 45.6, 87.9, 66.6, 87.9, 71.4, 50.3, 49.6, 12.8, 71.4)),
    ),
  ],
};

const arm = (x: number, height: number, lean: number): Shape[] => {
  const top = 102 - height;
  return [
    line(K, 4.4, `M${x} 104C${x} ${n(102 - height * 0.5)} ${x + lean} ${n(102 - height * 0.6)} ${x + lean} ${top}`),
    fill(K, oval(x + lean, top - 2, 3.3, 3.9)),
    line(K, 1.6, `M${n(x + lean - 2.2)} ${top - 4}l-1.5-4.4M${n(x + lean - 0.6)} ${top - 5}l-.4-5M${n(x + lean + 1)} ${top - 5}l.7-4.9M${n(x + lean + 2.4)} ${top - 3.6}l1.9-4M${n(x + lean + 2.4)} ${top - 0.6}l3.2-1.8`),
  ];
};

/** Singer, guitar and keys on a stage floor at y. */
const band = (x: number, y: number, size: number, gap: number): Shape[] => {
  const u = size / 10;
  return [
    ...person(x - gap, y, size * 0.96, K, "play", -1),
    fill(K, oval(x - gap - 0.4 * u, y - 5 * u, 1.7 * u, 1.2 * u, 16)),
    line(K, 0.5 * u, `M${n(x - gap - 1.6 * u)} ${n(y - 5.4 * u)}L${n(x - gap - 5 * u)} ${n(y - 6.9 * u)}`),
    ...person(x, y, size, K, "sing"),
    line(K, 0.36 * u, `M${n(x + 3 * u)} ${n(y)}V${n(y - 7 * u)}L${n(x + 1.7 * u)} ${n(y - 8.2 * u)}`),
    ...person(x + gap, y, size * 0.96, K, "stand"),
    line(K, 0.9 * u, `M${n(x + gap - 3 * u)} ${n(y - 5 * u)}H${n(x + gap + 3 * u)}`),
    line(K, 0.4 * u, `M${n(x + gap - 2.4 * u)} ${n(y)}L${n(x + gap + 2.4 * u)} ${n(y - 4.8 * u)}M${n(x + gap + 2.4 * u)} ${n(y)}L${n(x + gap - 2.4 * u)} ${n(y - 4.8 * u)}`),
  ];
};

const crowd = (y: number, r: number, count: number): string =>
  range(count, (i) => disc(((i + 0.3) * 100) / (count - 0.6), y - ((i * 7) % 3), r + ((i * 5) % 3) * 0.5)).join("");

const festStage: Motif = {
  ground: K,
  year: P,
  shapes: [
    fill(S, box(15, 36, 70, 44)),
    fill(P, poly(28, 38, 33, 38, 47, 76, 17, 76), poly(67, 38, 72, 38, 84, 76, 54, 76)),
    fill(F, poly(6, 37, 50, 19, 94, 37, 94, 41.6, 6, 41.6)),
    fill(G, poly(50, 19, 94, 37, 94, 41.6, 50, 41.6)),
    line(K, 0.8, "M14 41.6L23 34L32 41.6L41 28L50 41.6L59 28L68 41.6L77 34L86 41.6"),
    fill(F, box(9, 41.6, 6, 38), box(85, 41.6, 6, 38)),
    line(K, 0.8, "M9 44L15 50L9 56L15 62L9 68L15 74M85 44L91 50L85 56L91 62L85 68L91 74"),
    ...band(50, 76, 20, 19),
    fill(D, box(-2, 75.6, 104, 28)),
    fill(K, crowd(97, 7, 8)),
    ...arm(13, 38, -2),
    ...arm(31, 28, 2),
    ...arm(62, 40, 2),
    ...arm(75, 27, -2),
    ...arm(90, 39, 1),
  ],
};

const scallops = (y: number, w: number, h: number, shift: number): string =>
  `M${n(-2 - shift)} ${y}${`a${n(w / 2)} ${h} 0 0 1 ${w} 0`.repeat(Math.ceil((104 + shift) / w))}V104H-2Z`;

const ripples = (y: number, shift: number): string => range(6, (i) => `M${i * 19 - shift} ${y}q3-2.6 6 0t6 0`).join("");

const festSea: Motif = {
  ground: S,
  year: K,
  shapes: [
    fill(W, disc(22, 33, 10.4)),
    fill(F, box(-2, 44, 104, 60)),
    line(W, 1.6, "M13 50H31M17 54.6H27"),
    line(M, 1.5, ripples(61, 0), ripples(66, 6), ripples(71, 2)),
    fill(P, scallops(78, 12, 2.6, 2)),
    // The stage stands on the beach.
    fill(D, "M50 74V42C52 28 92 28 94 42V74Z"),
    fill(S, poly(60, 36, 66, 34, 76, 74, 54, 74), poly(78, 34, 84, 36, 92, 74, 72, 74)),
    fill(K, "M46 44C46 20 98 20 98 44L94 44C94 30 50 30 50 44Z"),
    fill(G, "M46 44C46 20 98 20 98 44H96.6C95 24 49 24 47.4 44Z"),
    fill(K, box(47, 43, 3, 32), box(94, 43, 3, 32), box(43, 73, 60, 6)),
    ...band(72, 73.4, 17, 13),
    fill(D, "M-2 82C14 77 30 84 48 81S84 78 104 82V104H-2Z"),
    ...[4, 14, 24, 34, 44, 54, 64, 74, 84, 94].flatMap((x, i) =>
      person(x, 97 + ((i * 2) % 5), 13, i % 4 === 3 ? G : K, i % 3 === 1 ? "cheer" : i % 3 === 2 ? "wave" : "stand", i % 2 ? 1 : -1),
    ),
  ],
};

const pine = (x: number, y: number, h: number): string => {
  const at = (dx: number, up: number) => `${n(x + dx * h)} ${n(y - up * h)}`;
  return (
    `M${at(0, 1)}L${at(0.19, 0.62)}L${at(0.1, 0.62)}L${at(0.27, 0.33)}L${at(0.14, 0.33)}L${at(0.34, 0)}` +
    `L${at(-0.34, 0)}L${at(-0.14, 0.33)}L${at(-0.27, 0.33)}L${at(-0.1, 0.62)}L${at(-0.19, 0.62)}Z`
  );
};

const festForest: Motif = {
  ground: F,
  year: K,
  shapes: [
    fill(P, disc(33, 24, 9)),
    fill(G, pine(24, 68, 34), pine(38, 68, 28), pine(50, 68, 22), pine(62, 68, 30), pine(76, 68, 40), pine(90, 68, 30), box(-2, 58, 104, 12)),
    fill(M, "M-2 66C20 61 60 66 102 62V104H-2Z"),
    fill(K, pine(10, 80, 66), box(8, 79, 4, 7), pine(93, 77, 46), box(91.4, 76, 3.2, 6)),
    fill(F, poly(36, 90, 66, 87, 76, 90, 60, 94), poly(76, 94, 98, 91, 104, 93, 90, 97)),
    fill(S, poly(20, 90, 41, 53, 55, 90)),
    fill(D, poly(41, 53, 67, 86, 55, 90)),
    fill(K, poly(32, 90, 41, 62, 47, 90)),
    line(K, 1, "M41 54L39 50M41 54L44 50.4"),
    fill(W, poly(58, 95, 73, 67, 82, 95)),
    fill(P, poly(73, 67, 92, 91, 82, 95)),
    fill(K, poly(66, 95, 73, 74, 77.4, 95)),
    line(K, 0.8, "M16 41C34 53 66 53 88 45"),
    fill(W, disc(24, 46.4, 1.7), disc(34.4, 50.4, 1.7), disc(46, 52, 1.7), disc(58, 52, 1.7), disc(69.4, 50.4, 1.7), disc(80, 48, 1.7)),
  ],
};

const festCity: Motif = {
  ground: S,
  year: K,
  shapes: [
    fill(D, box(24, 34, 14, 60), box(60, 26, 12, 60), box(44, 46, 12, 40)),
    fill(G, poly(24, 14, 29, 20, 29, 102, 24, 102), poly(72, 30, 76, 26, 76, 102, 72, 102)),
    fill(K, box(-2, 14, 26, 90), box(76, 26, 28, 78)),
    fill(P, windows(2.6, 20, 4, 5.4, 6.6, "0110100110100110001101100110100101011010"), windows(80, 32, 4, 5.2, 6.6, "10010110011010010110100101101001")),
    fill(W, box(33, 56, 34, 24)),
    fill(S, poly(40, 57, 44, 57, 52, 80, 34, 80), poly(56, 57, 60, 57, 66, 80, 48, 80)),
    fill(K, poly(28, 56, 50, 47, 72, 56, 72, 59.6, 28, 59.6)),
    fill(G, poly(28, 56, 50, 47, 50, 59.6, 28, 59.6)),
    fill(K, box(30, 59, 3, 22), box(67, 59, 3, 22), box(27, 79.6, 46, 6)),
    ...band(50, 80, 15, 10.6),
    fill(D, box(-2, 85.4, 104, 18)),
    line(K, 0.8, "M24 30C38 42 60 42 76 34"),
    fill(W, disc(31, 35, 1.6), disc(39.6, 38, 1.6), disc(49, 39.2, 1.6), disc(58.6, 38.6, 1.6), disc(68, 36.6, 1.6)),
    fill(K, crowd(98, 6.4, 9)),
    ...arm(26, 24, 1),
    ...arm(70, 26, -1),
  ],
};

/**
 * A street letter box as they stand in Taiwan: a wide box with a shallow arch, two slots and one
 * stout pole, which is bent a little above the ground. Everything above the bend leans.
 */
/** A mail slot: metal frame, flap and the dark gap below it. */
const slot = (x: number, y: number): Shape[] => [
  fill(W, box(x, y, 12, 6.6, 0.7)),
  fill(F, box(x + 1.1, y + 1.1, 9.8, 2.4)),
  fill(K, box(x + 1.1, y + 3.5, 9.8, 2)),
];

/**
 * A street letter box the way a typhoon left a famous pair in Taipei: the pole leans on its bolted plate,
 * the box leans further. `x` is the middle of the plate.
 */
const letterbox = (x: number, pole: number, lean: number, front: string, side: string, mail: Shape[] = []): Shape[] => {
  const bend = (pole * Math.PI) / 180;
  const [cx, cy] = [x + 27 * Math.sin(bend), 88 - 27 * Math.cos(bend)];
  const [left, top] = [cx - 17, cy - 38];
  return [
    fill(side, poly(x - 11.6, 91.4, x + 9.4, 91.4, x + 12, 87.6, x + 12, 89, x + 9.4, 93, x - 11.6, 93)),
    fill(front, poly(x - 11.6, 91.4, x - 8, 86.4, x + 12, 87.2, x + 9.4, 91.4)),
    fill(side, disc(x - 8.4, 90, 0.8), disc(x + 7.6, 90, 0.8)),
    turned(pole, x, 88, fill(side, box(x - 3.9, 58, 7.8, 31.4)), fill(front, box(x - 3.9, 58, 2.6, 31.2))),
    turned(
      lean,
      cx,
      cy,
      fill(side, `M${n(left + 4)} ${n(top + 3)}Q${n(cx + 4)} ${n(top - 7.4)} ${n(left + 34)} ${n(top + 2.4)}V${n(cy)}L${n(left + 30)} ${n(cy + 1.6)}Z`),
      fill(front, `M${n(left)} ${n(top + 4.4)}Q${n(cx - 2)} ${n(top - 3.6)} ${n(left + 30)} ${n(top + 4.4)}V${n(cy + 1.6)}H${n(left)}Z`),
      ...slot(left + 2.4, top + 7),
      ...slot(left + 15.6, top + 7),
      ...mail,
      fill(W, disc(left + 15, top + 18, 2.9)),
      fill(side, box(left + 13.8, top + 16.8, 2.4, 2.4, 0.3)),
      line(side, 1, `M${n(left + 2)} ${n(top + 23.6)}H${n(left + 28)}`),
      fill(W, box(left + 9.6, top + 27.6, 10.8, 6.6, 0.5)),
      line(F, 0.7, `M${n(left + 11.4)} ${n(top + 29.8)}H${n(left + 18.6)}M${n(left + 11.4)} ${n(top + 31.8)}H${n(left + 16)}`),
    ),
  ];
};

const postbox: Motif = {
  ground: M,
  year: K,
  shapes: [
    fill(F, box(-2, 76, 104, 28)),
    fill(G, poly(44, 90, 50, 88, 66, 85.4, 76, 82, 61, 81), poly(86, 91, 93, 88.4, 106, 86.4, 106, 80, 95, 82)),
    ...letterbox(76.5, -5, -11, S, D, [
      turned(-15, 62.5, 30, fill(W, box(57.9, 15.4, 10.4, 15.6)), line(M, 0.8, "M57.9 15.4L63.1 21L68.3 15.4")),
      fill(K, box(57.6, 33.5, 9.8, 2)),
      fill(W, box(56.5, 31.4, 12, 2.2)),
    ]),
    ...letterbox(40, -11, -23, G, K),
  ],
};

/** A royal palm: a bare pale trunk, a little swollen, a slim shaft and a compact crown of drooping fronds. */
const royalPalm = (x: number, y: number, h: number): Shape[] => {
  const top = y - h;
  const w = h * 0.03;
  const r = h * 0.2;
  const trunk = (from: number, to: number) => {
    const edge = (side: number, up: number) => `${n(x + side * w)} ${n(y - h * up)}`;
    return (
      `M${edge(from, 0)}C${edge(from * 1.7, 0.3)} ${edge(from * 1.1, 0.6)} ${edge(from * 0.72, 0.82)}` +
      `L${edge(to * 0.72, 0.82)}C${edge(to * 1.1, 0.6)} ${edge(to * 1.7, 0.3)} ${edge(to, 0)}Z`
    );
  };
  const at = (dx: number, dy: number) => `${n(x + dx * r)} ${n(top + dy * r)}`;
  const frond = (ex: number, ey: number, ux: number, uy: number, lx: number, ly: number) =>
    `M${at(0, 0.1)}Q${at(ux, uy)} ${at(ex, ey)}Q${at(lx, ly)} ${at(0, 0.1)}Z`;
  const half = (m: 1 | -1) =>
    frond(1.02 * m, 0.74, 0.92 * m, -0.5, 0.5 * m, 0.02) +
    frond(1.16 * m, 0.08, 0.66 * m, -0.86, 0.5 * m, -0.2) +
    frond(0.8 * m, -0.66, 0.24 * m, -0.94, 0.38 * m, -0.34) +
    frond(0.56 * m, 0.98, 0.72 * m, 0.02, 0.18 * m, 0.3);
  return [
    fill(M, trunk(-1, 1)),
    fill(F, trunk(0.25, 1)),
    fill(G, `M${n(x - w * 0.72)} ${n(y - h * 0.82)}L${n(x - w * 0.42)} ${n(top)}H${n(x + w * 0.42)}L${n(x + w * 0.72)} ${n(y - h * 0.82)}Z`),
    // Mirrored paths run the other way round and would cut holes into each other.
    fill(K, half(1)),
    fill(K, half(-1)),
    fill(K, frond(0.12, -1.04, -0.2, -0.6, 0.26, -0.44), disc(x, top, r * 0.15)),
  ];
};

/** Somebody riding to the right with a bag on their back; the wheels stand on y. */
const cyclist = (x: number, y: number): Shape[] => [
  line(K, 1.1, disc(x - 6.4, y - 4.2, 4.1), disc(x + 6.8, y - 4.2, 4.1)),
  line(K, 1.1, `M${x - 6.4} ${y - 4.2}L${x - 2.8} ${y - 10}L${x + 4.6} ${y - 10}L${x + 6.8} ${y - 4.2}M${x - 2.8} ${y - 10}L${x} ${y - 4}L${x + 4.6} ${y - 10}V${y - 12.4}H${x + 6.2}`),
  line(K, 2.2, `M${x - 2.4} ${y - 12}L${x + 2.2} ${y - 8.4}L${x + 0.8} ${y - 3.8}`),
  line(W, 3.4, `M${x - 2} ${y - 13}L${x + 1.2} ${y - 18}`),
  line(W, 1.4, `M${x + 1.4} ${y - 17.6}L${x + 5.4} ${y - 12.8}`),
  fill(D, `M${n(x - 6)} ${y - 14.4}L${n(x - 2.6)} ${n(y - 19.6)}Q${n(x - 1.4)} ${n(y - 20.6)} ${n(x - 0.4)} ${n(y - 19.4)}L${n(x - 2.8)} ${n(y - 13.4)}Q${n(x - 4.8)} ${n(y - 12.4)} ${n(x - 6)} ${y - 14.4}Z`),
  fill(K, disc(x + 2.6, y - 21.6, 2.4)),
];

const campus: Motif = {
  ground: S,
  year: K,
  shapes: [
    // Round trees stand behind the palms.
    fill(
      G,
      "M-2 80V47C1 43 7 44 9 48C13 45 19 47 20 52C25 51 29 54 30 58C34 57 37 60 38 64V80Z",
      "M102 82V50C98 47 93 48 91 52C87 50 82 52 81 56C77 55 73 57 72 61C69 61 67 63 67 66V82Z",
    ),
    // The brick main building at the far end: a gable with one great window, arches, a tower to one side.
    fill(D, box(33, 57.6, 40, 11), box(35.4, 45, 5.4, 14), "M43.6 68V51.4L53 46.4L62.4 51.4V68Z"),
    fill(W, box(34.8, 44, 6.6, 1.6), "M45.4 63V52.6L53 48.4L60.6 52.6V63Z"),
    fill(K, "M49 63V57A4 4 0 0 1 57 57V63Z", box(37.2, 47, 1.8, 3.4)),
    line(W, 0.6, "M53 53V63M49 58.6H57"),
    fill(K, ...[36.4, 41, 46.2, 51.2, 56.2, 61.6, 66.2].map((x) => `M${x} 68.6V66A1.7 1.7 0 0 1 ${n(x + 3.4)} 66V68.6Z`)),
    fill(D, box(-2, 68.4, 104, 36)),
    fill(M, poly(49, 68.4, 57, 68.4, 104, 104, 2, 104)),
    fill(F, poly(9, 91.4, 14, 90.6, 86, 101, 78, 104, 70, 104), poly(28.4, 80.4, 30.6, 80, 74, 86, 70, 88), poly(38.6, 74.4, 40, 74.2, 62, 76.8, 60, 77.6)),
    fill(W, poly(52.8, 70, 53.4, 70, 53.6, 72.4, 52.8, 72.4), poly(52.6, 75, 53.8, 75, 54, 78.4, 52.4, 78.4)),
    ...royalPalm(66, 73, 22),
    ...royalPalm(40.2, 74.2, 25),
    ...royalPalm(76, 79, 38),
    ...royalPalm(29.4, 80.4, 44),
    ...royalPalm(91.4, 88, 60),
    ...royalPalm(10.6, 91.4, 76),
    ...cyclist(53, 98),
  ],
};

const street: Motif = {
  ground: K,
  year: P,
  shapes: [
    fill(G, box(-2, 76, 104, 28)),
    fill(D, poly(27, 15, 41, 15, 101, 84, 10, 84)),
    fill(S, oval(54, 85.4, 46, 9.6)),
    // The joints of the paving run towards the horizon.
    line(K, 0.5, "M-2 80.6H102M-2 87H102M-2 95.4H102M8 76L-6 102M26 76L18 102M44 76L42 102M62 76L66 102M80 76L90 102M98 76L114 102"),
    line(F, 2.6, "M7 94V22C7 12.4 14 9 32 9"),
    fill(F, box(3.4, 91, 7.2, 4.6, 1), "M25 14.4C25 9.4 29 7.4 34 7.4S43 9.4 43 14.4Z"),
    fill(W, "M27.6 14.4H40.4Q39 18.2 34 18.2T27.6 14.4Z"),
    // A small amplifier that runs on batteries, and its lead.
    line(K, 1.1, "M40 66C36 80 62 94 82 81"),
    fill(D, box(79, 63.4, 18, 18.6, 1.6)),
    fill(K, box(80.6, 68.6, 14.8, 11.8, 0.8)),
    line(G, 0.7, "M80.6 71.6H95.4M80.6 74.6H95.4M80.6 77.6H95.4M84.4 68.6V80.4M88 68.6V80.4M91.8 68.6V80.4"),
    line(K, 1.4, "M85 63.4V61.8H91V63.4"),
    fill(W, disc(82.4, 66, 0.9), disc(85.6, 66, 0.9), disc(88.8, 66, 0.9)),
    // The player, in a bucket hat, at the microphone.
    fill(G, "M39.4 62H57.4L57.6 85H51.4L49 71.4L46.4 85H40.2Z"),
    fill(K, "M38.2 87.4Q38.6 84.4 42.2 84.6H46.6V87.4ZM51.2 87.4V84.6H55.6Q59.2 84.6 59.6 87.4Z"),
    fill(S, box(46.2, 40, 4.4, 6)),
    fill(K, "M39 49.4C40.2 45.6 43.6 44.8 48.4 44.8S56.8 45.6 58 49.4L59 66.4H38.4Z"),
    fill(S, disc(48.4, 37.6, 4.7)),
    fill(K, "M40.2 37.4Q48.4 33.4 56.6 37.4L53.6 32Q52.6 29.8 48.4 29.8T43.2 32Z"),
    turned(
      -15,
      47,
      61,
      fill(P, "M34.6 61C34.6 55 40.6 52.8 45.6 55.2C47.8 56.2 49.4 57 51.4 56.2C54.6 55 58.6 56.2 58.6 61S54.6 67 51.4 65.8C49.4 65 47.8 65.8 45.6 66.8C40.6 69.2 34.6 67 34.6 61Z"),
      fill(K, disc(48.8, 61, 2.1)),
      line(D, 1.2, "M41.4 58.6V63.4"),
      line(G, 2.4, "M57 61H76"),
      fill(P, box(75.4, 58.8, 6, 4.4, 0.9)),
    ),
    line(K, 4.2, "M56.4 50L64.4 62.6L67 57.6M40.4 50L33.4 58.6L43 62.6"),
    fill(S, disc(67.2, 56.4, 1.9), disc(44.4, 62.8, 1.9)),
    line(K, 1.2, "M27.6 88V58L41.4 42.6M23 88.6L27.6 84.4L32.4 88.6"),
    fill(K, oval(42.6, 41.4, 2.5, 1.7, -48)),
    // A box for tips, and the open case.
    fill(D, box(65, 84.4, 12, 13)),
    fill(W, poly(65, 84.4, 67.6, 81.6, 79.6, 81.6, 77, 84.4)),
    fill(G, poly(77, 84.4, 79.6, 81.6, 79.6, 94.4, 77, 97.4)),
    fill(K, poly(69, 83.6, 69.9, 82.5, 75.6, 82.5, 74.7, 83.6)),
    fill(K, "M13.6 92.4C10.6 89 14.6 85.2 20 87C23 88 24.6 88 27.4 87.4L54 91.4V96L27 98.6C24 98 22 98.4 19.6 99.4C14 101.6 10 97.4 13.6 92.4Z"),
    fill(D, "M16.4 93C14.6 90.6 17 88.6 20.4 89.8C23 90.8 25 90.6 27.6 90L51 93.2V94.4L27.4 96.2C24.6 95.6 22.4 96 20 97C16.4 98.4 14.4 96 16.4 93Z"),
    fill(W, disc(21.6, 93, 1), disc(25.6, 92.4, 1), disc(24, 95, 1), disc(30.6, 93.8, 1)),
  ],
};

/** A parked scooter that faces left, wheels on y. */
const scooter = (x: number, y: number): Shape[] => [
  fill(K, disc(x + 4.6, y - 4.4, 4.4), disc(x + 25.4, y - 4.4, 4.4)),
  fill(F, disc(x + 4.6, y - 4.4, 1.7), disc(x + 25.4, y - 4.4, 1.7)),
  fill(W, `M${x + 3} ${y - 8.6}Q${x + 6} ${y - 11} ${x + 8} ${y - 9}L${n(x + 9.6)} ${y - 5}H${x + 17}Q${x + 17} ${y - 14} ${x + 30} ${y - 13}L${x + 31} ${n(y - 9.6)}Q${x + 26} ${n(y - 10.6)} ${x + 22} ${y - 7}L${n(x + 20.4)} ${y - 3}H${n(x + 8.6)}Q${n(x + 6.6)} ${y - 3} ${n(x + 6.4)} ${n(y - 5.4)}L${n(x + 8.6)} ${y - 20}L${n(x + 11.4)} ${n(y - 19.6)}L${n(x + 10.6)} ${y - 8}Z`),
  fill(K, `M${n(x + 16.4)} ${n(y - 14.4)}Q${x + 23} ${n(y - 16.6)} ${n(x + 30.6)} ${n(y - 14.6)}L${x + 30} ${n(y - 12.6)}H${x + 17}Z`),
  line(K, 1.5, `M${n(x + 9.6)} ${n(y - 19.6)}L${x + 9} ${y - 22}M${n(x + 6.6)} ${n(y - 22.2)}H${x + 13}`),
  fill(K, disc(x + 13.4, y - 24.6, 1.5)),
  fill(D, box(x + 6.6, y - 18.6, 2.6, 2.6, 1)),
];

const shop: Motif = {
  ground: F,
  year: K,
  shapes: [
    // The storey above the arcade, with barred windows.
    fill(K, box(20, -2, 19, 19), box(44, -2, 19, 19)),
    fill(G, box(20, -2, 19, 7), box(44, -2, 19, 7)),
    line(P, 1, "M20 11H39M20 5H39M24.8 -2V17M29.5 -2V17M34.2 -2V17M44 11H63M44 5H63M48.8 -2V17M53.5 -2V17M58.2 -2V17M19 17.4H40M43 17.4H64"),
    fill(M, box(-2, 24, 104, 6)),
    fill(K, box(-2, 30, 104, 60)),
    // The shop stands back in the shade; inside, a guitar evening for a handful of people.
    fill(S, box(22, 46, 37, 32)),
    fill(P, poly(33, 46, 38, 46, 50, 78, 22, 78, 22, 74)),
    line(K, 0.7, "M35.6 46V50"),
    fill(W, disc(35.6, 51.6, 2)),
    line(K, 1.4, "M30 78L31.4 71H37L38.4 78"),
    ...person(34, 80, 21, K, "play", -1),
    fill(K, oval(33.4, 69, 3.8, 2.7, 16)),
    line(K, 1.1, "M30.2 68.2L23.6 65"),
    fill(G, disc(46.4, 70.2, 2.8), "M41.6 78Q41.6 73.6 46.4 73.6T51.2 78Z", disc(55, 71.4, 2.8), "M50.4 78Q50.4 74.8 55 74.8H59V78Z"),
    fill(G, box(22, 79, 37, 9)),
    fill(D, box(63, 46, 17, 42)),
    fill(S, box(65.6, 49, 11.8, 22)),
    fill(P, poly(65.6, 49, 72, 49, 65.6, 62)),
    fill(M, box(-2, 88, 104, 6)),
    fill(G, box(-2, 94, 104, 10)),
    // Tiled pillars carry the storey above.
    ...[4, 85].flatMap((x) => [
      fill(P, box(x, 30, 11, 60)),
      fill(M, box(x + 7.4, 30, 3.6, 60)),
      fill(F, box(x, 30, 11, 17)),
      fill(D, box(x, 70, 11, 20)),
      line(F, 0.5, `M${x} 49H${x + 11}M${x} 56H${x + 11}M${x} 63H${x + 11}M${x + 5.5} 49V56M${x + 3} 56V63M${x + 8} 56V63M${x + 5.5} 63V70`),
    ]),
    ...range(10, (i) => {
      const [left, right] = [1 + i * 9.8, 1 + (i + 1) * 9.8];
      const [low, high] = [-3 + i * 10.6, -3 + (i + 1) * 10.6];
      return fill(i % 2 ? W : D, `M${n(left)} 29H${n(right)}L${n(high)} 41V43A5.3 3 0 0 1 ${n(low)} 43V41Z`);
    }),
    // A sign that sticks out over the pavement: a record.
    fill(D, box(13, 1, 2.6, 25)),
    fill(S, box(3, 1, 10, 25)),
    fill(K, disc(8, 8, 3.7)),
    fill(S, disc(8, 8, 1.2)),
    line(D, 1, "M5.4 15.6H10.6M5.4 19H10.6M5.4 22.4H8.6"),
    ...scooter(54, 99),
  ],
};

const boba: Motif = {
  ground: K,
  year: P,
  shapes: [
    // Stalls and bulbs of a night market.
    fill(G, box(-2, 58, 27, 34), box(77, 54, 27, 38)),
    fill(S, box(0, 62, 23, 12), box(79, 58, 23, 12)),
    fill(K, disc(8, 69.6, 2.4), "M3.8 74Q3.8 72 8 72T12.2 74Z", disc(91, 65.6, 2.4), "M86.8 70Q86.8 68 91 68T95.2 70Z"),
    ...range(4, (i) =>
      fill(
        i % 2 ? W : D,
        `M${-4 + i * 8} 49H${4 + i * 8}V57A4 2.6 0 0 1 ${-4 + i * 8} 57Z`,
        `M${74 + i * 8} 45H${82 + i * 8}V53A4 2.6 0 0 1 ${74 + i * 8} 53Z`,
      ),
    ),
    line(F, 0.8, "M-2 20C12 31 30 31 42 22M64 20C76 31 90 33 102 27"),
    fill(S, disc(5, 25.6, 2.3), disc(16, 29.2, 2.3), disc(28, 28.4, 2.3), disc(73, 27, 2.3), disc(84, 30.6, 2.3), disc(95, 30, 2.3)),
    fill(D, box(-2, 90, 104, 14)),
    fill(G, oval(60, 94.4, 24, 3.4)),
    // The cup: milk tea, ice, pearls at the bottom.
    fill(M, "M27 29H73L66.4 91Q66 95 62 95H38Q34 95 33.6 91Z"),
    fill(S, "M27.9 37H72.1L66.4 91Q66 95 62 95H38Q34 95 33.6 91Z"),
    fill(P, "M27.9 37H72.1L70.4 53C66 60 60 51 54 57S42 63 37 55S31 53 29.6 53Z"),
    fill(D, "M61 51C64.6 55 67.4 57 70.4 53L66.4 91Q66 95 62 95H55.6C60.6 82 62 66 61 51Z"),
    // The fat straw goes through the film.
    turned(9, 56, 29, fill(M, box(51.4, 34, 8.8, 46)), fill(F, box(57, 34, 3.2, 46))),
    turned(-13, 40, 45, fill(W, box(33.4, 39.6, 11.4, 11.4, 2)), fill(F, box(40.6, 39.6, 4.2, 11.4, 1.8))),
    turned(15, 64, 49, fill(W, box(59.6, 44, 9.2, 9.6, 1.8)), fill(F, box(65.4, 44, 3.4, 9.6, 1.6))),
    fill(
      K,
      ...[[38.6, 90.8], [45.8, 91.2], [53, 91.2], [60.4, 90.8], [42, 84.6], [49.4, 85], [56.8, 84.8], [63, 84], [37.2, 78.4], [45.2, 78.6], [53, 78.4], [60.6, 78], [40.8, 72.2], [57, 71.8]].map(([x, y]) => disc(x!, y!, 3.4)),
    ),
    line(W, 2, "M32.6 38L35.6 67"),
    // A flat film seals the cup.
    fill(W, oval(50, 28.6, 24.4, 4.8)),
    fill(S, oval(50, 28.2, 21.6, 3.7)),
    fill(W, oval(35.6, 27.4, 1.9, 0.7), oval(41, 30, 1.9, 0.7), oval(43.4, 26.2, 1.9, 0.7), oval(66.4, 27.8, 1.9, 0.7)),
    fill(D, oval(56, 28.6, 6.4, 1.9)),
    turned(9, 56, 29, fill(W, poly(51.4, -4, 60.2, -4, 60.2, 28.6, 51.4, 28.2)), fill(M, box(57, -4, 3.2, 32.6))),
  ],
};

export const motifs = {
  mic,
  envelope,
  spectacles,
  lemon,
  glass,
  skyline,
  road,
  lips,
  cloud,
  chairs,
  crossing,
  blocks,
  mirrorball,
  car,
  rabbit,
  paixiao,
  "fest-stage": festStage,
  "fest-sea": festSea,
  "fest-forest": festForest,
  "fest-city": festCity,
  postbox,
  campus,
  street,
  shop,
  boba,
} as const satisfies Record<string, Motif>;

export type MotifId = keyof typeof motifs;

export function motifById(id: string): Motif {
  return Object.hasOwn(motifs, id) ? motifs[id as MotifId] : motifs.envelope;
}
