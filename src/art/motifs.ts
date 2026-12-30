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

/** Floors of a block of flats, two wide panes on each, some of them dark, with a rail in front. */
const flats = (x: number, y: number, floors: number, lit: string): Shape[] => {
  const panes = (on: string) =>
    range(floors * 2, (i) => (lit[i % lit.length] === on ? box(x + (i % 2) * 7.4, y + Math.floor(i / 2) * 6.4, 5.4, 2.8) : "")).join("");
  return [
    fill(P, panes("1")),
    fill(G, panes("0")),
    line(G, 0.5, ...range(floors, (i) => `M${n(x - 0.6)} ${n(y + 3.9 + i * 6.4)}H${n(x + 13.4)}`)),
  ];
};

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
    // Hills all around the town.
    fill(D, "M-2 63C5 56 13 54 21 57C29 49 40 47 50 52C58 45 68 44 78 49C88 45 96 47 102 51V104H-2Z"),
    fill(G, poly(2, 66, 7, 62, 7, 102, 2, 102), poly(28, 40, 33, 36, 33, 102, 28, 102), poly(52, 60, 57, 56, 57, 102, 52, 102), poly(80, 43, 85, 39, 85, 102, 80, 102)),
    fill(K, box(7, 62, 18, 40), box(33, 36, 17, 66), box(57, 56, 17, 46), box(85, 39, 17, 63)),
    // On the roofs: a stair head with an old aerial, steel tanks and a shed of corrugated iron.
    fill(K, box(33, 31.6, 6.4, 5)),
    line(K, 0.7, "M35.4 32V22.4M32 23.4H38.8M32.8 25H38M33.6 26.6H37.2"),
    ...tank(40, 36),
    ...tank(45, 36),
    fill(G, box(59, 51.6, 8, 4.6)),
    fill(P, poly(57.6, 52.6, 68, 49.4, 68, 50.8, 57.6, 54)),
    ...tank(68.6, 56),
    // Two on a roof, looking at the moon.
    fill(K, "M10.6 62.4V58.4Q10.6 56 12.8 56T15 58.4V62.4Z", disc(12.9, 54.1, 1.9), "M15.6 62.4V58.8Q15.6 56.6 17.6 56.6T19.6 58.8V62.4Z", disc(17, 54.8, 1.8)),
    ...flats(9.6, 66, 6, "1011010110"),
    ...flats(35.2, 41.4, 10, "0110111001"),
    ...flats(59.2, 60.4, 7, "1010110111"),
    ...flats(87.4, 43.6, 10, "1101011011"),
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

/** An arrow painted in a lane, slim and with barbs swept back a little: heights of its tip, its neck and its tail. */
const laneArrow = (side: 1 | -1, tip: number, neck: number, tail: number): string => {
  const at = (out: number, y: number) => [50 + side * halfRoad(y) * (0.54 + out * 0.3), y];
  const barb = neck + (neck - tip) * 0.05;
  return poly(...at(0, tip), ...at(0.62, barb), ...at(0.14, neck), ...at(0.14, tail), ...at(-0.14, tail), ...at(-0.14, neck), ...at(-0.62, barb));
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
    fill(P, laneArrow(1, 68, 81, 97), laneArrow(-1, 97, 79, 70)),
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
    line(W, 1.2, "M8 91.6q2-2.4 4 0t4 0 4 0"),
    line(K, 1.2, "M50 93q2-2.4 4 0t4 0"),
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
    fill(K, oval(63, 89, 28, 6.7)),
    fill(G, "M35.6 87.6A28 6.7 0 0 1 90.4 87.6A31 5.3 0 0 0 35.6 87.6Z"),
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

/** The braces of a lattice beam: up and down between two heights, `count` times. */
const braces = (x: number, w: number, top: number, bottom: number, count: number): string =>
  `M${x} ${bottom}${range(count, (i) => `L${n(x + ((i + 0.5) * w) / count)} ${top}L${n(x + ((i + 1) * w) / count)} ${bottom}`).join("")}`;

/** A column of loudspeakers, as it hangs from the roof of a stage. */
const speakers = (x: number): Shape[] => [
  fill(K, box(x, 35, 4.6, 15, 0.6)),
  line(G, 0.5, ...range(4, (i) => `M${x} ${38 + i * 3}H${n(x + 4.6)}`)),
];

const festStage: Motif = {
  ground: K,
  year: P,
  shapes: [
    fill(S, box(12, 30, 76, 48)),
    fill(P, poly(28, 34, 33, 34, 47, 76, 17, 76), poly(67, 34, 72, 34, 84, 76, 54, 76)),
    // A flat roof beam on two towers, all of it scaffolding.
    fill(F, box(4, 25, 92, 9), box(5, 34, 7, 44), box(88, 34, 7, 44)),
    line(K, 0.8, braces(4, 92, 25, 34, 12), "M5 34L12 41L5 48L12 55L5 62L12 69L5 76M88 34L95 41L88 48L95 55L88 62L95 69L88 76"),
    fill(G, box(4, 24, 92, 1.6), box(4, 33.4, 92, 1.4)),
    fill(K, poly(28.4, 34, 32.6, 34, 34, 37.4, 27, 37.4), poly(67.4, 34, 71.6, 34, 73, 37.4, 66, 37.4)),
    ...speakers(13.6),
    ...speakers(81.8),
    ...band(50, 76, 20, 17),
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
    fill(W, disc(29, 33, 9.6)),
    fill(F, box(-2, 44, 104, 60)),
    // The coast is steep nearly everywhere.
    fill(G, "M-2 44.2V35.6C2 33.4 5 34.6 8 37.4C11 39.4 14 39.8 17 42L21 44.2Z"),
    line(W, 1.6, "M21 49.4H37M25 53.6H33"),
    line(M, 1.5, ripples(60, 0), ripples(65, 6), ripples(70, 2)),
    fill(P, scallops(77, 12, 2.6, 2)),
    // The stage stands on the beach.
    fill(D, "M50 72V42C52 28 92 28 94 42V72Z"),
    fill(S, poly(60, 36, 66, 34, 76, 72, 54, 72), poly(78, 34, 84, 36, 92, 72, 72, 72)),
    fill(K, "M46 44C46 20 98 20 98 44L94 44C94 30 50 30 50 44Z"),
    fill(G, "M46 44C46 20 98 20 98 44H96.6C95 24 49 24 47.4 44Z"),
    fill(K, box(47, 43, 3, 30), box(94, 43, 3, 30), box(43, 71, 60, 6)),
    ...band(72, 71.4, 17, 13),
    fill(D, "M-2 80C14 76 30 82 48 79S84 76.6 104 80V104H-2Z"),
    // We stand behind the others, so they are larger than the band.
    ...([[5, "cheer", K], [19, "wave", G], [33, "cheer", K], [47, "stand", K], [61, "wave", G], [75, "cheer", K], [90, "wave", K]] as const).flatMap(
      ([x, pose, tone], i) => person(x, 112 + ((i * 3) % 4), 27, tone, pose, i % 2 ? 1 : -1),
    ),
  ],
};

/** A bald cypress on y: a slim crown of tufts, rust red in December, over a bare trunk with a flared foot. */
const cypress = (x: number, y: number, h: number, tone: Tone, bark: Tone): Shape[] => {
  const at = (dx: number, up: number) => `${n(x + dx * h)} ${n(y - up * h)}`;
  // Heights and half widths of the tufts, from the top down.
  const tufts = [[0.93, 0.03], [0.86, 0.058], [0.79, 0.086], [0.72, 0.112], [0.65, 0.134], [0.58, 0.152], [0.51, 0.164], [0.44, 0.17], [0.37, 0.164], [0.31, 0.142]] as const;
  const half = (side: 1 | -1) =>
    `M${at(0, 1)}${tufts.map(([up, w]) => `Q${at(side * (w + 0.03), up - 0.004)} ${at(side * w * 0.98, up - 0.03)}L${at(side * (w - 0.012), up - 0.036)}`).join("")}L${at(0, 0.3)}Z`;
  return [
    fill(bark, `M${at(-0.055, 0)}Q${at(-0.02, 0.05)} ${at(-0.017, 0.34)}H${n(x + 0.017 * h)}Q${at(0.02, 0.05)} ${at(0.055, 0)}Z`),
    fill(tone, half(1)),
    fill(tone, half(-1)),
    // Closes the seam between the halves.
    line(tone, h * 0.02, `M${at(0, 0.96)}L${at(0, 0.31)}`),
    line(bark, h * 0.012, `M${at(0, 0.3)}L${at(0, 0.72)}M${at(0, 0.4)}L${at(0.09, 0.47)}M${at(0, 0.46)}L${at(-0.09, 0.53)}M${at(0, 0.56)}L${at(0.07, 0.62)}`),
  ];
};

/** A bell tent on y: a cone on a low wall, held by guy ropes. */
const bellTent = (x: number, y: number, w: number, h: number, light: Tone, shade: Tone): Shape[] => {
  const r = w / 2;
  const at = (dx: number, up: number) => `${n(x + dx * r)} ${n(y - up * h)}`;
  return [
    line(G, 0.5, `M${at(-1, 0.2)}L${at(-1.34, 0)}M${at(1, 0.2)}L${at(1.34, 0)}`),
    fill(light, `M${at(0, 1)}Q${at(-0.42, 0.5)} ${at(-1, 0.2)}L${at(-0.95, 0)}L${at(0.95, 0)}L${at(1, 0.2)}Q${at(0.42, 0.5)} ${at(0, 1)}Z`),
    fill(shade, `M${at(0, 1)}Q${at(0.42, 0.5)} ${at(1, 0.2)}L${at(0.95, 0)}L${at(0.42, 0)}Q${at(0.3, 0.5)} ${at(0, 1)}Z`),
    fill(K, `M${at(0, 0.66)}L${at(0.26, 0)}L${at(-0.26, 0)}Z`),
  ];
};

const festForest: Motif = {
  ground: F,
  year: K,
  shapes: [
    fill(P, disc(33, 20, 9)),
    fill(G, box(-2, 60, 104, 8)),
    ...[24, 27, 30, 27, 29, 26, 29, 31, 28, 30, 26].flatMap((h, i) => cypress(2 + i * 10, 66, h, G, G)),
    fill(M, "M-2 65C20 61 60 66 102 62V104H-2Z"),
    ...cypress(9, 86, 76, D, K),
    ...cypress(93, 80, 54, D, K),
    fill(F, poly(38, 91, 74, 87.4, 82, 91, 60, 94.6), poly(74, 93.6, 98, 90.2, 104, 92.6, 90, 96.6)),
    ...bellTent(41, 91, 34, 33, S, D),
    ...bellTent(73, 93.6, 26, 25, W, M),
    line(K, 0.8, "M12 44C34 55 66 55 90 48"),
    fill(W, disc(22, 48.2, 1.7), disc(33, 51, 1.7), disc(45, 52.4, 1.7), disc(57, 52.4, 1.7), disc(68.6, 51.2, 1.7), disc(80, 49.6, 1.7)),
  ],
};

const festCity: Motif = {
  ground: S,
  year: K,
  shapes: [
    fill(D, box(30, 40, 12, 50), box(44, 48, 14, 40), box(60, 34, 11, 54)),
    // An old winery that became a park for the arts: its chimney and its hall.
    fill(G, poly(27.6, 90, 29, 9, 33, 9, 34.4, 90)),
    fill(K, box(28.4, 8, 5.2, 2.4), "M-2 104V44H1L11.6 35.4L22.4 44H25.6V104Z"),
    fill(P, disc(11.8, 43.4, 1.9), ...[50, 61, 72].flatMap((y) => [2.4, 10, 17.6].map((x) => box(x, y, 4, 6.6)))),
    line(K, 0.5, ...[50, 61, 72].flatMap((y) => [2.4, 10, 17.6].map((x) => `M${x + 2} ${y}V${n(y + 6.6)}M${x} ${n(y + 2.6)}H${x + 4}`))),
    // Flats on the other side.
    fill(G, poly(74, 34, 78, 30, 78, 102, 74, 102)),
    fill(K, box(78, 30, 26, 74)),
    ...tank(82, 30),
    ...tank(87.4, 30),
    fill(P, ...range(6, (i) => box(81.4, 35 + i * 8, 6.4, 3.8) + box(91, 35 + i * 8, 6.4, 3.8))),
    line(F, 0.7, ...range(6, (i) => `M80.4 ${n(40.6 + i * 8)}H88.8M90 ${n(40.6 + i * 8)}H98.4`)),
    ...shopSign(70.6, 38, 5.4, 24, W, D),
    fill(W, box(33, 57, 34, 24)),
    fill(S, poly(40, 57, 44, 57, 52, 81, 34, 81), poly(56, 57, 60, 57, 66, 81, 48, 81)),
    fill(K, box(28, 52, 44, 5.4)),
    line(F, 0.6, braces(29, 42, 52.6, 57, 6)),
    fill(K, box(30, 57, 3, 24), box(67, 57, 3, 24), box(27, 80, 46, 6)),
    ...band(50, 80.4, 15, 10.6),
    fill(D, box(-2, 85.4, 104, 18)),
    line(K, 0.8, "M33 24C42 38 62 40 78 33"),
    fill(W, disc(39.4, 31, 1.6), disc(47, 35, 1.6), disc(55.4, 36.6, 1.6), disc(64, 36.4, 1.6), disc(72, 34.8, 1.6)),
    fill(K, crowd(98, 6.4, 9)),
    ...arm(26, 24, 1),
    ...arm(70, 26, -1),
  ],
};

/** A royal palm: a bare pale trunk, a little swollen, a slim shaft and a compact crown of drooping fronds. */
const royalPalm = (x: number, y: number, h: number, shaft: Tone = G): Shape[] => {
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
    fill(shaft, `M${n(x - w * 0.72)} ${n(y - h * 0.82)}L${n(x - w * 0.42)} ${n(top)}H${n(x + w * 0.42)}L${n(x + w * 0.72)} ${n(y - h * 0.82)}Z`),
    // Mirrored paths run the other way round and would cut holes into each other.
    fill(K, half(1)),
    fill(K, half(-1)),
    fill(K, frond(0.12, -1.04, -0.2, -0.6, 0.26, -0.44), disc(x, top, r * 0.15)),
  ];
};

