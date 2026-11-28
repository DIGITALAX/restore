"use client";
import { RefObject, useEffect } from "react";
import {
  IDM_LETTERS,
  MACHINE_SET,
  POSE_ROWS,
  POSE_SETS,
  SWAP,
  machineRim,
  machineSheet,
  rnd,
  smooth,
  star,
} from "../../Home/hooks/useScope";

const LINES = 300;
const FRAME_MS = 1000 / 24;
const PICK_SET = 11;
const PALE = "#d8f4ff";
const HOT = "#e8ff0b";
const WALK_SPEED = 24;
const WALK_STEP = 0.16;
const PICK_STEP = 0.3;
const PICK_FRAMES = 9;
const HOLD_TIME = 4.5;
const HOLD_STEP = 0.22;
const HOLD_LOOP = [12, 13, 14, 15, 14, 13];
const GLITCH_SPAN = 0.55;
const FRAME_WIDE = 640;
const FRAME_SHARE = 0.7;
const RAIN_COUNT = 30;
const RAIN_FALL = 0.72;
const CHIP_BODIES = ["#0c0f14", "#10261c", "#1a1230", "#0b1a33", "#231a0c"];
const CHIP_PINS = ["#e8b84a", "#c9ced6", "#b8862e", "#f2cf6b"];
const CHIP_LIGHTS = ["#e8ff0b", "#22e0f0", "#ff2d8c", "#5cf2a0"];

const drawChip = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  seed: number,
  scale: number,
  t: number,
  alpha: number
) => {
  const wide = Math.max(4, Math.round((8 + rnd(seed * 3.1) * 7) * scale));
  const high = Math.max(2, Math.round((3 + rnd(seed * 5.3) * 3) * scale));
  const left = Math.round(x - wide / 2);
  const top = Math.round(y - high);
  const pins = 3 + Math.floor(rnd(seed * 7.7) * 4);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = alpha;
  ctx.fillStyle =
    CHIP_PINS[Math.floor(rnd(seed * 2.9) * CHIP_PINS.length)];
  for (let pin = 0; pin < pins; pin++) {
    const px = left + 1 + Math.round((pin * (wide - 3)) / Math.max(1, pins - 1));
    ctx.fillRect(px, top - 1, 1, 1);
    ctx.fillRect(px, top + high, 1, 1);
  }
  ctx.fillStyle =
    CHIP_BODIES[Math.floor(rnd(seed * 4.3) * CHIP_BODIES.length)];
  ctx.fillRect(left, top, wide, high);
  ctx.globalAlpha = alpha * 0.55;
  ctx.fillStyle = PALE;
  ctx.fillRect(left, top, wide, 1);
  if (rnd(seed * 6.1) > 0.4 && wide > 6) {
    ctx.fillRect(left + 2, top + Math.floor(high / 2), Math.floor(wide * 0.45), 1);
  }
  ctx.globalAlpha =
    alpha * (0.5 + 0.5 * Math.abs(Math.sin(t * (2 + rnd(seed) * 4) + seed)));
  ctx.fillStyle =
    CHIP_LIGHTS[Math.floor(rnd(seed * 9.1) * CHIP_LIGHTS.length)];
  ctx.fillRect(left + wide - 2, top + 1, 1, 1);
  if (rnd(seed * 8.3) > 0.5) ctx.fillRect(left + 1, top + high - 1, 1, 1);
  ctx.globalAlpha = 1;
};

