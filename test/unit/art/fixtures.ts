import type { Font } from "../../../src/art/fonts.ts";
import type { Context2D } from "../../../src/art/scene.ts";
import type { StampItem } from "../../../src/art/stamp.ts";

const CITIES = ["台北", "高雄", "台中", "新北", "上海", "香港", "東京", "烏魯木齊"];

/**
 * Nights between 2016 and 2026, oldest first: mostly tour stops, now and then a festival or a show somebody
 * added, perhaps without remembering the day or even the month.
 */
export const nights = (count: number): StampItem[] =>
  Array.from({ length: count }, (_, i): StampItem => {
    const date = new Date(Date.UTC(2016, 0, 9 + Math.floor((i * 3950) / count))).toISOString().slice(0, 10);
    const night = { id: `night-${i}`, date, city: CITIES[i % CITIES.length]! };
    if (i % 11 === 6) {
      return { ...night, id: `own-${i}`, date: date.slice(0, [7, 4, 10][Math.floor(i / 11) % 3]), name: "大學迎新演唱會", motif: "street" };
    }
    if (i % 5 === 3) {
      return { ...night, name: "貢寮國際海洋音樂祭 2023", tour: { title: "音樂祭", kind: "festival", motif: "fest-stage" } };
    }
    const title = "Middle of a Two-way Street";
    return { ...night, name: title, tour: { title, short: "Two-way Street", kind: "oneman", motif: "car" } };
  }).sort((a, b) => a.date.localeCompare(b.date));

/** Chinese characters are square, the longest dash is three of them wide; Latin letters are taken as wide ones. */
export const widthOf = (text: string, size: number, latin = 0.62): number =>
  [...text].reduce((sum, char) => sum + (char === "⸻" ? 3 : char.codePointAt(0)! > 0x2e7f ? 1 : latin) * size, 0);

export const measure = (text: string, _font: Font, size: number): number => widthOf(text, size);

export interface Written {
  text: string;
  /** Edges and baseline in pixels of the image. */
  left: number;
  right: number;
  y: number;
  size: number;
  family: string;
  color: string;
}

type Matrix = [number, number, number, number, number, number];

/** A canvas context that draws nothing and remembers every text with its place on the canvas. */
export class Recorder {
  written: Written[] = [];
  images = 0;
  globalAlpha = 1;
  fillStyle = "";
  strokeStyle = "";
  lineWidth = 1;
  lineCap = "butt";
  lineJoin = "miter";
  textAlign = "start";
  textBaseline = "alphabetic";
  font = "";
  #matrix: Matrix = [1, 0, 0, 1, 0, 0];
  #saved: Matrix[] = [];

  get context(): Context2D {
    return this as unknown as Context2D;
  }

  save() {
    this.#saved.push(this.#matrix);
  }
  restore() {
    this.#matrix = this.#saved.pop() ?? this.#matrix;
  }
  translate(x: number, y: number) {
    const [a, b, c, d, e, f] = this.#matrix;
    this.#matrix = [a, b, c, d, a * x + c * y + e, b * x + d * y + f];
  }
  scale(x: number, y: number) {
    const [a, b, c, d, e, f] = this.#matrix;
    this.#matrix = [a * x, b * x, c * y, d * y, e, f];
  }
  rotate(angle: number) {
    const [a, b, c, d, e, f] = this.#matrix;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    this.#matrix = [a * cos + c * sin, b * cos + d * sin, c * cos - a * sin, d * cos - b * sin, e, f];
  }
  measureText(text: string) {
    return { width: this.#width(text) };
  }
  fillText(text: string, x: number, y: number, maxWidth = Infinity) {
    const [a, b, c, d, e, f] = this.#matrix;
    const scale = Math.hypot(a, b);
    const width = Math.min(maxWidth, this.#width(text)) * scale;
    const at = a * x + c * y + e;
    const left = at - (this.textAlign === "right" || this.textAlign === "end" ? width : this.textAlign === "center" ? width / 2 : 0);
    this.written.push({
      text,
      left,
      right: left + width,
      y: b * x + d * y + f,
      size: this.#size() * scale,
      family: this.font.replace(/^\d+ [\d.]+px /, ""),
      color: this.fillStyle,
    });
  }
  drawImage() {
    this.images++;
  }
  beginPath() {}
  closePath() {}
  moveTo() {}
  lineTo() {}
  quadraticCurveTo() {}
  rect() {}
  clip() {}
  fill() {}
  stroke() {}
  fillRect() {}
  setLineDash() {}

  #width(text: string): number {
    // The Latin handwriting is narrower than the other fonts.
    return widthOf(text, this.#size(), this.font.includes("Nothing You Could Do") ? 0.53 : undefined);
  }

  #size(): number {
    return Number(/([\d.]+)px/.exec(this.font)?.[1]);
  }
}