type Hair = "short" | "long" | "bun" | "bob";

/** A head from behind: x y is its middle, `h` its height. */
const head = (x: number, y: number, h: number, hair: Hair = "short"): string => {
  const at = (dx: number, dy: number) => `${n(x + dx * h)} ${n(y + dy * h)}`;
  const locks = { short: 0, bun: 0, bob: 0.62, long: 1.12 }[hair];
  return (
    oval(x, y, 0.42 * h, 0.5 * h) +
    (locks ? `M${at(-0.46, -0.05)}Q${at(-0.48, -0.56)} ${at(0, -0.56)}Q${at(0.48, -0.56)} ${at(0.46, -0.05)}L${at(0.5, locks - 0.12)}Q${at(0, locks + 0.12)} ${at(-0.5, locks - 0.12)}Z` : "") +
    (hair === "bun" ? disc(x, y - 0.62 * h, 0.22 * h) : "")
  );
};

/** People from behind, cut off by the lower edge: x y is the middle of the head, `h` its height. */
const onlooker = (x: number, y: number, h: number, hair?: Hair): string => {
  const at = (dx: number, dy: number) => `${n(x + dx * h)} ${n(y + dy * h)}`;
  const shoulders =
    `M${at(-1.12, 4)}L${at(-1.1, 1.5)}Q${at(-1.06, 1)} ${at(-0.7, 0.9)}L${at(-0.19, 0.7)}V${n(y)}H${n(x + 0.19 * h)}V${n(y + 0.7 * h)}` +
    `L${at(0.7, 0.9)}Q${at(1.06, 1)} ${at(1.1, 1.5)}L${at(1.12, 4)}Z`;
  return shoulders + head(x, y, h, hair);
};

/** The raised arm of an onlooker with a phone, whose screen we see; to the right, or with -1 to the left. */
const filming = (x: number, y: number, h: number, side: 1 | -1): Shape[] => {
  const at = (dx: number, dy: number) => `${n(x + dx * h * side)} ${n(y + dy * h)}`;
  const phone = (inset: number, r: number) =>
    box(x + 0.98 * h * side - (0.33 - inset) * h, y - (1.62 - inset) * h, (0.66 - 2 * inset) * h, (1.12 - 2 * inset) * h, r * h);
  return [
    line(K, 0.34 * h, `M${at(0.88, 1.5)}L${at(1.24, 0.5)}L${at(1.06, -0.5)}`),
    fill(K, phone(0, 0.1)),
    fill(P, phone(0.08, 0.04)),
  ];
};

/** A point at an angle and a distance around x y, sunk by the square of the way, as sparks do. */
const spark = (x: number, y: number, angle: number, far: number, sink: number): [number, number] => [
  x + Math.cos(angle) * far,
  y + Math.sin(angle) * far + (sink * far * far) / 100,
];

/** The long sparks of a firework around x y: drops that widen on their way out. */
const rays = (x: number, y: number, from: number, to: number, wide: number, count: number, sink: number): string =>
  range(count, (i) => {
    const angle = ((i + 0.5) * 2 * Math.PI) / count;
    const [x0, y0] = spark(x, y, angle, from, sink);
    const [x1, y1] = spark(x, y, angle, to, sink);
    const long = Math.hypot(x1 - x0, y1 - y0) / wide;
    const [acrossX, acrossY] = [(y0 - y1) / long, (x1 - x0) / long];
    return `M${n(x0)} ${n(y0)}L${n(x1 + acrossX)} ${n(y1 + acrossY)}A${wide} ${wide} 0 0 0 ${n(x1 - acrossX)} ${n(y1 - acrossY)}Z`;
  }).join("");

/** A ring of sparks around x y, on the rays or, turned by half a step, between them. */
const ring = (x: number, y: number, far: number, r: number, count: number, sink: number, shift = 0.5): string =>
  range(count, (i) => disc(...spark(x, y, ((i + shift) * 2 * Math.PI) / count, far, sink), r)).join("");

/** A fan of sparks from a barge. */
const fan = (x: number, y: number, long: number): string =>
  [-1, -0.5, 0, 0.5, 1].map((lean) => `M${x} ${y}L${n(x + lean * long * 0.62)} ${n(y - long * (1 - Math.abs(lean) * 0.24))}`).join("");

/** Light on moving water, below x: bars of changing length. */
const glitter = (x: number, y: number, ...lengths: number[]): string =>
  lengths.map((w, i) => box(x - w / 2 + ((i * 5) % 3) - 1, y + i * 3.1, w, 1.7, 0.85)).join("");

const festFireworks: Motif = {
  ground: K,
  year: P,
  shapes: [
    // The hills across the water, and the lights at their feet.
    fill(G, "M-2 67V62C8 61 14 59.4 22 60.6C34 62.4 44 63 54 61C64 58.6 70 54.6 78 55.4C88 56.6 94 61 104 62.4V67Z"),
    fill(K, box(-2, 64.6, 104, 3)),
    fill(F, ...range(17, (i) => disc(3 + i * 6 + ((i * 5) % 3), 66, 0.5))),
    fill(G, box(-2, 67, 104, 37)),
    // Fired from barges on the water.
    line(F, 0.7, "M40 62C38.8 55 40.8 46 40 37M80 62C80.8 57 79 52 79.6 46M7 62C7.6 59 6.6 57 7 54"),
    line(S, 0.9, fan(40, 67, 7.4), fan(80, 67, 5.4), fan(7, 67, 5.4)),
    fill(S, rays(40, 32.6, 5.6, 21.6, 1.15, 16, 0.5)),
    fill(W, ring(40, 32.6, 25.2, 1.35, 16, 0.5), ring(40, 32.6, 17, 1, 16, 0.5, 0), disc(40, 32.6, 2.4)),
    fill(D, rays(80, 42.6, 3, 9.8, 0.95, 12, 0.9)),
    fill(P, ring(80, 42.6, 12.6, 0.95, 12, 0.9)),
    fill(D, ring(7, 50.6, 8, 0.9, 12, 0.6), ring(7, 50.6, 4.4, 0.8, 7, 0.6)),
    fill(W, disc(7, 50.6, 1.3)),
    // A ferry passes by.
    fill(K, "M59.6 71.4H74.4L72.4 74.8H61.4Z", box(62, 68.4, 9.4, 3.4), box(69, 66.2, 1.8, 3)),
    fill(P, ...[63.2, 65.8, 68.4].map((x) => box(x, 69.4, 1.5, 1.2))),
    fill(S, glitter(40, 70, 20, 12, 16, 9)),
    fill(D, glitter(80, 70, 12, 7, 9), glitter(8, 70, 9, 6, 8)),
    ...filming(63, 84.6, 8, -1),
    line(D, 0.4, ...range(7, (i) => `M55.2 75.6l${n(Math.cos((i * 2 * Math.PI) / 7) * 1.5)} ${n(Math.sin((i * 2 * Math.PI) / 7) * 1.5)}`)),
    fill(K, onlooker(4.6, 84, 8.4, "bob"), onlooker(24, 82, 8.8), onlooker(35, 84.8, 7.8, "long"), onlooker(63, 84.6, 8), onlooker(79.6, 82.6, 8.8, "bun"), onlooker(96.6, 84.4, 8.4)),
  ],
};

/** A string of bulbs that hangs from x0 y0 to x1 y1; the first stretch of it is bare. */
const lights = (x0: number, y0: number, x1: number, y1: number, sag: number, count: number): Shape[] => {
  const at = (t: number): [number, number] => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
  return [
    line(K, 0.45, `M${n(x0)} ${n(y0)}Q${n((x0 + x1) / 2)} ${n((y0 + y1) / 2 + 2 * sag)} ${n(x1)} ${n(y1)}`),
    fill(W, ...range(count, (i) => disc(...at((i + 1.8) / (count + 1.4)), 0.95))),
  ];
};

const star = (x: number, y: number, r: number): string =>
  poly(
    ...range(10, (i) => {
      const [angle, far] = [-Math.PI / 2 + (i * Math.PI) / 5, i % 2 ? r * 0.42 : r];
      return [x + Math.cos(angle) * far, y + Math.sin(angle) * far];
    }).flat(),
  );

/** Half the width of the tree at a height. */
const cone = (y: number): number => ((y - 13) * 17.4) / 63;

/** A garland around the tree at a height: loops between knots, and a ball under each of them. */
const garland = (y: number, loops: number): Shape[] => {
  const wide = (2 * cone(y)) / loops;
  const knots = range(loops + 1, (i) => 50 - cone(y) + i * wide);
  const balls = knots.slice(0, -1).map((x) => x + wide / 2);
  const shade = 50 + (y - 13) * 0.11;
  const heavy = 0.7 + y / 110;
  return [
    ...balls.map((x) => fill(x > shade ? S : D, disc(x, y + 6.8, 0.95))),
    line(W, heavy * 0.85, `M${n(knots[0]!)} ${y}${`q${n(wide / 2)} 6.2 ${n(wide)} 0`.repeat(loops)}`),
    fill(W, ...knots.map((x) => disc(x, y, heavy * 1.1))),
  ];
};

const festChristmas: Motif = {
  ground: G,
  year: P,
  shapes: [
    fill(F, box(-2, 78, 104, 26)),
    fill(S, oval(50, 82, 37, 6.4)),
    ...royalPalm(10, 80, 54, K),
    ...royalPalm(91, 80, 42, K),
    // The lights go once around the trunks, too.
    line(W, 0.8, ...range(7, (i) => `M8.6 ${n(74 - i * 4.6)}L11.5 ${n(71.6 - i * 4.6)}`), ...range(5, (i) => `M89.9 ${n(75 - i * 4.6)}L92.2 ${n(73 - i * 4.6)}`)),
    ...lights(50, 15, 11.2, 40, 8, 10),
    ...lights(50, 15, 11.6, 62, 9, 12),
    ...lights(50, 15, 90.2, 48, 8, 11),
    ...lights(50, 15, 89.8, 67, 9, 13),
    fill(S, `M50 13L${n(50 - cone(76))} 76H${n(50 + cone(76))}Z`),
    fill(D, `M50 13L${n(50 + cone(76))} 76H57.4Q56 44 50 13Z`),
    ...garland(24, 1),
    ...garland(33.6, 2),
    ...garland(43.6, 3),
    ...garland(53.8, 3),
    ...garland(64.2, 4),
    fill(W, star(50, 12.4, 6)),
    // A hedge around its foot.
    fill(G, "M29 77Q30 74.6 33 75.6Q36 74 39 75.4Q42 74 45 75.4Q48 74 51 75.4Q54 74 57 75.4Q60 74 63 75.4Q66 74 69 75.6Q71 75.6 71 77.6V82.4Q50 87.4 29 82.4Z"),
    fill(W, ...range(9, (i) => disc(32 + i * 4.5, 79 + ((i * 2) % 3) * 1.5 + (i % 8 ? 0.6 : 0), 0.65))),
    ...person(23, 94, 17, K, "stand"),
    ...person(30, 94, 15.6, K, "stand", -1),
    ...person(66, 95, 17, K, "wave"),
    ...person(74.6, 94, 11, K, "stand"),
    ...person(81.4, 95, 17.4, K, "stand"),
  ],
};

/** The right end of a ridge that sweeps up and splits like a swallow's tail, from its middle at x y; -1 is the left end. */
const swallowtail = (x: number, y: number, half: number, rise: number, thick: number, side: 1 | -1): string => {
  const at = (dx: number, dy: number) => `${n(x + dx * side)} ${n(y + dy)}`;
  return (
    `M${at(-0.3, 0)}Q${at(half * 0.6, 0)} ${at(half - 1.6, -rise)}L${at(half - 2.4, -rise * 0.5)}L${at(half + 2, -rise + 3.4)}` +
    `Q${at(half * 0.68, thick)} ${at(0, thick)}L${at(-0.3, thick)}Z`
  );
};