const drawBackdrop = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  tick: number,
  unit: number
) => {
  SWAP.share = 1;
  SWAP.tick = tick;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#030008";
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;

  const ground = Math.floor(h * 0.975);
  const tall = h * 0.92;
  const pick = POSE_SETS[PICK_SET];
  const walk = POSE_SETS[MACHINE_SET];
  const cell = tall / POSE_ROWS;
  const margin =
    (w - Math.min(Math.min(w, h) * FRAME_SHARE, FRAME_WIDE / unit)) / 2;
  const reach = (pick.anchor * pick.cols - 10) * cell;
  const roomy = margin > w * 0.12;
  const spots = roomy
    ? [w - margin * 0.55, margin * 0.5]
    : [w * 0.72, w * 0.26];
  const stops = spots.map((spot) => spot + reach);
  const enter = w + tall * 0.5;
  const leave = -tall * 0.6;
  const lapse = PICK_FRAMES * PICK_STEP;
  const legs = [
    (enter - stops[0]) / WALK_SPEED,
    lapse,
    Math.max(0.1, (stops[0] - stops[1]) / WALK_SPEED),
    lapse,
    (stops[1] - leave) / WALK_SPEED,
  ];
  const round = legs.reduce((sum, leg) => sum + leg, 0);
  const lap = Math.floor(t / round);
  let left = t - lap * round;
  let leg = 0;
  while (leg < legs.length - 1 && left >= legs[leg]) {
    left -= legs[leg];
    leg++;
  }
  const centre =
    leg === 0
      ? enter - left * WALK_SPEED
      : leg === 1
      ? stops[0]
      : leg === 2
      ? stops[0] - left * WALK_SPEED
      : leg === 3
      ? stops[1]
      : stops[1] - left * WALK_SPEED;
  const picking = leg === 1 || leg === 3;
  const holding = (leg === 2 || leg === 4) && left < HOLD_TIME;
  const seeds = [lap * 2 + 1, lap * 2 + 2];
  const carried = leg === 1 || leg === 2 ? 0 : 1;

  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 150; i++) {
    const pick3 = rnd(i * 8.7);
    star(
      ctx,
      Math.floor(rnd(i * 3.7 + 1) * w),
      Math.floor(rnd(i * 5.9 + 2) * ground * 0.98),
      pick3 > 0.93 ? 3 : pick3 > 0.6 ? 1 : 0,
      Math.floor(rnd(i * 2.3) * 3),
      0.25 + 0.75 * Math.abs(Math.sin(t * (0.4 + rnd(i) * 1.4) + i)),
      i,
      false,
      true
    );
  }
  for (let i = 0; i < 70; i++) {
    star(
      ctx,
      Math.floor(rnd(i * 4.1 + 3) * w),
      Math.floor(ground + 1 + rnd(i * 6.3) * rnd(i * 2.7) * (h - ground)),
      i % 11 ? 0 : 1,
      i % 3,
      0.3 + 0.7 * rnd(i + Math.floor(tick / 4)),
      i,
      true,
      true
    );
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = PALE;
  ctx.fillRect(0, ground, w, 1);
  ctx.globalAlpha = 1;

  for (let i = 0; i < RAIN_COUNT; i++) {
    const span = 6 + rnd(i * 4.7 + 9) * 10;
    const clock = t + rnd(i * 2.1 + 5) * span;
    const turn = Math.floor(clock / span);
    const part = (clock - turn * span) / span;
    const seed = i * 13.7 + turn * 3.3;
    const depth = 0.45 + rnd(i * 6.9 + 2) * 0.75;
    const fall = Math.min(1, part / RAIN_FALL);
    const rest = part > RAIN_FALL ? (part - RAIN_FALL) / (1 - RAIN_FALL) : 0;
    const x =
      rnd(seed * 1.9 + 4) * w +
      Math.sin(clock * (0.6 + rnd(i) * 0.8) + i) * 5 * depth * (1 - fall);
    const y = -12 + fall * fall * (ground + 12);
    const alpha = (0.35 + 0.6 * depth) * (1 - smooth(rest * 1.6));
    if (alpha <= 0.02) continue;
    if (fall < 1) {
      ctx.globalAlpha = 0.22 * depth;
      ctx.fillStyle = i % 4 ? PALE : "#cdb8ff";
      ctx.fillRect(
        Math.round(x),
        Math.round(y - 6 - 16 * fall * depth),
        1,
        Math.round(4 + 14 * fall * depth)
      );
      ctx.globalAlpha = 1;
    }
    drawChip(ctx, x, y, seed, depth, t, alpha);
    if (fall >= 1 && rest < 0.25) {
      ctx.globalCompositeOperation = "lighter";
      star(
        ctx,
        Math.round(x),
        ground - 3,
        depth > 0.8 ? 3 : 1,
        i % 3,
        (1 - rest / 0.25) * depth,
        i,
        true,
        true
      );
      ctx.globalCompositeOperation = "source-over";
    }
  }

  spots.forEach((spot, index) => {
    const taken =
      leg > index * 2 + 1 ||
      (leg === index * 2 + 1 && Math.floor(left / PICK_STEP) >= 4);
    if (taken) return;
    const born = smooth((t - lap * round) / 2);
    drawChip(ctx, spot, ground, seeds[index], 1, t, born);
    ctx.globalCompositeOperation = "lighter";
    star(
      ctx,
      Math.round(spot),
      ground - 5,
      1,
      0,
      born * (0.3 + 0.7 * Math.abs(Math.sin(t * 3 + index))),
      index + 3,
      true,
      true
    );
    ctx.globalCompositeOperation = "source-over";
  });

  const set = picking || holding ? PICK_SET : MACHINE_SET;
  const pose = picking || holding ? pick : walk;
  const frame = picking
    ? 3 + Math.min(PICK_FRAMES - 1, Math.floor(left / PICK_STEP))
    : holding
    ? HOLD_LOOP[Math.floor(left / HOLD_STEP) % HOLD_LOOP.length]
    : Math.floor(t / WALK_STEP) % walk.frames.length;
  const span = pose.cols * cell;
  const origin = Math.round(centre - pose.anchor * span);
  const top = Math.round(ground - tall);
  const edge = picking
    ? Math.min(left, lapse - left)
    : leg === 2 || leg === 4
    ? Math.min(
        left,
        Math.abs(left - HOLD_TIME),
        leg === 2 ? legs[2] - left : 9
      )
    : leg === 0
    ? legs[0] - left
    : 9;
  const tear = 1 - smooth(edge / GLITCH_SPAN);
  ctx.imageSmoothingEnabled = false;
  if (tear > 0) {
    const sheet = machineSheet(frame, set);
    const other = machineSheet(
      Math.floor(t / WALK_STEP) % walk.frames.length,
      MACHINE_SET
    );
    const otherSpan = walk.cols * cell;
    const otherOrigin = Math.round(centre - walk.anchor * otherSpan);
    const cuts = 36;
    for (let cut = 0; cut < cuts; cut++) {
      const pick2 = rnd(cut * 3.7 + tick * 0.83);
      const swap = pick2 < tear * 0.45;
      const slip = (rnd(cut * 5.1 + tick * 0.61) - 0.5) * span * 0.34 * tear;
      if (rnd(cut * 2.3 + tick * 0.47) < tear * 0.16) continue;
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.9;
      ctx.drawImage(
        swap ? other : sheet,
        0,
        (cut * POSE_ROWS) / cuts,
        swap ? walk.cols : pose.cols,
        POSE_ROWS / cuts,
        Math.round((swap ? otherOrigin : origin) + slip),
        top + (cut * tall) / cuts,
        swap ? otherSpan : span,
        tall / cuts + 0.5
      );
    }
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 46; i++) {
      star(
        ctx,
        Math.floor(centre + (rnd(i * 3.3 + tick * 0.4) - 0.5) * span * 1.2),
        Math.floor(top + rnd(i * 5.1 + tick * 0.3) * tall),
        i % 5 ? 0 : 1,
        i % 3,
        tear * rnd(i + tick * 0.5),
        i,
        true,
        true
      );
    }
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.45 * tear * rnd(i + tick * 0.9);
      ctx.fillStyle = i % 2 ? "#cdb8ff" : PALE;
      ctx.fillRect(
        Math.floor(centre - span * 0.7),
        Math.floor(top + rnd(i * 2.9 + tick * 0.7) * tall),
        Math.ceil(span * 1.4),
        1
      );
    }
  } else {
    ctx.globalAlpha = 0.9 + 0.1 * rnd(tick * 0.7);
    ctx.drawImage(machineSheet(frame, set), origin, top, span, tall);
  }
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.14;
  ctx.drawImage(machineSheet(frame, set), origin - 2, top, span, tall);
  ctx.globalAlpha = 1;
  machineRim(frame, set).forEach((spot, order) => {
    if (order % 2) return;
    const x = Math.round(origin + (spot[0] + 0.5) * cell);
    const y = Math.round(top + (spot[1] + 0.5) * cell);
    const glow =
      0.3 + 0.7 * Math.abs(Math.sin(tick * (0.04 + 0.05 * rnd(order * 1.9)) + order));
    ctx.fillStyle =
      order % 18 === 0
        ? `rgba(232, 255, 11, ${glow})`
        : `rgba(236, 242, 255, ${Math.min(1, 0.15 + glow)})`;
    IDM_LETTERS[(order / 2) % 3].forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        if (row[rx] === "1") ctx.fillRect(x - 2 + rx, y - 2 + ry, 1, 1);
      }
    });
  });
  ctx.globalCompositeOperation = "source-over";

  const mark = (picking || holding) && pose.marks ? pose.marks[frame] : null;
  if (mark) {
    const fading = holding ? 1 - smooth((left - HOLD_TIME + 1.2) / 1.2) : 1;
    const hx = origin + mark[0] * cell;
    const hy = top + mark[1] * cell + (frame < 9 ? 2 : 3);
    drawChip(ctx, hx, hy, seeds[carried], frame < 9 ? 1 : 0.8, t, fading);
    if (fading < 1) {
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 14; i++) {
        const angle = rnd(i * 5.1 + lap) * Math.PI * 2;
        const far = (1 - fading) * (6 + 16 * rnd(i * 9.3));
        star(
          ctx,
          Math.round(hx + Math.cos(angle) * far),
          Math.round(hy - 3 + Math.sin(angle) * far),
          i % 4 ? 0 : 3,
          i % 3,
          fading * (1 - fading) * 4 * rnd(i + tick * 0.5),
          i,
          i % 2 === 0,
          true
        );
      }
      ctx.globalCompositeOperation = "source-over";
    }
  }
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = "#000";
  for (let line = 1; line < h; line += 2) ctx.fillRect(0, line, w, 1);
  ctx.globalAlpha = 1;
};

const useBackdrop = (ref: RefObject<HTMLCanvasElement | null>) => {
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let unit = 1;
    const size = () => {
      unit = Math.max(1, canvas.clientHeight / LINES);
      canvas.width = Math.max(160, Math.round(canvas.clientWidth / unit));
      canvas.height = Math.max(160, Math.round(canvas.clientHeight / unit));
      ctx.fillStyle = "#030008";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    size();
    window.addEventListener("resize", size);
    let frame = 0;
    let last = 0;
    let time = 14;
    let tick = 0;
    const loop = (now: number) => {
      if (now - last >= FRAME_MS) {
        time += Math.min(0.1, (now - last) / 1000);
        last = now;
        tick++;
        drawBackdrop(ctx, canvas.width, canvas.height, time, tick, unit);
      }
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", size);
      SWAP.share = 0;
    };
  }, [ref]);
};

export default useBackdrop;
