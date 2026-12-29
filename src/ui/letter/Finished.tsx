import { useEffect, useState } from "react";
import { imageSize } from "../../art/letter.ts";
import { text } from "../../text.ts";
import { useValue } from "../value.ts";
import { letter } from "./letter.ts";

/**
 * The finished picture as a real image, for browsers inside other apps where a long press is the
 * only way to keep it. A data address, because those apps often cannot read blob addresses.
 */
export function Finished() {
  const { png, missing, options } = useValue(letter);
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    if (!png) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => setSrc(String(reader.result)));
    reader.readAsDataURL(png);
    return () => reader.abort();
  }, [png]);

  if (missing || !src) return null;
  return (
    <figure className="finished" data-old={png === null}>
      <figcaption>{text.image.longPress}</figcaption>
      <img src={src} alt={text.image.previewAlt} {...imageSize(options.size)} />
    </figure>
  );
}
