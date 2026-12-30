/** Contact sheet for art.html, only for looking at the drawings while working on them. */
import { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { showById, tourById } from "../../shared/data.ts";
import type { ImageDesign, ImageSize } from "../../shared/types.ts";
import { selectionItems } from "../lib/picker.ts";
import { box, fill } from "./draw.ts";
import { ensureFonts, fonts, type Font } from "./fonts.ts";
import { imageSize, loadLetterFonts, renderLetter, type LetterOptions } from "./letter.ts";
import { motifs } from "./motifs.ts";
import { SceneSvg } from "./SceneSvg.tsx";
import { PICTURE, stampScene, stampTilt, type StampItem } from "./stamp.ts";

const query = new URLSearchParams(location.search);
const list = (key: string, fallback: string) => (query.get(key) ?? fallback).split(",");
const wanted = query.get("ids")?.split(",") ?? Object.keys(motifs);
const sizes = list("sizes", "240,90,40").map(Number);

/** Made-up nights to look at: [motif, first day, cities, name of a festival]. */
const TOURS: [string, string, string, string][] = [
  ["mic", "2016-09-03", "台北 台北 台中 高雄 台北 台南", ""],
  ["guitar", "2016-11-13", "台北", ""],
  ["keys", "2016-12-15", "台北", ""],
  ["tissues", "2017-01-07", "台南", ""],
  ["drums", "2017-01-14", "台北", ""],
  ["footprint", "2017-03-05", "台北", ""],
  ["fest-stage", "2017-04-02", "新北", "春天吶喊 2017"],
  ["snail", "2017-05-20", "台北", ""],
  ["doorway", "2017-09-09", "台北", ""],
  ["night-window", "2017-11-11", "台北", ""],
  ["envelope", "2018-03-17", "高雄 台北", ""],
  ["fest-sea", "2018-07-14", "新北", "貢寮國際海洋音樂祭 2018"],
  ["fest-temple", "2018-09-16", "苗栗", "卓蘭峨崙廟廟會"],
  ["bubbles", "2018-10-27", "廣州", ""],
  ["spectacles", "2018-12-08", "廣州 深圳 上海 杭州 北京 成都", ""],
  ["lemon", "2019-04-20", "台中 台南 高雄 台北", ""],
  ["glass", "2019-06-15", "台北 台中 高雄 台南 新竹 台北", ""],
  ["fest-city", "2019-10-05", "台北", "簡單生活節 2019"],
  ["skyline", "2019-12-01", "上海 杭州 南京 蘇州 北京 武漢 長沙 成都 重慶 廣州 深圳", ""],
  ["swimring", "2019-12-31", "南京", ""],
  ["road", "2020-07-05", "高雄 台中 台北", ""],
  ["fest-forest", "2021-02-27", "台中", "浮現祭 2021"],
  ["fest-christmas", "2021-12-18", "台北", "誠品信義店聖誕音樂會"],
  ["lips", "2022-04-09", "台北 高雄 台中", ""],
  ["campus-avenue", "2022-05-15", "台北", "台大音樂節"],
  ["campus-gym", "2022-06-26", "台中", "共振月台音樂祭"],
  ["fest-stage", "2022-10-29", "高雄", "打狗祭 2022"],
  ["fest-fireworks", "2022-12-31", "基隆", "搖滾基隆城"],
  ["cloud", "2023-02-17", "台北 高雄 台中 香港 杭州 上海 上海 重慶 成都 西安 南京 武漢 長沙 廣州 福州", ""],
  ["pineapple", "2023-03-11", "南京 上海 廈門", ""],
  ["fest-sea", "2023-09-15", "新北", "貢寮國際海洋音樂祭 2023"],
  ["chairs", "2024-04-12", "廣州 深圳 北京 武漢 南京 杭州 上海", ""],
  ["campus", "2024-05-12", "台南", "成大草地音樂祭"],
  ["fest-stage", "2024-10-04", "台南", "浪人祭 2024"],
  ["crossing", "2024-11-03", "東京", "BiKN shibuya 2024"],
  ["blocks", "2024-11-24", "新北 上海", ""],
  ["fest-lights", "2024-12-20", "新竹", "東興圳光藝節"],
  ["mirrorball", "2025-04-05", "台北", ""],
  ["car", "2025-05-11", "高雄 台北 台北 台中 廣州", ""],
  ["fest-forest", "2025-11-02", "台中", "春浪音樂節 2025"],
  ["rabbit", "2025-12-06", "台北 香港 台中 高雄 上海 杭州 成都", ""],
  ["fest-lantern", "2026-02-27", "雲林", "斗六燈海節"],
  ["fest-palace", "2026-05-02", "南投", "文武傳奇慶典嘉年華"],
  ["paixiao", "2026-06-20", "台北", ""],
];

/** What visitors might add: every drawing of their own, dates as good as memory, titles in two languages. */
const OWN: StampItem[] = [
  { id: "own-campus", date: "2019-05", city: "大阪", name: "学園祭ライブ", motif: "campus" },
  { id: "own-mic", date: "2024", city: "渋谷", name: "桜の夜のライブ", motif: "mic" },
  { id: "own-street", date: "2018", city: "台北", name: "街頭的傍晚", motif: "street" },
  { id: "own-shop", date: "2017-11-04", city: "台南", name: "小店裡的不插電之夜", motif: "shop" },
  { id: "own-boba", date: "2022-08", city: "", name: "夜市旁的小舞台", motif: "boba" },
  { id: "own-postbox", date: "2026-10-03", city: "台中", name: "大學迎新演唱會", motif: "postbox" },
];

const tourItems = TOURS.flatMap(([motif, start, stops, festival]) => {
  const tour = [...tourById.values()].find((other) => other.motif === motif && other.kind !== "festival");
  return stops.split(" ").map((city, i): StampItem => {
    const date = new Date(Date.parse(start) + i * 3 * 86_400_000).toISOString().slice(0, 10);
    return {
      id: `${date}-${motif}-${i}`,
      date,
      city,
      name: tour?.title ?? festival,
      tour: tour ?? { title: "音樂祭", kind: "festival", motif },
    };
  });
});
const byDate = (a: StampItem, b: StampItem) => a.date.localeCompare(b.date);
const allItems = [...tourItems, ...OWN].sort(byDate);

/** Every show of the real list. */
const realItems = selectionItems({ shows: [...showById.keys()], own: [] }, { showById, tourById });

/** `count` nights spread over the years; more than there are begin again with other ids. */
function sampleItems(count: number): StampItem[] {
  const rounds = Math.max(1, Math.ceil(count / allItems.length));
  const pool = Array.from({ length: rounds }, (_, round) =>
    allItems.map((item) => ({ ...item, id: `${item.id}-${round}` })),
  ).flat();
  return Array.from({ length: count }, (_, i) => pool[Math.floor(((i + 0.5) * pool.length) / count)]!).sort(byDate);
}

/** `items` is "real" for the latest shows of the list, "tw" for all in Taiwan, "own" for typed ones, or some dates. */
function chosenItems(count: number): StampItem[] {
  const from = query.get("items");
  if (from === null) return sampleItems(count);
  if (from === "own") return OWN.slice(0, count).sort(byDate);
  if (from === "real") return realItems.slice(-count);
  return realItems.filter(({ date, region }) => (from === "tw" ? region === "TW" : from.includes(date)));
}

const Motifs = () =>
  Object.entries(motifs)
    .filter(([id]) => wanted.includes(id))
    .map(([id, motif]) => (
      <figure key={id} style={{ margin: 0 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
          {sizes.map((size) => (
            <SceneSvg
              key={size}
              width={size}
              height={(size * PICTURE.h) / PICTURE.w}
              scene={{
                width: PICTURE.w,
                height: PICTURE.h,
                shapes: [{ kind: "window", ...PICTURE, x: 0, y: 0, side: 100, shapes: [fill(motif.ground, box(-2, -2, 104, 104)), ...motif.shapes] }],
              }}
            />
          ))}
        </div>
        <figcaption>{id}</figcaption>
      </figure>
    ));

const Stamps = () =>
  wanted.map((id) => {
    const item = allItems.find(({ motif, tour }) => (motif ?? tour?.motif) === id)!;
    return (
      <div key={id} style={{ display: "flex", gap: 14, alignItems: "flex-end" }}>
        {(["on", "slot"] as const).flatMap((state) =>
          sizes.map((size) => (
            <SceneSvg
              key={state + size}
              width={size}
              height={(size * 4) / 3}
              scene={stampScene(item, state)}
              style={{ rotate: state === "on" ? `${stampTilt(item.id)}deg` : "0deg" }}
            />
          )),
        )}
      </div>
    );
  });

/** Names that are hard to fit, on stamps as wide as in letters of a few, some and many, at their size on the image. */
const Names = () =>
  [
    ["Nice to Meet You Again", "高雄"],
    ["When nowhere meet Sweet John!", "台北"],
    ["微酸甜攪和的浪漫運行", "台北"],
    ["貢寮國際海洋音樂祭 2023", "新北"],
    ["金曲國際音樂節 金曲星聲代", "台北"],
    ["國立臺灣師範大學校慶演唱會與朋友們的夜晚聚", "台北"],
    ["桜の季節のアコースティックライブ", "渋谷"],
    ["Supercalifragilisticexpi", ""],
    ["祭", ""],
  ].map(([name, city], i) => (
    <div key={name} style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
      {[360, 238, 209, 179, 151, 130].map((width) => (
        <SceneSvg
          key={width}
          width={width}
          height={(width * 4) / 3}
          scene={stampScene({ id: `name-${i}`, date: "2023-11-25", city: city!, name: name! }, "on", width)}
        />
      ))}
    </div>
  ));

/** Stand-ins for a visitor's photo: a dark concert, a bright portrait, a busy street. */
async function samplePhoto(kind: string): Promise<ImageBitmap> {
  const [width, height] = kind === "street" ? [1600, 1000] : [1200, 1600];
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d")!;
  const blob = (x: number, y: number, r: number, inner: string, outer: string) => {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, inner);
    glow.addColorStop(1, outer);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  };
  ctx.fillStyle = kind === "portrait" ? "#cfd8d2" : "#141018";
  ctx.fillRect(0, 0, width, height);
  if (kind === "portrait") {
    blob(300, 300, 900, "#fff8ee", "#cfd8d200");
    ctx.fillStyle = "#3a2a22";
    ctx.beginPath();
    ctx.ellipse(620, 640, 300, 360, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#e8bfa4";
    ctx.beginPath();
    ctx.ellipse(610, 700, 215, 275, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#f4f1ea";
    ctx.beginPath();
    ctx.ellipse(620, 1500, 560, 520, 0, 0, 7);
    ctx.fill();
  } else {
    blob(360, 260, 520, "#7a4bd0cc", "#14101800");
    blob(width - 320, 220, 460, "#ff9a5acc", "#14101800");
    blob(width / 2, 520, 420, "#ffe9c8cc", "#14101800");
    ctx.fillStyle = "#08060a";
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc((i * 137) % width, height - 60 - ((i * 53) % 220), 70 + ((i * 29) % 40), 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = "#f7e6d0";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 211) % width, (i * 97) % (height * 0.6), 6, 6);
  }
  return createImageBitmap(canvas);
}

interface LetterProps {
  count: number;
  design: ImageDesign;
  size: ImageSize;
  photo?: ImageBitmap;
}

function Letter({ count, design, size, photo }: LetterProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const zoom = Number(query.get("zoom") ?? 0.3);
  const { width, height } = imageSize(size);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const options: LetterOptions = {
      items: chosenItems(count),
      missed: sampleItems(Number(query.get("missed") ?? 0)).map((item) => ({ ...item, id: `missed-${item.id}` })),
      name: query.get("name") ?? "小安",
      design,
      size,
      siteLabel: "example.github.io/re-dear",
      ...(photo && { photo }),
    };
    void loadLetterFonts(options).then(() => {
      const started = performance.now();
      renderLetter(ctx, options);
      ctx.canvas.title = `${count}: ${(performance.now() - started).toFixed(0)} ms`;
      ctx.canvas.dataset.ready = "";
    });
  }, [count, design, size, photo]);
  return <canvas ref={canvas} width={width} height={height} style={{ width: width * zoom, height: height * zoom }} />;
}

const photos = await Promise.all(list("photo", "none").map((kind) => (kind === "none" ? undefined : samplePhoto(kind))));

const design = (query.get("design") ?? "stamps") as ImageDesign;

const Letters = () =>
  (list("size", "story,feed") as ImageSize[]).flatMap((size) =>
    list("n", design === "cover" ? "1,2,3,4,5" : "1,2,3,7,12,24,40,80,150").map((count, i) => (
      <Letter
        key={size + count}
        count={Number(count)}
        design={design}
        size={size}
        photo={photos[i % photos.length]}
      />
    )),
  );

const VIEWS: Record<string, () => React.ReactNode> = { motifs: Motifs, stamps: Stamps, names: Names, letters: Letters };
const View = VIEWS[query.get("view") ?? "motifs"] ?? Motifs;

const written = allItems.map(({ city, name }) => city + name).join("") + "0123456789.月…";
await ensureFonts(new Map<Font, string>([[fonts.bold, written], [fonts.serif, written]]));

createRoot(document.getElementById("root")!).render(
  <div style={{ display: "flex", flexWrap: "wrap", gap: 18, padding: 18 }}>
    <View />
  </div>,
);
