"use client";
import { useRef } from "react";
import useRim from "../hooks/useRim";

export default function Rim() {
  const ref = useRef<HTMLCanvasElement>(null);
  useRim(ref);
  return (
    <canvas
      ref={ref}
      className="flex absolute inset-0 w-full h-full pointer-events-none saturate-150 contrast-125"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