/** Round lanterns of red cloth in a row, as they hang from the eaves of a temple. */
const redLanterns = (xs: readonly number[], y: number, r: number): Shape[] => [
  line(D, 0.7, ...xs.map((x) => `M${n(x)} ${n(y + r)}v${n(r * 0.8)}`)),
  fill(D, ...xs.map((x) => oval(x, y, r, r * 0.92))),
  line(S, 0.32, ...xs.map((x) => oval(x, y, r * 0.5, r * 0.88))),
  fill(S, ...xs.map((x) => box(x - r * 0.42, y - r * 1.1, r * 0.84, r * 0.26) + box(x - r * 0.36, y + r * 0.84, r * 0.72, r * 0.24))),
];

/** The eaves of the temple rise to their corners. */
const eaves = (x: number): number => 54.6 - ((x - 50) / 49) ** 2 * 2;

const festTemple: Motif = {
  ground: S,
  year: K,
  shapes: [
    fill(D, box(-2, 78, 104, 26)),
    // The hall is open in the middle, with stone walls and barred windows on both sides.
    fill(K, box(4, 52, 92, 13), box(20, 52, 60, 27)),
    fill(F, box(4, 65, 16.4, 14), box(79.6, 65, 16.4, 14)),
    fill(K, box(8.4, 67.6, 7.6, 7.4), box(84, 67.6, 7.6, 7.4)),
    line(F, 0.8, ...[10.3, 12.2, 14.1, 85.9, 87.8, 89.7].map((x) => `M${x} 67.4V75.2`)),
    fill(P, box(39, 63.6, 22, 15.4)),
    fill(D, box(39, 63.6, 3.4, 15.4), box(57.6, 63.6, 3.4, 15.4)),
    fill(F, ...[21.6, 33.6, 63, 75].map((x) => box(x, 53, 3.4, 25))),
    fill(G, ...[21.6, 33.6, 63, 75].map((x) => box(x + 2.2, 53, 1.2, 25) + box(x - 0.7, 76, 4.8, 2.6))),
    ...redLanterns(range(10, (i) => 8.6 + i * 9.2), 59.4, 3),
    // Rows of round tiles run down the slopes. The roof steps up in the middle, and every ridge sweeps up at its ends.
    fill(D, "M6 42H94L99 52.6Q50 56.6 1 52.6Z"),
    line(S, 0.8, ...range(25, (i) => `M${n(8 + i * 3.5)} 42V${n(eaves(8 + i * 3.5))}`)),
    line(K, 1.5, "M-1.4 50.4Q-.4 52.8 1.6 52.8Q50 56.6 98.4 52.8Q100.4 52.8 101.4 50.4"),
    line(K, 1.7, "M6 43L1.4 52.4M94 43L98.6 52.4M21.4 43L19 53.4Q18.8 54.6 17.4 54M78.6 43L81 53.4Q81.2 54.6 82.6 54"),
    fill(K, swallowtail(76, 40.4, 22, 9, 3.6, 1)),
    fill(K, swallowtail(24, 40.4, 22, 9, 3.6, -1)),
    fill(D, "M25 32H75L78.4 44.4H21.6Z"),
    line(S, 0.8, ...range(15, (i) => `M${n(25.5 + i * 3.5)} 32V44.4`)),
    line(K, 1.4, "M20.4 44.8H79.6"),
    line(K, 1.7, "M25 33L21.4 44.2Q21 45.4 19.4 44.6M75 33L78.6 44.2Q79 45.4 80.6 44.6"),
    fill(K, swallowtail(50, 31, 26, 11, 5, 1)),
    fill(K, swallowtail(50, 31, 26, 11, 5, -1)),
    fill(S, ...[-12, -6, 0, 6, 12].map((dx) => disc(50 + dx, 33.6 - (dx * dx) / 90, 0.9))),
    fill(K, disc(50, 28.8, 2), "M50 28.4C46.6 27 48.4 24.8 50 22.6C51.6 24.8 53.4 27 50 28.4Z"),
    // The stage stands opposite, so that the gods can watch; we look over the shoulders of the band.
    ...(["wave", "cheer", "stand", "cheer", "wave", "stand", "cheer", "stand", "wave", "cheer", "stand", "cheer"] as const).flatMap(
      (pose, i) => person(2.4 + i * 8.7, 91.6 + ((i * 5) % 3) * 0.8, 13, G, pose, i % 3 ? 1 : -1),
    ),
    ...band(50, 107, 32, 28),
  ],
};

/** Paper lanterns of one colour at one height, seen from below: a cap, ribs all around, and the opening for the light. */
const paperLanterns = (xs: readonly number[], y: number, r: number, tone: Tone, shade: Tone): Shape[] => {
  if (xs.length === 0) return [];
  const ribs = [-0.6, -0.24, 0.14].map((dy) => [Math.sqrt(1 - dy * dy) * r, y + dy * r * 0.9] as const);
  return [
    fill(F, ...xs.map((x) => box(x - r * 0.26, y - r * 1.04, r * 0.52, r * 0.3))),
    fill(tone, ...xs.map((x) => oval(x, y, r, r * 0.9))),
    line(shade, r * 0.08, ...xs.flatMap((x) => ribs.map(([half, high]) => `M${n(x - half)} ${n(high)}q${n(half)} ${n(r * 0.36)} ${n(2 * half)} 0`))),
    fill(shade, ...xs.map((x) => oval(x, y + r * 0.6, r * 0.38, r * 0.17))),
  ];
};

/** Tone and shade of the lanterns over the street. */
const LIGHTS = [[S, D], [W, M], [D, S], [M, F], [P, M]] as const;

/** The rows they hang in, the nearest first; all rows meet far away at the height of our eyes. */
const ROWS = range(21, (row) => {
  const small = 1 / (1 + 0.26 * row);
  const r = 7 * small;
  const across = range(9, (i) => ({ x: 33 + (i - 4 + (row % 2) / 2) * 20.5 * small, light: (i * 2 + row * 3) % LIGHTS.length }));
  // Up to the nearest house.
  const seen = across.filter(({ x }) => x > -r && x + r < 69);
  return { y: 67 - 61 * small, r, xs: LIGHTS.map((_, which) => seen.filter(({ light }) => light === which).map(({ x }) => x)) };
});
/** So many rows are near enough to see how a lantern is made; the others are spots of light. */
const NEAR = 5;

const festLantern: Motif = {
  ground: K,
  year: P,
  shapes: [
    fill(D, box(-2, 69, 104, 35)),
    fill(S, poly(29, 69, 39, 69, 74, 104, 4, 104)),
    ...LIGHTS.map(([tone], which) => fill(tone, ...ROWS.slice(NEAR).flatMap(({ y, r, xs }) => xs[which]!.map((x) => oval(x, y, r, r * 0.9))))),
    ...ROWS.slice(0, NEAR).reverse().flatMap(({ y, r, xs }) => LIGHTS.flatMap(([tone, shade], which) => paperLanterns(xs[which]!, y, r, tone, shade))),
    // Shop houses all the way down the street; the nearest has a rounded gable, brick piers and an arcade.
    fill(G, "M-2 30L20 55V69.4L-2 80Z", "M20 57.6H25V69.4H20Z", "M71 42L52 58V60.4L45 62V69.4H52L71 75Z"),
    fill(K, "M-2 62L20 64.4V69.4L-2 80Z", "M71 60L52 64.6V69.4L71 75Z"),
    fill(S, "M1 65L6 65.4V75.4L1 77.6Z", "M9.4 65.6L13 65.9V72.4L9.4 74Z", "M15.4 66.2L18 66.4V70.2L15.4 71.4Z", "M60 64.8L66 63.6V72.4L60 71Z", "M54.4 65.8L57 65.2V70.4L54.4 69.8Z"),
    fill(W, poly(3, 44, 6.4, 46.4, 6.4, 59, 3, 58.4), poly(61.4, 51.6, 63.8, 50, 63.8, 59, 61.4, 59.6)),
    fill(S, poly(11, 50.4, 13.4, 52, 13.4, 61.4, 11, 61)),
    fill(D, poly(16.4, 55, 17.8, 56, 17.8, 62.8, 16.4, 62.6), poly(55.6, 56.4, 57, 55.4, 57, 61.4, 55.6, 61.8), box(4, 48.4, 1.4, 1.6), box(4, 51.4, 1.4, 1.6), box(4, 54.4, 1.4, 1.6)),
    fill(G, "M70 36V32H72.4V29H74.6V32H78Q79 23.4 87 23.4Q95 23.4 96 32H99.4V29H101.6V32H104V84H70Z"),
    fill(K, disc(87, 29.6, 2.4)),
    fill(F, box(70, 34.4, 34, 1.4), box(70, 57, 34, 1.4)),
    fill(S, ...[74, 83.6, 93.2].map((x) => `M${x} 53V43A3.8 3.8 0 0 1 ${n(x + 7.6)} 43V53Z`)),
    line(G, 0.7, ...[74, 83.6, 93.2].map((x) => `M${n(x + 3.8)} 39V53M${x} 45.4H${n(x + 7.6)}`)),
    fill(K, "M75 84V67A6 6 0 0 1 81 61H93A6 6 0 0 1 99 67V84Z"),
    fill(S, box(77.6, 69.6, 19, 14.4)),
    fill(D, box(75, 66, 24, 4), box(79, 78, 16.4, 6)),
    fill(W, box(65.6, 37, 4.4, 17, 0.6)),
    fill(D, box(66.7, 39, 2.2, 3), box(66.7, 43.4, 2.2, 3), box(66.7, 47.8, 2.2, 3)),
    ...person(20, 94, 18, K, "walk"),
    ...person(44, 90, 15, K, "stand"),
    ...person(51, 90, 14, K, "stand"),
    // Children carry small ones on a stick.
    ...person(62, 95, 11, K, "stand"),
    line(K, 0.6, "M63.8 88.4L68.6 84.4V87"),
    ...paperLanterns([68.6], 89.4, 2.7, W, M),
  ],
};

/**
 * One roof of a palace hall around x = 50, from half the width of its ridge out to its eaves: steep at first, then flat.
 * Small figures sit in a row at the end of its hips.
 */
const palaceRoof = (ridge: number, eaves: number, top: number, drop: number): Shape[] => {
  const height = (out: number) => top + drop * (1 - (1 - Math.max(0, out - ridge) / (eaves - ridge)) ** 1.8);
  const hip = range(9, (i) => ridge + ((eaves - ridge) * i) / 8).map((out) => [out, height(out)] as const);
  const side = (way: 1 | -1) => [...hip, [eaves + 1.6, top + drop - 1.4] as const].map(([out, y]) => `${n(50 + out * way)} ${n(y)}`);
  const low = top + drop + 1.6;
  const rows = Math.floor(eaves / 3.4);
  return [
    fill(D, `M${side(-1).reverse().join("L")}L${side(1).join("L")}Q${50 + eaves} ${n(low)} ${50 + eaves - 4} ${n(low)}Q50 ${n(low + 2.4)} ${50 - eaves + 4} ${n(low)}Q${50 - eaves} ${n(low)} ${side(-1).at(-1)}Z`),
    line(S, 0.8, ...range(2 * rows + 1, (i) => (i - rows) * 3.4).map((out) => `M${n(50 + out)} ${n(height(Math.abs(out)))}V${n(low + 1.2 - (out / eaves) ** 2 * 1.6)}`)),
    line(S, 1.7, `M${side(1).join("L")}M${side(-1).join("L")}`),
    fill(S, ...[2, 4.4, 6.8, 9.2].flatMap((before) => [1, -1].map((way) => disc(50 + (eaves - before) * way, height(eaves - before) - 1.5, 0.85)))),
  ];
};

/** The curled ornament on the end of a ridge at x y; -1 for the left end. */
const finial = (x: number, y: number, side: 1 | -1): string => {
  const at = (dx: number, dy: number) => `${n(x + dx * side)} ${n(y + dy)}`;
  return `M${at(-2.6, 0.9)}L${at(-2.2, -2.6)}C${at(-2.6, -6.4)} ${at(1.6, -7.4)} ${at(2, -4.6)}C${at(0.8, -5.4)} ${at(-0.2, -4.4)} ${at(0.6, -3.2)}C${at(2.2, -3.4)} ${at(3.4, -2.4)} ${at(3, -0.6)}L${at(1.6, 0.9)}Z`;
};

