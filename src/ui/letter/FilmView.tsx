import { useEffect, useRef, useState } from "react";
import { drawClosed } from "../../art/film.ts";
import { imageSize } from "../../art/letter.ts";
import { text } from "../../text.ts";
import { useMediaQuery } from "../useMediaQuery.ts";
import { useValue } from "../value.ts";
import { filming } from "./film.ts";

const { width, height } = imageSize("story");

/**
 * In the place of the letter, from the tap to the finished film. While it is made one sees its first picture, the closed
 * envelope, and the line under the title is drawn as far as the work has come. Then the envelope opens.
 */
export function FilmView() {
  const current = useValue(filming);
  const [begun, setBegun] = useState(false);
  const place = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The button is always in reach, but the panel may have been scrolled away from here.
    place.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <div ref={place} className="letter-view">
      <div className="letter-paper film-view" style={{ aspectRatio: `${width} / ${height}` }}>
        {current.stage === "ready" && (
          <Player video={current.video} still={current.still} begun={begun} onBegin={() => setBegun(true)} />
        )}
        {!begun && <Envelope done={current.stage === "making" ? current.done : 1} />}
      </div>
    </div>
  );
}

function Envelope({ done }: { done: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const pixels = Math.min(width, Math.round(element.clientWidth * window.devicePixelRatio));
    if (element.width !== pixels) Object.assign(element, { width: pixels, height: Math.round((pixels * height) / width) });
    ctx.setTransform(element.width / width, 0, 0, element.height / height, 0, 0);
    drawClosed(ctx, done);
  }, [done]);

  return (
    <canvas
      ref={canvas}
      className="preview"
      role="progressbar"
      aria-label={text.film.making}
      aria-valuenow={Math.round(done * 100)}
    />
  );
}

/** An address for as long as it is shown. */
function useAddress(blob: Blob): string | undefined {
  const [address, setAddress] = useState<string>();
  useEffect(() => {
    const next = URL.createObjectURL(blob);
    setAddress(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  return address;
}

interface PlayerProps {
  video: Blob;
  still: Blob;
  begun: boolean;
  /** It can be seen: its first picture, or the still where it does not start by itself. */
  onBegin: () => void;
}

/** The finished file itself: what is seen is what is sent. A tap stops it and lets it go on. */
function Player({ video, still, begun, onBegin }: PlayerProps) {
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const calm = useMediaQuery("(prefers-reduced-motion: reduce)");
  const src = useAddress(video);
  const poster = useAddress(still);

  useEffect(() => {
    const element = player.current;
    if (!element) return;
    // A browser may refuse to start it, to save power for instance. Firefox before version 132 does not tell when the
    // first picture is there.
    if (calm) onBegin();
    else element.play().then(() => element.requestVideoFrameCallback?.(onBegin) ?? onBegin(), onBegin);
    return () => {
      // Without a file it lets go of what it has decoded.
      element.removeAttribute("src");
      element.load();
    };
    // Once for each film, whatever else changes.
  }, [src, poster]);

  function toggle() {
    const element = player.current;
    if (element?.paused) void element.play();
    else element?.pause();
  }

  if (!src || !poster) return null;
  return (
    <>
      <video
        ref={player}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        aria-label={text.film.alt}
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {begun && (
        <button type="button" className="film-play" data-playing={playing} onClick={toggle}>
          {playing ? text.film.pause : text.film.play}
        </button>
      )}
    </>
  );
}
