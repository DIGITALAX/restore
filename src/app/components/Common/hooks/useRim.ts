"use client";
import { RefObject, useEffect } from "react";
import { IDM_LETTERS, rnd, star } from "../../Home/hooks/useScope";
import caja from "../../../lib/caja.json";

const GRID = caja.size;

const LINES = 300;
const FRAME_MS = 1000 / 24;
const CELL = 2;
const SPACING = 4;
const TONES = Array.from({ length: 16 }, (_, level) => {
  const light = level / 15;
  const lum = Math.min(255, (0.06 + 1.02 * Math.pow(light, 0.95)) * 255);
  return [
    Math.round(lum * 0.8),
    Math.round(lum * 0.9),
    Math.round(Math.min(255, lum + 22)),
  ];
});

const trace = (wide: number, high: number) => {
  const tones = new Uint8Array(wide * high);
  const lum = new Float32Array(wide * high);
  const filled = new Uint8Array(wide * high);
  for (let row = 0; row < high; row++) {
    const from = Math.min(GRID - 1, Math.floor(((row + 0.5) / high) * GRID));
    for (let col = 0; col < wide; col++) {
      const at =
        from * GRID +
        Math.min(GRID - 1, Math.floor(((col + 0.5) / wide) * GRID));
      filled[row * wide + col] = caja.solid[at] === "1" ? 1 : 0;
      lum[row * wide + col] =
        parseInt(caja.lum.slice(at * 2, at * 2 + 2), 16) / 255;
    }
  }
  const solid = (col: number, row: number) =>
    col >= 0 &&
    row >= 0 &&
    col < wide &&
    row < high &&
    filled[row * wide + col] === 1;
  for (let row = 0; row < high; row++) {
    for (let col = 0; col < wide; col++) {
      if (!solid(col, row)) continue;
      const at = row * wide + col;
      const side = solid(col + 1, row) ? lum[at + 1] : lum[at];
      const below = solid(col, row + 1) ? lum[at + wide] : lum[at];
      const edge = Math.min(
        1,
        (Math.abs(side - lum[at]) + Math.abs(below - lum[at])) * 4.5
      );
      const tone = 0.1 + 0.72 * Math.pow(lum[at], 0.85) + 0.5 * edge;
      tones[at] = Math.max(1, Math.min(15, Math.round(tone * 15)));
    }
  }
  const open = new Uint8Array(wide * high);
  const queue: number[][] = [];
  for (let step = 0; step < wide; step++) {
    queue.push([step, 0], [step, high - 1]);
  }
  for (let step = 0; step < high; step++) {
    queue.push([0, step], [wide - 1, step]);
  }
  while (queue.length) {
    const [col, row] = queue.pop() as number[];
    if (col < 0 || row < 0 || col >= wide || row >= high) continue;
    if (open[row * wide + col] || solid(col, row)) continue;
    open[row * wide + col] = 1;
    queue.push([col + 1, row], [col - 1, row], [col, row + 1], [col, row - 1]);
  }
  const outside = (col: number, row: number) =>
    col < 0 ||
    row < 0 ||
    col >= wide ||
    row >= high ||
    open[row * wide + col] === 1;
  const rim: number[][] = [];
  for (let row = 0; row < high; row++) {
    for (let col = 0; col < wide; col++) {
      if (!solid(col, row)) continue;
      if (
        !outside(col - 1, row) &&
        !outside(col + 1, row) &&
        !outside(col, row - 1) &&
        !outside(col, row + 1)
      ) {
        continue;
      }
      if (
        rim.some(
          (cell) => Math.abs(cell[0] - col) + Math.abs(cell[1] - row) < SPACING
        )
      ) {
        continue;
      }
      rim.push([col, row]);
    }
  }
  return { tones, rim };
};

const useRim = (ref: RefObject<HTMLCanvasElement | null>) => {
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let tones = new Uint8Array(0);
    let rim: number[][] = [];
    let wide = 0;
    let high = 0;
    const size = () => {
      const unit = Math.max(1, window.innerHeight / LINES);
      canvas.width = Math.max(40, Math.round(canvas.clientWidth / unit));
      canvas.height = Math.max(40, Math.round(canvas.clientHeight / unit));
      wide = Math.ceil(canvas.width / CELL);
      high = Math.ceil(canvas.height / CELL);
      const traced = trace(wide, high);
      tones = traced.tones;
      rim = traced.rim;
    };
    size();
    window.addEventListener("resize", size);
    const watch = new ResizeObserver(size);
    watch.observe(canvas);
    let frame = 0;
    let last = 0;
    let tick = 0;
    const loop = (now: number) => {
      if (now - last >= FRAME_MS) {
        last = now;
        tick++;
        const t = now / 1000;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "source-over";
        for (let row = 0; row < high; row++) {
          const torn = rnd(row * 3.1 + Math.floor(tick / 2) * 0.77) > 0.985;
          const slip = torn
            ? Math.round((rnd(row + tick) - 0.5) * 6)
            : 0;
          for (let col = 0; col < wide; col++) {
            const tone = tones[row * wide + col];
            if (!tone) continue;
            const snow = rnd(col * 1.7 + row * 5.3 + tick * 0.91);
            const level = Math.max(
              1,
              Math.min(15, tone + (snow > 0.94 ? 3 : snow < 0.05 ? -3 : 0))
            );
            const shade = TONES[level];
            const alpha =
              0.84 + 0.16 * Math.sin(t * 2.1 + row * 7.13 + col * 3.71);
            ctx.fillStyle = `rgba(${shade[0]}, ${shade[1]}, ${shade[2]}, ${alpha})`;
            ctx.fillRect((col + slip) * CELL, row * CELL, CELL, CELL);
          }
        }
        ctx.globalCompositeOperation = "lighter";
        rim.forEach((cell, order) => {
          const x = Math.round((cell[0] + 0.5) * CELL);
          const y = Math.round((cell[1] + 0.5) * CELL);
          const glow =
            0.25 +
            0.75 *
              Math.abs(
                Math.sin(tick * (0.03 + 0.05 * rnd(order * 1.9)) + order)
              );
          if (order % 3 === 0) {
            ctx.fillStyle = `rgba(70, 110, 255, ${0.3 * glow})`;
            ctx.fillRect(x - 3, y - 3, 7, 7);
            ctx.fillStyle =
              order % 21 === 0
                ? `rgba(232, 255, 11, ${glow})`
                : `rgba(236, 242, 255, ${Math.min(1, 0.15 + glow)})`;
            IDM_LETTERS[(order / 3) % 3].forEach((line, ry) => {
              for (let rx = 0; rx < line.length; rx++) {
                if (line[rx] === "1") ctx.fillRect(x - 2 + rx, y - 2 + ry, 1, 1);
              }
            });
            return;
          }
          const pick = rnd(order * 8.7);
          star(
            ctx,
            x,
            y,
            pick > 0.93 ? 3 : pick > 0.6 ? 1 : 0,
            order % 3,
            glow * (0.5 + 0.5 * rnd(order + Math.floor(t * 3))),
            order,
            true,
            true
          );
        });
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = "#000";
        for (let line = 1; line < canvas.height; line += 2) {
          for (let col = 0; col < wide; col++) {
            if (tones[Math.floor(line / CELL) * wide + col]) {
              ctx.fillRect(col * CELL, line, CELL, 1);
            }
          }
        }
        ctx.globalAlpha = 1;
      }
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("resize", size);
    };
  }, [ref]);
};

export default useRim;