const festPalace: Motif = {
  ground: M,
  year: K,
  shapes: [
    // The mountains around the lake, the small island in it, and a boat.
    fill(F, "M-2 37V24C6 21 12 22.4 18 19.6C26 15.6 30 18 36 21.6C44 26 50 24.4 58 21.4C66 18.6 74 22 82 24.6C90 27 96 24 104 25.4V37Z"),
    fill(G, "M-2 38.4V31.6C8 28.4 14 30 22 31.8C32 34 40 31 50 31.6C60 32.4 68 34.6 78 32C88 29.4 96 30.6 104 32.4V38.4Z"),
    fill(P, box(-2, 38, 104, 66)),
    line(M, 1, "M2 42.4H11M20 47H30M84 47.4H95M8 51H21M78 52.6H88"),
    fill(G, "M12.6 43.4C13.6 40.4 15.6 41 16.6 39.2C18 37.4 19.6 39.2 21 38.8C22.6 38.8 23 41.4 25.2 43.4Z"),
    fill(K, "M74.6 42H83.4L82 44.2H75.8Z", box(76.6, 40.2, 4.6, 2.2)),
    line(M, 0.9, "M67 44H73.6"),
    // Woods on the slope below the temple.
    fill(G, "M-2 104V57C1 53.6 4 55 6 57.4C8 54.8 12 55.4 13 58.4C16 57 19 59 19 62V104Z", "M102 104V55.6C98 53 95 54.6 93.6 57.4C91 54.8 88 55.8 87 58.6C84 57.4 81 59 81 62V104Z"),
    // Two roofs, one above the other, with brackets under the eaves.
    fill(K, box(13, 60, 74, 12), box(8, 77.4, 84, 6)),
    fill(S, ...range(17, (i) => box(17.4 + i * 4, 65.4, 2, 1.7))),
    ...palaceRoof(33, 45, 69.4, 7),
    ...palaceRoof(12.4, 40, 41, 20),
    line(S, 2, "M37.4 41H62.6"),
    fill(D, finial(38, 41, -1), finial(62, 41, 1)),
    // The terrace behind it, from where one looks out over the lake.
    fill(F, box(-2, 82, 104, 22)),
    fill(W, box(-2, 84.4, 104, 2), ...range(9, (i) => box(2.6 + i * 11.8, 82, 2.4, 22) + disc(3.8 + i * 11.8, 81.6, 1.6))),
    ...filming(70, 87.4, 7.4, -1),
    fill(K, onlooker(9.4, 87, 7.4, "long"), onlooker(21, 85.8, 7.8), onlooker(45, 87.6, 7.2, "bun"), onlooker(70, 87.4, 7.4), onlooker(91, 86.2, 7.8, "bob")),
  ],
};

/** Lit windows of a tower, some of them dark. */
const windows = (x: number, y: number, columns: number, rows: number): string =>
  range(columns * rows, (i) => ((i * 7) % 5 > 1 ? box(x + (i % columns) * 2.6, y + Math.floor(i / columns) * 3.2, 1.3, 1.7) : "")).join("");

/** Globes of light on threads from the roof of the pavilion: x, y and size. */
const GLOBES = [
  [5, 41, 2.2], [8.6, 51, 1.8], [12, 35.4, 1.9], [14.6, 45.6, 2.5], [19, 39.4, 2.1], [21.4, 52.6, 1.8], [24.6, 34.6, 1.8], [28.6, 43, 2.3], [32.4, 36.6, 2.2], [34.6, 49, 1.9],
  [38, 34.8, 1.9], [41, 42.6, 2.4], [46.4, 37, 2.1], [50.6, 42.2, 1.9], [55, 35.6, 2.3], [60, 41.6, 2.1], [63.4, 34.8, 1.8], [66.6, 47, 2.4], [71, 38.8, 2.1], [74, 51, 1.8],
] as const;
/** The surface of the canal. */
const WATER = 62;

/** Stalks of light in the water, each with a petal: x, height above and foot. */
const STALKS = [[80, 52, 70], [82.6, 58, 76], [85, 49.6, 68], [87.6, 55, 78], [90, 60, 72], [92.4, 51, 69], [95, 56.6, 77], [97.6, 53, 71]] as const;

const festLights: Motif = {
  ground: G,
  year: P,
  shapes: [
    fill(K, box(2, 13, 12, 40), box(16, 19, 9, 34), box(48, 21, 9.6, 32), box(80, 23, 14, 30)),
    fill(S, windows(3.9, 16, 4, 11), windows(17.7, 22, 3, 9), windows(49.9, 24, 3, 9), windows(82.4, 26, 4, 8)),
    // Trees on the far bank, lit from below.
    fill(D, "M-2 60V46C1 42.4 6 43 8.4 46C11 42.6 17 43 19 47.4C22 44 28 44.6 30 48C33 43.6 39 43.4 42 47C45 43 51 43.4 53 47.6C56 44.4 62 44.6 64 48C67 43.6 73 43.6 76 47.4C79 43.4 85 43.6 87.4 47C91 43 97 43.4 99 46.6L102 45V60Z"),
    fill(K, box(-2, WATER - 4, 104, 46)),
    // A pavilion on piles over the water.
    fill(K, "M0 28.4H78L76 31.4H2Z", box(10, 30, 2, 40), box(37, 30, 2, 40), box(65, 30, 2, 40)),
    line(M, 0.3, ...GLOBES.map(([x, y]) => `M${x} 31V${y}`)),
    ...person(48, 57, 11.4, K, "walk"),
    ...person(54.6, 57, 11, K, "stand"),
    ...person(59, 57, 7.4, K, "stand"),
    ...person(30.6, 57, 11.2, K, "wave"),
    fill(F, box(-2, 57, 82, 1.6)),
    fill(W, ...GLOBES.map(([x, y, r]) => disc(x, y, r))),
    // The water doubles every light.
    ...[M, S, D].map((tone, which) => fill(tone, ...GLOBES.filter((_, i) => i % 3 === which).flatMap(([x, y, r]) => [r, r * 1.5, r * 0.7].map((half, i) => box(x - half, 2 * WATER - y - 8 + i * 2.6, 2 * half, 1.5, 0.75))))),
    line(M, 0.6, ...STALKS.map(([x, top, foot]) => `M${x} ${top}V${foot}`)),
    fill(S, ...STALKS.map(([x, top]) => oval(x + 0.8, top, 2.3, 0.85, -8))),
    fill(D, ...STALKS.map(([x, top, foot]) => box(x - 0.9, foot + 2.4, 2.4, 1.3, 0.65) + box(x - 0.2, foot + (foot - top) * 0.6, 1.9, 1.3, 0.65))),
  ],
};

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
      turned(-9, 65.5, 33, fill(W, box(60.4, 17.4, 10.2, 15.6)), line(M, 0.8, "M60.4 17.4L65.5 23L70.6 17.4")),
      fill(K, box(60.65, 33.6, 9.8, 2)),
    ]),
    ...letterbox(40, -11, -23, G, K),
  ],
};

/** Somebody riding to the right with a bag on their back and a basket in front; the wheels stand on y. */
const cyclist = (x: number, y: number): Shape[] => [
  line(K, 1.1, disc(x - 6.4, y - 4.2, 4.1), disc(x + 6.8, y - 4.2, 4.1)),
  line(K, 1.1, `M${x - 6.4} ${y - 4.2}L${x - 2.8} ${y - 10}L${x + 4.6} ${y - 10}L${x + 6.8} ${y - 4.2}M${x - 2.8} ${y - 10}L${x} ${y - 4}L${x + 4.6} ${y - 10}V${y - 12.4}H${x + 6.2}`),
  line(K, 2.2, `M${x - 2.4} ${y - 12}L${x + 2.2} ${y - 8.4}L${x + 0.8} ${y - 3.8}`),
  line(W, 3.4, `M${x - 2} ${y - 13}L${x + 1.2} ${y - 18}`),
  line(W, 1.4, `M${x + 1.4} ${y - 17.6}L${x + 5.4} ${y - 12.8}`),
  fill(D, `M${n(x - 6)} ${y - 14.4}L${n(x - 2.6)} ${n(y - 19.6)}Q${n(x - 1.4)} ${n(y - 20.6)} ${n(x - 0.4)} ${n(y - 19.4)}L${n(x - 2.8)} ${n(y - 13.4)}Q${n(x - 4.8)} ${n(y - 12.4)} ${n(x - 6)} ${y - 14.4}Z`),
  fill(K, disc(x + 2.6, y - 21.6, 2.4)),
  fill(F, poly(x + 6.2, y - 12.6, x + 11.4, y - 12.6, x + 10.4, y - 8.4, x + 7, y - 8.4)),
  line(K, 0.5, `M${n(x + 6.6)} ${y - 11}H${x + 11}`),
];

/** The palms of National Taiwan University, with its old library at the far end. */
const campusAvenue: Motif = {
  ground: S,
  year: K,
  shapes: [
    // Round trees stand behind the palms.
    fill(
      G,
      "M-2 80V47C1 43 7 44 9 48C13 45 19 47 20 52C25 51 29 54 30 58C34 57 37 60 38 64V80Z",
      "M102 82V50C98 47 93 48 91 52C87 50 82 52 81 56C77 55 73 57 72 61C69 61 67 63 67 66V82Z",
    ),
    // The brick hall at the far end: a gable with one great window between two equal wings, and arches.
    fill(D, box(33, 57.6, 40, 11), box(36, 54.6, 34, 5), "M43.6 68V51.4L53 46.4L62.4 51.4V68Z"),
    fill(W, "M45.4 63V52.6L53 48.4L60.6 52.6V63Z", box(33, 57.4, 10.6, 0.8), box(62.4, 57.4, 10.6, 0.8)),
    fill(K, "M49 63V57A4 4 0 0 1 57 57V63Z"),
    line(W, 0.6, "M53 53V63M49 58.6H57"),
    fill(K, ...[36.4, 41, 46.2, 51.2, 56.2, 61.6, 66.2].map((x) => `M${x} 68.6V66A1.7 1.7 0 0 1 ${n(x + 3.4)} 66V68.6Z`)),
    fill(D, box(-2, 68.4, 104, 36)),
    fill(M, poly(49, 68.4, 57, 68.4, 104, 104, 2, 104)),
    fill(F, poly(9, 91.4, 14, 90.6, 86, 101, 78, 104, 70, 104), poly(28.4, 80.4, 30.6, 80, 74, 86, 70, 88), poly(38.6, 74.4, 40, 74.2, 62, 76.8, 60, 77.6)),
    fill(D, poly(52.7, 70, 53.5, 70, 53.7, 72.6, 52.5, 72.6), poly(52.4, 75.4, 54, 75.4, 54.5, 80, 51.9, 80), poly(51.4, 85, 55, 85, 56, 93, 50.4, 93)),
    ...royalPalm(66, 73, 22),
    ...royalPalm(40.2, 74.2, 25),
    ...royalPalm(76, 79, 38),
    ...royalPalm(29.4, 80.4, 44),
    ...royalPalm(91.4, 88, 60),
    ...royalPalm(10.6, 91.4, 76),
    ...cyclist(66, 94.4),
  ],
};

/** Somebody who sits on the grass, seen from behind: x y is the ground below them, `h` how high they sit. */
const sitter = (x: number, y: number, h: number, shirt: Tone, shade: Tone, trousers: Tone, hair?: Hair): Shape[] => {
  const at = (dx: number, up: number) => `${n(x + dx * h)} ${n(y - up * h)}`;
  return [
    line(trousers, 0.17 * h, `M${at(-0.42, 0.14)}L${at(-0.14, 0.07)}H${n(x + 0.14 * h)}L${at(0.42, 0.14)}`),
    line(shirt, 0.12 * h, `M${at(-0.21, 0.55)}L${at(-0.3, 0.3)}`),
    line(shade, 0.12 * h, `M${at(0.21, 0.55)}L${at(0.3, 0.3)}`),
    fill(shirt, `M${at(-0.06, 0.69)}Q${at(-0.27, 0.66)} ${at(-0.28, 0.5)}L${at(-0.23, 0.03)}Q${at(0, -0.04)} ${at(0.23, 0.03)}L${at(0.28, 0.5)}Q${at(0.27, 0.66)} ${at(0.06, 0.69)}Z`),
    fill(shade, `M${at(0.06, 0.69)}Q${at(0.27, 0.66)} ${at(0.28, 0.5)}L${at(0.23, 0.03)}Q${at(0.16, 0)} ${at(0.08, 0)}Q${at(0.2, 0.36)} ${at(0.06, 0.69)}Z`),
    fill(S, box(x - 0.055 * h, y - 0.76 * h, 0.11 * h, 0.1 * h)),
    fill(K, head(x, y - 0.85 * h, 0.3 * h, hair)),
  ];
};

