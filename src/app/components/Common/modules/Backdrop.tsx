"use client";
import { useRef } from "react";
import useBackdrop from "../hooks/useBackdrop";

export default function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  useBackdrop(ref);
  return (
    <canvas
      ref={ref}
      className="flex absolute inset-0 w-full h-full saturate-150 contrast-125"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
