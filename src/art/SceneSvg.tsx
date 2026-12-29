import { memo, type SVGProps } from "react";
import type { Scene, Shape } from "./scene.ts";

function draw(shape: Shape, key: number) {
  switch (shape.kind) {
    case "path":
      return (
        <path
          key={key}
          d={shape.d}
          fill={shape.fill ?? "none"}
          opacity={shape.opacity}
          {...(shape.stroke && {
            stroke: shape.stroke,
            strokeWidth: shape.width ?? 1,
            strokeLinecap: shape.cap ?? "round",
            strokeLinejoin: "round",
            strokeDasharray: shape.dash?.join(" "),
          })}
        />
      );
    case "text":
      return (
        <text
          key={key}
          x={shape.x}
          y={shape.y}
          fontSize={shape.size}
          fontFamily={shape.family}
          fontWeight={shape.weight}
          fill={shape.fill}
          textAnchor={shape.align}
        >
          {shape.text}
        </text>
      );
    case "turn":
      return (
        <g key={key} transform={`rotate(${shape.by} ${shape.x} ${shape.y})`}>
          {shape.shapes.map(draw)}
        </g>
      );
    case "window":
      return (
        <svg
          key={key}
          x={shape.x}
          y={shape.y}
          width={shape.w}
          height={shape.h}
          viewBox={`0 0 ${shape.side} ${shape.side}`}
          preserveAspectRatio="xMidYMid slice"
          overflow="hidden"
        >
          {shape.shapes.map(draw)}
        </svg>
      );
  }
}

type SceneSvgProps = Omit<SVGProps<SVGSVGElement>, "viewBox" | "children"> & { scene: Scene };

/** Decorative by default: the button or figure around it carries the name. */
export const SceneSvg = memo(function SceneSvg({ scene, ...rest }: SceneSvgProps) {
  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} overflow="visible" aria-hidden="true" {...rest}>
      {scene.shapes.map(draw)}
    </svg>
  );
});