const campus: Motif = {
  ground: G,
  year: P,
  shapes: [
    fill(P, disc(5, 10, 0.7), disc(36.6, 12.4, 0.8), disc(47, 7.6, 0.6), disc(58.4, 15, 0.7)),
    // Classrooms on open corridors, some with their lights still on, and the stairs with the clock.
    fill(D, box(-2, 25, 104, 40)),
    fill(K, ...range(3, (i) => box(-2, 28.4 + i * 11.4, 104, 6.6))),
    fill(P, ...["1001111110", "0001000101", "1000000100"].flatMap((lit, floor) => range(10, (i) => (lit[i] === "1" ? box(-1 + i * 11, 29.6 + floor * 11.4, 6.8, 4) : "")))),
    fill(D, ...range(11, (i) => box(-4.4 + i * 11, 25, 2, 40))),
    line(M, 0.7, ...range(3, (i) => `M-2 ${n(34.4 + i * 11.4)}H102`)),
    fill(S, box(8.6, 16, 13.4, 50)),
    fill(D, box(22, 16, 4, 50)),
    fill(W, box(-2, 23.4, 10.6, 1.8), box(26, 23.4, 76, 1.8), box(7.6, 14.6, 19.4, 1.8), disc(15.3, 24, 4.6)),
    line(K, 0.9, "M15.3 20.8V24L14 26.2"),
    fill(K, ...[33.6, 45].map((y) => box(11.9, y, 3, 5.4) + box(15.7, y, 3, 5.4))),
    fill(G, "M-2 64V58Q2 54 7 56.6Q12 52.6 17 56Q22 53 27 56.4Q33 53 38 58V64Z", "M76 64V56Q82 52 88 55Q94 51 99 55L104 54V64Z"),
    fill(F, box(-2, 62, 104, 42)),
    fill(M, oval(57, 69.6, 34, 5.4)),
    // A small stage under a canopy, put up for the evening, and a stall with drinks.
    fill(S, box(38, 37, 38, 25), box(84.4, 53, 14, 7)),
    fill(P, poly(44, 37.4, 48, 37.4, 56, 62, 40, 62), poly(66, 37.4, 70, 37.4, 75, 62, 59, 62)),
    fill(K, box(36, 34, 2.4, 29), box(76, 34, 2.4, 29), box(35, 33.6, 44.4, 4)),
    line(F, 0.6, braces(36, 42.4, 34, 37.2, 8)),
    fill(W, "M33 34.4Q45 31.4 57 24.8Q69 31.4 81 34.4Z", "M82.6 53.4V51.4Q88.6 49.8 91.4 44.4Q94.2 49.8 100.2 51.4V53.4Z"),
    fill(M, "M57 24.8Q69 31.4 81 34.4H57Z", "M91.4 44.4Q94.2 49.8 100.2 51.4V53.4H93Z"),
    ...band(57, 61.4, 15, 11.4),
    ...person(91.4, 65.6, 11.6, K),
    fill(K, box(33.6, 60.8, 47, 6), box(84.4, 59, 14, 7)),
    // Everybody sits on the grass.
    line(G, 0.6, "M24 86l-.9-2.2M25 86l.3-2.6M26 86l1.3-2M71.4 82l-.9-2.2M72.4 82l.3-2.6M73.4 82l1.3-2M3 79l-.9-2.2M4 79l.3-2.6M5 79l1.3-2"),
    ...sitter(28, 79.4, 11.4, W, M, K),
    ...sitter(37, 80, 11, D, G, K, "long"),
    ...sitter(67.6, 79.4, 11, S, D, K, "bun"),
    ...sitter(77.6, 79, 11.4, W, M, G),
    fill(W, "M23.3 93.6V91.3L26.1 91.5Q28.9 92.3 28.9 93.6Z"),
    line(K, 3.7, "M12.1 91.5L19.6 84.2L24.2 91.3"),
    line(S, 1.9, "M4.6 85.2L1.8 92.9"),
    fill(W, "M8.8 93.1Q4.6 86.6 5 80.5Q5.5 77.5 8.8 77.5Q12.1 77.7 12.3 81.4L14.4 91.7Q13.9 93.6 8.8 93.1Z"),
    line(M, 2.6, "M7.4 80.3L4.8 85.2"),
    fill(S, "M7.9 78.2L8.1 75.3H10.9L10.4 78.2Z", oval(10.2, 73.7, 2.9, 3.3)),
    fill(K, "M12.8 71.8Q12.1 69.7 9.3 69.7Q5.8 70 6 73.9Q6.5 76 8.3 76.3Q8.6 73.5 9.3 72.5Q11.1 72.5 12.8 71.8Z"),
    fill(D, poly(33, 87, 67, 87, 72, 99, 29.4, 99)),
    line(S, 1, "M37.6 87.6L34.8 98.4M62.6 87.6L66.4 98.4M32.6 90H68"),
    turned(10, 41, 96, ...sitter(41, 95.2, 21.6, S, D, K, "long")),
    ...sitter(57, 95.8, 25, W, M, G),
    line(K, 1, "M73.8 85.4Q75 82 76.2 85.4"),
    fill(K, box(71, 84.6, 8, 10, 2.2)),
    fill(D, box(72.4, 89, 5.2, 4.2, 1)),
    ...sitter(92.4, 95.6, 24, D, G, K, "bob"),
  ],
};

/**
 * A point of an arched roof that spans 24 m, on a circle of `r` metres: `t` runs from -1 at the left wall to 1.
 * We look along the hall: a metre is `m` units long there, less the further away, and everything runs towards 50 62.
 */
const vault = (m: number, r: number, t: number): string => {
  const angle = t * Math.asin(12 / r);
  return `${n(50 + m * r * Math.sin(angle))} ${n(62 + m * (6.7 - r * Math.cos(angle)))}`;
};
const bow = (m: number, r: number): string => `M${vault(m, r, -1)}A${n(m * r)} ${n(m * r)} 0 0 1 ${vault(m, r, 1)}`;

/** One of the trusses that carry this roof. */
const truss = (m: number, tone: Tone): Shape[] => [
  line(tone, 0.19 * m, `M${range(21, (i) => vault(m, i % 2 ? 16.9 : 15.6, i / 10 - 1)).join("L")}`),
  line(tone, 0.27 * m, bow(m, 16.9), bow(m, 15.6)),
];

const campusGym: Motif = {
  ground: D,
  year: K,
  shapes: [
    fill(S, "M42 -2H58L52.6 36H47.4Z"),
    line(S, 0.6, ...[-0.86, -0.63, -0.4, 0.4, 0.63, 0.86].map((t) => `M${vault(4.3, 16.9, t)}L${vault(2.6, 16.9, t)}`)),
    fill(P, `${bow(2.6, 16.9)}V67H18.8Z`),
    // Galleries on both sides.
    fill(F, "M-2 39.5L18.8 48.5V67L-2 70Z", "M102 39.5L81.2 48.5V67L102 70Z"),
    fill(K, onlooker(16, 56, 2.3), onlooker(84.2, 56, 2.3), onlooker(94.2, 53.6, 2.9), onlooker(98.6, 53, 3)),
    fill(F, "M-2 58L18.8 59.4V67L-2 70Z", "M102 58L81.2 59.4V67L102 70Z"),
    fill(G, box(12, 45.8, 1.6, 22), box(86.4, 45.8, 1.6, 22)),
    fill(G, "M-2 58L18.8 59.4V61.4L-2 60.8Z", "M102 58L81.2 59.4V61.4L102 60.8Z"),
    fill(W, "M-2 55.8L18.8 58.4V60.2L-2 58.8Z", "M102 55.8L81.2 58.4V60.2L102 58.8Z"),
    ...truss(3.1, G),
    ...truss(4.3, K),
    // The stage of a school hall has a curtain; the lines on the floor are those of the court.
    fill(S, "M-2 69.4L18.8 66.4H81.2L102 69.4V104H-2Z", box(33, 47, 34, 17)),
    fill(P, poly(38, 47, 41, 47, 48, 63, 34, 63), poly(59, 47, 62, 47, 67, 63, 52, 63)),
    ...band(50, 63, 13.4, 10.2),
    fill(D, "M28 45H36.4Q36 56 32.6 64H28Z"),
    fill(D, "M72 45V64H67.4Q64 56 63.6 45Z"),
    fill(D, `M27 43.6H73V48${"a2.3 1.9 0 0 1-4.6 0".repeat(10)}Z`),
    line(S, 0.55, "M30.4 50.6V63.6M33 50.6V59M69.6 50.6V63.6M67 50.6V59"),
    fill(K, box(26, 63, 48, 6), box(20.6, 52, 4.6, 15, 0.6), box(74.8, 52, 4.6, 15, 0.6)),
    line(G, 0.5, ...[55.7, 59.4, 63.1].map((y) => `M20.6 ${y}H25.2M74.8 ${y}H79.4`)),
    fill(D, poly(36, 104, 41, 89.4, 59, 89.4, 64, 104)),
    line(W, 1, "M36 104L41 89.4H59L64 104M41 89.4A9 3.6 0 0 1 59 89.4", "M-4 98Q12 81 50 81T104 98"),
    ...(["stand", "cheer", "stand", "wave", "stand", "cheer", "stand", "wave", "stand", "cheer"] as const).flatMap(
      (pose, i) => person(3 + i * 10.4 + ((i * 3) % 4) * 0.6, 77 + ((i * 5) % 3) * 0.5, 11, G, pose, i % 3 ? 1 : -1),
    ),
    ...([[8, "stand"], [21, "cheer"], [36, "stand"], [61, "wave"], [76, "stand"], [91, "cheer"]] as const).flatMap(
      ([x, pose], i) => person(x, 90 - ((i * 2) % 3), 19, K, pose, i % 2 ? 1 : -1),
    ),
    // The hoop hangs from the roof; for the evening it is swung up to the side.
    turned(
      47,
      30,
      27,
      line(K, 1.6, "M30 27V46"),
      line(K, 0.8, "M25.6 45.4L30 36L34.4 45.4"),
      fill(W, box(21.4, 45.1, 17.2, 10.4)),
      line(K, 1, box(21.4, 45.1, 17.2, 10.4), box(27.2, 49.4, 5.6, 4.4)),
    ),
    line(W, 0.5, "M5.5 46.4L6.5 53.4M6.4 48.2L7.5 54M8.1 49.8L8.6 54.2M10 50.4L9.6 53.8M5.9 49.6L9.8 52.4M6.3 51.8L9.6 53.9"),
    line(D, 1.5, oval(8, 47.6, 3.4, 1.6, 47)),
  ],
};

const street: Motif = {
  ground: K,
  year: P,
  shapes: [
    fill(G, box(-2, 76, 104, 28)),
    fill(D, poly(23, 12, 43, 12, 101, 84, 10, 84)),
    fill(S, oval(54, 85.4, 46, 9.6)),
    // The joints of the paving run towards the horizon.
    line(K, 0.5, "M-2 80.6H102M-2 87H102M-2 95.4H102M8 76L-6 102M26 76L18 102M44 76L42 102M62 76L66 102M80 76L90 102M98 76L114 102"),
    line(F, 2.4, "M7 94V20C7 11 13 9.4 24 9.4"),
    fill(F, box(3.4, 91, 7.2, 4.6, 1), "M22 8.2H42Q44 8.4 44 9.8T42 11.4H22Z"),
    fill(W, box(25, 11.2, 16, 1.4, 0.6)),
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
    fill(D, box(65, 80.8, 12, 13)),
    fill(W, poly(65, 80.8, 67.6, 78, 79.6, 78, 77, 80.8)),
    fill(G, poly(77, 80.8, 79.6, 78, 79.6, 90.8, 77, 93.8)),
    fill(K, poly(69, 80, 69.9, 78.9, 75.6, 78.9, 74.7, 80)),
    fill(K, "M13.6 88.8C10.6 85.4 14.6 81.6 20 83.4C23 84.4 24.6 84.4 27.4 83.8L54 87.8V92.4L27 95C24 94.4 22 94.8 19.6 95.8C14 98 10 93.8 13.6 88.8Z"),
    fill(D, "M16.4 89.4C14.6 87 17 85 20.4 86.2C23 87.2 25 87 27.6 86.4L51 89.6V90.8L27.4 92.6C24.6 92 22.4 92.4 20 93.4C16.4 94.8 14.4 92.4 16.4 89.4Z"),
    fill(W, disc(21.6, 89.4, 1), disc(25.6, 88.8, 1), disc(24, 91.4, 1), disc(30.6, 90.2, 1)),
    // A board that says who is playing, with a code to scan; the busking licence hangs on the stand.
    fill(W, poly(83.4, 81, 97, 79.6, 98.6, 94, 85, 95.4)),
    fill(K, poly(85.2, 82.8, 90.4, 82.3, 91, 87.7, 85.8, 88.2)),
    fill(W, poly(86.6, 84.1, 88, 84, 88.15, 85.4, 86.75, 85.5), poly(88.9, 85.3, 89.8, 85.2, 89.9, 86.3, 89, 86.4)),
    line(F, 0.8, "M92.6 82.8L95.6 82.5M92.9 85.2L95.8 84.9M86.6 90.8L96.6 89.8M86.8 93L93.4 92.4"),
    line(F, 0.5, "M27.6 62.4V64"),
    fill(P, box(25, 64, 5.2, 7, 0.5)),
    fill(D, box(26, 65.2, 3.2, 2.4)),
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
    // An awning with narrow stripes and a short straight edge.
    fill(W, "M1 29H99L103 40.4V44.4H-3V40.4Z"),
    fill(D, ...range(10, (i) => `M${n(1 + i * 9.8)} 29H${n(5.9 + i * 9.8)}L${n(2.3 + i * 10.6)} 40.4V44.4H${n(-3 + i * 10.6)}V40.4Z`)),
    line(K, 0.4, "M-3 40.4H103"),
    // A sign that sticks out over the pavement: a record.
    fill(D, box(13, 1, 2.6, 25)),
    fill(S, box(3, 1, 10, 25)),
    fill(K, disc(8, 8, 3.7)),
    fill(S, disc(8, 8, 1.2)),
    line(D, 1, "M5.4 15.6H10.6M5.4 19H10.6M5.4 22.4H8.6"),
    // Plants and a folding menu board, as in front of nearly every small cafe.
    fill(G, "M20.6 84C14 82 14.6 75.6 18.4 74.6C17.6 69.6 23 68 24.6 71.4C28.6 69.8 31 74 28.4 77C31.4 79.4 28.8 84 24.4 84Z"),
    fill(D, poly(17.8, 84, 29, 84, 27.6, 93, 19.2, 93)),
    fill(K, poly(34, 93.4, 36.4, 75.6, 47.6, 75.6, 50, 93.4, 47.4, 93.4, 46.8, 90, 37.2, 90, 36.6, 93.4)),
    fill(P, poly(37.6, 77.4, 46.4, 77.4, 47.6, 88.2, 36.4, 88.2)),
    line(G, 0.8, "M39 80H45M38.8 82.6H45.2M38.6 85.2H43.4"),
    ...scooter(56, 95.4),
  ],
};

