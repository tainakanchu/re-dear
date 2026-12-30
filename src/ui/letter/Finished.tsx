import { useEffect, useRef, useState } from "react";
import { imageSize } from "../../art/letter.ts";
import { isInsideApp } from "../../share/image.ts";
import { text } from "../../text.ts";
import { useValue } from "../value.ts";
import { letter } from "./letter.ts";

/**
 * The finished picture as a real image, for browsers inside other apps where a long press is the
 * only way to keep it. A data address, because those apps often cannot read blob addresses.
 */
export function Finished() {
  const current = useValue(letter);
  const { png, missing, options, saved } = current;
  const [src, setSrc] = useState<string>();
  const figure = useRef<HTMLElement>(null);

  // Where a download is ignored, the long press is the only way left, so the picture comes into sight.
  useEffect(() => {
    if (saved) figure.current?.scrollIntoView({ block: "nearest" });
  }, [current, saved]);

  useEffect(() => {
    if (!png) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => setSrc(String(reader.result)));
    reader.readAsDataURL(png);
    return () => reader.abort();
  }, [png]);

  if (missing || !src) return null;
  return (
    <figure ref={figure} className="finished" data-old={png === null}>
      <figcaption>{isInsideApp() ? text.image.longPressInApp : text.image.longPress}</figcaption>
      <img src={src} alt={text.image.previewAlt} {...imageSize(options.size)} />
    </figure>
  );
}
