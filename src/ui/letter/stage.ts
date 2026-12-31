/**
 * A letter on a canvas of the page. At rest it is exactly the picture that is sent. In between, its stamps move by
 * themselves, or the whole sheet slips into its envelope and out of it again, or the scroll unfolds it.
 */
import { drawEnvelope, moveEnvelope } from "../../art/envelope.ts";
import { drawStamp, restingPose, type StampPose } from "../../art/landing.ts";
import type { PlacedStamp } from "../../art/layout.ts";
import { drawGround, drawSheet, PAGES, renderLetter, type Page } from "../../art/letter.ts";
import type { StampItem } from "../../art/stamp.ts";
import { afterPaint, now, pace, quiet, setMoving, turnOf, whenIdle, type Pace } from "../motion.ts";
import { endOf, OPEN, poseAt, type Course, type Cue } from "./course.ts";
import * as cues from "./cues.ts";
import { fly, heldInList, targetOf, type Flight, type Target } from "./flight.ts";
import type { Options } from "./letter.ts";
import { between, canvasFor, drawPaper, paperOf, WIDTH } from "./pages.ts";
import { createPictures, layDown, type LaidPicture } from "./pictures.ts";
import { advance, passed, poseOf, rearrange, settled, type Paces, type Place, type Track, type Tracks } from "./tracks.ts";
import { createUnfolding, STILL, type Unfolding } from "./unfolding.ts";

/** The share of its time after which a flying stamp is over its place and is put down on the letter itself. */
const OVER_ITS_PLACE = 0.62;

export interface Stage {
  /**
   * Shows this letter, with a movement if another one is there already and can be seen. What has been drawn before
   * `fonts` settles is drawn again then.
   */
  show: (options: Options, fonts: Promise<unknown>) => void;
  /** Puts the letter into its envelope as if it was going to be sent, and opens it again. */
  post: () => void;
  /**
   * Shows the letter when the scroll has unfolded this share of it: at 0 its envelope is closed, at 1 it is at rest.
   * `covered` is the share of the picture, from above, that the words of the page still lie over.
   */
  unfold: (done: number, covered?: number) => void;
  /** Opens the flap of the closed envelope that far, from 0 to 1, if the scroll has not opened it further. */
  lift: (flap: number) => void;
  dispose: () => void;
}

interface StageOptions {
  /** Whether the letter changes with a movement; a small one only shows how it is now. */
  moves: boolean;
  /** Told where the stamps are, or will be in a moment, in pixels of the image. */
  onPlaced?: (stamps: readonly PlacedStamp[]) => void;
}

/** What is on the canvas, or will be when it has come to rest. */
interface Shown {
  options: Options;
  stamps: readonly PlacedStamp[];
}

/** The next letter with its paper, ready for the stamps to move. */
interface Prepared extends Shown {
  sheet: HTMLCanvasElement;
  /** The paper as it was, if it changes as well. */
  former?: HTMLCanvasElement;
  /** Stamps that only get another place. */
  laid: ReadonlyMap<string, LaidPicture>;
}

const still: Pace = { duration: 0, ease: (share) => share };

const pacesNow = (): Paces => ({
  glide: pace("move"),
  land: pace("move", "linear"),
  drop: pace("put-on", "linear"),
  lift: pace("put-on", "leave"),
});

const pageOf = ({ size }: Options): Page => PAGES[size];
const placeOf = (place: PlacedStamp): Place => ({ id: place.id, rest: restingPose(place) });
const byId = (items: readonly StampItem[]) => new Map(items.map((item) => [item.id, item]));
/** Whether the paper changes as well: the list of nights, the pale prints, the place for the first stamp. */
const hasOtherPaper = (before: Options, after: Options): boolean =>
  after.design === "letter" || before.items.length === 0 || before.missed.length + after.missed.length > 0;
const samePlaces = (a: readonly PlacedStamp[], b: readonly PlacedStamp[]) =>
  a.length === b.length && a.every(({ id, x, y, w }, i) => id === b[i]!.id && x === b[i]!.x && y === b[i]!.y && w === b[i]!.w);