/** A stall of a night market: a light box with squares for characters, somebody behind the counter. */
const stall = (x: number, y: number, w: number): Shape[] => [
  fill(G, box(x, y, w, 92 - y)),
  fill(S, box(x + 1.6, y + 10.6, w - 3.2, 11)),
  fill(P, box(x - 1, y, w + 2, 8, 0.6)),
  fill(D, ...range(Math.floor((w - 1) / 6), (i) => box(x + 1.6 + i * 6, y + 2.2, 3.6, 3.6))),
  fill(K, disc(x + w / 2 - 1.5, y + 17.4, 2.4), `M${n(x + w / 2 - 5.7)} ${n(y + 21.6)}Q${n(x + w / 2 - 5.7)} ${n(y + 19.6)} ${n(x + w / 2 - 1.5)} ${n(y + 19.6)}T${n(x + w / 2 + 2.7)} ${n(y + 21.6)}Z`),
];

/** Rows of pearls at the bottom of a cup: height, number, first one, distance. */
const PEARLS = [[89.6, 5, 40.4, 4.9], [84.8, 4, 42.4, 5], [80, 5, 39.9, 5.05], [75.2, 4, 41.9, 5.3], [70.6, 3, 40.6, 9.2]] as const;

const boba: Motif = {
  ground: K,
  year: P,
  shapes: [
    ...stall(-3, 49, 27),
    ...stall(79, 45, 26),
    line(F, 0.8, "M-2 17C10 26 22 27 31 22M70 21C80 29 92 30 102 24"),
    fill(S, disc(5, 21.6, 2.3), disc(16, 25, 2.3), disc(27, 24.2, 2.3), disc(76, 25, 2.3), disc(87, 28, 2.3), disc(97, 26.6, 2.3)),
    fill(D, box(-2, 87, 104, 14)),
    fill(G, oval(60, 92.6, 23, 3.2)),
    // The cup: milk tea, ice, pearls at the bottom.
    fill(M, "M29.4 24H70.6L64.4 89.6Q64 93.4 60.4 93.4H39.6Q36 93.4 35.6 89.6Z"),
    fill(S, "M29.9 29.4H70.1L64.4 89.6Q64 93.4 60.4 93.4H39.6Q36 93.4 35.6 89.6Z"),
    fill(P, "M29.9 29.4H70.1L68.4 47C64.6 54 59.4 45 54 51S43 57 38.6 49S33 47 31.6 47Z"),
    fill(D, "M61 45C64 49 66.6 51 68.2 48.4L64.4 89.6Q64 93.4 60.4 93.4H55C59.4 80 61.6 61 61 45Z"),
    // The straw goes through the film.
    turned(8, 55, 24, fill(M, box(51.6, 29, 6.8, 52)), fill(F, box(55.9, 29, 2.5, 52))),
    turned(-13, 40, 38, fill(W, box(34.6, 33, 10.4, 10.4, 2)), fill(F, box(41.2, 33, 3.8, 10.4, 1.8))),
    turned(15, 63, 42, fill(W, box(59, 37.4, 8.4, 8.8, 1.8)), fill(F, box(64.2, 37.4, 3.2, 8.8, 1.6))),
    fill(K, ...PEARLS.flatMap(([y, count, first, step]) => range(count, (i) => disc(first + i * step, y, 2.7)))),
    line(W, 1.8, "M35 34L38.2 63"),
    // A flat film seals the cup.
    fill(W, oval(50, 23.8, 22, 4.4)),
    fill(S, oval(50, 23.4, 19.4, 3.4)),
    fill(W, oval(37, 22.6, 1.8, 0.7), oval(41.6, 25.2, 1.8, 0.7), oval(44, 21.6, 1.8, 0.7), oval(65, 23.2, 1.8, 0.7)),
    fill(D, oval(55, 23.8, 5, 1.6)),
    turned(8, 55, 24, fill(W, poly(51.6, -9, 58.4, -9, 58.4, 24, 51.6, 23.6)), fill(M, box(55.9, -9, 2.5, 32.8))),
  ],
};

/** A drop on its way down; its round end is at y. */
const drop = (x: number, y: number, r: number): string => {
  const at = (dx: number, dy: number) => `${n(x + dx * r)} ${n(y + dy * r)}`;
  return `M${at(0, -2.5)}C${at(0.45, -1.4)} ${at(1, -0.8)} ${at(1, 0)}A${r} ${r} 0 0 1 ${at(-1, 0)}C${at(-1, -0.8)} ${at(-0.45, -1.4)} ${at(0, -2.5)}Z`;
};

const tissues: Motif = {
  ground: F,
  year: K,
  shapes: [
    fill(M, box(-2, 70, 104, 34)),
    fill(F, poly(74, 90, 88, 78, 104, 82, 104, 90, 92, 94)),
    fill(D, box(12, 62, 62, 28)),
    fill(G, poly(74, 62, 88, 50, 88, 78, 74, 90)),
    fill(S, poly(12, 62, 26, 50, 88, 50, 74, 62)),
    fill(P, box(12, 80, 62, 3)),
    fill(F, poly(74, 80, 88, 68, 88, 71, 74, 83)),
    fill(K, oval(50, 56, 19, 3)),
    // One sheet stands out, ready.
    fill(W, "M35 56.4C38 48 40.4 36 42.6 15.6C47 20.4 51.4 25.6 55 32.4C58 28.8 62 25.4 67.4 22.6C65.6 33 65.2 45 67 56.2Q50 61.4 35 56.4Z"),
    fill(P, "M42.6 15.6C47 20.4 51.4 25.6 55 32.4C55.4 42 57 50 59.4 58Q54.6 58.8 50 58.6C47.4 45 44.6 31 42.6 15.6Z"),
    fill(M, "M42.6 15.6C44.6 31 47.4 45 50 58.6Q48 58.6 46.2 58.4C44.4 45 43.4 31 42.6 15.6Z", "M67.4 22.6C65.6 33 65.2 45 67 56.2Q64.4 57.2 61.6 57.7C60 42 62.6 31 67.4 22.6Z"),
    fill(W, drop(20, 26, 4.2), drop(30.6, 42, 3), drop(76, 35, 3.4)),
    line(F, 0.9, "M17.6 26A2.6 2.6 0 0 0 20 28.6M28.9 42A1.8 1.8 0 0 0 30.6 43.8M74 35A2.1 2.1 0 0 0 76 37.1"),
  ],
};

/** The sole of an astronaut's boot, 29 wide and 62 long with straight sides, moved by dx, dy. */
const SOLE: readonly (readonly [number, number])[] = [[42, 31], [51.6, 31], [56.6, 37.4], [56.6, 47], [56.6, 57], [56, 66], [56, 76], [56, 87], [50.6, 93], [42, 93], [33.4, 93], [28, 87], [28, 76], [28, 66], [27.4, 57], [27.4, 47], [27.4, 37.4], [32.4, 31], [42, 31]];
const sole = (dx: number, dy: number): string =>
  SOLE.map(([x, y], i) => `${i === 0 ? "M" : i % 3 === 1 ? "C" : " "}${n(x + dx)} ${n(y + dy)}`).join("") + "Z";
/** Half as long as the broad bars across the sole, from the toes to the heel; a smooth rim runs around them. */
const TREAD = [9, 11.8, 12.6, 12.4, 12.3, 12.1, 12, 11.9, 10.7, 7.1];
const tread = (dy: number): string => TREAD.map((half, i) => box(42 - half, 35.6 + i * 5.5 + dy, half * 2, 3.3)).join("");

const footprint: Motif = {
  ground: K,
  year: P,
  shapes: [
    fill(P, disc(8, 8, 0.8), disc(21, 15, 0.6), disc(43, 7, 0.9), disc(56, 14, 0.6), disc(32, 9, 0.6), disc(91, 19, 0.6)),
    fill(S, disc(24, 28, 11)),
    fill(D, "M24 17A11 11 0 0 1 24 39A15 15 0 0 0 24 17Z"),
    fill(F, "M-2 29C20 25.4 44 25 66 26.4S94 29 104 28V104H-2Z"),
    fill(M, "M-2 29C20 25.4 44 25 66 26.4S94 29 104 28V30.4C92 31.4 84 29.6 66 28.6S20 28.4 -2 32Z"),
    fill(G, oval(85, 41, 9, 2.6), oval(10, 47, 6.4, 1.9), oval(92, 62, 5, 1.6), oval(12, 86, 7, 2.2)),
    fill(M, oval(86, 41.9, 8, 1.9), oval(10.8, 47.7, 5.6, 1.4), oval(92.6, 62.5, 4.4, 1.1), oval(12.8, 86.8, 6.2, 1.6)),
    fill(G, disc(70, 35, 0.9), disc(58, 98, 1.1), disc(20, 60, 0.9), disc(95, 80, 1), disc(66, 48, 0.8)),
    // The light comes from the upper left: a print is dark on that side and bright on the other.
    turned(
      9,
      42,
      62,
      fill(P, sole(2.2, 2.4)),
      fill(K, sole(0, 0)),
      fill(G, sole(1.2, 1.3)),
      fill(K, tread(1.3)),
      fill(M, tread(0)),
    ),
    turned(
      9,
      77,
      78,
      fill(P, "M78 63.6C82.6 63.6 84.6 67.6 84.4 72C84.2 75.6 82.8 78.6 82.6 81.8H74.4C74.2 78.6 72.6 75.6 72.4 72C72.2 67.6 73.4 63.6 78 63.6Z", "M74.4 85.2H82.8V88.4Q82.4 92.6 78.6 92.6T74.4 88.4Z"),
      fill(G, "M77 62.4C81.6 62.4 83.6 66.4 83.4 70.8C83.2 74.4 81.8 77.4 81.6 80.6H73.4C73.2 77.4 71.6 74.4 71.4 70.8C71.2 66.4 72.4 62.4 77 62.4Z", "M73.4 84H81.8V87.2Q81.4 91.4 77.6 91.4T73.4 87.2Z"),
      line(M, 1, "M73.6 67.6l1.8 1.4 1.8-1.4 1.8 1.4 1.8-1.4M73.4 71.8l1.8 1.4 1.8-1.4 1.8 1.4 1.8-1.4M74.4 76l1.6 1.4 1.6-1.4 1.6 1.4 1.4-1.4M75 87.4h5.2"),
    ),
  ],
};

/** A point on the skin of a pineapple: 0 at the top to 1 at the foot, and how far it is turned away from us. */
const onSkin = (down: number, turn: number): [number, number] => {
  const half = 16 * Math.sqrt(1 - ((down - 0.52) / 0.6) ** 2);
  return [55 + half * Math.sin(turn), 51.6 + down * 33.6 + 2 * Math.cos(turn)];
};

/** The skin between a turn and its right edge. */
const skin = (from: number): string => {
  const edge = 1.57;
  const steps = range(25, (i) => i / 24);
  return poly(
    ...[
      ...steps.map((t) => onSkin(t, from)),
      ...steps.map((t) => onSkin(1, from + (edge - from) * t)),
      ...steps.map((t) => onSkin(1 - t, edge)),
      ...steps.map((t) => onSkin(0, edge + (from - edge) * t)),
    ].flat(),
  );
};

/** Its eyes lie between spirals that run both ways round. */
const SPIRAL = (2 * Math.PI) / 11;
const spirals = (way: 1 | -1): string =>
  range(17, (i) => {
    const points = range(41, (step) => step / 40)
      .map((down) => ({ down, turn: (i - 8) * SPIRAL + way * down * 1.9 }))
      .filter(({ turn }) => Math.abs(turn) < 1.52)
      .map(({ down, turn }) => onSkin(down, turn).map(n).join(" "));
    return points.length > 1 ? `M${points.join("L")}` : "";
  }).join("");
const eyes = (): string =>
  range(7, (row) =>
    range(13, (i) => {
      const turn = ((i - 6) * SPIRAL) / 2;
      const [x, y] = onSkin((row * SPIRAL) / 3.8 + 0.02, turn);
      return (row + i) % 2 === 0 || Math.abs(turn) > 1.3 ? "" : disc(x, y, 0.85 * Math.cos(turn * 0.8));
    }).join(""),
  ).join("");

/** A long pointed leaf from the crown of a pineapple. */
const blade = (x: number, y: number, tipX: number, tipY: number, bend: number, w: number): string => {
  const [mx, my] = [(x + tipX) / 2 + bend, (y + tipY) / 2];
  return `M${n(x - w)} ${n(y)}Q${n(mx - w * 1.5)} ${n(my)} ${n(tipX)} ${n(tipY)}Q${n(mx + w * 1.5)} ${n(my)} ${n(x + w)} ${n(y)}Z`;
};

