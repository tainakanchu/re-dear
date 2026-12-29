import { describe, expect, it } from "vitest";
import { showById, tourById } from "../../../shared/data.ts";
import { motifById, motifs, type Motif } from "../../../src/art/motifs.ts";
import { palette } from "../../../src/art/palette.ts";
import type { PathShape, Shape } from "../../../src/art/scene.ts";

const paths = (shapes: readonly Shape[]): PathShape[] =>
  shapes.flatMap((shape) => (shape.kind === "path" ? [shape] : shape.kind === "text" ? [] : paths(shape.shapes)));

const all = Object.entries<Motif>(motifs);

describe("motifs", () => {
  it.each(all)("%s keeps to the palette and has readable paths", (_, { ground, year, shapes }) => {
    const tones: string[] = Object.values(palette);
    expect(tones).toContain(ground);
    expect(tones).toContain(year);
    const drawn = paths(shapes);
    expect(drawn.length).toBeGreaterThan(5);
    for (const { d, fill, stroke } of drawn) {
      expect(d).toMatch(/^M-?[\d.]+ ?-?[\d.]+[MLHVCSQTAZmlhvcsqtaz\d\s.,-]*$/);
      for (const tone of [fill, stroke]) if (tone !== undefined) expect(tones).toContain(tone);
      expect(fill ?? stroke).toBeDefined();
    }
  });

  it("stay light, because a page or a letter can hold many of them", () => {
    for (const [id, { shapes }] of all) {
      const drawn = paths(shapes);
      expect(drawn.length, id).toBeLessThan(150);
      expect(drawn.reduce((sum, { d }) => sum + d.length, 0), id).toBeLessThan(20_000);
    }
  });

  it("contain no lettering", () => {
    const kinds = (shapes: readonly Shape[]): string[] =>
      shapes.flatMap((shape) => [shape.kind, ...("shapes" in shape ? kinds(shape.shapes) : [])]);
    for (const [, { shapes }] of all) expect(kinds(shapes)).not.toContain("text");
  });

  it("exist under every name that the list of shows uses", () => {
    const used = [...tourById.values(), ...showById.values()].flatMap(({ motif }) => motif ?? []);
    expect(Object.keys(motifs)).toEqual(expect.arrayContaining([...new Set(used)]));
  });

  it("fall back to the envelope for an unknown drawing", () => {
    expect(motifById("rabbit")).toBe(motifs.rabbit);
    for (const id of ["tram", "", "toString"]) expect(motifById(id)).toBe(motifs.envelope);
  });
});