export function createStage(canvas: HTMLCanvasElement, { moves, onPlaced }: StageOptions): Stage {
  const context = canvas.getContext("2d");
  const pictures = createPictures();
  const flights = new Map<string, Flight>();
  let inView = false;
  let request = 0;
  let queued = false;
  /** Something has moved, and the picture itself has still to take its place. */
  let restless = false;

  let wanted: Options | undefined;
  let shown: Shown | undefined;
  let prepared: Prepared | undefined;
  /** The paper that is drawn while something moves, and the size it belongs to. */
  let sheet: { picture: HTMLCanvasElement; page: Page } | undefined;
  /** The paper as it was. The new one fades in over it from one moment to the other. */
  let former: { picture: HTMLCanvasElement; from: number; to: number } | undefined;
  let laid: ReadonlyMap<string, LaidPicture> = new Map();
  let tracks: Tracks = new Map();
  let paces: Paces = { glide: still, land: still, drop: still, lift: still };
  let course: (Course & { then?: () => void }) | undefined;
  /** The other letter is drawn when the sheet of this one is in the envelope. */
  let swapping = false;
  let shape: { from: Page; to: Page; begin: number } | undefined;
  /** The picture of the letter that has just come out. */
  let finished: { options: Options; picture: HTMLCanvasElement } | undefined;
  /** How far the scroll has unfolded the letter, if it does, and with what it is drawn on the way. */
  let unfolded: { done: number; covered?: number } | undefined;
  let unfolding: Unfolding | undefined;
  /** How far the flap is open anyway. */
  let lifted = 0;
  /** All fonts for `wanted` are there. */
  let ready = false;
  /** Something has been drawn without them. */
  let early = false;
  /** The pictures of the stamps have to be made again. */
  let outdated = false;

  /** In points; the canvas has more pixels. */
  let fitted = 0;

  const scale = () => canvas.width / WIDTH;
  const widthAt = (density: number) => Math.min(WIDTH, Math.round(canvas.clientWidth * density));
  const restingWidth = () => widthAt(window.devicePixelRatio);
  /** On the move, two pixels to a point are sharp enough. */
  const movingWidth = () => widthAt(Math.min(2, window.devicePixelRatio));
  const canMove = () => context !== null && shown !== undefined && inView && pace("move").duration > 0;
  const isFolded = () => unfolded !== undefined && unfolded.done < 1;

  function run(): void {
    request ||= requestAnimationFrame(frame);
    restless = true;
    setMoving(canvas, true);
  }

  function pageAt(time: number): Page {
    if (!shape) return sheet?.page ?? PAGES.story;
    const { duration, ease } = pace("move");
    return between(shape.from, shape.to, ease(Math.min(1, (time - shape.begin) / duration)));
  }

  /** Clears the canvas and gives it room for a page. */
  function fit(width: number, height: number): void {
    fitted = canvas.clientWidth;
    canvas.width = width;
    canvas.height = Math.round((width * height) / WIDTH);
  }

  function endFlights(how: "end" | "vanish"): void {
    for (const flight of flights.values()) flight[how]();
    flights.clear();
  }

  /** Draws the picture itself; whatever was moving is over. */
  function rest(): void {
    cancelAnimationFrame(request);
    request = 0;
    restless = false;
    setMoving(canvas, false);
    endFlights("end");
    prepared = sheet = former = course = shape = undefined;
    laid = new Map();
    swapping = false;
    if (outdated) {
      pictures.clear();
      finished = unfolding = undefined;
    }
    outdated = false;
    if (isFolded()) {
      shown = undefined;
      drawUnfolded();
      return;
    }
    const width = restingWidth();
    if (!context || !wanted || !inView || width === 0) {
      // It is drawn when it comes into view.
      shown = undefined;
      return;
    }
    const page = pageOf(wanted);
    fit(width, page.height);
    if (shown && finished?.options === wanted && finished.picture.width === width) {
      context.drawImage(finished.picture, 0, 0);
    } else {
      context.scale(width / page.width, canvas.height / page.height);
      shown = { options: wanted, ...renderLetter(context, wanted) };
      early ||= !ready;
      onPlaced?.(shown.stamps);
    }
    finished = undefined;
    tracks = settled(shown.stamps.map(placeOf));
    if (moves) whenIdle(getReady);
    // Whoever has come back from the list may go on to where it is folded.
    if (unfolded) whenIdle(() => inView && !isFolded() && wanted && unfoldingOf(wanted));
  }

  /** Draws everything again, the pictures of the stamps too, as soon as nothing is moving. */
  function drawAgain(): void {
    outdated = true;
    if (request === 0 && !queued) rest();
  }

  /** Makes the pictures of the stamps while nobody waits for them, one at a time. */
  function getReady(): void {
    if (!shown || request || queued || !canMove()) return;
    const items = byId(shown.options.items);
    const across = movingWidth() / WIDTH;
    if (shown.stamps.some((place) => pictures.prepare(items.get(place.id)!, place, place.w * across, true))) {
      whenIdle(getReady);
    }
  }

  function change(): void {
    queued = false;
    if (!wanted) return;
    if (wanted === (prepared ?? shown)?.options) {
      if (restless && request === 0) rest();
      return;
    }
    if (!moves || !shown || !canMove()) rest();
    else if (course || wanted.design !== shown.options.design || wanted.size !== shown.options.size) slip();
    else moveStamps(shown, wanted);
  }

  /** The other letter has the same paper: its stamps make room, come and go. */
  function moveStamps(before: Shown, options: Options): void {
    const page = pageOf(options);
    const width = movingWidth();
    const across = width / WIDTH;
    const [picture, ctx] = canvasFor(page, width);
    const stamps = drawSheet(ctx, options);
    if (!request && samePlaces(before.stamps, stamps)) {
      rest();
      return;
    }
    let paper: HTMLCanvasElement | undefined;
    if (hasOtherPaper(before.options, options)) {
      const [copy, copyContext] = canvasFor(page, width);
      if (sheet) drawPapers(copyContext, now());
      else drawSheet(copyContext, before.options);
      paper = copy;
    }
    const target = targetOf(canvas, WIDTH);
    const items = byId([...before.options.items, ...options.items]);
    const old = new Map(before.stamps.map((place) => [place.id, place]));
    const next = new Map<string, LaidPicture>();
    for (const place of [...before.stamps, ...stamps]) {
      const held = tracks.has(place.id) ? null : originOf(place.id, target);
      pictures.prepare(items.get(place.id)!, place, Math.max(place.w, held?.w ?? 0) * across);
    }
    for (const place of stamps) {
      const from = old.get(place.id);
      const stamp = pictures.get(place.id);
      // In a crowd hardly any of them turns or changes its size.
      const same = from && Math.abs(from.w / place.w - 1) < 0.04 && Math.abs(from.angle - place.angle) < 0.6;
      if (same && stamp) next.set(place.id, layDown(stamp, restingPose(place), across));
    }
    pictures.finish([picture, ...(paper ? [paper] : []), ...[...next.values()].map((one) => one.picture)]);
    early ||= !ready;
    prepared = { options, stamps, sheet: picture, former: paper, laid: next };
    onPlaced?.(stamps);
    // The movement begins with the frame in which it can first be seen, however long all this took.
    run();
  }

  /** Where in the list a stamp was put on. Nowhere, if it was on already and is only new to the letter. */
  function originOf(id: string, target: Target): StampPose | null {
    return shown?.options.selected.some((item) => item.id === id) ? null : heldInList(id, target);
  }

  function begin(next: Prepared, time: number): void {
    const staying = new Set(next.stamps.map(({ id }) => id));
    for (const [id, flight] of flights) {
      if (staying.has(id)) continue;
      flight.vanish();
      flights.delete(id);
      tracks.delete(id);
    }
    const target = targetOf(canvas, WIDTH);
    const count = next.stamps.filter(({ id }) => !tracks.has(id)).length;
    let turn = 0;
    paces = pacesNow();
    tracks = rearrange(tracks, next.stamps.map(placeOf), time, paces, ({ id, rest: to }): Omit<Track, "to"> => {
      const start = time + turnOf(turn++, count);
      const from = originOf(id, target);
      const picture = pictures.get(id);
      const { duration } = paces.land;
      const flight = from && picture && fly(picture, { from, to, target, begin: start, duration, until: OVER_ITS_PLACE });
      if (from && flight) {
        flights.set(id, flight);
        return { way: "land", from: { ...from, alpha: 1 }, begin: start };
      }
      // It is put down from right above its place, after those that fly by the same tap.
      const above = { ...to, y: to.y - to.w * 0.2, angle: to.angle - 7, lift: 1, alpha: 0 };
      const wait = turn > 1 && flights.size > 0 ? duration - paces.drop.duration : 0;
      return { way: "drop", from: above, begin: start + wait };
    });
    if (next.former) {
      // The empty place stays until the first stamp covers it.
      const wait = shown?.options.items.length === 0 ? (flights.size > 0 ? paces.land : paces.drop).duration : 0;
      former = { picture: next.former, from: time + wait, to: time + Math.max(wait, paces.glide.duration) };
    }
    sheet = { picture: next.sheet, page: pageOf(next.options) };
    laid = next.laid;
    shown = next;
    fit(next.sheet.width, sheet.page.height);
  }

  /** From now on the sheet is one picture, as it is at this moment. */
  function freeze(): void {
    if (course || !shown) return;
    endFlights("vanish");
    prepared = former = undefined;
    tracks = new Map();
    const page = pageOf(shown.options);
    sheet = { picture: paperOf(canvas, page, movingWidth()), page };
    fit(movingWidth(), page.height);
  }

  function send(next: readonly Cue[], then?: () => void): void {
    const time = now();
    course = { from: course ? poseAt(course, time) : OPEN, cues: next, begin: time, then };
    run();
  }

  /** The picture gets the size of the other letter. */
  function reshape(to: Page): void {
    const time = now();
    const from = pageAt(time);
    if ((shape?.to ?? from).height === to.height) return;
    shape = { from, to, begin: time };
    fit(canvas.width, Math.max(from.height, to.height));
  }

  /** The sheet slips into its envelope, and the other one comes up out of it. */
  function slip(): void {
    if (!wanted) return;
    freeze();
    reshape(pageOf(wanted));
    if (swapping) run();
    else send(cues.slipIn(), swap);
    swapping = true;
  }

  /** While the envelope lies still there is time to draw the other letter. */
  function swap(): void {
    swapping = false;
    if (!wanted) return;
    comeWith(wanted);
    request = requestAnimationFrame(() => {
      request = 0;
      // In the meantime another one may be wanted.
      if (swapping) run();
      else send(cues.comeOut(course ? poseAt(course, now()) : OPEN));
    });
  }

  /** The sheet in the envelope is a finished letter from now on. */
  function comeWith(options: Options): void {
    const page = pageOf(options);
    const [picture, ctx] = canvasFor(page, restingWidth());
    const { stamps } = renderLetter(ctx, options);
    early ||= !ready;
    finished = { options, picture };
    shown = { options, stamps };
    sheet = { picture: paperOf(picture, page, canvas.width), page };
    pictures.finish([sheet.picture]);
    onPlaced?.(stamps);
  }

  function frame(): void {
    request = 0;
    const time = now();
    if (prepared) begin(prepared, time);
    prepared = undefined;
    const moving = advance(tracks, time, paces) || time < (former?.to ?? 0);
    draw(time);
    if (course && time >= endOf(course)) {
      const { then } = course;
      course = then && { from: poseAt(course, time), cues: [], begin: time };
      if (then) {
        then();
        return;
      }
    }
    if (moving || course) run();
    // The picture itself takes longer to draw, so it waits for a quiet moment.
    else whenIdle(() => request === 0 && !queued && rest());
  }

  function draw(time: number): void {
    if (!context || !sheet) return;
    const ctx = context;
    const pose = course ? poseAt(course, time) : OPEN;
    const page = pageAt(time);
    const { page: sheetPage } = sheet;
    ctx.setTransform(scale(), 0, 0, scale(), 0, 0);
    ctx.clearRect(0, 0, WIDTH, canvas.height / scale());
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, page.width, page.height);
    ctx.clip();
    drawGround(ctx, page);
    ctx.save();
    // By itself it lies a little askew; it is straight again before much of the sheet is out.
    moveEnvelope(ctx, page, pose.away, -6 * pose.away ** 3);
    drawEnvelope(ctx, page, pose, () => {
      // When the picture gets another size, the sheet goes along with the envelope as long as it is out: its lower end
      // must not come into view.
      const [up, down] = [page.paper.y - sheetPage.paper.y, page.pocket[0] - sheetPage.pocket[0]];
      ctx.translate(0, up + pose.out * Math.max(0, down - up));
      drawPapers(ctx, time);
      drawStamps(ctx, time, false);
    });
    ctx.restore();
    drawStamps(ctx, time, true);
    ctx.restore();
  }

  function drawPapers(ctx: CanvasRenderingContext2D, time: number): void {
    if (!sheet) return;
    const share = !former || time >= former.to ? 1 : Math.max(0, (time - former.from) / (former.to - former.from));
    if (former && share < 1) drawPaper(ctx, former.picture, sheet.page);
    ctx.globalAlpha = paces.glide.ease(share);
    drawPaper(ctx, sheet.picture, sheet.page);
    ctx.globalAlpha = 1;
  }

  /** Those that lie on the sheet, or those that are held over it. */
  function drawStamps(ctx: CanvasRenderingContext2D, time: number, held: boolean): void {
    for (const [id, track] of tracks) {
      const pose = poseOf(track, time, paces);
      const picture = pictures.get(id);
      if (!picture || (pose.lift > 0) !== held) continue;
      const flight = flights.get(id);
      if (flight) {
        if (passed(track, time, paces) < OVER_ITS_PLACE) continue;
        flight.end();
        flights.delete(id);
      }
      const copy = track.way === "glide" ? laid.get(id) : undefined;
      if (copy) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(copy.picture, Math.round(pose.x * scale() - copy.left), Math.round(pose.y * scale() - copy.top));
        ctx.restore();
        continue;
      }
      ctx.globalAlpha = pose.alpha;
      drawStamp(ctx, picture, pose);
      ctx.globalAlpha = 1;
    }
  }

  /** Made once for every letter and size. What it takes is made while nobody waits for it, one thing at a time. */
  function unfoldingOf(options: Options): Unfolding {
    const width = movingWidth();
    if (unfolding?.options === options && unfolding.width === width) return unfolding;
    const next = createUnfolding(options, width, pictures);
    unfolding = next;
    early ||= !ready;
    whenIdle(function rehearse() {
      if (ready && unfolding === next && next.prepare()) whenIdle(rehearse);
    });
    return next;
  }

  /** Draws the letter as far as the scroll has unfolded it. */
  function drawUnfolded(): void {
    if (!context || !wanted || !unfolded || canvas.clientWidth === 0) return;
    // The picture itself is no longer on the canvas.
    shown = undefined;
    const current = unfoldingOf(wanted);
    const { width } = current;
    const { height } = pageOf(wanted);
    if (canvas.width !== width || canvas.height !== Math.round((width * height) / WIDTH)) fit(width, height);
    current.draw(context, unfolded.done, unfolded.covered, lifted);
  }

  const view = new IntersectionObserver(
    (entries) => {
      inView = entries.at(-1)?.isIntersecting ?? false;
      if (!inView || request || queued || isFolded()) return;
      if (shown?.options !== wanted || canvas.clientWidth !== fitted) rest();
    },
    // A letter that is just about to come into view, like that on the sheet of a phone, is ready when it does.
    { rootMargin: "25% 0px" },
  );
  const size = new ResizeObserver(() => {
    // When another letter is about to be shown, the movement to that one fits the canvas to its new size.
    if (canvas.clientWidth !== fitted && !queued) rest();
  });
  // Before anything is drawn, the canvas is lower than its place.
  view.observe(canvas.parentElement ?? canvas);
  size.observe(canvas);

  // While another app is in front, a phone may throw away all that has been drawn, the pictures in memory too. Most
  // browsers say when the canvas can be drawn on again. Safari says nothing, so there it is done after every return.
  const comeBack = () => !document.hidden && afterPaint(drawAgain);
  if ("oncontextrestored" in canvas) canvas.addEventListener("contextrestored", drawAgain);
  else document.addEventListener("visibilitychange", comeBack);

  return {
    show(options, fonts) {
      wanted = options;
      ready = false;
      void fonts.then(() => {
        if (wanted !== options) return;
        ready = true;
        outdated ||= early;
        early = false;
        if (outdated) drawAgain();
      });
      if (queued) return;
      if (moves && shown && canMove() && (options.design !== shown.options.design || options.size !== shown.options.size)) {
        // The envelope can move at once.
        change();
        return;
      }
      queued = true;
      afterPaint(change);
    },
    post() {
      if (course || queued || !canMove()) return;
      freeze();
      send(cues.post());
    },
    unfold(done, covered) {
      const wasFolded = isFolded();
      unfolded = { done: done < STILL ? done : 1, covered };
      if (wasFolded || isFolded()) drawUnfolded();
      // The picture itself takes longer to draw, so it waits until the page has stopped.
      if (wasFolded && !isFolded()) void quiet().then(() => !isFolded() && !shown && request === 0 && !queued && rest());
    },
    lift(flap) {
      lifted = flap;
      setMoving(canvas, flap > 0 && isFolded());
      if (isFolded()) drawUnfolded();
    },
    dispose() {
      view.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", comeBack);
      cancelAnimationFrame(request);
      setMoving(canvas, false);
      wanted = undefined;
      endFlights("end");
    },
  };
}