const pineapple: Motif = {
  ground: G,
  year: P,
  shapes: [
    // Under the awning of a food stall.
    fill(K, box(-2, 29, 104, 60)),
    fill(W, `M-2 18H102V28${"a5.2 3.4 0 0 1-10.4 0".repeat(10)}Z`),
    fill(D, ...range(5, (i) => `M${n(-2 + i * 20.8)} 18H${n(8.4 + i * 20.8)}V28a5.2 3.4 0 0 1-10.4 0Z`)),
    line(F, 0.8, "M19 29V38"),
    fill(F, box(17, 37, 4, 3.4, 0.6)),
    fill(S, disc(19, 45, 5.4)),
    fill(W, disc(18.2, 44.6, 2.6)),
    fill(P, box(-2, 86, 104, 6)),
    fill(D, box(-2, 92, 104, 15)),
    fill(M, oval(63, 88.6, 20, 2)),
    // A pile of bowls, and bottles with sauce.
    ...[3, 2, 1, 0].flatMap((i) => [
      fill(W, `M7 ${n(67.6 + i * 3.6)}H29Q28.4 ${n(73 + i * 3.6)} 22 ${n(75.4 + i * 3.6)}H14Q7.6 ${n(73 + i * 3.6)} 7 ${n(67.6 + i * 3.6)}Z`),
      line(D, 0.9, `M7.8 ${n(69.4 + i * 3.6)}H28.2`),
    ]),
    ...([[79, W, M], [89, D, G]] as const).flatMap(([x, tone, shade]) => [
      fill(tone, box(x, 69, 7.6, 18, 1.6), poly(x + 2, 69.4, x + 3.2, 61.6, x + 4.4, 61.6, x + 5.6, 69.4)),
      fill(shade, box(x + 5, 70.6, 2.6, 15.4, 1)),
    ]),
    // Its name sounds like good luck on the way, so it shines a little.
    line(S, 1.3, "M33 56L29.4 54.6M34.4 45.4L31.4 43M75.6 45.4L78.6 43M77 56L80.6 54.6"),
    fill(G, blade(55, 55, 38, 39, -3, 2.4), blade(55, 55, 72, 39, 3, 2.4), blade(55, 55, 35, 48, -2, 2.2), blade(55, 55, 75, 48, 2, 2.2), blade(55, 55, 47, 30, -1.4, 2.8), blade(55, 55, 63, 30, 1.4, 2.8)),
    fill(S, skin(-1.57)),
    fill(D, skin(0.7)),
    line(G, 0.6, spirals(1), spirals(-1)),
    fill(K, eyes()),
    fill(F, blade(55, 56, 41, 43, -2, 2.4), blade(55, 56, 69, 43, 2, 2.4), blade(55, 56, 55, 25, 0, 3.2)),
    fill(M, blade(54, 56, 48.4, 37, -1.6, 1.9)),
    fill(F, blade(56, 56, 62, 38, 1.6, 1.9)),
  ],
};

/** A soap bubble: a thin skin that catches the light at the upper left and once more at the lower right. */
const bubble = (x: number, y: number, r: number): Shape[] => {
  const at = (angle: number, k: number) => `${n(x + r * k * Math.cos((angle * Math.PI) / 180))} ${n(y + r * k * Math.sin((angle * Math.PI) / 180))}`;
  const arc = (from: number, to: number, k: number) => `M${at(from, k)}A${n(r * k)} ${n(r * k)} 0 0 1 ${at(to, k)}`;
  return [
    line(S, r * 0.24, disc(x, y, r * 0.87)),
    line(W, 0.9, disc(x, y, r)),
    line(W, r * 0.17, arc(192, 252, 0.7)),
    line(P, r * 0.1, arc(20, 66, 0.72)),
    fill(W, disc(x + r * 0.05, y - r * 0.66, r * 0.09)),
  ];
};

const bubbles: Motif = {
  ground: D,
  year: K,
  shapes: [
    turned(
      38,
      30,
      74,
      fill(K, box(28.6, 84, 5, 34, 2)),
      fill(W, box(27, 83, 5, 34, 2)),
      line(K, 2.6, disc(31.4, 75.4, 10)),
      line(W, 1.1, ...range(28, (i) => {
        const at = (r: number) => `${n(30 + r * Math.cos((i * Math.PI) / 14))} ${n(74 + r * Math.sin((i * Math.PI) / 14))}`;
        return `M${at(10)}L${at(11.8)}`;
      })),
      // The film in the ring is as thin as the bubbles.
      fill(D, disc(30, 74, 9.6)),
      line(S, 2, disc(30, 74, 8)),
      line(W, 2.4, disc(30, 74, 10)),
      line(W, 1.2, "M24.6 72.4A5.7 5.7 0 0 1 29 68.4"),
    ),
    // One after the other, each a little larger than the last.
    ...[[46.4, 66.6, 2.6], [54.6, 67.6, 4], [66, 65.4, 5.6], [77.6, 55.4, 7.4], [79, 36.4, 9.6], [57.6, 22.6, 11.4], [29, 31.6, 14.6]].flatMap(([x, y, r]) => bubble(x!, y!, r!)),
  ],
};

/** We look down on the swim ring at this angle. */
const TILT = (42 * Math.PI) / 180;
/** Where a point of its tube is in the picture: how far around the ring, and how far over the tube. */
const onTube = (around: number, over: number): [number, number] => {
  const out = 25.4 + 10 * Math.cos(over);
  return [49 + out * Math.cos(around), 57 + out * Math.sin(around) * Math.sin(TILT) - 10 * Math.sin(over) * Math.cos(TILT)];
};
/** Half of the tube faces us; 0 is its outer edge at this place of the ring, 1 the one in the hole. */
const across = (around: number, share: number): [number, number] =>
  onTube(around, Math.atan2(-Math.sin(around) * Math.cos(TILT), Math.sin(TILT)) + share * Math.PI);
/** A patch of the tube between two directions, in degrees, and two of those shares, which may change on the way. */
const patch = (from: number, to: number, low: (around: number) => number, high: (around: number) => number): string => {
  const at = (t: number) => ((from + (to - from) * t) * Math.PI) / 180;
  const side = (t: number, share: number) => across(at(t), low(at(t)) + (high(at(t)) - low(at(t))) * share);
  const steps = range(13, (i) => i / 12);
  return poly(
    ...[...steps.map((t) => side(t, 0)), ...steps.map((t) => side(1, t)), ...steps.map((t) => side(1 - t, 1)), ...steps.map((t) => side(0, 1 - t))].flat(),
  );
};

const swimring: Motif = {
  ground: K,
  year: P,
  shapes: [
    line(G, 1.4, oval(49, 63, 44, 31), oval(49, 64, 55, 39)),
    line(G, 1.4, "M4 22q4-3 8 0t8 0 8 0M40 14q3-2.4 6 0t6 0M-4 36q3-2.4 6 0t6 0M84 30q3-2.4 6 0t6 0"),
    fill(G, oval(52, 66, 36, 23)),
    // Eight panels, darker towards the water in front and in the hole behind.
    ...range(8, (i) => {
      const [from, to] = [i * 45 + 12, i * 45 + 57.4];
      const [tone, shade] = i % 2 ? ([W, M] as const) : ([S, D] as const);
      return [
        fill(tone, patch(from, to, () => 0, () => 1)),
        fill(shade, patch(from, to, () => 0, (a) => 0.32 * Math.max(0, Math.sin(a)))),
        fill(shade, patch(from, to, (a) => 1 - 0.27 * Math.max(0, -Math.sin(a)), () => 1)),
      ];
    }).flat(),
    line(W, 1.7, `M${range(13, (i) => across(((196 + i * 5) * Math.PI) / 180, 0.4).map(n).join(" ")).join("L")}`),
    fill(K, disc(...across(1.15, 0.52), 1.5)),
    fill(W, ...[[10, 12, 1.5], [24, 28, 1.1], [33, 8, 1.2], [58, 24, 1.4], [51, 9, 1], [78, 22, 1.7], [92, 38, 1.3], [8, 52, 1.6], [48, 34, 1.1], [90, 70, 1.6], [6, 78, 1.2], [22, 90, 1.6], [44, 94, 1.1], [68, 92, 1.7], [88, 86, 1.1], [16, 38, 0.9], [70, 29, 0.9]].map(([x, y, r]) => disc(x!, y!, r!))),
  ],
};

/** Where a fret lies on a string that runs from the nut at y = 7 to the bridge at y = 86. */
const fret = (k: number): number => 7 + 79 * (1 - 2 ** (-k / 12));

/** An electric guitar, neck up, moved by d. */
const guitarBody = (d: number): string => {
  const at = (x: number, y: number) => `${n(x + d)} ${n(y + d)}`;
  return (
    `M${at(46, 59)}C${at(43, 53)} ${at(36, 52)} ${at(34, 57)}C${at(32, 63)} ${at(37, 69)} ${at(35, 76)}C${at(30, 88)} ${at(34, 103)} ${at(50, 103)}` +
    `S${at(70, 88)} ${at(65, 76)}C${at(63, 69)} ${at(68, 63)} ${at(66, 57)}C${at(64, 52)} ${at(57, 53)} ${at(54, 59)}Z`
  );
};
const guitarNeck = (d: number): string => {
  const at = (x: number, y: number) => `${n(x + d)} ${n(y + d)}`;
  return `${box(47 + d, 6 + d, 6, 57.4)}M${at(46, 7)}C${at(44.4, 0)} ${at(44.8, -8)} ${at(50, -9)}S${at(55.6, 0)} ${at(54, 7)}Z`;
};
/** The posts that the six strings are wound on, from the lowest string to the highest. */
const POSTS = [[46.6, 3.4], [46.4, -0.6], [47, -4.6], [53, -4.6], [53.6, -0.6], [53.4, 3.4]] as const;

const guitar: Motif = {
  ground: M,
  year: K,
  shapes: [
    turned(-36, 53.4, 55.4, fill(F, guitarNeck(3.4)), fill(F, guitarBody(3.4))),
    // The lead goes in on the side of the high strings and runs away under the body.
    line(K, 1.6, "M88 71.4C96 65.4 100.8 74 98 85S82 101 68 97 48 90 36 94 18 92 13 80 3 70 -4 78"),
    line(K, 3, "M87 72.2L90.4 69.6"),
    turned(
      -36,
      50,
      52,
      fill(D, guitarBody(0)),
      fill(S, "M34 57C36 52 43 53 46 59L45 60.6C42 56 37.4 55.6 36 59C34.6 63.6 39 69.6 37 76.8C33.4 87 35 96 41.6 101C33 97.4 31 86 35 76C37 69 32 63 34 57Z"),
      fill(K, guitarNeck(0)),
      fill(K, box(42.6, 65.6, 14.8, 4.6, 1.2), box(42.6, 76, 14.8, 4.6, 1.2)),
      fill(W, box(43.6, 85, 12.8, 3, 0.8), disc(61.4, 84, 1.7), disc(62.6, 90.6, 1.7)),
      line(F, 0.4, ...range(21, (i) => `M47 ${n(fret(i + 1))}H53`)),
      fill(P, ...[3, 5, 7, 9, 15, 17, 19].map((k) => disc(50, (fret(k - 1) + fret(k)) / 2, 0.6)), ...[48.6, 51.4].map((x) => disc(x, (fret(11) + fret(12)) / 2, 0.6))),
      line(W, 0.32, ...POSTS.map(([x, y], i) => `M${x} ${y}L${n(47.9 + i * 0.84)} 7L${n(46.6 + i * 1.36)} 86`)),
      fill(P, ...POSTS.map(([x, y]) => disc(x < 50 ? x - 1.7 : x + 1.7, y, 1.1))),
    ),
  ],
};

/** 49 keys from C to C: 29 white ones, the black ones in groups of two and three. */
const WHITE_KEYS = 29;
const isBlackAfter = (white: number): boolean => ![2, 6].includes(white % 7) && white < WHITE_KEYS - 1;

const keys: Motif = {
  ground: S,
  year: K,
  shapes: [
    fill(P, poly(8, -2, 24, -2, 88, 86, 12, 86)),
    fill(D, box(-2, 82, 104, 22)),
    fill(S, oval(50, 92, 40, 6.4)),
    // The stand: two legs that cross, with feet on the floor and arms under the keyboard.
    line(G, 3, "M74 57L27 91"),
    line(K, 3.4, "M26 57L73 91"),
    line(K, 3.4, "M18 92.4H36M64 92.4H82"),
    line(K, 3, "M18 57H34M66 57H82"),
    fill(F, disc(50, 74.2, 1.9)),
    fill(K, box(4, 32, 92, 23, 1.6)),
    fill(G, box(4, 32, 92, 2, 1)),
    fill(S, box(40, 35.6, 14, 4.4, 0.6)),
    fill(D, ...range(5, (i) => disc(12 + i * 5, 37.8, 1.3))),
    fill(F, ...range(8, (i) => box(60 + i * 4, 36.8, 2.4, 2, 0.4))),
    fill(W, box(6.5, 42.4, 87, 11.2)),
    line(F, 0.35, ...range(WHITE_KEYS - 1, (i) => `M${9.5 + i * 3} 42.4V53.6`)),
    fill(K, ...range(WHITE_KEYS, (i) => (isBlackAfter(i) ? box(8.6 + i * 3, 42.4, 1.8, 6.8, 0.2) : ""))),
    line(K, 1.2, "M94 50C102 54 96 74 104 78"),
  ],
};

/** A drum seen from the side: shell, hoops and lugs. */
const shell = (x: number, y: number, w: number, h: number): Shape[] => [
  fill(D, box(x, y, w, h)),
  fill(S, box(x, y, w * 0.36, h)),
  line(K, 0.7, `M${n(x + w * 0.22)} ${n(y + h * 0.24)}V${n(y + h * 0.76)}M${n(x + w * 0.5)} ${n(y + h * 0.24)}V${n(y + h * 0.76)}M${n(x + w * 0.78)} ${n(y + h * 0.24)}V${n(y + h * 0.76)}`),
  fill(K, box(x - 0.6, y - 1, w + 1.2, 2, 0.8), box(x - 0.6, y + h - 1, w + 1.2, 2, 0.8)),
];

/** A cymbal on its stand, tipped a little. */
const cymbal = (x: number, y: number, r: number, tip: number): Shape =>
  turned(tip, x, y, fill(P, oval(x, y, r, r * 0.17)), fill(F, `M${n(x - r)} ${n(y)}A${n(r)} ${n(r * 0.17)} 0 0 0 ${n(x + r)} ${n(y)}Q${n(x)} ${n(y + r * 0.1)} ${n(x - r)} ${n(y)}Z`), fill(S, `M${n(x - r * 0.24)} ${n(y - r * 0.08)}Q${n(x)} ${n(y - r * 0.34)} ${n(x + r * 0.24)} ${n(y - r * 0.08)}Z`));

const drums: Motif = {
  ground: G,
  year: P,
  shapes: [
    fill(F, poly(38, -2, 62, -2, 92, 88, 8, 88)),
    fill(D, box(-2, 86, 104, 18)),
    // Seen from the audience: a right-handed player has the hi-hat on our right and the large tom on our left.
    line(K, 1.2, "M22 31V88M22 80L15 90M22 80L29 90M78 26V88M78 80L71 90M78 80L85 90M88.4 50V88M88.4 80L83 90M88.4 80L94 90"),
    line(K, 1.2, "M9 64V90M31 64V90M73 62V82M73 78L67 88M73 78L79 88"),
    cymbal(22, 30, 17, 6),
    cymbal(78, 25, 14, -10),
    turned(-7, 38, 41, ...shell(28.6, 34, 19, 14)),
    turned(7, 61, 41, ...shell(53, 35.4, 16, 12)),
    ...shell(9.6, 62, 21, 22),
    ...shell(65, 58, 17, 6.4),
    fill(P, oval(88.4, 51.4, 9.4, 1.5)),
    fill(F, oval(88.4, 53.6, 9.4, 1.5)),
    line(K, 1.2, "M88.4 44V51"),
    line(K, 1.4, "M36 84L30 91M64 84L70 91"),
    fill(K, disc(50, 70, 20.6)),
    fill(D, disc(50, 70, 18.8)),
    fill(S, disc(49.2, 69.2, 17.7)),
    fill(W, disc(50, 70, 16)),
    fill(M, "M61.3 58.7A16 16 0 0 1 38.7 81.3A20 20 0 0 0 61.3 58.7Z"),
    fill(K, disc(57.6, 77, 3.4)),
  ],
};

const snail: Motif = {
  ground: F,
  year: K,
  shapes: [
    fill(M, "M-2 66C10 56 26 54 42 60S78 52 104 60V80H-2Z"),
    fill(D, box(-2, 76, 104, 6)),
    fill(K, box(-2, 82, 104, 22)),
    // The danger sign of the roads there, with a plate below that gives the reason; the post is black and white.
    fill(W, box(25.6, 34, 2.8, 47.4)),
    fill(K, box(25.6, 73.8, 2.8, 7.6), box(25.6, 58.6, 2.8, 7.6), box(25.6, 43.4, 2.8, 7.6)),
    fill(D, "M25.2 8.4Q27 5.4 28.8 8.4L42.9 32.8Q44.7 35.9 41.1 35.9H12.9Q9.3 35.9 11.1 32.8Z"),
    fill(W, poly(27, 11.6, 39.1, 32.6, 14.9, 32.6)),
    fill(K, "M27 16.2Q29.2 16.2 29 18.9L27.9 25.7Q27 27.4 26.1 25.7L25 18.9Q24.8 16.2 27 16.2Z", disc(27, 29.7, 1.4)),
    fill(W, box(16.8, 37.4, 20.4, 5.8, 0.6)),
    fill(K, ...range(4, (i) => box(19.1 + i * 4.4, 39, 2.6, 2.6))),
    fill(G, "M17.4 82C17.6 78.6 16.4 76.4 14.2 74.6C18 75 20 77 20.8 79.4C21 76 22.4 73.6 25 72.2C24 75.4 24.2 78.6 24.6 82Z", "M27 82C27.4 79.4 28.6 77.6 31 76.6C30.4 78.4 30.4 80.2 30.8 82Z"),
    // The snail came a long way from the right and has stopped.
    fill(G, "M36 88.4H98L104 90V93H48Q38 93 36 88.4Z"),
    line(W, 2.4, "M40 67L36 54.6M44.6 65L44.4 52.4"),
    line(W, 1.6, "M37 73.4L32.8 75.6"),
    fill(W, "M37 90Q32.4 90 33.2 85.4C34 80.6 36 77 36 72C36 66.4 39.6 63 44.2 63.6C50 64.4 53 71 57 77H80C87 79.4 91 85 98 87.4Q99.4 90 97 90Z"),
    fill(M, "M37 90Q34.4 90 33.4 87.4C46 88.4 58 87 66 81.6H84.6C88.6 84 92.4 85.6 98 87.4Q99.4 90 97 90Z"),
    fill(K, disc(35.6, 53.4, 1.9), disc(44.4, 51.2, 1.9)),
    fill(D, disc(68, 61, 20.6)),
    fill(S, "M83.2 47.1A20.6 20.6 0 1 0 52 73.9A26 26 0 0 0 83.2 47.1Z"),
    line(K, 1.6, "M67 80.6A21.3 21.3 0 0 1 54 61A14.4 14.4 0 0 1 82.8 61A11.8 11.8 0 0 1 59.2 61A9.3 9.3 0 0 1 77.8 61A7 7 0 0 1 63.8 61A4.8 4.8 0 0 1 73.4 61A2.8 2.8 0 0 1 67.8 61"),
    line(W, 1.9, "M51.4 55.6A17.6 17.6 0 0 1 61.6 44.6"),
  ],
};

const doorway: Motif = {
  ground: K,
  year: P,
  shapes: [
    line(G, 0.5, "M-2 14H64M-2 23H54M-2 32H34M-2 41H34M-2 50H34M-2 59H34M-2 68H34M80 23H102M80 32H102M80 41H102M80 50H102M80 59H102M80 68H102"),
    line(G, 0.5, ...range(7, (i) => (i % 2 ? `M4 ${14 + i * 9}v9M24 ${14 + i * 9}v9M94 ${14 + i * 9}v9` : `M14 ${14 + i * 9}v9`)), "M34 14V23M54 14V23M4 -2V14M24 -2V14M44 -2V14M64 -2V14"),
    fill(G, box(-2, 77, 104, 27)),
    fill(S, poly(35, 77, 61, 77, 84, 104, 12, 104)),
    // Behind the threshold a low stage, everything is ready.
    fill(S, box(35, 24, 26, 54)),
    fill(P, poly(39, 24, 44.6, 24, 55, 66, 35, 66, 35, 40)),
    fill(K, poly(37.6, 23, 45, 23, 46.4, 29, 39, 30)),
    line(K, 1, "M58.6 48V65"),
    fill(D, oval(58.4, 48, 5.4, 1.2, -8)),
    fill(K, disc(57.4, 58.6, 7)),
    fill(W, disc(57.4, 58.6, 5.4)),
    line(K, 1.2, "M43.6 45.4V65M43.6 46L47.4 42.6M39.8 65.2L43.6 62.4L47.4 65.2"),
    fill(K, oval(48.4, 41.8, 2.5, 1.7, -42)),
    fill(K, box(35, 65, 26, 6.6)),
    fill(D, box(35, 71.6, 26, 6)),
    line(F, 2.4, "M35 78V24H61V78"),
    // The door stands open towards us, its inner side in the light.
    fill(D, poly(62, 23, 80, 18.6, 80, 89, 62, 79)),
    fill(F, poly(80, 18.6, 82.4, 19.2, 82.4, 88.2, 80, 89)),
    fill(S, poly(66, 30.4, 76, 28.4, 76, 44.4, 66, 44.8)),
    fill(P, poly(66, 30.4, 71, 29.4, 66, 39)),
    line(P, 1.4, "M65.4 54.6L77 56"),
    // A poster, and a bucket for umbrellas.
    fill(P, box(9, 27, 14, 19)),
    fill(D, disc(16, 34.6, 4.2)),
    line(F, 0.8, "M11.8 41.4H20.2M11.8 43.6H17.4"),
    line(W, 1.7, "M13.6 60L12.6 52Q12 48.6 9.2 49T7 52.2M22.4 62L23.8 55"),
    fill(S, "M8.4 60.4L11 58.2L13.4 59.2L15.6 57.4L18.4 58.4L18 72H13Z"),
    line(D, 0.9, "M13.6 60.4L15.4 70"),
    fill(F, "M18.8 61L21.2 60.6L23 62L26.6 62L22.6 72H18Z"),
    line(G, 0.9, "M22.4 63.4L20.8 70"),
    fill(D, poly(10.6, 70, 25, 70, 23.6, 84, 12, 84)),
    fill(S, poly(10.6, 70, 16, 70, 16.4, 84, 12, 84)),
  ],
};

/** A panel of the grille around x: bars along the edges, and a blossom of four petals in the middle. */
const grille = (x: number): string =>
  `M${x - 16} 33H${x + 16}M${x - 16} 67H${x + 16}` +
  [-10, 0, 10].map((dx) => `M${x + dx} 26V33M${x + dx} 67V73`).join("") +
  `M${x - 16} 50H${x - 11}M${x + 11} 50H${x + 16}M${x} 33V39M${x} 61V67` +
  `M${x - 5.5} 44.5A5.5 5.5 0 0 1 ${x + 5.5} 44.5A5.5 5.5 0 0 1 ${x + 5.5} 55.5A5.5 5.5 0 0 1 ${x - 5.5} 55.5A5.5 5.5 0 0 1 ${x - 5.5} 44.5Z` +
  disc(x, 50, 2.6);

const nightWindow: Motif = {
  ground: D,
  year: K,
  shapes: [
    fill(F, box(12, 20.6, 78, 58)),
    fill(K, box(18, 26, 66, 47)),
    fill(P, disc(30, 40, 8.6), disc(47, 37.6, 0.8), disc(59.6, 36.4, 0.8), disc(77, 38.6, 0.7)),
    fill(G, poly(18, 62, 27, 62, 27, 57, 43, 57, 43, 65, 57, 65, 57, 59.6, 72, 59.6, 72, 64, 84, 64, 84, 73, 18, 73)),
    fill(S, box(30.4, 60.6, 3, 2.6), box(36.6, 60.6, 3, 2.6), box(60.4, 63, 3, 2.6)),
    // The iron bars are outside; of the two panes that slide, the left one runs in front.
    line(F, 1, grille(34), grille(68)),
    line(M, 2.6, box(51, 25.9, 33.7, 47.4)),
    line(P, 2.6, box(17.3, 25.9, 34.6, 47.4)),
    fill(K, box(50.8, 47, 2.2, 6.4, 0.8)),
    fill(W, box(7, 78, 88, 4.6)),
    fill(M, box(7, 82.6, 88, 2.2)),
    // A small lamp is on.
    fill(S, poly(66, 78, 86, 78, 89, 82.6, 63, 82.6)),
    line(K, 1.8, "M76 63V77"),
    fill(K, oval(76, 77.6, 5.6, 1.7)),
    fill(S, "M65 64.6Q65 52.6 76 52.6T87 64.6Z"),
    fill(W, "M65 64.6Q65 52.6 76 52.6Q71 56 70.6 64.6Z"),
    fill(K, box(21, 69.4, 9, 9, 1.2)),
    line(K, 1.4, "M29.6 71.6H32.2V75.4H29.6"),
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
  "fest-fireworks": festFireworks,
  "fest-christmas": festChristmas,
  "fest-temple": festTemple,
  "fest-lantern": festLantern,
  "fest-palace": festPalace,
  "fest-lights": festLights,
  postbox,
  campus,
  "campus-avenue": campusAvenue,
  "campus-gym": campusGym,
  street,
  shop,
  boba,
  tissues,
  footprint,
  pineapple,
  bubbles,
  swimring,
  guitar,
  keys,
  drums,
  snail,
  doorway,
  "night-window": nightWindow,
} as const satisfies Record<string, Motif>;

export type MotifId = keyof typeof motifs;

export function motifById(id: string): Motif {
  return Object.hasOwn(motifs, id) ? motifs[id as MotifId] : motifs.envelope;
}
