import { RefObject, useEffect, useRef } from "react";
import { ATTACK_TIME, STREAMS, TOTAL_SUPPLY } from "../../../lib/distribution";
import { LANGUAGES } from "../../../lib/languages";
import poses from "../../../lib/poses.json";
import { SCENES, SOUND_KEY } from "../../../lib/story";
import { TIMELINE } from "../../../lib/timeline";
import { HACK_TRACE } from "../../../lib/trace";
import { sharedScore } from "./score";
import { accented } from "./accents";
import { LangCode } from "../../Common/types/common.types";
import {
  ChainStream,
  ControlName,
  FigureSpot,
  PoseSet,
  HitBox,
  PlayState,
  SceneText,
  ScopeLayout,
} from "../types/home.types";

const LINES = 300;
const MIN_WIDE = 280;
const FORMATS = {
  mobile: { wide: 280, tall: [3, 3, 3, 3] },
  tablet: { wide: 320, tall: [3, 3, 3, 3] },
};
const FRAME_MS = 1000 / 24;
const DAY = 86400000;
const GAP_STARS = 54;
const FLOOD_TIME = 6;
const FLOOD_STARS = 560;
const ATTACK_LABEL = "27-08-26";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const FIELD_STARS = 300;
const TRANSITION = 2.4;
const FALL_SLOW = 0.03;
const FALL_FAST = 0.3;
const FALL_DELAY = 0;
const FALL_RAMP = 7;
const TYPE_START = 7.5;
const TYPE_STEP = 0.11;
const TYPE_PAUSE = 2;
const SURGE_TIME = 4;
const SURGE_GAIN = 0.16;
const SURGE_STARS = 520;
const PINK = "rgba(255, 45, 140, 0.75)";
const CYAN = "rgba(34, 224, 240, 0.75)";
const PALE = "#d8f4ff";
const CROSS_ROWS = [0.04, 0.5, 0.96];
const CROSS_YEARS = [2022, 2024, 2026];
const BANDS = [
  { color: "242, 246, 255", size: 1 },
  { color: "185, 196, 214", size: 2 },
  { color: "111, 134, 184", size: 3 },
  { color: "47, 79, 158", size: 4 },
  { color: "22, 42, 102", size: 6 },
  { color: "10, 20, 54", size: 8 },
  { color: "5, 8, 22", size: 11 },
];

const LETTER_SHARE = 0.34;
const FIGURE_RIM = 440;
const FIGURE_BODY = 760;
const FIGURE_GROW_AT = 3.4;
const FIGURE_GROW = 6;
const HEAD_SET = 4;
const AWAY_SET = 5;
export const MACHINE_SET = 6;
const SIGN_WORDS_AT = 5;
const SIGN_SWAP_AT = 11;
const SIGN_MACHINE_AT = 16;
const GIANT_AT = 22;
const GIANT_WALK = 30;
const GIANT_LEVEL = 12;
const GIANT_STEP = 0.5;
const GIANT_STOP = 0.4;
const LEDGE_SET = 7;
const KNEEL_SET = 8;
const LEDGE_AT = GIANT_WALK + 1.5;
const LEDGE_FORM = 2.5;
const LEDGE_WALK = 9;
const LEDGE_STEP = 0.11;
const LEDGE_GIRL = 0.13;
const ASK_AT = LEDGE_AT + LEDGE_FORM + LEDGE_WALK + 3.5;
const ASK_STEP = 0.075;
const ASK_TIME = 4.5;
const BEND_AT = ASK_AT + ASK_TIME + 3.5;
const BEND_STEP = 0.34;
const REACH_SET = 9;
const POINT_SET = 10;
const KNEEL_HIGH = 388;
const REACH_HIGH = 284;
const REACH_TIP = 0.357;
const POINT_TIP = [0.281, 0.961];
const TOUCH_AT = BEND_AT + 12 * BEND_STEP + 1.5;
const TOUCH_STEP = 0.3;
const TOUCH_DONE = TOUCH_AT + 12 * TOUCH_STEP;
const CLOSE_IN_AT = TOUCH_DONE + 1;
const CLOSE_IN = 4;
const STATUE_AT = TOUCH_DONE + 2.5;
const STATUE_TIME = 10;
const FROZEN_AT = STATUE_AT + STATUE_TIME + 1.5;
const PULL_DONE = FROZEN_AT + 12 * TOUCH_STEP;
const HUMAN_AT = PULL_DONE + 2;
const HUMAN_WIPE = HUMAN_AT + 5;
const RISE_AT = HUMAN_AT + 6;
const DREAM_AT = RISE_AT + 5;
const DREAM_GAP = 3.2;
const GLITCH_AT = DREAM_AT + 8;
const GLITCH_TIME = 1.6;
const COIN_AT = GLITCH_AT + 1.2;
const FLOW_AT = COIN_AT + 1.5;
const FLOW_GAP = 0.15;
const FLOW_COUNT = 44;
const IDM_AT = FLOW_AT + 4.5;
const IDM_TEAR = 1.3;
const COIN_GO = COIN_AT + 8.5;
const SAY_AT = COIN_AT + 12;
const SAY_STEP = ASK_STEP * 1.5;
const SAY_HOLD = 1.1;
const OUTRO_TIME = 26;
const UNPLUG_AT = SAY_AT + 11;
const UNPLUG_TIME = 3;
const TURN_AT = UNPLUG_AT + 3.6;
const TURN_TIME = 1.4;
const LEAVE_AT = TURN_AT + TURN_TIME;
const LEAVE_SPEED = 0.022;
const CYCLE_AT = LEAVE_AT + 3.2;
const CYCLE_DWELL = [
  2.7, 2.7, 2.7, 2.7, 2.7, 2.7, 2.7, 2.7, 2.7, 2.7, 2.7, 2.7, 0.7, 0.55, 0.45,
  0.4, 0.35, 0.3, 0.3, 0.3,
];
const FINAL_AT = CYCLE_AT + CYCLE_DWELL.reduce((sum, span) => sum + span, 0);
const DOCK_AT = FINAL_AT + 8.5;
const TERMINAL = "#5cf2a0";
const DOCK = { on: 0, y: 0 };
const TOUCH = { k: 1 };
const STAGE = { y: 0, tall: false };
const stageOf = (w: number, line: number) => {
  const high = Math.round(Math.min(w * 1.3, line - 34));
  return {
    high,
    centre: Math.round(34 + (line - 34 - high) * 0.45),
    low: Math.round(line - high),
  };
};
const SMASH = { at: 0 };
const PULSE = { beats: 0 };
const SCRAMBLE = "IDM#%/01";

const cycleStep = (time: number) => {
  if (time < 0) return { step: -1, since: 0 };
  let left = time;
  for (let step = 0; step < CYCLE_DWELL.length; step++) {
    if (left < CYCLE_DWELL[step]) return { step, since: left };
    left -= CYCLE_DWELL[step];
  }
  return { step: CYCLE_DWELL.length - 1, since: 9 };
};
const HOT = "#e8ff0b";
const VIEW = { z: 1, x: 0, y: 0 };
const BOARD_SHADES = ["#083a2c", "#0f6b50", "#17a077"];
const WIRE_SHADES = ["#e8b84a", "#ff2d8c", "#22e0f0", "#e8b84a", "#8fb4ff"];
const GIANT_DEPTH = 22;
const GIANT_TALL = 22;
const SIGN_WORDS = [
  "MONA",
  "$MONA",
  "DIGITALAX",
  "DX",
  "DX.COMPUTER",
  "DIFFERENTIAL",
  "MACHINES",
];
const MACHINE_COLORS = Array.from({ length: 16 }, (_, level) => {
  const light = level / 15;
  return `rgb(${Math.round(18 + 196 * light)}, ${Math.round(
    12 + 178 * light
  )}, ${Math.round(34 + 208 * light)})`;
});
const AWAY_AT = 6.5;
const AWAY_FORM = 2;
const AWAY_TURN = 0.17;
const AWAY_STEP = 0.12;
const AWAY_NEAR = 2.1;
const AWAY_FAR = 22;
const AWAY_PACE = 0.085;
const AWAY_TALL = 0.55;
const COVER_STARS = 900;
const SHATTER_TIME = 2.8;
const SHATTER_STARS = 720;
const CLOSE_SETTLE = 2.8;
let coverCache: number[][] | null = null;
const MEMORY_YEARS = 7;
const MEMORY_RISE = 1.6;
const YEAR_ITEMS = Array.from({ length: MEMORY_YEARS }, (_, index) =>
  TIMELINE.filter((entry) => entry.year === 2020 + index)
);
const YEAR_SPANS = YEAR_ITEMS.map((items) => 1.1 + 0.085 * items.length);
const YEAR_STARTS = YEAR_SPANS.map((_, index) =>
  YEAR_SPANS.slice(0, index).reduce((sum, span) => sum + span, 0)
);
const ZOOM_TIME = YEAR_SPANS.reduce((sum, span) => sum + span, 0);
const BREAK_TIME = 6.4;
const BREAK_REWIND = 5.1;
const BREAK_WORD_AT = 0.35;
const BREAK_WORD_GAP = 0.8;
const BREAK_WORD_HOLD = 1.2;
const CITY_WAIT = 3;
const CITY_ERASE = 0.03;
const CITY_BUILD = 11;
const CITY_HOLD = 1.5;
const CITY_MELT = 4;
const CITY_APPROACH = 8;
const MELT_STARS = 900;
const CITY_HORIZON = 0.44;
const CITY_EYE = 1;
const CAMERA = { horizon: CITY_HORIZON, eye: CITY_EYE, lens: 0.9 };
const CRANE_TIME = 10;
const CITY_RANGE = 46;
const FLY_SPEED = 0.55;
const PANEL_SHADES = ["255, 45, 140", "34, 224, 240", "232, 255, 11", "216, 244, 255"];
const CITY_FLOOR = 0.0135;
const CITY_BAY = 0.0145;
const CITY_LANES = [
  [-1, 0.2, 1.1, 30, 4],
  [1, 0.2, 1.1, 30, 7],
  [-1, 0.5, 1.1, 30, 9],
  [1, 0.5, 1.1, 30, 3],
  [-1, 0.85, 1.1, 30, 12],
  [1, 0.85, 1.1, 30, 15],
];
const BREAK_BANDS = 22;
const TRACE_LINES = 84;
const BREAK_ROWS = [0.42, 0.18, 0.64, 0.3, 0.78, 0.5];
const BREAK_TINTS = ["#ff2d8c", "#22e0f0", "#d8f4ff", "#e8ff0b", "#3a2bd6", "#7a0f5a"];
const BREAK_BLOCKS = ["#14104f", "#3d0630", "#062a3a", "#c81414", "#000000"];
const HEAD_AT = ZOOM_TIME + BREAK_TIME;
const CLOSE_STEP = 0.15;
const CLOSE_HOLD = 0.9;
const TELL_STEP = 0.075;
const TELL_REST = 0.9;
const FRONT = [8, 9, 10, 11, 10, 9];
const WALK_SET = 3;
const WALK_AT = 2.4;
const WALK_STEP = 0.1;
const POSE_BLEND = 0.9;
const POSE_STEP = 0.17;
export const POSE_ROWS = poses.rows;
export const POSE_SETS = poses.sets as PoseSet[];
const POSE_ORDER: number[][] = [1, 2].flatMap((set) => {
  const count = POSE_SETS[set].frames.length;
  const forward = Array.from({ length: count }, (_, frame) => [set, frame]);
  const back = Array.from({ length: count - 2 }, (_, index) => [
    set,
    count - 2 - index,
  ]);
  return [...forward, ...back];
});
const TONE_COLORS = Array.from({ length: 16 }, (_, level) => {
  const light = level / 15;
  const lum = Math.min(255, (0.06 + 1.02 * Math.pow(light, 0.95)) * 255);
  const red = Math.round(lum * 0.8);
  const green = Math.round(lum * 0.9);
  const blue = Math.round(Math.min(255, lum + 22));
  return `rgb(${red}, ${green}, ${blue})`;
});
const poseCache = new Map<string, Float32Array>();
let figureCache: FigureSpot[] | null = null;

const LETTERS = [
  ["00000", "11010", "10101", "10101", "10101"],
  ["00000", "01110", "10001", "10001", "01110"],
  ["00000", "11110", "10001", "10001", "10001"],
  ["01110", "00001", "01111", "10001", "01111"],
];

export const IDM_LETTERS = [
  ["00100", "00000", "00100", "00100", "00100"],
  ["00001", "00001", "01111", "10001", "01111"],
  ["00000", "11010", "10101", "10101", "10101"],
];
export const SWAP = { share: 0, tick: 0 };
const IDM_GLYPHS = [
  ["111111", "111111", "001100", "001100", "001100", "111111", "111111"],
  ["111110", "111111", "110011", "110011", "110011", "111111", "111110"],
  ["1100011", "1110111", "1111111", "1101011", "1100011", "1100011", "1100011"],
];
const IDM_STARTS = [0, 7, 14];
const IDM_SPAN = 21;

const pad = (value: number, size: number) => String(value).padStart(size, "0");

export const rnd = (seed: number) => {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const smooth = (value: number) => {
  const c = Math.max(0, Math.min(1, value));
  return c * c * (3 - 2 * c);
};

const CITY_TOWERS = Array.from({ length: 40 }, (_, index) => {
  const side = index % 2 ? 1 : -1;
  const ring = Math.floor(index / 2) % 2;
  const step = Math.floor(index / 4);
  const depth = (ring ? 5.4 : 4.4) * Math.pow(1.25, step);
  const inner = ring
    ? 4.2 + rnd(index * 3.1) * 1.2
    : 1.45 + rnd(index * 3.1) * 0.35;
  return [
    side,
    depth,
    inner,
    inner + 2.2 + rnd(index * 5.7) * 2.6,
    depth * (ring ? 0.46 + 0.34 * rnd(index * 7.3) : 0.24 + 0.4 * rnd(index * 7.3)),
    depth * (0.16 + 0.1 * rnd(index * 9.1)),
  ];
}).sort((a, b) => a[1] - b[1]);

const elapsed = (stream: ChainStream, now: number) => {
  const ms = Math.max(0, now - stream.launch);
  const days = Math.floor(ms / DAY);
  const hours = Math.floor(ms / 3600000) % 24;
  const minutes = Math.floor(ms / 60000) % 60;
  const seconds = Math.floor(ms / 1000) % 60;
  const centis = Math.floor(ms / 10) % 100;
  return `${stream.label} +${days}:${pad(hours, 2)}:${pad(minutes, 2)}:${pad(
    seconds,
    2
  )}:${pad(centis, 2)}`;
};

const readout = (stream: ChainStream) => {
  const amount =
    stream.total >= 100 ? Math.round(stream.total) : stream.total.toFixed(4);
  return `${stream.label} ${amount} H${stream.holders} G${stream.gini.toFixed(2)}`;
};

const layout = (w: number, h: number, now: number, scene = 0): ScopeLayout => {
  const narrow = w < 430;
  const tall = h > w * 1.22;
  const dock = h - 18;
  const line = tall ? h - 13 - 25 * TOUCH.k : h * 0.985;
  const read = tall ? line - 37 : h * 0.935;
  const origin = tall ? 82 : 0;
  const span = tall ? read - 8 - origin : w;
  const ruler = tall ? 27 : h * 0.86;
  const top = tall ? 36 : narrow ? 56 : 32;
  const bottom = tall ? w - 8 : h * 0.8;
  const start = Date.UTC(2020, 0, 1) - 14 * DAY;
  const end = now + (now - start) * 0.075;
  const x = (time: number) => 3 + ((time - start) / (end - start)) * (span - 6);
  return {
    narrow,
    tall,
    origin,
    span,
    dock,
    line,
    read,
    langs: scene === 0 ? 52 : 5,
    top,
    bottom,
    ruler,
    mid: (top + bottom) / 2,
    amp: (bottom - top) * 0.46,
    start,
    xNow: x(now),
    xAttack: x(ATTACK_TIME),
    gap: x(STREAMS[0].launch) - 8,
    x,
  };
};

const bar = (
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number
) => {
  ctx.fillStyle = PINK;
  ctx.fillRect(bx - 1, by, bw, bh);
  ctx.fillStyle = CYAN;
  ctx.fillRect(bx + 1, by, bw, bh);
  ctx.fillStyle = PALE;
  ctx.fillRect(bx, by, bw, bh);
};

const text = (
  ctx: CanvasRenderingContext2D,
  tick: number,
  value: string,
  tx: number,
  ty: number,
  color: string
) => {
  const wobble = rnd(tick + ty) > 0.93 ? 1 : 0;
  ctx.fillStyle = "rgba(255, 45, 140, 0.4)";
  ctx.fillText(value, tx - 1 + wobble, ty);
  ctx.fillStyle = "rgba(34, 224, 240, 0.4)";
  ctx.fillText(value, tx + 1 + wobble, ty);
  ctx.fillStyle = color;
  ctx.fillText(value, tx + wobble, ty);
};

const lettered = (arm: number, seed: number) =>
  arm >= 1 && rnd(seed * 7.9) < LETTER_SHARE;

export const star = (
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  arm: number,
  kind: number,
  glint: number,
  seed: number,
  plain = false,
  flat = false
) => {
  if (!plain && lettered(arm, seed)) {
    const turn = SWAP.share * 1.1 - rnd(seed * 5.9);
    const torn = turn > 0 && turn < 0.09;
    const fresh = torn ? rnd(seed + SWAP.tick * 0.61) > 0.5 : turn > 0;
    const rows = fresh
      ? IDM_LETTERS[Math.floor(rnd(seed * 11.3) * IDM_LETTERS.length)]
      : LETTERS[Math.floor(rnd(seed * 11.3) * LETTERS.length)];
    const slip = torn ? Math.round((rnd(seed * 2.1 + SWAP.tick) - 0.5) * 6) : 0;
    if (!flat) {
      ctx.fillStyle = `rgba(70, 110, 255, ${0.35 * glint})`;
      ctx.fillRect(sx - 3, sy - 3, 7, 7);
    }
    if (torn) {
      ctx.fillStyle = `rgba(255, 45, 140, ${Math.min(1, 0.3 + glint)})`;
      ctx.fillRect(sx - 4 + slip, sy - 1, 9, 1);
      ctx.fillStyle = `rgba(34, 224, 240, ${Math.min(1, 0.3 + glint)})`;
      ctx.fillRect(sx - 3 - slip, sy + 1, 7, 1);
    }
    ctx.fillStyle = `rgba(236, 242, 255, ${Math.min(1, 0.2 + glint)})`;
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        if (row[rx] === "1") ctx.fillRect(sx - 2 + rx + slip, sy - 2 + ry, 1, 1);
      }
    });
    return;
  }
  ctx.fillStyle = `rgba(70, 110, 255, ${
    (flat ? 0.08 : arm === 0 ? 0.17 : 0.3) * glint
  })`;
  ctx.fillRect(sx - arm - 1, sy - 1, arm * 2 + 3, 3);
  ctx.fillRect(sx - 1, sy - arm - 1, 3, arm * 2 + 3);
  ctx.fillStyle = `rgba(214, 228, 255, ${0.85 * glint})`;
  if (arm === 0) {
    ctx.fillRect(sx, sy, 1, 1);
    return;
  }
  if (kind === 0 && arm > 1) {
    for (let d = 0; d <= arm - 1; d++) {
      ctx.fillRect(sx - (arm - 1) + d, sy - d, 1, 1);
      ctx.fillRect(sx + (arm - 1) - d, sy - d, 1, 1);
      ctx.fillRect(sx - (arm - 1) + d, sy + d, 1, 1);
      ctx.fillRect(sx + (arm - 1) - d, sy + d, 1, 1);
    }
    ctx.fillRect(sx, sy, 1, 1);
    return;
  }
  ctx.fillRect(sx - arm, sy, arm * 2 + 1, 1);
  ctx.fillRect(sx, sy - arm, 1, arm * 2 + 1);
  if (kind === 2 && arm > 2) {
    ctx.fillRect(sx - 2, sy - 2, 1, 1);
    ctx.fillRect(sx + 2, sy - 2, 1, 1);
    ctx.fillRect(sx - 2, sy + 2, 1, 1);
    ctx.fillRect(sx + 2, sy + 2, 1, 1);
    ctx.fillRect(sx - 1, sy - 1, 3, 3);
  }
};

const fade = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tick: number,
  alpha: number
) => {
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = `rgba(3, 0, 8, ${alpha})`;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 8; i++) {
    const bx = Math.floor(rnd(tick * 3 + i) * w);
    const by = Math.floor(rnd(tick * 5 + i * 7) * h);
    ctx.fillStyle = "rgba(60, 10, 90, 0.07)";
    ctx.fillRect(bx - (bx % 8), by - (by % 8), 16, 8);
  }
};

const finish = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  t: number,
  tick: number
) => {
  ctx.globalCompositeOperation = "source-over";
  if (rnd(Math.floor(t * 1.7)) > 0.6) {
    const bandY = Math.floor(rnd(Math.floor(t * 1.7) * 3) * (h - 30));
    const bandH = 5 + Math.floor(rnd(Math.floor(t * 1.7) * 5) * 18);
    const dx = Math.floor((rnd(tick) - 0.5) * 14);
    ctx.drawImage(canvas, 0, bandY, w, bandH, dx, bandY, w, bandH);
  }
  for (let y = 0; y < h; y += 2) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.fillRect(0, y, w, 1);
  }
  for (let i = 0; i < 220; i++) {
    const gx = Math.floor(Math.random() * w);
    const gy = Math.floor(Math.random() * h);
    ctx.fillStyle =
      i % 5 === 0 ? "rgba(255, 45, 140, 0.16)" : "rgba(216, 244, 255, 0.09)";
    ctx.fillRect(gx, gy, 1, 1);
  }
  const shade = ctx.createRadialGradient(
    w / 2,
    h / 2,
    h * 0.35,
    w / 2,
    h / 2,
    Math.max(w, h) * 0.75
  );
  shade.addColorStop(0, "rgba(0, 0, 0, 0)");
  shade.addColorStop(1, "rgba(0, 0, 0, 0.16)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
};

const gapStar = (i: number, t: number, place: ScopeLayout) => {
  const depth = (1 - rnd(i * 3.1) * rnd(i * 5.7) + t * 0.011) % 1;
  const home = place.top + 8 + rnd(i * 9.3) * (place.bottom - place.top - 16);
  return {
    depth,
    sx: Math.floor(4 + depth * place.gap),
    sy: Math.floor(place.mid + (home - place.mid) * (1 - 0.8 * depth * depth)),
  };
};

const DATE_CELLS: Record<string, { cells: number[][]; width: number }> = {};

const dateCells = (size: number, label: string) => {
  const slot = `${size}${label}`;
  if (DATE_CELLS[slot]) return DATE_CELLS[slot];
  const board = document.createElement("canvas");
  board.width = 72;
  board.height = 14;
  const pen = board.getContext("2d");
  if (!pen) return { cells: [] as number[][], width: size * 5 };
  pen.font = `${size}px Vcr, ui-monospace, monospace`;
  pen.textBaseline = "top";
  pen.textAlign = "left";
  pen.fillStyle = "#fff";
  pen.fillText(label, 0, 0);
  const width = Math.ceil(pen.measureText(label).width);
  const data = pen.getImageData(0, 0, board.width, board.height).data;
  const cells: number[][] = [];
  for (let y = 0; y < board.height; y++) {
    for (let x = 0; x < board.width; x++) {
      if (data[(y * board.width + x) * 4 + 3] > 90) cells.push([x, y]);
    }
  }
  const found = { cells, width };
  if (cells.length > 0 && document.fonts.check(`${size}px Vcr`)) {
    DATE_CELLS[slot] = found;
  }
  return found;
};

const dateSize = (place: ScopeLayout) => (place.narrow ? 12 : 8);

const dateSpot = (i: number, place: ScopeLayout, lang: string) => {
  const { cells, width } = dateCells(
    dateSize(place),
    digits(ATTACK_LABEL, lang)
  );
  const left = place.tall
    ? Math.floor(place.bottom) - 2 - width
    : Math.floor(place.xAttack) - 5 - width;
  const upper = place.tall
    ? place.origin + Math.floor(place.xAttack) - dateSize(place) - 4
    : place.bottom - dateSize(place) - 1;
  if (cells.length === 0) {
    return {
      sx: Math.floor(left + rnd(i * 6.7 + 3) * width),
      sy: Math.floor(upper + rnd(i * 2.9 + 1) * 8),
    };
  }
  const cell = cells[Math.floor(rnd(i * 6.7 + 3) * cells.length)];
  return { sx: left + cell[0], sy: upper + cell[1] };
};

const controlBoxes = (
  place: ScopeLayout,
  w: number,
  h: number,
  scene: number,
  wide = 24
): Record<ControlName, HitBox> => {
  const stack = scene === 0 && wide > 26;
  const corner = w - 36 - wide;
  const left =
    scene === 0
      ? 3
      : Math.round(corner + (w / 2 - (28 + wide) / 2 - corner) * DOCK.on);
  const upper = Math.floor(
    scene === 0
      ? place.bottom - 25 - (stack ? 13 : 0)
      : h - 30 + (DOCK.y - h + 30) * DOCK.on
  );
  const lower = upper + 13;
  if (place.tall) {
    const edge = Math.round((w - 70 - wide) / 2);
    return {
      back: { x: edge, y: place.dock, w: 12, h: 11 },
      play: { x: edge + 14, y: place.dock, w: 12, h: 11 },
      forward: { x: edge + 28, y: place.dock, w: 12, h: 11 },
      replay: { x: edge + 42, y: place.dock, w: 12, h: 11 },
      volume: { x: edge + 56, y: place.dock, w: 12, h: 11 },
      skip: { x: edge + 70, y: place.dock, w: wide, h: 11 },
    };
  }
  return {
    back: { x: left, y: upper, w: 12, h: 11 },
    play: { x: left + 14, y: upper, w: 12, h: 11 },
    forward: { x: left + 28, y: upper, w: 12, h: 11 },
    replay: { x: left, y: lower, w: 12, h: 11 },
    volume: { x: left + 14, y: lower, w: 12, h: 11 },
    skip: stack
      ? { x: left, y: lower + 13, w: wide, h: 11 }
      : { x: left + 28, y: lower, w: wide, h: 11 },
  };
};

const dockAnchor = (
  boxes: Record<ControlName, HitBox>,
  w: number,
  h: number
) => {
  const all = Object.values(boxes);
  const x0 = Math.min(...all.map((box) => box.x));
  const x1 = Math.max(...all.map((box) => box.x + box.w));
  const y0 = Math.min(...all.map((box) => box.y));
  const y1 = Math.max(...all.map((box) => box.y + box.h));
  const fx = Math.max(0, Math.min(1, x0 / Math.max(1, w - (x1 - x0))));
  const fy =
    Math.max(0, Math.min(1, y0 / Math.max(1, h - (y1 - y0)))) *
    (y1 > h - 12 ? 1 : 1 - DOCK.on);
  return {
    ax: Math.round(x0 + (x1 - x0) * fx),
    ay: Math.round(y0 + (y1 - y0) * fy),
  };
};

const skipLabel = (ui: SceneText) => (DOCK.on > 0.5 ? ui.enter : ui.skip);

const skipWide = (ctx: CanvasRenderingContext2D, label: string) => {
  ctx.font = "8px Vcr, ui-monospace, monospace";
  return Math.max(24, Math.ceil(ctx.measureText(label).width) + 3);
};

const digits = (value: string, lang: string) =>
  lang === "ar"
    ? `‭${value.replace(/[0-9]/g, (digit) => ARABIC_DIGITS[Number(digit)])}‬`
    : value;

const drawControls = (
  ctx: CanvasRenderingContext2D,
  t: number,
  tick: number,
  place: ScopeLayout,
  play: PlayState,
  w: number,
  h: number,
  ui: SceneText
) => {
  const hint = ui.sound;
  const boxes = controlBoxes(place, w, h, play.scene, skipWide(ctx, skipLabel(ui)));
  const anchor = dockAnchor(boxes, w, h);
  ctx.save();
  ctx.translate(anchor.ax, anchor.ay);
  ctx.scale(TOUCH.k, TOUCH.k);
  ctx.translate(-anchor.ax, -anchor.ay);
  (Object.keys(boxes) as ControlName[]).forEach((name) => {
    const box = boxes[name];
    const x0 = box.x + 1;
    const cy = box.y + 5;
    const off =
      (name === "back" && play.scene === 0) ||
      (name === "forward" && play.scene === play.count - 1);
    const pulse =
      name === "forward" && play.playing && Math.floor(t * 2) % 2 === 1;
    ctx.globalAlpha = off ? 0.22 : pulse ? 0.5 : 0.92;
    if (name === "back") {
      bar(ctx, x0, cy, 8, 1);
      for (let d = 1; d <= 2; d++) {
        bar(ctx, x0 + d, cy - d, 1, 1);
        bar(ctx, x0 + d, cy + d, 1, 1);
      }
    }
    if (name === "forward" && play.scene === 0) {
      ctx.fillStyle = "#e8ff0b";
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(x0 + 1 + i, cy - 4 + i, 1, 9 - 2 * i);
      }
    }
    if (name === "forward" && play.scene > 0) {
      bar(ctx, x0, cy, 8, 1);
      for (let d = 1; d <= 2; d++) {
        bar(ctx, x0 + 7 - d, cy - d, 1, 1);
        bar(ctx, x0 + 7 - d, cy + d, 1, 1);
      }
    }
    if (name === "play") {
      if (play.playing) {
        bar(ctx, x0 + 1, cy - 3, 2, 7);
        bar(ctx, x0 + 5, cy - 3, 2, 7);
      } else {
        for (let i = 0; i < 4; i++) {
          bar(ctx, x0 + 2 + i, cy - 3 + i, 1, 7 - 2 * i);
        }
      }
    }
    if (name === "replay") {
      bar(ctx, x0 + 1, cy - 3, 4, 1);
      bar(ctx, x0, cy - 2, 1, 5);
      bar(ctx, x0 + 1, cy + 3, 6, 1);
      bar(ctx, x0 + 7, cy, 1, 3);
      bar(ctx, x0 + 6, cy - 4, 1, 1);
      bar(ctx, x0 + 7, cy - 3, 1, 1);
      bar(ctx, x0 + 6, cy - 2, 1, 1);
    }
    if (name === "volume") {
      bar(ctx, x0, cy - 1, 2, 3);
      bar(ctx, x0 + 2, cy - 2, 1, 5);
      bar(ctx, x0 + 3, cy - 3, 1, 7);
      if (play.muted) {
        bar(ctx, x0 + 5, cy - 2, 1, 1);
        bar(ctx, x0 + 7, cy - 2, 1, 1);
        bar(ctx, x0 + 6, cy, 1, 1);
        bar(ctx, x0 + 5, cy + 2, 1, 1);
        bar(ctx, x0 + 7, cy + 2, 1, 1);
      } else {
        bar(ctx, x0 + 5, cy - 1, 1, 3);
        bar(ctx, x0 + 7, cy - 3, 1, 7);
      }
    }
    if (name === "skip") {
      ctx.font = "8px Vcr, ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      if (DOCK.on > 0.5) ctx.globalAlpha = Math.floor(t * 2) % 2 ? 1 : 0.6;
      text(ctx, tick, skipLabel(ui), x0, cy + 1, DOCK.on > 0.5 ? HOT : PALE);
    }
  });
  ctx.globalAlpha = 1;
  if (!play.sound && play.scene === 0 && Math.floor(t * 1.6) % 2 === 0) {
    const speaker = boxes.volume;
    ctx.fillStyle = "#e8ff0b";
    ctx.fillRect(speaker.x, speaker.y + speaker.h, speaker.w - 2, 1);
    ctx.font = "8px Vcr, ui-monospace, monospace";
    ctx.textBaseline = "middle";
    const cut = place.tall ? -1 : hint.lastIndexOf(" ");
    const parts = cut > 0 ? [hint.slice(0, cut), hint.slice(cut + 1)] : [hint];
    ctx.textAlign = "left";
    parts.forEach((part, index) => {
      text(
        ctx,
        tick,
        part,
        boxes.back.x,
        boxes.back.y - 6 - (parts.length - 1 - index) * 10,
        "#e8ff0b"
      );
    });
  }
  ctx.restore();
};

const hintBox = (
  place: ScopeLayout,
  w: number,
  h: number,
  wide: number
): HitBox => {
  const boxes = controlBoxes(place, w, h, 0, wide);
  if (place.tall) {
    return { x: boxes.back.x, y: boxes.back.y - 13, w: 70 + wide, h: 12 };
  }
  return { x: 0, y: boxes.back.y - 24, w: place.gap + 4, h: 23 };
};

const typedLine = (
  ctx: CanvasRenderingContext2D,
  tick: number,
  full: string,
  shown: number,
  centre: number,
  y: number,
  rtl: boolean,
  cursor: boolean
) => {
  const wide = ctx.measureText(full).width;
  const visible = full.slice(0, Math.max(0, Math.min(full.length, shown)));
  const seen = Math.ceil(ctx.measureText(visible).width);
  const left = Math.floor(centre - wide / 2);
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = rtl ? "right" : "left";
  text(ctx, tick, visible, rtl ? left + Math.ceil(wide) : left, y, PALE);
  ctx.direction = "ltr";
  ctx.textAlign = "left";
  if (cursor) {
    bar(ctx, rtl ? left + Math.ceil(wide) - seen - 7 : left + seen + 2, y + 3, 5, 1);
  }
};

const langBoxes = (w: number, place: ScopeLayout): HitBox[] => {
  if (place.tall) {
    const slot = w / LANGUAGES.length;
    return LANGUAGES.map((_, index) => ({
      x: Math.floor(index * slot),
      y: place.langs,
      w: Math.floor(slot),
      h: 22,
    }));
  }
  const step = (place.bottom - place.top - 24) / (LANGUAGES.length - 1);
  const half = 11 * TOUCH.k;
  const centre = Math.min(Math.floor(w * 0.948), w - half - 1);
  return LANGUAGES.map((_, index) => ({
    x: centre - half,
    y: Math.floor(place.top + 12 + index * step - 7 * TOUCH.k),
    w: half * 2,
    h: 14 * TOUCH.k,
  }));
};

const drawLangs = (
  ctx: CanvasRenderingContext2D,
  w: number,
  t: number,
  tick: number,
  place: ScopeLayout,
  current: string
) => {
  ctx.font = `${
    place.tall ? 12 : Math.round((place.narrow ? 8 : 9) * TOUCH.k)
  }px Vcr, ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  langBoxes(w, place).forEach((box, index) => {
    const entry = LANGUAGES[index];
    const active = entry.code === current;
    const lx = box.x + box.w / 2 + Math.sin(t * 0.5 + index * 1.9) * 1.5;
    const ly =
      box.y +
      box.h / 2 +
      Math.sin(t * 0.7 + index * 1.3) * (place.tall ? 1.5 : 3);
    ctx.globalAlpha = active ? 1 : 0.55 + 0.2 * Math.sin(t * 0.9 + index);
    text(ctx, tick, entry.short, Math.round(lx), Math.round(ly), active ? "#e8ff0b" : PALE);
    if (active) {
      ctx.fillStyle = "#e8ff0b";
      ctx.fillRect(Math.round(lx) - 5, Math.round(ly) + 5, 10, 1);
    }
  });
  ctx.globalAlpha = 1;
};

const drawScope = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  t: number,
  now: number,
  ui: SceneText,
  play: PlayState,
  flood: number
) => {
  const place = layout(w, h, now);
  const { narrow, top, bottom, ruler, mid, amp, x, xNow, xAttack } = place;
  const tick = Math.floor(t * 24);
  const flicker = 0.82 + 0.18 * rnd(tick);

  const span = place.span;
  const flip = () => {
    if (place.tall) ctx.transform(0, 1, 1, 0, 0, place.origin);
  };
  const turn = (u: number, v: number) =>
    place.tall ? { sx: v, sy: place.origin + u } : { sx: u, sy: v };

  fade(ctx, w, h, tick, 0.28);

  ctx.save();
  flip();
  ctx.beginPath();
  ctx.rect(0, top - 2, span, bottom - top + 4);
  ctx.clip();
  STREAMS.forEach((stream, index) => {
    const xLaunch = x(stream.launch);
    const xEnd = stream.end ? x(stream.end) : xNow;
    const scale =
      0.3 + 0.7 * (Math.log10(stream.total + 1) / Math.log10(TOTAL_SUPPLY + 1));
    const cycles = 1 + 0.45 * Math.log10(stream.holders + 1);
    const k = (Math.PI * 2 * cycles) / (span - 6);
    const power = 1 - 0.62 * stream.gini;
    const peak = Math.max(...stream.buckets);
    let before = 0;
    stream.buckets.forEach((share, bucket) => {
      const reach = amp * scale * (1 - 0.62 * before);
      before += share;
      const weight = Math.sqrt(share / peak);
      const mix =
        stream.buckets.length === 1 ? 0 : bucket / (stream.buckets.length - 1);
      const rgb = mix < 0.5 ? stream.outer : stream.inner;
      const strands = Math.min(3, 1 + Math.floor(bucket / 3));
      [1, -1].forEach((sign) => {
        for (let s = 0; s < strands; s++) {
          const fuzz =
            strands === 1 ? 0 : (s / (strands - 1) - 0.5) * 0.09 * bucket;
          const phase =
            t * stream.speed +
            stream.offset +
            fuzz +
            0.1 * Math.sin(t * 0.8 + bucket * 0.7 + index);
          ctx.beginPath();
          let begun = false;
          for (let px = Math.floor(xLaunch); px <= xNow; px += 2) {
            const rise = smooth((px - xLaunch) / 14);
            const fall = stream.end ? 1 - smooth((px - xEnd + 3) / 7) : 1;
            const wave = Math.sin(k * (px - 3) + phase);
            const shaped = Math.sign(wave) * Math.pow(Math.abs(wave), power);
            const y = mid + sign * reach * rise * fall * shaped;
            if (!begun) {
              ctx.moveTo(px + stream.shift, y);
              begun = true;
            } else {
              ctx.lineTo(px + stream.shift, y);
            }
          }
          const alpha = (0.07 + 0.42 * weight) * flicker;
          ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.2})`;
          ctx.lineWidth = 1.5 + 2 * weight;
          ctx.stroke();
          ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });
    });
  });
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  if (place.tall) ctx.rect(0, place.origin, w, span);
  else ctx.rect(0, top - 2, w, bottom - top + 4);
  ctx.clip();
  const crowd = flood < 0 ? GAP_STARS : GAP_STARS + FLOOD_STARS;
  for (let i = 0; i < crowd; i++) {
    const extra = i >= GAP_STARS;
    const raw = extra
      ? {
          depth: rnd(i * 3.1),
          sx: Math.floor(4 + rnd(i * 3.1) * place.gap),
          sy: Math.floor(top + 8 + rnd(i * 9.3) * (bottom - top - 16)),
        }
      : gapStar(i, t, place);
    const spot = { depth: raw.depth, ...turn(raw.sx, raw.sy) };
    const glint = 0.45 + 0.55 * Math.abs(Math.sin(t * (1.2 + rnd(i) * 2) + i));
    const arm =
      spot.depth < 0.3 ? 4 : spot.depth < 0.55 ? 3 : spot.depth < 0.8 ? 1 : 0;
    if (flood < 0) {
      star(ctx, spot.sx, spot.sy, arm, Math.floor(rnd(i * 2.3) * 3), glint, i);
      continue;
    }
    const leave = Math.pow(rnd(i * 4.3), 0.7) * (FLOOD_TIME - 2.2);
    const born = extra ? smooth((flood - leave + 1.1) / 0.5) : 1;
    if (born <= 0) continue;
    const moved = smooth((flood - leave) / 1.9);
    const reach = moved * moved * (3 - 2 * moved) * 0.5 + moved * 0.5;
    const goal = dateSpot(i, place, ui.lang);
    const landed = moved > 0.9;
    star(
      ctx,
      Math.floor(spot.sx + (goal.sx - spot.sx) * reach),
      Math.floor(
        spot.sy +
          (goal.sy - spot.sy) * reach +
          Math.sin(reach * Math.PI) * (rnd(i * 7.3) - 0.5) * amp * 1.1
      ),
      landed ? 0 : moved > 0.6 ? Math.min(arm, 1) : arm,
      Math.floor(rnd(i * 2.3) * 3),
      landed ? 0.45 + 0.55 * rnd(i * 1.9 + tick) : glint * born,
      i,
      landed
    );
  }
  for (let i = 0; i < 4; i++) {
    if (rnd(Math.floor(t * 5) + i * 13) > 0.55) {
      const sy = place.tall
        ? place.origin + rnd(Math.floor(t * 5) * 3 + i) * span
        : top + rnd(Math.floor(t * 5) * 3 + i) * (bottom - top);
      const sx = rnd(Math.floor(t * 5) * 7 + i) * w * 0.6;
      const sw = w * (0.25 + 0.5 * rnd(Math.floor(t * 5) * 11 + i));
      ctx.fillStyle = "rgba(255, 45, 140, 0.16)";
      ctx.fillRect(sx, Math.floor(sy), sw, 1 + Math.floor(rnd(tick + i) * 2));
    }
  }
  ctx.restore();

  ctx.globalCompositeOperation = "source-over";
  if (place.tall) bar(ctx, 0, place.origin - 4, w, 2);
  else bar(ctx, 0, top - 6, w * 0.925, 2);

  const dashX = Math.floor(xAttack);
  ctx.save();
  flip();
  for (let y = top - 4; y < bottom + 4; y += 2) {
    ctx.fillStyle = PALE;
    ctx.fillRect(dashX - 3, y, 6, 1);
  }

  const tickX = Math.floor(span * 0.972);
  const tickGap = (bottom - top) / 13;
  for (let i = 0; i <= 14; i++) {
    const y = Math.floor(top - 6 + i * tickGap);
    bar(ctx, tickX - (i % 5 === 0 ? 4 : 2), y, i % 5 === 0 ? 8 : 4, 1);
  }

  CROSS_YEARS.forEach((year) => {
    CROSS_ROWS.forEach((row) => {
      const cx = Math.floor(x(Date.UTC(year, 0, 1)));
      const cy = Math.floor(top + (bottom - top) * row);
      bar(ctx, cx - 4, cy, 9, 1);
      bar(ctx, cx, cy - 4, 1, 9);
    });
  });

  STREAMS.forEach((stream, index) => {
    ctx.fillStyle = stream.clock;
    ctx.fillRect(Math.floor(x(stream.launch)), top - 4, 1, 10 + index * 9);
  });
  ctx.restore();

  ctx.font = `${narrow ? 7 : 8}px Vcr, ui-monospace, monospace`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  STREAMS.forEach((stream, index) => {
    const lx = Math.floor(x(stream.launch));
    if (place.tall) {
      text(
        ctx,
        tick,
        stream.label,
        top + 9 + index * 9,
        place.origin + lx - 3,
        stream.clock
      );
    } else {
      text(ctx, tick, stream.label, lx + 3, top + index * 9, stream.clock);
    }
  });
  ctx.textAlign = "right";
  ctx.font = `${dateSize(place)}px Vcr, ui-monospace, monospace`;
  const attack = digits(ATTACK_LABEL, ui.lang);
  const dateX = place.tall ? Math.floor(bottom) - 2 : dashX - 5;
  const dateTop = place.tall
    ? place.origin + dashX - dateSize(place) - 4
    : bottom - dateSize(place) - 1;
  text(ctx, tick, attack, dateX, dateTop, PALE);
  if (flood >= 0) {
    const charge = smooth(flood / FLOOD_TIME);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = charge * (0.55 + 0.45 * rnd(tick * 1.7));
    text(ctx, tick, attack, dateX, dateTop, PALE);
    ctx.globalAlpha = charge * 0.3;
    text(ctx, tick, attack, dateX, dateTop - 1, PALE);
    text(ctx, tick, attack, dateX, dateTop + 1, PALE);
    ctx.globalAlpha = charge * 0.7;
    ctx.save();
    flip();
    for (let y = top - 4; y < bottom + 4; y += 2) {
      ctx.fillStyle = PALE;
      ctx.fillRect(dashX - 3 - Math.round(charge * 2), y, 6 + Math.round(charge * 4), 1);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  drawLangs(ctx, w, t, tick, place, ui.lang);
  drawControls(ctx, t, tick, place, play, w, h, ui);
  ctx.textBaseline = "top";

  ctx.fillStyle = PALE;
  ctx.fillRect(0, Math.floor(place.line), w, 1);
  ctx.save();
  flip();
  bar(ctx, 0, Math.floor(ruler), span, 2);
  for (let year = 2020; year <= 2027; year++) {
    for (let quarter = 0; quarter < 4; quarter++) {
      const time = Date.UTC(year, quarter * 3, 1);
      if (time < place.start || time > now) continue;
      const height = quarter === 0 ? 8 : 3;
      ctx.fillStyle = PALE;
      ctx.fillRect(Math.floor(x(time)), Math.floor(ruler) - height, 1, height);
    }
  }
  STREAMS.forEach((stream) => {
    ctx.fillStyle = stream.clock;
    ctx.fillRect(Math.floor(x(stream.launch)) - 1, Math.floor(ruler) - 10, 3, 10);
  });
  ctx.fillStyle = PALE;
  ctx.fillRect(Math.floor(xNow), Math.floor(ruler) - 12, 1, 12);
  ctx.restore();
  ctx.font = "10px Vcr, ui-monospace, monospace";
  ctx.textAlign = place.tall ? "left" : "center";
  for (let year = 2020; year <= 2027; year++) {
    const time = Date.UTC(year, 0, 1);
    if (time < place.start || time > now) continue;
    if (place.tall) {
      text(
        ctx,
        tick,
        digits(`${year}`, ui.lang),
        1,
        place.origin + x(time) + 3,
        PALE
      );
    } else {
      text(
        ctx,
        tick,
        digits(`${year}`, ui.lang),
        Math.max(16, x(time)),
        ruler + 5,
        PALE
      );
    }
  }

  ctx.font = `${place.tall ? 10 : narrow ? 8 : 10}px Vcr, ui-monospace, monospace`;
  STREAMS.forEach((stream, index) => {
    ctx.textAlign =
      place.tall || index === 0 ? "left" : index === 1 ? "center" : "right";
    text(
      ctx,
      tick,
      readout(stream),
      place.tall || index === 0 ? 5 : index === 1 ? w / 2 : w - 5,
      place.tall ? place.read + index * 12 : place.read,
      stream.clock
    );
  });

  ctx.font = `${narrow ? 13 : 14}px Dos, ui-monospace, monospace`;
  ctx.textBaseline = "middle";
  STREAMS.forEach((stream, index) => {
    const value = elapsed(stream, now);
    if (narrow) {
      ctx.textAlign = "left";
      text(ctx, tick, value, 5, 10 + index * 15, stream.clock);
    } else {
      ctx.textAlign = index === 0 ? "left" : index === 1 ? "center" : "right";
      text(
        ctx,
        tick,
        value,
        index === 0 ? 5 : index === 1 ? w / 2 : w - 5,
        12,
        stream.clock
      );
    }
  });

  finish(ctx, canvas, w, h, t, tick);
};

const limbAt = (w: number, h: number, px: number) => {
  const nx = (px - w / 2) / (w / 2);
  return h * 0.3 + h * 0.11 * nx * nx;
};

const surgeAt = (ui: SceneText) => TYPE_START + typeLength(ui);

const typeScript = (ui: SceneText) => {
  const first = ui.farewell.length;
  const total = first + 1 + ui.until.length;
  const short = Math.min(2, first);
  const longer = Math.max(short, Math.min(4, first - 1));
  return [
    [0, short, 0.21, 0.9],
    [short, 0, 0.09, 1.3],
    [0, longer, 0.17, 0.7],
    [longer, Math.min(1, longer), 0.09, 1],
    [Math.min(1, longer), first, TYPE_STEP, TYPE_PAUSE],
    [first, total, TYPE_STEP, 0],
  ];
};

const typeLength = (ui: SceneText) =>
  typeScript(ui).reduce(
    (sum, [from, to, step, hold]) => sum + Math.abs(to - from) * step + hold,
    0
  );

const typedCount = (ui: SceneText, since: number) => {
  let left = since - TYPE_START;
  if (left <= 0) return 0;
  const script = typeScript(ui);
  for (const [from, to, step, hold] of script) {
    const keys = Math.abs(to - from);
    if (left < keys * step) {
      const done = Math.floor(left / step) + 1;
      return from + Math.sign(to - from) * Math.min(keys, done);
    }
    left -= keys * step;
    if (left < hold) return to;
    left -= hold;
  }
  return script[script.length - 1][1];
};

const fallTravel = (since: number, surge: number) => {
  const ramp = Math.max(0, Math.min(1, (since - FALL_DELAY) / FALL_RAMP));
  const push = Math.max(0, Math.min(SURGE_TIME, since - surge));
  return (
    SURGE_GAIN * push * push +
    2 * SURGE_GAIN * SURGE_TIME * Math.max(0, since - surge - SURGE_TIME) +
    FALL_SLOW * since +
    (FALL_FAST - FALL_SLOW) *
      (FALL_RAMP * (ramp * ramp * ramp - (ramp * ramp * ramp * ramp) / 2) +
        Math.max(0, since - FALL_DELAY - FALL_RAMP))
  );
};

const fieldSpot = (i: number, travel: number, w: number, h: number) => {
  const lane = rnd(i * 1.7) * 2 - 1;
  const z = (rnd(i * 4.3) + travel) % 1;
  const near = 1 / (1 + z * z * 42);
  const fx = w / 2 + lane * w * 0.55 * (0.85 + 0.3 * near);
  const edge = limbAt(w, h, fx);
  return { fx, fy: edge + 1 + (h - edge + 6) * (near - 0.022), z, near };
};

const drawBands = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tick: number,
  alpha: number,
  bend = 1,
  thick = 1,
  span = 1
) => {
  ctx.globalCompositeOperation = "source-over";
  const half = (w / 2) * span;
  for (let px = Math.floor(w / 2 - half); px < w / 2 + half; px++) {
    const nx = (px - w / 2) / (w / 2);
    const edge = Math.floor(h * 0.3 + h * 0.11 * nx * nx * bend);
    ctx.fillStyle = `rgba(3, 0, 8, ${alpha * thick})`;
    ctx.fillRect(px, 0, 1, edge);
    let offset = 0;
    BANDS.forEach((band, index) => {
      const size =
        index === 0 ? band.size : Math.round(band.size * thick);
      if (size <= 0) return;
      const jitter =
        thick > 0.6 && index > 1 && rnd(px * 0.37 + index + tick * 0.01) > 0.86
          ? 1
          : 0;
      ctx.fillStyle = `rgba(${band.color}, ${alpha})`;
      ctx.fillRect(px, edge - offset - size - jitter, 1, size + jitter);
      offset += size;
    });
  }
};

const figureSpots = () => {
  if (figureCache) return figureCache;
  const hero = POSE_SETS[0].frames[0];
  const cells: number[][] = [];
  hero.forEach((line, row) => {
    const total = line.reduce(
      (sum, edge, index) => (index % 2 ? sum + edge - line[index - 1] : sum),
      0
    );
    let before = 0;
    for (let index = 0; index < line.length; index += 2) {
      for (let cx = line[index]; cx < line[index + 1]; cx++) {
        cells.push([row, (before + cx - line[index] + 0.5) / total]);
      }
      before += line[index + 1] - line[index];
    }
  });
  const spots: FigureSpot[] = [];
  const perKind = FIGURE_RIM / 4;
  for (let i = 0; i < FIGURE_RIM; i++) {
    spots.push({
      v: (Math.floor(i / 4) + 0.5) / perKind,
      s: rnd(i * 4.1 + 2),
      kind: i % 4,
    });
  }
  for (let i = 0; i < FIGURE_BODY; i++) {
    const cell = cells[Math.floor(rnd(i * 13.7 + 1) * cells.length)];
    spots.push({
      v: (cell[0] + rnd(i * 5.9)) / POSE_ROWS,
      s: Math.max(0, Math.min(1, cell[1] + (rnd(i * 3.3) - 0.5) * 0.03)),
      kind: 4,
    });
  }
  const mixed = spots
    .map((spot, index) => ({ spot, order: rnd(index * 17.3 + 5) }))
    .sort((a, b) => a.order - b.order)
    .map((entry) => entry.spot);
  figureCache = mixed;
  return mixed;
};

const posePoints = (set: number, frame: number) => {
  const key = `${set}:${frame}`;
  const known = poseCache.get(key);
  if (known) return known;
  const pose = POSE_SETS[set];
  const lines = pose.frames[frame];
  const spots = figureSpots();
  const shades = pose.tones[frame];
  const points = new Float32Array(spots.length * 3);
  spots.forEach((spot, i) => {
    const row = Math.min(POSE_ROWS - 1, Math.floor(spot.v * POSE_ROWS));
    let line = lines[row];
    for (let d = 1; line.length === 0 && d < POSE_ROWS; d++) {
      line = lines[Math.min(POSE_ROWS - 1, row + d)];
      if (line.length === 0) line = lines[Math.max(0, row - d)];
    }
    let px = line[0];
    if (spot.kind === 1) {
      px = line[line.length - 1];
    } else if (spot.kind === 2 && line.length >= 4) {
      px = line[1];
    } else if (spot.kind === 3 && line.length >= 4) {
      px = line[line.length - 2];
    } else if (spot.kind !== 0) {
      let total = 0;
      for (let index = 0; index < line.length; index += 2) {
        total += line[index + 1] - line[index];
      }
      let left = spot.s * total;
      for (let index = 0; index < line.length; index += 2) {
        const span = line[index + 1] - line[index];
        if (left <= span || index === line.length - 2) {
          px = line[index] + Math.min(span, left);
          break;
        }
        left -= span;
      }
    }
    const code = shades[row].charCodeAt(
      Math.max(0, Math.min(pose.cols - 1, Math.floor(px)))
    );
    const level = code < 58 ? code - 48 : code - 87;
    points[i * 3] = (px / pose.cols - pose.anchor) * (pose.cols / POSE_ROWS);
    points[i * 3 + 1] = spot.v;
    points[i * 3 + 2] = level > 0 ? level / 15 : 0.4;
  });
  poseCache.set(key, points);
  return points;
};

const drawHorizon = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  t: number,
  since: number,
  now: number,
  ui: SceneText,
  play: PlayState,
  poured: boolean
) => {
  const place = layout(w, h, now, 1);
  const tick = Math.floor(t * 24);
  const open = smooth(since / TRANSITION);
  const turn = (spot: { sx: number; sy: number }) =>
    place.tall ? { sx: spot.sy, sy: place.origin + spot.sx } : spot;

  fade(ctx, w, h, tick, 0.1 + 0.26 * open);
  drawBands(ctx, w, h, tick, open);

  const surge = surgeAt(ui);
  const travel = fallTravel(since, surge);
  const swell = Math.max(0, Math.min(1, (since - surge) / SURGE_TIME));
  const count = FIELD_STARS + Math.floor(SURGE_STARS * Math.pow(swell, 1.4));

  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < count; i++) {
    const { fx, fy, z, near } = fieldSpot(i, travel, w, h);
    const origin =
      i >= FIELD_STARS
        ? { sx: fx, sy: fy }
        : poured
        ? dateSpot(i, place, ui.lang)
        : i < GAP_STARS
        ? turn(gapStar(i, t - since, place))
        : turn({
            sx: 4 + rnd(i * 3.1) * place.gap,
            sy: place.top + 8 + rnd(i * 9.3) * (place.bottom - place.top - 16),
          });
    const sx = Math.floor(origin.sx + (fx - origin.sx) * open);
    const sy = Math.floor(origin.sy + (fy - origin.sy) * open);
    const enter = smooth(z * 10) * smooth((1 - z) * 45);
    const glint =
      (0.45 + 0.55 * Math.abs(Math.sin(t * (1.2 + rnd(i) * 2) + i))) *
      (1 - open + open * enter);
    const arm = near > 0.62 ? 4 : near > 0.4 ? 3 : near > 0.2 ? 1 : 0;
    star(ctx, sx, sy, arm, Math.floor(rnd(i * 2.3) * 3), glint, i);
  }

  ctx.globalCompositeOperation = "source-over";
  drawControls(ctx, t, tick, place, play, w, h, ui);
  ctx.globalAlpha = open;
  ctx.font = `${place.narrow ? 9 : 10}px Vcr, ui-monospace, monospace`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const blink = since > TYPE_START && Math.floor(t * 2.5) % 2 === 0;
  if (place.tall) {
    ctx.font = "12px Vcr, ui-monospace, monospace";
    const widest = Math.max(
      ctx.measureText(ui.farewell).width,
      ctx.measureText(ui.until).width
    );
    if (widest > w - 14) ctx.font = "10px Vcr, ui-monospace, monospace";
    const typed = typedCount(ui, since);
    const first = ui.farewell.length;
    const upper = Math.floor(h * 0.13);
    typedLine(
      ctx,
      tick,
      ui.farewell,
      Math.min(first, typed),
      w / 2,
      upper,
      ui.rtl,
      blink && typed <= first
    );
    typedLine(
      ctx,
      tick,
      ui.until,
      Math.max(0, typed - first - 1),
      w / 2,
      upper + 16,
      ui.rtl,
      blink && typed > first
    );
  } else {
    typedLine(
      ctx,
      tick,
      `${ui.farewell} ${ui.until}`,
      typedCount(ui, since),
      w / 2,
      Math.floor(h * 0.14),
      ui.rtl,
      blink
    );
  }
  drawLangs(ctx, w, t, tick, place, ui.lang);

  finish(ctx, canvas, w, h, t, tick);
};

const drawTones = (
  ctx: CanvasRenderingContext2D,
  frame: number[],
  centre: number,
  top: number,
  tall: number,
  alpha: number,
  t: number
) => {
  const pose = POSE_SETS[frame[0]];
  const lines = pose.tones[frame[1]];
  const cell = tall / POSE_ROWS;
  const left = centre - pose.anchor * pose.cols * cell;
  for (let row = 0; row < POSE_ROWS; row++) {
    const line = lines[row];
    const y = Math.round(top + row * cell);
    const tallCell = Math.max(1, Math.round(top + (row + 1) * cell) - y);
    if (y > ctx.canvas.height) break;
    if (y + tallCell < 0) continue;
    for (let col = 0; col < pose.cols; col++) {
      const code = line.charCodeAt(col);
      if (code === 48) continue;
      const x = Math.round(left + col * cell);
      const wideCell = Math.max(1, Math.round(left + (col + 1) * cell) - x);
      if (x > ctx.canvas.width) break;
      if (x + wideCell < 0) continue;
      ctx.globalAlpha =
        alpha * (0.84 + 0.16 * Math.sin(t * 2.1 + row * 7.13 + col * 3.71));
      ctx.fillStyle = TONE_COLORS[code < 58 ? code - 48 : code - 87];
      ctx.fillRect(x, y, wideCell, tallCell);
    }
  }
};

const drawFigure = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  t: number,
  since: number,
  carry: number,
  now: number,
  ui: SceneText,
  play: PlayState
) => {
  const place = layout(w, h, now, 2);
  const tick = Math.floor(t * 24);
  const spots = figureSpots();
  const travel = fallTravel(carry, surgeAt(ui));
  const stage = stageOf(w, place.line);
  const smallH = place.tall ? stage.high * 0.3 : h * 0.23;
  const bigH = place.tall ? stage.high * 0.9 : h * 0.9;
  const feetTo = place.tall ? stage.centre + stage.high * 0.95 : h * 0.95;
  const stride = Math.max(
    0,
    Math.min(1, (since - FIGURE_GROW_AT) / FIGURE_GROW)
  );
  const tall = 1 / (1 / smallH + (1 / bigH - 1 / smallH) * stride);
  const grow = (tall - smallH) / (bigH - smallH);
  const feetFrom = limbAt(w, h, w / 2) - 3;
  const up = feetFrom + (feetTo - feetFrom) * grow - tall;
  const moving = since - FIGURE_GROW_AT - FIGURE_GROW;
  const walking = since - WALK_AT;
  const steps = POSE_SETS[WALK_SET].frames.length;
  let frameA = [0, 0];
  let frameB = frameA;
  let blend = 0;
  if (moving <= 0 && walking > 0) {
    const beat = walking / WALK_STEP;
    const at = Math.floor(beat);
    const loop = (index: number) =>
      index < 2 ? index : 2 + ((index - 2) % (steps - 2));
    frameA = [WALK_SET, loop(at)];
    frameB = [WALK_SET, loop(at + 1)];
    blend = beat - at;
  } else if (moving > 0 && moving < POSE_BLEND) {
    frameA = [WALK_SET, 0];
    frameB = POSE_ORDER[0];
    blend = smooth(moving / POSE_BLEND);
  } else if (moving >= POSE_BLEND) {
    const beat = (moving - POSE_BLEND) / POSE_STEP;
    const index = Math.floor(beat) % POSE_ORDER.length;
    frameA = POSE_ORDER[index];
    frameB = POSE_ORDER[(index + 1) % POSE_ORDER.length];
    blend = beat - Math.floor(beat);
  }
  const poseA = posePoints(frameA[0], frameA[1]);
  const poseB = posePoints(frameB[0], frameB[1]);
  const detail = smooth((since - WALK_AT) / 1.4);
  const ground = 1 - smooth((grow - 0.62) / 0.38);

  fade(ctx, w, h, tick, 0.3 + 0.5 * detail);
  if (ground > 0) {
    const leaving = 1 - ground;
    const flat = smooth(leaving / 0.5);
    const pinch = smooth((leaving - 0.5) / 0.5);
    drawBands(ctx, w, h, tick, 1, 1 - flat, 1 - flat, 1 - pinch);
    if (pinch > 0.5) {
      ctx.globalCompositeOperation = "lighter";
      star(
        ctx,
        Math.floor(w / 2),
        Math.floor(h * 0.3) - 1,
        4,
        0,
        Math.sin(Math.PI * smooth((pinch - 0.5) / 0.5)) * 0.9 + 0.1,
        7,
        true,
        true
      );
      ctx.globalCompositeOperation = "source-over";
    }
  }
  drawBackdrop(ctx, w, h, t, 0.5 * smooth((grow - 0.35) / 0.6));
  if (detail > 0) {
    ctx.globalCompositeOperation = "source-over";
    drawTones(ctx, blend < 0.5 ? frameA : frameB, w / 2, up, tall, detail, t);
    ctx.globalAlpha = 1;
  }

  ctx.globalCompositeOperation = "lighter";
  spots.forEach((spot, i) => {
    const delay = rnd(i * 6.1) * 2.3;
    const arrive = smooth((since - delay) / 1.9);
    const rim = spot.kind < 4;
    const at = i * 3;
    const tx = w / 2 + (poseA[at] + (poseB[at] - poseA[at]) * blend) * tall;
    const ty =
      up + (poseA[at + 1] + (poseB[at + 1] - poseA[at + 1]) * blend) * tall;
    const shade = blend < 0.5 ? poseA[at + 2] : poseB[at + 2];
    let fromX = 0;
    let fromY = 0;
    if (i < FIELD_STARS + SURGE_STARS) {
      const start = fieldSpot(i, travel, w, h);
      fromX = start.fx;
      fromY = start.fy;
    } else {
      fromX = w / 2 + (rnd(i * 2.9) * 2 - 1) * w * 0.5;
      fromY = limbAt(w, h, fromX) + 1;
    }
    const drift = grow * 0.5;
    const sx = Math.floor(
      fromX + (tx - fromX) * arrive + Math.sin(t * 1.3 + i) * drift
    );
    const sy = Math.floor(
      fromY + (ty - fromY) * arrive + Math.cos(t * 1.1 + i * 1.7) * drift
    );
    const sparkle = 0.5 + 0.5 * Math.abs(Math.sin(t * (1.1 + rnd(i) * 2) + i));
    const loose = sparkle * (i < FIELD_STARS ? 1 : arrive);
    const woven = sparkle * (rim ? 0.85 : 0.14 + 0.6 * shade);
    const glint = loose * (1 - detail) + woven * detail;
    const pick = rnd(i * 8.7);
    const reach = Math.max(
      0,
      Math.min(1, (tall / bigH - 0.22 - 0.55 * rnd(i * 3.9)) / 0.18)
    );
    const full = rim ? (pick > 0.9 ? 3 : pick > 0.58 ? 1 : 0) : 0;
    const flash = !rim && sparkle > 0.985 && tall > bigH * 0.5 ? 1 : 0;
    star(
      ctx,
      sx,
      sy,
      Math.max(Math.round(full * reach), flash),
      Math.floor(rnd(i * 2.3) * 3),
      glint,
      i,
      !rim,
      detail > 0.5
    );
  });

  ctx.globalCompositeOperation = "source-over";
  drawControls(ctx, t, tick, place, play, w, h, ui);
  drawLangs(ctx, w, t, tick, place, ui.lang);

  finish(ctx, canvas, w, h, t, tick);
};

const headCells = () => {
  if (coverCache) return coverCache;
  const lines = POSE_SETS[HEAD_SET].frames[8];
  const cells: number[][] = [];
  let widest = 1;
  lines.forEach((line) => {
    for (let index = 0; index < line.length; index += 2) {
      widest = Math.max(widest, (line[index + 1] - line[index]) / 2);
    }
  });
  lines.forEach((line, row) => {
    for (let index = 0; index < line.length; index += 2) {
      for (let col = line[index]; col < line[index + 1]; col++) {
        const inward = Math.min(col - line[index], line[index + 1] - 1 - col);
        cells.push([row, col, Math.min(1, inward / widest)]);
      }
    }
  });
  coverCache = cells;
  return cells;
};

const drawBackdrop = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  strength: number
) => {
  if (strength <= 0) return;
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 120; i++) {
    const sx = Math.floor(rnd(i * 1.9 + 3) * w);
    const drift = (rnd(i * 4.7) * h - t * (3 + rnd(i * 2.1) * 6)) % h;
    const sy = Math.floor(drift < 0 ? drift + h : drift);
    const glint = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.9 + rnd(i) * 2) + i));
    const pick = rnd(i * 8.7);
    star(
      ctx,
      sx,
      sy,
      pick > 0.86 ? 3 : pick > 0.55 ? 1 : 0,
      Math.floor(rnd(i * 2.3) * 3),
      glint * strength,
      i,
      false,
      true
    );
  }
};

const memoryYear = (since: number) => {
  let year = 0;
  YEAR_STARTS.forEach((start, index) => {
    if (since >= start) year = index;
  });
  return year;
};

const drawMemory = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  tick: number,
  since: number,
  strength: number,
  lang: string,
  rtl: boolean
) => {
  if (strength <= 0) return;
  const year = memoryYear(since);
  ctx.globalCompositeOperation = "lighter";
  STREAMS.forEach((stream, index) => {
    const ended = index === 1 && year >= 6;
    const alive = index === 2 ? (year >= 5 ? 1 : 0) : ended ? 0.25 : 1;
    if (alive <= 0) return;
    const middle = h * 0.5;
    const scale =
      0.3 + 0.7 * (Math.log10(stream.total + 1) / Math.log10(TOTAL_SUPPLY + 1));
    const cycles = 1 + 0.45 * Math.log10(stream.holders + 1);
    const k = (Math.PI * 2 * cycles) / (w - 6);
    const power = 1 - 0.62 * stream.gini;
    const peak = Math.max(...stream.buckets);
    const flicker = 0.82 + 0.18 * rnd(tick + index);
    let before = 0;
    stream.buckets.forEach((share, bucket) => {
      const reach =
        h * 0.33 * scale * (1 - 0.62 * before) * (ended ? 0.08 : 1);
      before += share;
      const weight = Math.sqrt(share / peak);
      const mix =
        stream.buckets.length === 1 ? 0 : bucket / (stream.buckets.length - 1);
      const rgb = mix < 0.5 ? stream.outer : stream.inner;
      const strands = Math.min(3, 1 + Math.floor(bucket / 3));
      [1, -1].forEach((sign) => {
        for (let s = 0; s < strands; s++) {
          const fuzz =
            strands === 1 ? 0 : (s / (strands - 1) - 0.5) * 0.09 * bucket;
          const phase =
            t * stream.speed +
            stream.offset +
            fuzz +
            0.1 * Math.sin(t * 0.8 + bucket * 0.7 + index);
          ctx.beginPath();
          for (let px = -3; px <= w + 3; px += 2) {
            const wave = Math.sin(k * (px - 3) + phase);
            const y =
              middle +
              sign * reach * Math.sign(wave) * Math.pow(Math.abs(wave), power);
            if (px === -3) {
              ctx.moveTo(px + stream.shift, y);
            } else {
              ctx.lineTo(px + stream.shift, y);
            }
          }
          const alpha =
            (0.07 + 0.42 * weight) * flicker * alive * strength * 0.8;
          ctx.strokeStyle = `rgba(${rgb}, ${alpha * 0.2})`;
          ctx.lineWidth = 1.5 + 2 * weight;
          ctx.stroke();
          ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });
    });
  });
  ctx.globalCompositeOperation = "source-over";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = "8px Vcr, ui-monospace, monospace";
  ctx.direction = rtl ? "rtl" : "ltr";
  const column = Math.floor(w * 0.05);
  const roof = h * 0.19;
  const floor = h * 0.66;
  const room = w < 340 ? w * 0.88 : w * 0.42;
  YEAR_ITEMS.forEach((items, index) => {
    const span = Math.max(0.2, YEAR_SPANS[index] - 0.5);
    items.forEach((entry, order) => {
      const begin = YEAR_STARTS[index] + (order / items.length) * span - 0.3;
      const rise = (since - begin) / MEMORY_RISE;
      if (rise <= 0 || rise >= 1) return;
      let label = entry.local?.[lang] ?? entry.title;
      if (ctx.measureText(label).width > room) {
        const keep = Math.floor(
          (label.length * room) / ctx.measureText(label).width
        );
        label = `${label.slice(0, Math.max(3, keep - 1))}…`;
      }
      ctx.globalAlpha = Math.sin(Math.PI * rise) * 0.9 * strength;
      text(
        ctx,
        tick,
        label,
        column + Math.round((1 - rise) * 6),
        Math.floor(floor + (roof - floor) * rise),
        PALE
      );
    });
  });
  ctx.direction = "ltr";
  ctx.globalAlpha = 0.75 * strength;
  ctx.font = "24px Dos, ui-monospace, monospace";
  text(
    ctx,
    tick,
    digits(`${2020 + year}`, lang),
    column,
    Math.floor(h * 0.12),
    PALE
  );
  ctx.globalAlpha = 1;
};

const awayState = (into: number) => {
  const since = into - AWAY_AT;
  const turning = since - AWAY_FORM - 0.7;
  const walked = turning - AWAY_TURN * 8;
  const depth = AWAY_NEAR * Math.exp(AWAY_PACE * Math.max(0, walked));
  const frame =
    turning <= 0
      ? 0
      : walked <= 0
      ? Math.min(8, Math.floor(turning / AWAY_TURN))
      : 9 + (Math.floor(walked / AWAY_STEP) % 7);
  return {
    walked: Math.max(0, walked),
    depth,
    frame,
    formed: smooth(since / AWAY_FORM),
    shown: since <= 0 ? 0 : 1 - smooth((depth - AWAY_FAR) / 4),
  };
};

const tellEnd = (ui: SceneText) => {
  const thinking = 8 * CLOSE_STEP + CLOSE_HOLD;
  return (
    HEAD_AT +
    CLOSE_SETTLE +
    0.9 +
    thinking * 2 +
    ui.refactor.length * TELL_STEP +
    TELL_REST +
    ui.block.length * TELL_STEP
  );
};

const cityPoint = (
  w: number,
  h: number,
  side: number,
  across: number,
  up: number,
  depth: number
) => {
  const lens = h * CAMERA.lens;
  const spread = Math.min(w * 0.62 * (CAMERA.lens / 0.9), lens);
  return {
    sx: w / 2 + (side * across * spread) / depth,
    sy: h * CAMERA.horizon + ((CAMERA.eye - up) * lens) / depth,
  };
};

const MACHINE_SHEETS: Record<number, HTMLCanvasElement> = {};

export const machineSheet = (frame: number, set = MACHINE_SET) => {
  const slot = set * 100 + frame;
  if (MACHINE_SHEETS[slot]) return MACHINE_SHEETS[slot];
  const pose = POSE_SETS[set];
  const sheet = document.createElement("canvas");
  sheet.width = pose.cols;
  sheet.height = POSE_ROWS;
  const pen = sheet.getContext("2d");
  if (pen) {
    pose.tones[frame].forEach((line, row) => {
      for (let col = 0; col < pose.cols; col++) {
        const code = line.charCodeAt(col);
        if (code === 48) continue;
        pen.fillStyle = MACHINE_COLORS[code < 58 ? code - 48 : code - 87];
        pen.fillRect(col, row, 1, 1);
      }
    });
  }
  MACHINE_SHEETS[slot] = sheet;
  return sheet;
};

const MACHINE_RIMS: Record<number, number[][]> = {};

export const machineRim = (frame: number, set: number) => {
  const slot = set * 100 + frame;
  if (MACHINE_RIMS[slot]) return MACHINE_RIMS[slot];
  const pose = POSE_SETS[set];
  const lines = pose.tones[frame];
  const solid = (col: number, row: number) =>
    row >= 0 &&
    row < POSE_ROWS &&
    col >= 0 &&
    col < pose.cols &&
    lines[row].charCodeAt(col) !== 48;
  const rim: number[][] = [];
  for (let row = 0; row < POSE_ROWS; row++) {
    for (let col = 0; col < pose.cols; col++) {
      if (!solid(col, row)) continue;
      if (
        solid(col - 1, row) &&
        solid(col + 1, row) &&
        solid(col, row - 1) &&
        solid(col, row + 1)
      ) {
        continue;
      }
      if (rim.some((cell) => Math.abs(cell[0] - col) + Math.abs(cell[1] - row) < 6)) {
        continue;
      }
      rim.push([col, row]);
    }
  }
  MACHINE_RIMS[slot] = rim;
  return rim;
};

const giantPath = (w: number, tall: number, since: number) => {
  const stride = (tall * POSE_SETS[MACHINE_SET].cols) / POSE_ROWS;
  const stop = w * GIANT_STOP;
  if (since < TURN_AT) {
    return {
      centre: -0.5 * stride + (stop + 0.5 * stride) * Math.min(1, since / GIANT_WALK),
      face: -1,
      moved: 0,
      turn: 0,
    };
  }
  const moved = Math.max(0, since - LEAVE_AT) * w * LEAVE_SPEED;
  const turn = Math.min(1, (since - TURN_AT) / TURN_TIME);
  return {
    centre: stop - moved,
    face: turn < 0.5 ? -1 : 1,
    moved,
    turn,
  };
};

const giantLevel = (since: number) =>
  since <= 0 ? 0 : smooth((since - GIANT_WALK + GIANT_LEVEL) / GIANT_LEVEL);

const giantBox = (w: number, h: number) => {
  const feet = cityPoint(w, h, 1, 0, 0, GIANT_DEPTH).sy;
  return {
    feet,
    tall: feet - cityPoint(w, h, 1, 0, GIANT_TALL, GIANT_DEPTH).sy,
  };
};

const drawGiant = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  since: number,
  tick: number
) => {
  if (since <= 0) return;
  const walking = since < GIANT_WALK || since >= LEAVE_AT;
  const reaching = since >= TOUCH_AT && since < PULL_DONE;
  const set = walking ? MACHINE_SET : reaching ? REACH_SET : KNEEL_SET;
  const pose = POSE_SETS[set];
  const { feet, tall } = giantBox(w, h);
  const level = giantLevel(since);
  const high = reaching ? (tall * REACH_HIGH) / KNEEL_HIGH : tall;
  const span = (high * pose.cols) / POSE_ROWS;
  const kneel = POSE_SETS[KNEEL_SET];
  const hang = reaching
    ? (kneel.anchor * tall * kneel.cols) / POSE_ROWS
    : pose.anchor * span;
  const path = giantPath(w, tall, since);
  const centre = path.centre;
  const left = Math.floor(centre - span / 2);
  const top = Math.floor(feet - high);
  const frame = walking
    ? Math.floor(since / GIANT_STEP) % pose.frames.length
    : Math.max(
        0,
        Math.min(
          pose.frames.length - 1,
          reaching
            ? since < FROZEN_AT
              ? Math.floor((since - TOUCH_AT) / TOUCH_STEP)
              : 11 - Math.floor((since - FROZEN_AT) / TOUCH_STEP)
            : since >= RISE_AT
            ? 11 - Math.floor((since - RISE_AT) / BEND_STEP)
            : Math.floor((since - BEND_AT) / BEND_STEP)
        )
      );
  const out = 1 - smooth((since - FINAL_AT - 1) / 4);
  if (out <= 0) return;
  const shown = smooth(since / 4) * out;
  ctx.save();
  ctx.setTransform(VIEW.z, 0, 0, VIEW.z, VIEW.x, VIEW.y + STAGE.y);
  if (level < 1) {
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 70; i++) {
      const out = rnd(i * 2.3 + 1) * 2 - 1;
      const near = rnd(i * 4.1 + 2);
      ctx.globalAlpha =
        shown * (1 - level) * (1 - Math.abs(out)) * (0.3 + 0.5 * rnd(i + Math.floor(tick / 4)));
      ctx.fillStyle = i % 4 ? "#8fb4ff" : PALE;
      ctx.fillRect(
        Math.floor(centre + out * span * 1.3 * (1 + near)),
        Math.floor(feet - 1 + near * near * tall * 0.09),
        1 + Math.floor(near * 3),
        1
      );
    }
  }
  if (level > 0) {
    ctx.globalCompositeOperation = "lighter";
    const lens = -VIEW.x / VIEW.z;
    for (let i = 0; i < 90; i++) {
      const base = rnd(i * 3.7 + 1) * w;
      star(
        ctx,
        Math.floor(base + Math.ceil((lens - base) / w) * w),
        Math.floor(feet + rnd(i * 5.9) * rnd(i * 2.1) * (h - feet)),
        i % 11 ? 0 : 1,
        i % 3,
        level * out * (0.35 + 0.65 * rnd(i + Math.floor(tick / 4))),
        i,
        true,
        true
      );
    }
    ctx.globalAlpha = 0.5 * level * out;
    ctx.fillStyle = PALE;
    ctx.fillRect(Math.floor(lens) - w, Math.floor(feet), w * 3, 1);
  }
  ctx.imageSmoothingEnabled = false;
  ctx.globalCompositeOperation = "source-over";
  if (path.turn > 0 && path.turn < 1) {
    const sheet = machineSheet(frame, set);
    const cuts = 32;
    const storm = Math.sin(Math.PI * path.turn);
    [-1, 1].forEach((side) => {
      const weight = side < 0 ? 1 - path.turn : path.turn;
      for (let cut = 0; cut < cuts; cut++) {
        if (rnd(cut * 3.7 + side + tick * 0.83) > weight + 0.15) continue;
        const slip =
          (rnd(cut * 5.1 + side * 2 + tick * 0.61) - 0.5) * span * 0.3 * storm;
        ctx.setTransform(VIEW.z, 0, 0, VIEW.z, VIEW.x, VIEW.y + STAGE.y);
        ctx.translate(Math.floor(centre + slip), 0);
        ctx.scale(side, 1);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = (0.5 + 0.4 * weight) * shown;
        ctx.drawImage(
          sheet,
          0,
          (cut * POSE_ROWS) / cuts,
          pose.cols,
          POSE_ROWS / cuts,
          -hang,
          top + (cut * high) / cuts,
          span,
          high / cuts + 0.5
        );
      }
    });
    ctx.setTransform(VIEW.z, 0, 0, VIEW.z, VIEW.x, VIEW.y + STAGE.y);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 60; i++) {
      star(
        ctx,
        Math.floor(centre + (rnd(i * 3.3 + tick * 0.4) - 0.5) * span * 1.2),
        Math.floor(top + rnd(i * 5.1 + tick * 0.3) * high),
        i % 5 ? 0 : 1,
        i % 3,
        storm * rnd(i + tick * 0.5),
        i,
        true,
        true
      );
    }
    for (let i = 0; i < 6; i++) {
      ctx.globalAlpha = 0.5 * storm * rnd(i + tick * 0.9);
      ctx.fillStyle = i % 2 ? "#ff2d8c" : "#22e0f0";
      ctx.fillRect(
        Math.floor(centre - span * 0.7),
        Math.floor(top + rnd(i * 2.9 + tick * 0.7) * high),
        Math.ceil(span * 1.4),
        1
      );
    }
    ctx.globalAlpha = 0.14 * shown;
  } else {
    ctx.translate(Math.floor(centre), 0);
    ctx.scale(path.face, 1);
    ctx.globalAlpha = (0.82 + 0.1 * level) * shown * (0.9 + 0.1 * rnd(tick * 0.7));
    ctx.drawImage(machineSheet(frame, set), -hang, top, span, high);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.14 * shown;
    ctx.drawImage(machineSheet(frame, set), -hang + 2, top, span, high);
  }
  ctx.setTransform(VIEW.z, 0, 0, VIEW.z, VIEW.x, VIEW.y + STAGE.y);
  const named = smooth((since - IDM_AT) / 2.5) * out;
  if (named > 0) {
    ctx.globalAlpha = 1;
    machineRim(frame, set).forEach((cell, order) => {
      const x = Math.round(
        centre + path.face * (((cell[0] + 0.5) / pose.cols) * span - hang)
      );
      const y = Math.round(top + ((cell[1] + 0.5) / POSE_ROWS) * high);
      const glow =
        named *
        (0.3 + 0.7 * Math.abs(Math.sin(tick * (0.04 + 0.05 * rnd(order * 1.9)) + order)));
      const rows = IDM_LETTERS[order % 3];
      ctx.fillStyle = `rgba(70, 110, 255, ${0.3 * glow})`;
      ctx.fillRect(x - 3, y - 3, 7, 7);
      ctx.fillStyle =
        order % 9 === 0
          ? `rgba(232, 255, 11, ${glow})`
          : `rgba(236, 242, 255, ${Math.min(1, 0.15 + glow)})`;
      rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          if (row[rx] === "1") ctx.fillRect(x - 2 + rx, y - 2 + ry, 1, 1);
        }
      });
    });
    ctx.globalAlpha = 0.14 * shown;
  }
  for (let i = 0; i < 26; i++) {
    star(
      ctx,
      Math.floor(left + rnd(i * 3.3 + Math.floor(tick / 5) * 0.31) * span),
      Math.floor(top + rnd(i * 5.1 + Math.floor(tick / 5) * 0.17) * high),
      i % 9 ? 0 : 1,
      i % 3,
      shown * rnd(i + tick * 0.5),
      i,
      true,
      true
    );
  }
  ctx.restore();
  ctx.globalAlpha = 1;
};

const ledgeSpot = (w: number, h: number) => {
  const { feet, tall } = giantBox(w, h);
  const small = tall * LEDGE_GIRL;
  const kneel = POSE_SETS[KNEEL_SET];
  const fingerX =
    Math.floor(w * GIANT_STOP) + (kneel.anchor * tall * kneel.cols) / POSE_ROWS;
  const fingerY = feet - tall * REACH_TIP;
  return {
    feet,
    tall,
    small,
    fingerX,
    fingerY,
    stop: fingerX + 1 + POINT_TIP[0] * small,
    level: Math.floor(fingerY + POINT_TIP[1] * small),
  };
};

const STATUE_ROOTS: number[][] = [];

const statueRoots = () => {
  if (STATUE_ROOTS.length) return STATUE_ROOTS;
  const pose = POSE_SETS[POINT_SET];
  const lines = pose.tones[11];
  [58, 70, 84, 96, 108, 120, 132, 146, 152].forEach((row, index) => {
    const line = lines[row];
    let first = -1;
    let last = -1;
    for (let col = 0; col < pose.cols; col++) {
      if (line.charCodeAt(col) === 48) continue;
      if (first < 0) first = col;
      last = col;
    }
    if (first >= 0) STATUE_ROOTS.push([index % 2 ? last : first, row, index % 2 ? 1 : -1]);
  });
  return STATUE_ROOTS;
};

const drawStatue = (
  ctx: CanvasRenderingContext2D,
  centre: number,
  top: number,
  tall: number,
  turned: number,
  t: number
) => {
  const pose = POSE_SETS[POINT_SET];
  const lines = pose.tones[11];
  const cell = tall / POSE_ROWS;
  const left = centre - pose.anchor * pose.cols * cell;
  const reach = Math.hypot(pose.cols, POSE_ROWS);
  const front = turned * 1.25;
  const flow = turned >= 1 ? 1.2 : 5;
  ctx.globalCompositeOperation = "source-over";
  for (let row = 0; row < POSE_ROWS; row++) {
    const line = lines[row];
    const y = Math.round(top + row * cell);
    const tallCell = Math.max(1, Math.round(top + (row + 1) * cell) - y);
    for (let col = 0; col < pose.cols; col++) {
      const code = line.charCodeAt(col);
      if (code === 48) continue;
      const tone = code < 58 ? code - 48 : code - 87;
      const x = Math.round(left + col * cell);
      const wideCell = Math.max(1, Math.round(left + (col + 1) * cell) - x);
      const far =
        Math.hypot(col - 10, row - 6) / reach + 0.07 * rnd(col * 1.3 + row * 7.1);
      const edge = front - far;
      if (edge <= 0) {
        ctx.globalAlpha = 0.84 + 0.16 * Math.sin(t * 2.1 + row * 7.13 + col * 3.71);
        ctx.fillStyle = TONE_COLORS[tone];
        ctx.fillRect(x, y, wideCell, tallCell);
        continue;
      }
      const hair = col > 64 && row < 50;
      const gx = col % 6;
      const gy = row % 7;
      const lane = rnd(Math.floor(col / 6) * 3.1 + Math.floor(row / 21) * 1.7);
      const rail = rnd(Math.floor(row / 7) * 5.3 + Math.floor(col / 18) * 2.9);
      const chip =
        rnd(Math.floor(col / 12) * 7.7 + Math.floor(row / 14) * 3.3) > 0.8;
      const vert = gx === 0 && lane > 0.3;
      const flat = gy === 0 && rail > 0.3;
      const live =
        (vert || flat || hair) &&
        Math.sin(t * flow - (col + row) * 0.35 + lane * 6) > 0.86;
      let shade = BOARD_SHADES[tone > 10 ? 2 : tone > 6 ? 1 : 0];
      if (hair) {
        shade = WIRE_SHADES[row % 5];
      } else if (chip) {
        const inside =
          col % 12 > 1 && col % 12 < 10 && row % 14 > 1 && row % 14 < 12;
        shade = inside ? (tone > 10 ? "#1c222c" : "#0a0d12") : col % 2 ? "#c9ced6" : "#0a0d12";
      } else if (vert && flat) {
        shade = PALE;
      } else if (vert || flat) {
        shade = tone > 8 ? "#f2cf6b" : "#b8862e";
      }
      if (live) shade = "#22e0f0";
      if (edge < 0.035) shade = PALE;
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, wideCell, tallCell);
    }
  }
  const grown = smooth((turned - 0.45) / 0.55);
  if (grown > 0) {
    const ground = top + tall;
    statueRoots().forEach((root, index) => {
      const startX = left + root[0] * cell;
      const startY = top + root[1] * cell;
      const drop = ground - 1 - startY;
      const run = tall * (0.35 + 0.5 * rnd(index * 3.7 + 1));
      const total = drop + run;
      const lit = ((t * 0.5 + index * 0.37) % 1) * total;
      ctx.fillStyle = WIRE_SHADES[index % WIRE_SHADES.length];
      for (let step = 0; step < total * grown; step++) {
        const down = Math.min(step, drop);
        const sag = Math.sin((down / Math.max(1, drop)) * Math.PI) * tall * 0.035 * root[2];
        const px = startX + sag + root[2] * (2 + Math.max(0, step - drop));
        const py = startY + down - (step > drop ? index % 3 : 0);
        ctx.globalAlpha = Math.abs(step - lit) < 3 ? 1 : 0.7;
        ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
      }
    });
  }
  ctx.globalAlpha = 1;
};

const drawLedge = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  since: number,
  t: number,
  tick: number
) => {
  if (since <= 0) return;
  const { tall, small, fingerX, fingerY, stop, level } = ledgeSpot(w, h);
  ctx.save();
  ctx.setTransform(VIEW.z, 0, 0, VIEW.z, VIEW.x, VIEW.y + STAGE.y);
  const formed = smooth(since / LEDGE_FORM);
  const tip = Math.floor(w - (w - stop + small * 0.4) * formed);
  const thick = Math.max(5, Math.floor(tall * 0.035));
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = "#07040f";
  ctx.fillRect(tip, level, w - tip, thick);
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = PALE;
  ctx.fillRect(tip, level, w - tip, 1);
  ctx.fillStyle = "#ff2d8c";
  ctx.fillRect(tip, level, Math.min(w - tip, 14), 1);
  ctx.fillRect(tip, level, 1, thick);
  ctx.fillStyle = "#22e0f0";
  ctx.fillRect(tip, level + thick - 1, w - tip, 1);
  for (let x = tip + 3; x < w; x += 4) {
    const pick = rnd(x * 1.7 + 3);
    if (pick < 0.45) continue;
    ctx.globalAlpha = 0.25 + 0.5 * rnd(x + Math.floor(t * 3));
    ctx.fillStyle = pick > 0.8 ? "#8fb4ff" : "#3a2bd6";
    ctx.fillRect(x, level + 2 + Math.floor(pick * (thick - 4)), 1, 1);
  }
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 22; i++) {
    const drift = (t * (0.25 + 0.3 * rnd(i * 2.9)) + rnd(i * 6.1)) % 1;
    const sx = Math.floor(w * (0.45 + 0.6 * drift));
    const sy = Math.floor(level - tall * 0.16 * rnd(i * 4.3) + Math.sin(t * 2 + i) * 2);
    ctx.globalAlpha = formed * 0.5 * Math.sin(drift * Math.PI);
    ctx.fillStyle = i % 3 ? PALE : "#22e0f0";
    ctx.fillRect(sx, sy, 2 + Math.floor(rnd(i * 1.3) * 5), 1);
  }
  ctx.globalCompositeOperation = "source-over";
  const walked = since - LEDGE_FORM;
  if (walked > 0) {
    const share = Math.min(1, walked / LEDGE_WALK);
    const rest = walked - LEDGE_WALK;
    const lift = since + LEDGE_AT - TOUCH_AT;
    const frame =
      rest < 0
        ? 5 + (Math.floor(walked / LEDGE_STEP) % 10)
        : lift < 0
        ? Math.min(3, Math.floor(rest / 0.16))
        : Math.min(11, 4 + Math.floor(lift / (TOUCH_STEP * 1.5)));
    const turned = (since + LEDGE_AT - STATUE_AT) / STATUE_TIME;
    const girlX =
      VIEW.x + (w + small * 0.5 + (stop - w - small * 0.5) * share) * VIEW.z;
    const girlTop = VIEW.y + (level - small) * VIEW.z;
    ctx.setTransform(1, 0, 0, 1, 0, STAGE.y);
    if (turned > 0) {
      drawStatue(ctx, girlX, girlTop, small * VIEW.z, Math.min(1, turned), t);
    } else {
      drawTones(
        ctx,
        [rest < 0 ? LEDGE_SET : POINT_SET, frame],
        girlX,
        girlTop,
        small * VIEW.z,
        1,
        t
      );
    }
    ctx.setTransform(VIEW.z, 0, 0, VIEW.z, VIEW.x, VIEW.y + STAGE.y);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) {
      star(
        ctx,
        Math.floor(w + small * 0.5 + (stop - w - small * 0.5) * share + (rnd(i * 3.1 + Math.floor(tick / 3)) - 0.5) * small * 0.5),
        Math.floor(level - small * rnd(i * 5.3 + Math.floor(tick / 3))),
        0,
        i % 3,
        0.7 * rnd(i + tick),
        i,
        true,
        true
      );
    }
    ctx.globalCompositeOperation = "source-over";
  }
  const met = since + LEDGE_AT - TOUCH_DONE;
  if (met > 0 && since + LEDGE_AT < FROZEN_AT) {
    const burst = 1 - smooth(met / 1.6);
    const pulse = 0.6 + 0.4 * Math.sin(t * 5);
    ctx.globalCompositeOperation = "lighter";
    if (met < 0.25) {
      ctx.globalAlpha = 0.5 * (1 - met / 0.25);
      ctx.fillStyle = PALE;
      ctx.fillRect(0, 0, w, h);
    }
    star(ctx, Math.floor(fingerX), Math.floor(fingerY), 4, 0, pulse, 1, false, true);
    for (let i = 0; i < 46; i++) {
      const angle = rnd(i * 5.1 + 2) * Math.PI * 2;
      const far = (4 + 60 * rnd(i * 9.3)) * smooth(met / 1.6) + 3 * rnd(i + tick);
      star(
        ctx,
        Math.floor(fingerX + Math.cos(angle) * far),
        Math.floor(fingerY + Math.sin(angle) * far * 0.8),
        i % 7 ? (i % 3 ? 0 : 1) : 3,
        i % 3,
        (0.25 + 0.75 * burst) * (0.4 + 0.6 * rnd(i * 2.7 + tick)) * (i < 12 ? 1 : burst),
        i,
        i % 3 === 0,
        true
      );
    }
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.restore();
  ctx.globalAlpha = 1;
};

const stutter = (
  targets: string[],
  elapsed: number,
  step: number,
  hold: number
) => {
  let value = "";
  let ops = 0;
  let left = elapsed;
  for (const target of targets) {
    let same = 0;
    while (
      same < value.length &&
      same < target.length &&
      value[same] === target[same]
    ) {
      same++;
    }
    const cut = value.length - same;
    const add = target.length - same;
    const did = Math.max(0, Math.min(cut + add, Math.floor(left / step)));
    ops += did;
    if (did < cut + add) {
      return {
        value:
          did <= cut
            ? value.slice(0, value.length - did)
            : target.slice(0, same + did - cut),
        ops,
      };
    }
    value = target;
    left -= (cut + add) * step + hold;
    if (left < 0) break;
  }
  return { value, ops };
};

const stammer = (parts: string) => {
  const [me, am, house, name] = parts.split("|");
  const pair = [me, am].filter(Boolean).join(" ");
  return [
    `${me}..`,
    `${me}.. ${me}..`,
    `${pair}....`,
    `${pair} ${house}, ${name},`,
  ];
};

const drawGlitch = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tick: number,
  force: number
) => {
  if (force <= 0) return;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  for (let i = 0; i < 16; i++) {
    if (rnd(i * 3.1 + tick * 0.71) > force) continue;
    const y = Math.floor(rnd(i * 7.3 + tick * 1.3) * h);
    const tall = 2 + Math.floor(rnd(i * 2.9 + tick) * 16 * force);
    const shift = Math.round((rnd(i * 5.7 + tick * 0.9) - 0.5) * 70 * force);
    ctx.drawImage(ctx.canvas, 0, y, w, tall, shift, y, w, tall);
  }
  for (let i = 0; i < 4; i++) {
    if (rnd(i * 4.3 + tick * 0.53) > force * 0.7) continue;
    const x = Math.floor(rnd(i * 6.1 + tick * 1.1) * w);
    const wide = 4 + Math.floor(rnd(i * 1.9 + tick) * 26);
    const drop = Math.round((rnd(i * 8.3 + tick) - 0.5) * 30 * force);
    ctx.drawImage(ctx.canvas, x, 0, wide, h, x, drop, wide, h);
  }
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    if (rnd(i * 9.1 + tick * 0.37) > force) continue;
    ctx.globalAlpha = 0.5 * force;
    ctx.fillStyle = BREAK_TINTS[i % BREAK_TINTS.length];
    ctx.fillRect(
      Math.floor(rnd(i * 2.7 + tick) * w),
      Math.floor(rnd(i * 6.9 + tick * 1.7) * h),
      20 + Math.floor(rnd(i + tick) * w * 0.4),
      1 + Math.floor(rnd(i * 3.3 + tick) * 3)
    );
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
};

const drawSmash = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  since: number
) => {
  const tick = Math.floor(since * 24);
  drawGlitch(ctx, w, h, tick, Math.max(0, Math.min(1, 1.3 - since * 0.6)));
  const spread = Math.min(1, since / 1.2);
  const thrown = 1 - Math.pow(1 - spread, 3);
  const reach = Math.hypot(w, h) * 0.62;
  ctx.globalCompositeOperation = "lighter";
  if (since < 0.35) {
    ctx.globalAlpha = 0.9 * (1 - since / 0.35);
    ctx.fillStyle = PALE;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 420; i++) {
    const angle = rnd(i * 5.1 + 2) * Math.PI * 2;
    const far = (0.05 + rnd(i * 9.3)) * reach * thrown;
    const pick = rnd(i * 8.7);
    star(
      ctx,
      Math.floor(w / 2 + Math.cos(angle) * far * 1.25),
      Math.floor(h * 0.4 + Math.sin(angle) * far + spread * spread * 26 * rnd(i * 1.7)),
      pick > 0.8 ? 4 : pick > 0.45 ? 3 : 1,
      Math.floor(rnd(i * 2.3) * 3),
      (1 - spread) * (0.5 + 0.5 * rnd(i * 6.1 + tick)),
      i,
      false,
      true
    );
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = smooth((since - 0.7) / 0.7);
  ctx.fillStyle = "#030008";
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
};

const drawIdm = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  since: number,
  t: number,
  tick: number,
  ui: SceneText
) => {
  const rise = since - RISE_AT;
  if (rise <= 0) return;
  const { feet, tall, small, fingerX, fingerY, stop, level } = ledgeSpot(w, h);
  const kneel = POSE_SETS[KNEEL_SET];
  const scale = tall / KNEEL_HIGH;
  const up = Math.min(1, rise / (12 * BEND_STEP));
  const path = giantPath(w, tall, since);
  const reachOut =
    (kneel.anchor * tall * kneel.cols) / POSE_ROWS - (202 - 12 * up) * scale;
  const toX = path.centre - path.face * reachOut;
  const toY = feet - tall + (199 - 87 * up) * scale;
  const loose = smooth((since - UNPLUG_AT) / UNPLUG_TIME);
  const swing = Math.sin(t * 2.4) * 3 * loose;
  const fromX = fingerX + 1 + (toX + swing - fingerX - 1) * loose;
  const fromY =
    fingerY +
    (toY + tall * 0.07 - fingerY) * loose +
    Math.sin(loose * Math.PI) * tall * 0.12;
  const midX = (fromX + toX) / 2;
  const midY = Math.max(fromY, toY) + tall * 0.1 * (1 - loose);
  const along = (s: number) => ({
    x: (1 - s) * (1 - s) * fromX + 2 * s * (1 - s) * midX + s * s * toX,
    y: (1 - s) * (1 - s) * fromY + 2 * s * (1 - s) * midY + s * s * toY,
  });
  ctx.save();
  ctx.setTransform(VIEW.z, 0, 0, VIEW.z, VIEW.x, VIEW.y + STAGE.y);
  ctx.globalCompositeOperation = "source-over";
  const grown = since > FINAL_AT + 1.5 ? 0 : smooth(rise / 3);
  const reach = Math.max(6, Math.hypot(toX - fromX, toY - fromY) * 1.4);
  const flow = since - FLOW_AT;
  const busy = flow > 0 && flow < FLOW_COUNT * FLOW_GAP + 2.4;
  for (let step = 0; step < reach * grown; step++) {
    const s = step / reach;
    const spot = along(s);
    const lit =
      Math.abs(((t * (busy ? 0.9 : 0.35)) % 1) - s) < 0.03 ||
      (busy && Math.abs(((t * 0.9 + 0.5) % 1) - s) < 0.03);
    ctx.globalAlpha = lit ? 1 : 0.8;
    ctx.fillStyle = lit ? "#22e0f0" : step % 7 < 5 ? "#e8b84a" : "#b8862e";
    ctx.fillRect(Math.round(spot.x), Math.round(spot.y), 1, 1);
    if (step % 3 === 0) {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = "#ff2d8c";
      ctx.fillRect(Math.round(spot.x), Math.round(spot.y) + 1, 1, 1);
    }
  }
  if (grown >= 1) {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = PALE;
    ctx.fillRect(Math.round(toX) - 1, Math.round(toY) - 1, 3, 3);
    ctx.fillRect(Math.round(fromX) - 1, Math.round(fromY) - 1, 3, 3);
    if (loose > 0 && loose < 0.35) {
      ctx.globalCompositeOperation = "lighter";
      star(ctx, Math.round(fingerX + 1), Math.round(fingerY), 3, 0, 1 - loose / 0.35, 2, false, true);
      ctx.globalCompositeOperation = "source-over";
    }
  }
  if (flow > 0) {
    ctx.font = "7px Vcr, ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < FLOW_COUNT; i++) {
      const share = (flow - i * FLOW_GAP) / 2.4;
      if (share <= 0 || share >= 1) continue;
      const bodyX = stop + (rnd(i * 3.3 + 1) - 0.5) * small * 0.3;
      const bodyY = level - (0.15 + 0.7 * rnd(i * 5.1 + 2)) * small;
      const spot = along((share - 0.2) / 0.8);
      const lead = Math.min(1, share / 0.2);
      const x = share < 0.2 ? bodyX + (fromX - bodyX) * lead : spot.x;
      const y =
        (share < 0.2 ? bodyY + (fromY - bodyY) * lead : spot.y) -
        2 +
        Math.sin(t * 6 + i) * 1.2;
      ctx.globalAlpha = Math.sin(Math.PI * share) * 0.6 + 0.4;
      ctx.fillStyle = i % 5 === 0 ? "#ff2d8c" : i % 5 === 3 ? "#22e0f0" : PALE;
      ctx.fillText("mona"[i % 4], Math.round(x), Math.round(y));
    }
    ctx.globalCompositeOperation = "source-over";
  }
  const minted = since - COIN_AT;
  const carried = (since - COIN_GO) / 2.5;
  if (minted > 0 && carried < 1) {
    const out = smooth(minted / 2);
    const ride = along(Math.max(0, Math.min(1, carried)));
    const radius = Math.max(3, Math.round(small * 0.17));
    const restX = stop + small * 0.05;
    const restY = level - small * (0.62 + 0.85 * out);
    const eased = smooth(carried);
    const coinX = carried > 0 ? restX + (ride.x - restX) * Math.min(1, eased * 4) : restX;
    const coinY =
      carried > 0
        ? restY + (ride.y - radius - 3 - restY) * Math.min(1, eased * 4)
        : restY + Math.sin(t * 2.2) * 1.5;
    const face = Math.abs(Math.cos(t * 3.1));
    for (let dy = -radius; dy <= radius; dy++) {
      const half = Math.sqrt(radius * radius - dy * dy) * Math.max(0.12, face);
      ctx.globalAlpha = out * (carried > 0.7 ? 1 - (carried - 0.7) / 0.3 : 1);
      ctx.fillStyle =
        dy < -radius * 0.45 ? "#f4f7fb" : dy < radius * 0.35 ? "#b9c1cf" : "#737c8d";
      ctx.fillRect(
        Math.round(coinX - half),
        Math.round(coinY + dy),
        Math.max(1, Math.round(half * 2)),
        1
      );
    }
    if (face > 0.7 && radius >= 4) {
      ctx.globalAlpha = out * 0.85;
      ctx.fillStyle = "#39404d";
      ctx.font = `${Math.max(5, radius)}px Vcr, ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("M", Math.round(coinX), Math.round(coinY) + 1);
    }
    ctx.globalCompositeOperation = "lighter";
    star(
      ctx,
      Math.round(coinX - radius * 0.5),
      Math.round(coinY - radius * 0.6),
      face > 0.9 ? 3 : 1,
      0,
      out * (0.4 + 0.6 * face),
      3,
      false,
      true
    );
    if (minted < 0.5) {
      star(ctx, Math.round(restX), Math.round(restY), 4, 0, 1 - minted / 0.5, 5, false, true);
    }
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.restore();

  const local = ui.lang !== "en";
  const dream = since - DREAM_AT;
  const english = ui.idleEn.split("|");
  const roomy = STAGE.tall || w < 430;
  let size = roomy ? 30 : 16;
  ctx.font = `${size}px Dos, ui-monospace, monospace`;
  const widest = Math.max(...english.map((line) => ctx.measureText(line).width));
  const room = roomy ? w * 0.9 : Math.max(60, w * 0.27);
  if (widest > room) size = Math.max(8, Math.floor((size * room) / widest));
  ctx.font = `${size}px Dos, ui-monospace, monospace`;
  const block = Math.max(...english.map((line) => ctx.measureText(line).width));
  const left = roomy
    ? Math.floor((w - block) / 2)
    : Math.max(4, Math.floor(Math.min(w * 0.66, w - block - 34)));
  const gap = size + (local ? (roomy ? 20 : 15) : 6);
  const base = STAGE.tall
    ? Math.min(Math.floor(h * 0.09), 34 - STAGE.y + size)
    : Math.floor(h * 0.09);
  const quiet = 1 - smooth((since - LEAVE_AT) / 2);
  if (dream > 0 && quiet > 0) {
    english.forEach((line, index) => {
      const begin = index * DREAM_GAP;
      ctx.font = `${size}px Dos, ui-monospace, monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.globalCompositeOperation = "lighter";
      for (let j = 0; j < line.length; j++) {
        const shown = smooth((dream - begin - j * 0.16) / 0.9) * quiet;
        if (shown <= 0 || line[j] === " ") continue;
        const x = left + ctx.measureText(line.slice(0, j)).width;
        const y =
          base + index * gap + Math.sin(t * 1.3 + j * 0.7 + index) * 1.5 - (1 - shown) * 5;
        const hot = j === 0 || line[j - 1] === " ";
        const drift = Math.sin(t * 0.9 + j) * 1.2;
        ctx.globalAlpha = 0.3 * shown;
        ctx.fillStyle = "#ff2d8c";
        ctx.fillText(line[j], Math.round(x - 1 - drift), Math.round(y));
        ctx.fillStyle = "#22e0f0";
        ctx.fillText(line[j], Math.round(x + 1 + drift), Math.round(y + 1));
        ctx.globalAlpha = shown * (0.7 + 0.3 * Math.abs(Math.sin(t * 1.7 + j * 1.9)));
        ctx.fillStyle = hot ? HOT : PALE;
        ctx.fillText(line[j], Math.round(x), Math.round(y));
        if (hot && rnd(j + index * 9 + Math.floor(t * 4)) > 0.6) {
          star(ctx, Math.round(x + size * 0.3), Math.round(y - size * 0.4), 1, 0, shown, j, false, true);
        }
      }
      const echo = ui.idle.split("|")[index];
      if (local && echo) {
        ctx.font = `${roomy ? 12 : 8}px Vcr, ui-monospace, monospace`;
        ctx.direction = ui.rtl ? "rtl" : "ltr";
        ctx.globalAlpha =
          (roomy ? 0.8 : 0.5) *
          quiet *
          smooth((dream - begin - 1.2) / 1.5) *
          (0.75 + 0.25 * Math.sin(t * 2.3 + index));
        ctx.fillStyle = "#8fb4ff";
        ctx.fillText(
          echo,
          left + Math.round(Math.sin(t * 1.1 + index) * 1.5),
          base + index * gap + Math.floor(size * 0.5) + (roomy ? 9 : 7)
        );
        ctx.direction = "ltr";
      }
      ctx.globalCompositeOperation = "source-over";
    });
  }
  if (since >= LEAVE_AT) {
    const script = stammer(ui.iamEn);
    const parts = ui.iamEn.split("|");
    ctx.font = "10px Vcr, ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const full = ctx.measureText(script[script.length - 1]).width;
    const from = Math.max(4, Math.floor(Math.min(left, w - full - 34)));
    const y = base + english.length * gap + 8;
    const opening = [
      [parts[0], parts[1]].filter(Boolean).join(" "),
      `${parts[2]},`,
      `${parts[3]},`,
    ];
    const phrases = ui.cycleEn.split("|");
    const turn = cycleStep(since - CYCLE_AT);
    const wordsAt = (step: number) =>
      step < 0 ? opening : phrases[step % phrases.length].split(" ");
    const words = wordsAt(turn.step);
    const before = wordsAt(turn.step - 1);
    const carry = smooth((since - LEAVE_AT) / 3);
    const fold = smooth((since - FINAL_AT) / 1.6);
    const longest = phrases
      .join(" ")
      .split(" ")
      .reduce((best, word) => (word.length > best.length ? word : best), "");
    ctx.font = "16px Dos, ui-monospace, monospace";
    const big = Math.max(
      9,
      Math.min(
        roomy ? 26 : 16,
        Math.floor(
          (16 * w * (roomy ? 0.82 : 0.3)) / ctx.measureText(longest).width
        )
      )
    );
    ctx.font = `${big}px Dos, ui-monospace, monospace`;
    const column = ctx.measureText(longest).width;
    const pitch = big + 3;
    const backX = roomy
      ? Math.round((w - column) / 2)
      : Math.max(
          6,
          Math.min(w - column - 36, VIEW.x + (path.centre + tall * 0.4) * VIEW.z)
        );
    const backY = roomy
      ? (STAGE.tall ? 34 - STAGE.y : 0) + big + Math.sin(t * 1.5) * 2
      : VIEW.y + (feet - tall * 0.7) * VIEW.z + Math.sin(t * 1.5) * 2;
    if (fold < 1) {
      words.forEach((word, index) => {
        const lead = opening.slice(0, index).join(" ");
        ctx.font = "10px Vcr, ui-monospace, monospace";
        const startX = from + ctx.measureText(lead ? `${lead} ` : "").width;
        const x = Math.round(startX + (backX - startX) * carry);
        const lineY = Math.round(y + (backY + index * pitch - y) * carry);
        const face =
          carry > 0.35
            ? `${Math.round(10 + (big - 10) * carry)}px Dos, ui-monospace, monospace`
            : "10px Vcr, ui-monospace, monospace";
        const fresh =
          turn.step >= 0 && word !== before[index] && turn.since < 0.45;
        const keep = fresh ? Math.floor((word.length * turn.since) / 0.45) : word.length;
        const shownWord =
          word.slice(0, keep) +
          Array.from(
            { length: word.length - keep },
            (_, k) =>
              SCRAMBLE[
                Math.floor(rnd(k * 3.1 + index * 7 + tick * 0.77) * SCRAMBLE.length)
              ]
          ).join("");
        ctx.font = face;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.35 * (1 - fold);
        ctx.fillStyle = "#ff2d8c";
        ctx.fillText(shownWord, x - 1, lineY);
        ctx.fillStyle = "#22e0f0";
        ctx.fillText(shownWord, x + 1, lineY + 1);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1 - fold;
        ctx.fillStyle = fresh ? "#22e0f0" : PALE;
        ctx.fillText(shownWord, x, lineY);
        ctx.fillStyle = HOT;
        ctx.fillText(shownWord[0], x, lineY);
      });
      if (local) {
        const echo =
          turn.step < 0
            ? stammer(ui.iam)[3]
            : ui.cycle.split("|")[turn.step % phrases.length] ?? "";
        ctx.font = `${roomy ? 12 : 8}px Vcr, ui-monospace, monospace`;
        if (roomy && ctx.measureText(echo).width > w - 8) {
          ctx.font = "9px Vcr, ui-monospace, monospace";
        }
        const wide = ctx.measureText(echo).width;
        const echoX = roomy
          ? from + ((w - wide) / 2 - from) * carry
          : from + (backX - from) * carry;
        ctx.direction = ui.rtl ? "rtl" : "ltr";
        ctx.textAlign = "left";
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha =
          (roomy ? 0.85 : 0.5) * (1 - fold) * (0.75 + 0.25 * Math.sin(t * 2.3));
        ctx.fillStyle = "#8fb4ff";
        ctx.fillText(
          echo,
          Math.round(Math.max(4, Math.min(echoX, w - wide - 4))),
          Math.round(
            y + 12 + (backY + 3 * pitch + (roomy ? 6 : 2) - y - 12) * carry
          )
        );
        ctx.direction = "ltr";
        ctx.globalCompositeOperation = "source-over";
      }
    }
    if (fold > 0) {
      const grow = smooth((since - FINAL_AT - 1) / 4.5);
      const full = Math.min(h * 0.2, w * 0.24);
      const crest = h * 0.22;
      const unit = Math.max(4, Math.round((30 + (full - 30) * grow) / 7));
      const size = unit * 7;
      const wide = unit * IDM_SPAN;
      const logoX = backX + 14 + (w / 2 - backX - 14) * grow;
      const logoY = backY + 12 + (crest - backY - 12) * grow;
      const left0 = Math.round(logoX - wide / 2);
      const top0 = Math.round(logoY - size / 2);
      const seam = unit >= 9 ? 2 : unit >= 4 ? 1 : 0;
      const lift = Math.max(1, Math.ceil(unit * 0.32));
      ctx.globalCompositeOperation = "source-over";
      const wired = smooth((grow - 0.3) / 0.5) * fold;
      if (wired > 0) {
        [0.5, 2, 3.5, 5, 6.5].forEach((row, index) => {
          [-1, 1].forEach((side) => {
            const key = index * 3.7 + side;
            const startX = side < 0 ? left0 - unit * 0.7 : left0 + wide + unit * 0.4;
            const run = unit * (1.5 + 3 * rnd(key + 1));
            const bend = unit * (rnd(key + 2) > 0.5 ? 1.2 : -1.2);
            const tail = unit * (1 + 2 * rnd(key + 3));
            const y = Math.round(top0 + row * unit);
            const thick = Math.max(1, Math.floor(unit * 0.16));
            ctx.globalAlpha = 0.75 * wired;
            ctx.fillStyle = "#b8862e";
            ctx.fillRect(
              Math.round(side < 0 ? startX - run : startX),
              y,
              Math.round(run),
              thick
            );
            ctx.fillRect(
              Math.round(startX + side * run),
              Math.round(Math.min(y, y + bend)),
              thick,
              Math.round(Math.abs(bend)) + thick
            );
            ctx.fillRect(
              Math.round(side < 0 ? startX - run - tail : startX + run),
              Math.round(y + bend),
              Math.round(tail),
              thick
            );
            ctx.fillStyle = "#f2cf6b";
            ctx.fillRect(
              Math.round(startX + side * (run + tail)) - thick,
              Math.round(y + bend) - thick,
              thick * 3,
              thick * 3
            );
            const count = Math.floor(PULSE.beats);
            const hit = PULSE.beats - count;
            const hop = (count + smooth(hit * 3.2)) / 4 + rnd(key);
            const length = run + Math.abs(bend) + tail;
            const pulse = (side < 0 ? 1 - (hop % 1) : hop % 1) * length;
            const kick = 1 - hit;
            const dot = thick * (index % 2 === count % 2 ? 2 + Math.round(kick * 2) : 2);
            ctx.globalAlpha = wired * (0.55 + 0.45 * kick);
            ctx.fillStyle = HOT;
            ctx.fillRect(
              Math.round(
                startX +
                  side *
                    (pulse < run
                      ? pulse
                      : pulse < run + Math.abs(bend)
                      ? run
                      : pulse - Math.abs(bend))
              ) - Math.floor(dot / 2),
              Math.round(
                pulse < run
                  ? y
                  : pulse < run + Math.abs(bend)
                  ? y + Math.sign(bend) * (pulse - run)
                  : y + bend
              ) - Math.floor(dot / 2) + Math.floor(thick / 2),
              dot,
              dot
            );
          });
        });
      }
      [0, 1].forEach((layer) => {
        IDM_GLYPHS.forEach((glyph, letter) => {
          glyph.forEach((line, row) => {
            for (let col = 0; col < line.length; col++) {
              if (line[col] !== "1") continue;
              const x = left0 + (IDM_STARTS[letter] + col) * unit;
              const y = top0 + row * unit;
              if (layer === 0) {
                ctx.globalAlpha = 0.95 * fold;
                ctx.fillStyle = "#0d5a3a";
                ctx.fillRect(x + lift, y + lift, unit - seam, unit - seam);
                if (unit >= 5 && (row === 0 || row === 6)) {
                  ctx.fillStyle = "#b8862e";
                  ctx.fillRect(
                    x + Math.floor(unit * 0.3),
                    row === 0 ? y - Math.ceil(unit * 0.5) : y + unit,
                    Math.max(1, Math.floor(unit * 0.3)),
                    Math.ceil(unit * 0.5) - seam
                  );
                }
                continue;
              }
              const lit =
                (col + row * 2 + letter * 5 + Math.floor(PULSE.beats * 2)) % 23 === 0;
              ctx.globalAlpha =
                fold * (0.86 + 0.14 * rnd(col + row * 7 + letter * 31 + tick * 0.3));
              ctx.fillStyle = lit || grow < 0.2 ? HOT : TERMINAL;
              ctx.fillRect(x, y, unit - seam, unit - seam);
              if (unit >= 7) {
                ctx.globalAlpha = 0.85 * fold;
                ctx.fillStyle = "#04140c";
                ctx.fillRect(
                  x + Math.floor(unit * 0.36),
                  y + Math.floor(unit * 0.36),
                  Math.ceil(unit * 0.2),
                  Math.ceil(unit * 0.2)
                );
              }
            }
          });
        });
      });
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 6 + 10 * grow; i++) {
        const beat = Math.floor(t * 4 + i * 0.37);
        star(
          ctx,
          Math.round(logoX + (rnd(i * 3.7 + beat * 0.91) - 0.5) * wide * 1.2),
          Math.round(logoY + (rnd(i * 5.3 + beat * 0.57) - 0.5) * size * 1.1),
          i % 6 ? (i % 2 ? 0 : 1) : 3,
          i % 3,
          fold * rnd(i + tick * 0.6),
          i,
          i % 2 === 0,
          true
        );
      }
      ctx.globalCompositeOperation = "source-over";
      const told = since - FINAL_AT - 5;
      const lineY = Math.round(crest + full / 2 + 16);
      const boxWide = Math.round(STAGE.tall ? w * 0.9 : Math.min(w * 0.66, 260));
      const boxLeft = Math.round(w / 2 - boxWide / 2);
      const boxTop = lineY + 13;
      const boxHigh = 74;
      DOCK.y = boxTop + boxHigh + 7;
      if (told > 0) {
        let heading = 16;
        ctx.font = `${heading}px Dos, ui-monospace, monospace`;
        const need = ctx.measureText(ui.update).width;
        if (need > w * 0.86) heading = Math.max(8, Math.floor((heading * w * 0.86) / need));
        ctx.font = `${heading}px Dos, ui-monospace, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.direction = ui.rtl ? "rtl" : "ltr";
        ctx.globalAlpha = 0.9 + 0.1 * rnd(tick * 0.4);
        ctx.fillStyle = TERMINAL;
        ctx.fillText(
          ui.update.slice(0, Math.floor(told / 0.045)),
          Math.round(w / 2),
          lineY
        );
        ctx.direction = "ltr";
      }
      const opened = smooth((told - 1.4) / 1.3);
      if (opened > 0) {
        const parts = ui.box.split("|");
        const high = Math.max(12, Math.round(boxHigh * opened));
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = "#020a06";
        ctx.fillRect(boxLeft, boxTop, boxWide, high);
        ctx.globalAlpha = 1;
        ctx.fillStyle = TERMINAL;
        ctx.fillRect(boxLeft, boxTop, boxWide, 1);
        ctx.fillRect(boxLeft, boxTop + high - 1, boxWide, 1);
        ctx.fillRect(boxLeft, boxTop, 1, high);
        ctx.fillRect(boxLeft + boxWide - 1, boxTop, 1, high);
        ctx.fillRect(boxLeft + 2, boxTop + 2, boxWide - 4, 10);
        ctx.fillStyle = "#020a06";
        for (let line = 0; line < 4; line++) {
          ctx.fillRect(
            boxLeft + Math.round(boxWide * 0.42),
            boxTop + 3 + line * 2,
            Math.round(boxWide * 0.3),
            1
          );
        }
        for (let knob = 0; knob < 3; knob++) {
          const kx = boxLeft + boxWide - 11 - knob * 9;
          ctx.fillRect(kx, boxTop + 3, 7, 7);
          ctx.fillStyle = TERMINAL;
          if (knob === 0) {
            ctx.fillRect(kx + 2, boxTop + 5, 1, 1);
            ctx.fillRect(kx + 4, boxTop + 5, 1, 1);
            ctx.fillRect(kx + 3, boxTop + 6, 1, 1);
            ctx.fillRect(kx + 2, boxTop + 7, 1, 1);
            ctx.fillRect(kx + 4, boxTop + 7, 1, 1);
          } else if (knob === 1) {
            ctx.fillRect(kx + 1, boxTop + 4, 5, 1);
            ctx.fillRect(kx + 1, boxTop + 8, 5, 1);
            ctx.fillRect(kx + 1, boxTop + 4, 1, 5);
            ctx.fillRect(kx + 5, boxTop + 4, 1, 5);
          } else {
            ctx.fillRect(kx + 1, boxTop + 8, 5, 1);
          }
          ctx.fillStyle = "#020a06";
        }
        ctx.font = "8px Vcr, ui-monospace, monospace";
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.fillText(parts[0] ?? "", boxLeft + 6, boxTop + 8);
        if (opened >= 1) {
          const inner = boxWide - 16;
          const edge = ui.rtl ? boxLeft + boxWide - 8 : boxLeft + 8;
          const percent = Math.min(
            99,
            1 + Math.floor(Math.max(0, told - 3.5) / 1.8)
          );
          ctx.fillStyle = TERMINAL;
          ctx.direction = ui.rtl ? "rtl" : "ltr";
          ctx.textAlign = ui.rtl ? "right" : "left";
          ctx.fillText(
            (parts[1] ?? "").slice(0, Math.floor((told - 2.7) / 0.05)),
            edge,
            boxTop + 22
          );
          ctx.direction = "ltr";
          const barWide = inner - 46;
          const barTop = boxTop + 30;
          ctx.fillRect(boxLeft + 8, barTop, barWide, 1);
          ctx.fillRect(boxLeft + 8, barTop + 10, barWide, 1);
          ctx.fillRect(boxLeft + 8, barTop, 1, 11);
          ctx.fillRect(boxLeft + 7 + barWide, barTop, 1, 11);
          const cells = Math.floor((barWide - 4) / 5);
          const filled = Math.max(1, Math.round((cells * percent) / 100));
          for (let cell = 0; cell < filled; cell++) {
            ctx.fillStyle =
              cell === filled - 1 && Math.floor(PULSE.beats * 2) % 2 ? HOT : TERMINAL;
            ctx.fillRect(boxLeft + 10 + cell * 5, barTop + 2, 4, 7);
          }
          ctx.fillStyle = TERMINAL;
          ctx.textAlign = "left";
          ctx.fillText(
            digits(`${percent}%`, ui.lang),
            boxLeft + 12 + barWide,
            barTop + 6
          );
          const face = Math.abs(Math.cos(t * 3.1));
          for (let dy = -5; dy <= 5; dy++) {
            const half = Math.sqrt(25 - dy * dy) * Math.max(0.15, face);
            ctx.fillStyle = dy < -2 ? "#d9ffe9" : dy < 2 ? TERMINAL : "#2a9a63";
            ctx.fillRect(
              Math.round(boxLeft + boxWide - 15 - half),
              barTop + 5 + dy,
              Math.max(1, Math.round(half * 2)),
              1
            );
          }
          ctx.fillStyle = TERMINAL;
          ctx.direction = ui.rtl ? "rtl" : "ltr";
          ctx.textAlign = ui.rtl ? "right" : "left";
          const rows: string[] = [];
          (parts[2] ?? "").split(" ").forEach((word) => {
            const last = rows[rows.length - 1];
            if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= inner) {
              rows[rows.length - 1] = `${last} ${word}`;
            } else {
              rows.push(word);
            }
          });
          rows.slice(0, 3).forEach((row, index) => {
            ctx.fillText(row, edge, boxTop + 52 + index * 10);
          });
          ctx.direction = "ltr";
          ctx.textAlign = "left";
        }
      }
      ctx.globalAlpha = 1;
    }
  }
  const say = since - SAY_AT;
  if (say > 0 && since < LEAVE_AT) {
    const script = stammer(ui.iamEn);
    const spoken = stutter(script, say, SAY_STEP, SAY_HOLD).value;
    ctx.font = "10px Vcr, ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const full = ctx.measureText(script[script.length - 1]).width;
    const from = Math.max(4, Math.floor(Math.min(left, w - full - 34)));
    const y = base + english.length * gap + 8;
    ctx.globalAlpha = 1;
    text(ctx, tick, spoken, from, y, PALE);
    const parts = ui.iamEn.split("|");
    ctx.fillStyle = HOT;
    [0, spoken.indexOf(parts[2]), spoken.indexOf(parts[3])].forEach((at, order) => {
      if (at < 0 || (order === 0 && !spoken.length)) return;
      ctx.globalAlpha = 0.9;
      ctx.fillText(
        spoken[at],
        from + ctx.measureText(spoken.slice(0, at)).width,
        y
      );
    });
    ctx.globalAlpha = 1;
    if (Math.floor(t * 2.5) % 2 === 0) {
      bar(ctx, from + Math.ceil(ctx.measureText(spoken).width) + 2, y + 3, 5, 1);
    }
    if (local) {
      const echo = stutter(stammer(ui.iam), say, SAY_STEP, SAY_HOLD).value;
      ctx.font = "8px Vcr, ui-monospace, monospace";
      ctx.direction = ui.rtl ? "rtl" : "ltr";
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.5 * (0.75 + 0.25 * Math.sin(t * 2.3));
      ctx.fillStyle = "#8fb4ff";
      ctx.fillText(echo, from + Math.round(Math.sin(t * 1.1) * 1.5), y + 12);
      ctx.direction = "ltr";
      ctx.globalCompositeOperation = "source-over";
    }
  }
  ctx.globalAlpha = 1;
  const torn = since - GLITCH_AT;
  if (torn > 0 && torn < GLITCH_TIME) {
    drawGlitch(ctx, w, h, tick, Math.sin((Math.PI * torn) / GLITCH_TIME));
  }
  const again = since - IDM_AT;
  if (again > 0 && again < IDM_TEAR) {
    drawGlitch(ctx, w, h, tick, Math.sin((Math.PI * again) / IDM_TEAR));
  }
};

const drawScreen = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  wide: number,
  high: number,
  seed: number,
  clock: number,
  t: number,
  tick: number,
  glow: number,
  words: string[]
) => {
  if (wide < 2 || high < 2) return;
  const dwell = 0.7 + rnd(seed * 1.7) * 1.8;
  const slot = Math.floor(clock / dwell + rnd(seed * 0.9) * 3);
  const sinceCut = (clock / dwell + rnd(seed * 0.9) * 3 - slot) * dwell;
  const pick = rnd(seed * 3.3 + slot * 7.1);
  const roomy = wide >= 20 && high >= 7;
  const swapper = roomy && clock > SIGN_SWAP_AT && rnd(seed * 5.1) < 0.34;
  const walker = high >= 9 && clock > SIGN_MACHINE_AT && rnd(seed * 6.7) < 0.42;
  let mode = Math.floor(pick * 5);
  let word = "";
  if (roomy && clock > SIGN_WORDS_AT && pick > 0.62) {
    mode = 5;
    word = SIGN_WORDS[Math.floor(rnd(seed * 2.1 + slot * 3.7) * SIGN_WORDS.length)];
    if (word === "MACHINES") word = words[0] ?? word;
    if (word === "DIFFERENTIAL") word = words[2] ?? word;
  }
  if (swapper) {
    mode = 5;
    const pair = rnd(seed * 8.9) < 0.5 ? ["MONA", words[0] ?? "MACHINES"] : ["DIGITALAX", words[1] ?? "DREAM"];
    word = pair[slot % 2];
  }
  if (walker && rnd(seed * 4.3 + slot * 1.9) < 0.62) mode = 6;
  if (sinceCut < 0.12) mode = 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, wide, high);
  ctx.clip();
  ctx.globalCompositeOperation = "source-over";
  if (mode === 0) {
    for (let row = 0; row < high; row++) {
      const level = rnd(row * 1.31 + seed + Math.floor(t * 14) * 0.77);
      ctx.globalAlpha = glow * (0.15 + 0.7 * level * level);
      ctx.fillStyle = level > 0.8 ? PALE : "#9aa3b8";
      ctx.fillRect(x + Math.floor(rnd(row + tick) * 3), y + row, wide, 1);
    }
  } else if (mode === 1) {
    for (let cy = 0; cy < high; cy += 2) {
      for (let cx = 0; cx < wide; cx += 2) {
        const level = rnd(cx * 0.71 + cy * 1.93 + seed + Math.floor(t * 10) * 1.3);
        if (level < 0.45) continue;
        ctx.globalAlpha = glow * level;
        ctx.fillStyle = level > 0.9 ? PALE : level > 0.7 ? "#8fb4ff" : "#3a2bd6";
        ctx.fillRect(x + cx, y + cy, 2, 2);
      }
    }
  } else if (mode === 2) {
    ctx.globalAlpha = 0.5 * glow;
    ctx.fillStyle = "#0a1436";
    ctx.fillRect(x, y, wide, high);
    ctx.globalCompositeOperation = "lighter";
    const count = Math.max(3, Math.floor((wide * high) / 40));
    for (let i = 0; i < count; i++) {
      star(
        ctx,
        x + Math.floor(rnd(i * 3.1 + seed) * wide),
        y + Math.floor(((rnd(i * 5.3 + seed) + t * 0.05 * (1 + rnd(i))) % 1) * high),
        rnd(i * 7.7 + seed) > 0.7 && high > 10 ? 1 : 0,
        i % 3,
        glow * (0.4 + 0.6 * Math.abs(Math.sin(t * (1 + rnd(i) * 3) + i))),
        i,
        true,
        true
      );
    }
    ctx.globalCompositeOperation = "source-over";
  } else if (mode === 3) {
    const letter = Math.max(5, Math.min(14, Math.floor(Math.min(high, wide) * 0.3)));
    ctx.font = `${letter}px Vcr, ui-monospace, monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const count = Math.max(3, Math.floor((wide * high) / (letter * letter * 2.5)));
    for (let i = 0; i < count; i++) {
      ctx.globalAlpha = glow * (0.4 + 0.6 * rnd(i + Math.floor(t * 6) + seed));
      ctx.fillStyle = i % 3 ? PALE : "#ff2d8c";
      ctx.fillText(
        "mona"[(i + Math.floor(t * 3 + seed)) % 4],
        x + 1 + Math.floor(rnd(i * 2.3 + seed) * Math.max(1, wide - letter)),
        y + Math.floor(rnd(i * 4.9 + seed + Math.floor(t * 2)) * Math.max(1, high - letter))
      );
    }
  } else if (mode === 4) {
    ctx.globalAlpha = glow * (0.45 + 0.25 * rnd(Math.floor(t * 8) + seed));
    ctx.fillStyle = pick > 0.9 ? "#2ea8c8" : "#1736b8";
    ctx.fillRect(x, y, wide, high);
    ctx.globalAlpha = glow * 0.5;
    ctx.fillStyle = "#22e0f0";
    const band = Math.floor(((t * 0.3 + rnd(seed)) % 1) * high);
    ctx.fillRect(x, y + band, wide, Math.max(1, Math.floor(high * 0.15)));
  } else if (mode === 5) {
    let size = Math.max(5, Math.floor(high * 0.72));
    ctx.font = `${size}px Dos, ui-monospace, monospace`;
    const fit = (wide - 2) / ctx.measureText(word).width;
    if (fit < 1) {
      size = Math.max(5, Math.floor(size * fit));
      ctx.font = `${size}px Dos, ui-monospace, monospace`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const shake = rnd(tick * 0.9 + seed) > 0.9 ? 1 : 0;
    ctx.globalAlpha = glow * 0.5;
    ctx.fillStyle = "#22e0f0";
    ctx.fillText(word, x + wide / 2 + 1 + shake, y + high / 2 + 1);
    ctx.globalAlpha = glow * (0.8 + 0.2 * rnd(tick + seed));
    ctx.fillStyle = swapper && slot % 2 ? "#e8ff0b" : PALE;
    ctx.fillText(word, x + wide / 2 + shake, y + high / 2 + 1);
  } else {
    ctx.globalAlpha = 0.6 * glow;
    ctx.fillStyle = "#120a26";
    ctx.fillRect(x, y, wide, high);
    const view = Math.floor(rnd(seed * 9.7) * 3);
    const tall = high * (view === 0 ? 0.94 : view === 1 ? 2.7 : 0.55);
    const top = view === 0 ? y + high * 0.04 : view === 1 ? y - tall * 0.01 : y + high * 0.42;
    const pose = POSE_SETS[MACHINE_SET];
    const span = (tall * pose.cols) / POSE_ROWS;
    const travel = wide + span;
    const along = ((clock * (0.05 + 0.05 * rnd(seed * 1.1)) + rnd(seed * 2.7)) % 1) * travel;
    const frame = Math.floor(clock / 0.15 + seed) % pose.frames.length;
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = glow * (0.85 + 0.15 * rnd(tick + seed));
    ctx.drawImage(machineSheet(frame), x + wide - along, top, span, tall);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = glow * rnd(i + tick * 0.5 + seed);
      ctx.fillStyle = "#cdb8ff";
      ctx.fillRect(
        Math.floor(x + wide - along + rnd(i * 3.3 + seed + tick * 0.1) * span),
        Math.floor(top + rnd(i * 5.1 + seed + tick * 0.1) * tall),
        1,
        1
      );
    }
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = "#000";
  for (let line = y + 1; line < y + high; line += 2) {
    ctx.fillRect(x, line, wide, 1);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
};

const drawPanel = (
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  seed: number,
  t: number,
  tick: number,
  glow: number,
  clock: number,
  words: string[]
) => {
  const x = Math.floor(Math.min(ax, bx));
  const y = Math.floor(Math.min(ay, by));
  const wide = Math.ceil(Math.abs(bx - ax));
  const high = Math.ceil(Math.abs(by - ay));
  if (wide < 3 || high < 3) return;
  if (glow < 1 && rnd(tick * 0.7 + seed) < 0.35) return;
  const shade = PANEL_SHADES[seed % PANEL_SHADES.length];
  const hum = 0.75 + 0.25 * rnd(Math.floor(t * 9) + seed * 3.1);
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = "#030008";
  ctx.fillRect(x, y, wide, high);
  drawScreen(ctx, x + 1, y + 1, wide - 2, high - 2, seed * 17 + 1, clock, t, tick, glow, words);
  ctx.globalAlpha = 0.95 * glow * hum;
  ctx.fillStyle = `rgb(${shade})`;
  ctx.fillRect(x, y, wide, 1);
  ctx.fillRect(x, y + high - 1, wide, 1);
  ctx.fillRect(x, y, 1, high);
  ctx.fillRect(x + wide - 1, y, 1, high);
};

const drawCity = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  tick: number,
  grow: number,
  advance: number,
  signs: number,
  clock: number,
  words: string[],
  vanish: number,
  middle: () => void
) => {
  if (grow <= 0 || vanish >= 1) {
    middle();
    return;
  }
  ctx.globalCompositeOperation = "source-over";
  let haze = 1;
  let grain = 1;
  const lit = (sx: number, sy: number, seed: number, edge: number, near: number) => {
    if (sx < -2 || sx > w + 2 || sy < -2 || sy > h + 2) return;
    const pick = rnd(seed * 1.7 + 0.3);
    if (pick < 0.24 && edge < 0.5) return;
    const twinkle =
      pick > 0.9 ? 0.5 + 0.5 * Math.abs(Math.sin(t * (1 + pick * 3) + seed)) : 1;
    if (edge > 0.5 || pick > 0.95) {
      ctx.globalCompositeOperation = "lighter";
      star(
        ctx,
        Math.floor(sx),
        Math.floor(sy),
        edge > 0.5 ? (pick > 0.6 ? 3 : 1) : 1,
        Math.floor(rnd(seed * 2.3) * 3),
        (0.5 + 0.5 * rnd(seed + tick)) * (edge > 0.5 ? 1 : 0.8) * haze,
        Math.floor(seed),
        false,
        true
      );
      ctx.globalCompositeOperation = "source-over";
      return;
    }
    ctx.globalAlpha = (0.6 + 0.4 * near) * twinkle * haze;
    ctx.fillStyle = pick > 0.72 ? "#fff3a8" : pick > 0.45 ? PALE : "#8fb4ff";
    const dot = Math.max(near > 0.45 ? 2 : 1, grain);
    ctx.fillRect(Math.floor(sx), Math.floor(sy), dot, dot);
  };

  for (let lane = 0; lane < CITY_LANES.length; lane++) {
    const [side, across, from, to, jog] = CITY_LANES[lane];
    for (let step = 0; step < 90; step++) {
      const raw = from + ((to - from) * step) / 90;
      if (step / 90 > grow * 2.2) break;
      const bend = raw > jog && raw < jog + 1.4 ? 0.28 : 0;
      const reach = to - from;
      const along = 0.4 + ((((raw - advance - 0.4) % reach) + reach) % reach);
      const spot = cityPoint(w, h, side, across + bend, 0, along);
      if (spot.sy > h + 2) continue;
      const pulse = (along * 0.35 - t * 0.6 + lane * 0.3) % 1;
      ctx.globalAlpha = (0.25 + 0.6 * (pulse < 0 ? pulse + 1 : pulse)) * (1 - vanish);
      ctx.fillStyle = lane % 2 ? "#22e0f0" : PALE;
      ctx.fillRect(Math.floor(spot.sx), Math.floor(spot.sy), along < 3 ? 2 : 1, 1);
    }
  }

  const queue: { slot: number; round: number; depth: number }[] = [];
  CITY_TOWERS.forEach((tower, slot) => {
    if (tower[1] - advance >= 0.45) {
      queue.push({ slot, round: 0, depth: tower[1] - advance });
    }
    const start =
      ((slot * 7) % CITY_TOWERS.length) * (CITY_RANGE / CITY_TOWERS.length) +
      CITY_RANGE -
      advance;
    const lap = start < 0.45 ? Math.ceil((0.45 - start) / CITY_RANGE) : 0;
    queue.push({ slot, round: 1 + lap, depth: start + lap * CITY_RANGE });
  });
  queue.sort((a, b) => b.depth - a.depth);
  const boards: (() => void)[] = [];
  let placed = false;
  const place = () => {
    boards.forEach((show) => show());
    boards.length = 0;
    middle();
    placed = true;
  };
  for (const entry of queue) {
    const index = entry.slot + entry.round * 100;
    const depth = entry.depth;
    if (!placed && depth < GIANT_DEPTH) place();
    const [side, original, inner, outer, height, length] =
      CITY_TOWERS[entry.slot];
    const far = entry.round ? 5.5 : original;
    const capped = 4.5 + 4.5 * rnd(index * 3.7);
    const tallness = entry.round
      ? capped
      : height + (Math.min(height, capped) - height) * signs;
    const long = entry.round ? 2 + 2 * rnd(index * 1.3) : length;
    haze = smooth((CITY_RANGE - depth) / 6);
    if (haze <= 0) continue;
    const quit = vanish * 1.15 - rnd(index * 1.37) - 0.05;
    if (quit > 0.06 || (quit > 0 && rnd(index + tick * 0.37) < 0.5)) continue;
    const order = 1 - entry.slot / CITY_TOWERS.length;
    const raised = entry.round
      ? 1
      : Math.max(0, Math.min(1, (grow - order * 0.5) / 0.5));
    if (raised <= 0) continue;
    const storey = far * CITY_FLOOR;
    const floors = Math.floor(tallness / storey);
    const built = raised * floors;
    const near = Math.max(0, Math.min(1, 5 / depth));
    const baseIn = cityPoint(w, h, side, inner, 0, depth);
    const baseOut = cityPoint(w, h, side, outer, 0, depth);
    const topIn = cityPoint(w, h, side, inner, built * storey, depth);
    const backBase = cityPoint(w, h, side, inner, 0, depth + long);
    const backTop = cityPoint(w, h, side, inner, built * storey, depth + long);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "#030008";
    ctx.beginPath();
    ctx.moveTo(baseIn.sx, baseIn.sy);
    ctx.lineTo(baseOut.sx, baseOut.sy);
    ctx.lineTo(baseOut.sx, topIn.sy);
    ctx.lineTo(topIn.sx, topIn.sy);
    ctx.lineTo(backTop.sx, backTop.sy);
    ctx.lineTo(backBase.sx, backBase.sy);
    ctx.closePath();
    ctx.fill();
    const columns = Math.max(2, Math.floor((outer - inner) / (far * CITY_BAY)));
    const bays = Math.max(2, Math.floor(long / (far * CITY_BAY * 2.2)));
    const pitch = (storey * h * CAMERA.lens) / depth;
    const skip = Math.max(1, Math.ceil(1.7 / pitch));
    grain = Math.max(1, Math.min(4, Math.floor(pitch * 0.42)));
    for (let floor = 0; floor < built; floor += skip) {
      const edge = floor > built - 1.5 && raised < 1 ? 1 : 0;
      const level = (floor + 0.5) * storey;
      if (cityPoint(w, h, side, inner, level, depth).sy < -3) break;
      for (let column = 0; column < columns; column += skip) {
        const spot = cityPoint(
          w,
          h,
          side,
          inner + ((column + 0.5) / columns) * (outer - inner),
          level,
          depth
        );
        lit(spot.sx, spot.sy, index * 977 + floor * 31 + column, edge, near);
      }
      for (let bay = 0; bay < bays; bay += skip) {
        const spot = cityPoint(
          w,
          h,
          side,
          inner,
          level,
          depth + ((bay + 0.5) / bays) * long
        );
        lit(spot.sx, spot.sy, index * 1291 + floor * 17 + bay + 500, edge, near * 0.7);
      }
    }
    if (raised < 1) continue;
    ctx.globalAlpha = 0.3 + 0.3 * near;
    ctx.fillStyle = PALE;
    ctx.fillRect(
      Math.floor(Math.min(topIn.sx, baseOut.sx)),
      Math.floor(topIn.sy),
      Math.ceil(Math.abs(baseOut.sx - topIn.sx)),
      1
    );
    ctx.strokeStyle = PALE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(topIn.sx, topIn.sy);
    ctx.lineTo(backTop.sx, backTop.sy);
    ctx.stroke();
    if (signs <= 0) continue;
    const glow = smooth((signs - rnd(index * 2.9) * 0.6) / 0.25);
    if (glow <= 0) continue;
    const broad = outer - inner;
    for (let sign = 0; sign < 2; sign++) {
      const key = index * 3.9 + sign * 11.3;
      if (sign && rnd(key + 0.7) < 0.45) continue;
      const upright = rnd(key + 1.9) < 0.2;
      const across = Math.min(
        broad * 0.95,
        upright ? 0.9 + 0.5 * rnd(key + 2.3) : 1.8 + 2 * rnd(key + 2.3)
      );
      const rise = upright ? 1.8 + 1.4 * rnd(key + 3.1) : across * (0.45 + 0.25 * rnd(key + 3.1));
      const foot = tallness + 0.25 + 0.5 * rnd(key + 4.7);
      const from = inner + Math.max(0, broad - across) * rnd(key + 5.9);
      const back = depth + long * (sign ? 0.5 + 0.4 * rnd(key + 7.1) : 0.3 * rnd(key + 7.1));
      const high = cityPoint(w, h, side, from, foot + rise, back);
      const low = cityPoint(w, h, side, from + across, foot, back);
      const roof = cityPoint(w, h, side, from, tallness, back);
      const shine = glow * haze;
      boards.push(() => {
        ctx.globalAlpha = 0.5 * shine;
        ctx.fillStyle = PALE;
        [0.15, 0.85].forEach((share) => {
          ctx.fillRect(
            Math.floor(high.sx + (low.sx - high.sx) * share),
            Math.floor(low.sy),
            1,
            Math.max(1, Math.ceil(roof.sy - low.sy))
          );
        });
      });
      boards.push(() =>
        drawPanel(
          ctx,
          high.sx,
          high.sy,
          low.sx,
          low.sy,
          index * 4 + sign + 50,
          t,
          tick,
          shine,
          clock,
          words
        )
      );
    }
  }
  if (!placed) place();
  boards.forEach((show) => show());
  ctx.globalAlpha = 1;
};

const closeBeat = (ui: SceneText, since: number) => {
  const front = (at: number) => FRONT[Math.floor(at / 0.24) % FRONT.length];
  const think = (at: number) => {
    const turn = 5 * CLOSE_STEP;
    if (at < turn) return Math.floor(at / CLOSE_STEP);
    if (at < turn + CLOSE_HOLD) return 4;
    return Math.min(7, 5 + Math.floor((at - turn - CLOSE_HOLD) / CLOSE_STEP));
  };
  const thinking = 8 * CLOSE_STEP + CLOSE_HOLD;
  const first = ui.refactor.length;
  const second = ui.block.length;
  let left = since - HEAD_AT - CLOSE_SETTLE;
  if (left < 0.9) return { frame: front(Math.max(0, left)), a: 0, b: 0 };
  left -= 0.9;
  if (left < thinking) return { frame: think(left), a: 0, b: 0 };
  left -= thinking;
  const sayFirst = first * TELL_STEP + TELL_REST;
  if (left < sayFirst) {
    return {
      frame: front(left),
      a: Math.min(first, Math.floor(left / TELL_STEP) + 1),
      b: 0,
    };
  }
  left -= sayFirst;
  if (left < thinking) return { frame: think(left), a: first, b: 0 };
  left -= thinking;
  const saySecond = second * TELL_STEP + TELL_REST * 2;
  if (left < saySecond) {
    return {
      frame: front(left),
      a: first,
      b: Math.min(second, Math.floor(left / TELL_STEP) + 1),
    };
  }
  left -= saySecond;
  const cycle = thinking + 2.6;
  const at = left % cycle;
  return {
    frame: at < thinking ? think(at) : front(at - thinking),
    a: first,
    b: second,
  };
};

const BOARDS: Record<string, HTMLCanvasElement> = {};

const board = (name: string, w: number, h: number) => {
  const sheet = BOARDS[name] ?? document.createElement("canvas");
  BOARDS[name] = sheet;
  if (sheet.width !== w || sheet.height !== h) {
    sheet.width = w;
    sheet.height = h;
  }
  return sheet;
};

const breakWords = (ui: SceneText) => [
  digits(ATTACK_LABEL, ui.lang),
  ...ui.shout.split("|"),
];

const breakCount = (crack: number) =>
  crack < BREAK_WORD_AT
    ? 0
    : 1 + Math.floor((crack - BREAK_WORD_AT) / BREAK_WORD_GAP);

const drawBreak = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  tick: number,
  crack: number,
  ui: SceneText,
  up: number,
  tall: number
) => {
  const whole = board("whole", w, h);
  const strip = board("strip", w, h);
  const pen = whole.getContext("2d");
  const cut = strip.getContext("2d");
  if (!pen || !cut) return;
  accented(pen);
  accented(cut);
  const force =
    crack < BREAK_REWIND
      ? Math.min(1, crack / 0.3)
      : 1 - smooth((crack - BREAK_REWIND) / (BREAK_TIME - BREAK_REWIND - 0.2));
  const echo = board("echo", w, h);
  const mark = echo.getContext("2d");
  if (!mark) return;
  accented(mark);
  const jolt = Math.floor(crack / 0.2);
  const deal = Math.floor(jolt / 3);
  pen.globalAlpha = 1;
  pen.clearRect(0, 0, w, h);
  drawTones(pen, [WALK_SET, 0], w / 2, up, tall, 1, t);
  pen.globalAlpha = 1;

  ctx.globalAlpha = 0.75 * force;
  ctx.fillStyle = "#030008";
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;

  const weights = Array.from(
    { length: BREAK_BANDS },
    (_, index) => 0.2 + Math.pow(rnd(index * 5.3 + deal * 9.7), 2) * 2.4
  );
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let passed = 0;
  cut.imageSmoothingEnabled = false;
  for (let band = 0; band < BREAK_BANDS; band++) {
    const y0 = Math.floor((passed / total) * h);
    passed += weights[band];
    const tallBand = Math.max(1, Math.floor((passed / total) * h) - y0);
    const seed = band * 13.7 + jolt * 3.1;
    const chance = (odds: number, salt: number) =>
      rnd(seed + salt) < odds * force;
    ctx.globalCompositeOperation = "source-over";
    if (chance(0.42, 1.1)) {
      const blockWide = w * (0.25 + 0.75 * rnd(seed + 6.6));
      const blockLeft = Math.floor(rnd(seed + 7.7) * (w - blockWide));
      ctx.globalAlpha = 0.9;
      ctx.fillStyle =
        BREAK_BLOCKS[Math.floor(rnd(seed + 4.4) * BREAK_BLOCKS.length)];
      ctx.fillRect(blockLeft, y0, blockWide, tallBand);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = "#000";
      for (let y = y0 + (band % 2); y < y0 + tallBand; y += 2) {
        ctx.fillRect(blockLeft, y, blockWide, 1);
      }
    }
    if (chance(0.1, 2.3)) {
      ctx.fillStyle = PALE;
      for (let grain = 0; grain < (w * tallBand) / 16; grain++) {
        ctx.globalAlpha = 0.25 + 0.5 * rnd(grain * 3.3 + tick);
        ctx.fillRect(
          Math.floor(rnd(grain * 7.1 + tick * 1.3 + band) * w),
          y0 + Math.floor(rnd(grain * 2.7 + tick * 0.7) * tallBand),
          1 + Math.floor(rnd(grain) * 3),
          1
        );
      }
      ctx.globalAlpha = 1;
      continue;
    }
    const fromY = chance(0.3, 3.4)
      ? Math.floor(rnd(seed + 3.9) * (h - tallBand))
      : y0;
    const smear = chance(0.16, 4.6);
    const scale = chance(0.3, 5.5) ? 1.6 + 1.8 * rnd(seed + 5.9) : 1;
    const wide = w / scale;
    const high = tallBand / scale;
    const split = chance(0.65, 6.2)
      ? Math.floor(w * (0.2 + 0.6 * rnd(seed + 6.8)))
      : w;
    const pieces = [
      [0, split, chance(0.8, 7.1) ? (rnd(seed + 7.5) - 0.5) * w * 0.7 : 0],
      [split, w, chance(0.8, 8.1) ? (rnd(seed + 8.5) - 0.5) * w * 0.7 : 0],
    ];
    cut.globalCompositeOperation = "source-over";
    cut.globalAlpha = 1;
    cut.clearRect(0, 0, w, tallBand);
    pieces.forEach(([from, to, shift]) => {
      if (to <= from) return;
      cut.save();
      cut.beginPath();
      cut.rect(from, 0, to - from, tallBand);
      cut.clip();
      if (smear) {
        cut.drawImage(
          whole,
          0,
          fromY + Math.floor(tallBand / 2),
          w,
          1,
          Math.round(shift),
          0,
          w,
          tallBand
        );
      } else {
        cut.drawImage(
          whole,
          w / 2 - wide / 2,
          fromY + (tallBand - high) / 2,
          wide,
          high,
          Math.round(shift),
          0,
          w,
          tallBand
        );
      }
      cut.restore();
    });
    if (chance(0.7, 9.1)) {
      cut.globalCompositeOperation = "source-atop";
      cut.globalAlpha = 0.5;
      cut.fillStyle =
        BREAK_TINTS[Math.floor(rnd(seed + 9.6) * BREAK_TINTS.length)];
      cut.fillRect(0, 0, w, tallBand);
      cut.globalCompositeOperation = "source-over";
      cut.globalAlpha = 1;
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(strip, 0, 0, w, tallBand, 0, y0, w, tallBand);
    const drift = Math.round((2 + rnd(seed + 10.1) * 8) * force);
    if (drift > 0) {
      [
        ["#ff2d8c", -drift],
        ["#22e0f0", drift],
      ].forEach(([shade, offset]) => {
        mark.globalCompositeOperation = "source-over";
        mark.globalAlpha = 1;
        mark.clearRect(0, 0, w, tallBand);
        mark.drawImage(strip, 0, 0, w, tallBand, 0, 0, w, tallBand);
        mark.globalCompositeOperation = "source-atop";
        mark.fillStyle = shade as string;
        mark.fillRect(0, 0, w, tallBand);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.42 * force;
        ctx.drawImage(
          echo,
          0,
          0,
          w,
          tallBand,
          offset as number,
          y0,
          w,
          tallBand
        );
      });
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;

  for (let column = 0; column < 6; column++) {
    if (rnd(column * 3.3 + jolt * 1.7) > 0.55 * force) continue;
    const wideColumn = Math.floor(5 + rnd(column * 5.9 + jolt) * w * 0.11);
    const fromX = Math.floor(rnd(column * 7.3 + jolt * 2.3) * (w - wideColumn));
    const drop = Math.round((rnd(column * 2.1 + jolt * 0.9) - 0.5) * h * 0.6);
    ctx.drawImage(ctx.canvas, fromX, 0, wideColumn, h, fromX, drop, wideColumn, h);
    if (rnd(column * 9.1 + jolt) > 0.6) {
      ctx.globalAlpha = 0.35 * force;
      ctx.fillStyle = BREAK_TINTS[column % BREAK_TINTS.length];
      ctx.fillRect(fromX, 0, wideColumn, h);
      ctx.globalAlpha = 1;
    }
  }

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.direction = "ltr";
  const rows = Math.max(8, Math.floor((h - 8) / 8));
  for (let i = 0; i < TRACE_LINES; i++) {
    const begin = rnd(i * 2.9 + 4) * (BREAK_REWIND - 1.2);
    const typed = Math.floor((crack - begin) * 60 * force);
    if (typed <= 0) continue;
    const full = HACK_TRACE[(i * 5 + 3) % HACK_TRACE.length];
    const shown = full.slice(0, typed);
    const clear = i % 4 === 0;
    const upright = i % 7 === 3;
    const size = clear ? 11 : 7;
    ctx.font = `${size}px Vcr, ui-monospace, monospace`;
    const row = (i * 7) % rows;
    const slip =
      !clear && rnd(i * 1.3 + jolt * 0.7) > 0.86
        ? Math.round((rnd(i + jolt) - 0.5) * 14)
        : 0;
    const x = upright
      ? Math.floor(8 + rnd(i * 3.7 + 1) * (w - 16))
      : Math.floor(rnd(i * 3.7 + 1) * w * 0.7 - w * 0.03) + slip;
    const y = upright ? Math.floor(rnd(i * 5.3 + 2) * h * 0.45) : 6 + row * 8;
    const wide = Math.ceil(ctx.measureText(shown).width);
    const hot = full.startsWith("setTrusted") || full.startsWith("trustedForwarder");
    ctx.save();
    ctx.translate(x, y);
    if (upright) ctx.rotate(Math.PI / 2);
    ctx.globalAlpha = clear ? 0.92 : 0.6;
    ctx.fillStyle = "#030008";
    ctx.fillRect(-2, -Math.ceil(size / 2) - 1, wide + 5, size + 2);
    ctx.globalAlpha = hot || clear ? 1 : 0.55 + 0.35 * rnd(i * 6.1 + tick * 0.2);
    ctx.fillStyle = hot
      ? "#e8ff0b"
      : full.startsWith("tx ")
      ? "#22e0f0"
      : i % 5 === 0
      ? "#ff2d8c"
      : PALE;
    ctx.fillText(shown, 0, 0);
    if (typed < full.length && Math.floor(t * 8) % 2 === 0) {
      ctx.fillRect(wide + 1, -Math.floor(size / 2) + 1, 3, size - 2);
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  const words = breakWords(ui);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.direction = ui.rtl ? "rtl" : "ltr";
  words.forEach((word, index) => {
    const at = crack - BREAK_WORD_AT - index * BREAK_WORD_GAP;
    const last = index === words.length - 1;
    if (at < 0 || (!last && at > BREAK_WORD_HOLD)) return;
    if (rnd(tick * 1.3 + index * 5) < 0.1) return;
    let size = Math.round(h * 0.15);
    ctx.font = `${size}px Dos, ui-monospace, monospace`;
    const fit = (w * 0.86) / ctx.measureText(word).width;
    if (fit < 1) {
      size = Math.max(10, Math.floor(size * fit));
      ctx.font = `${size}px Dos, ui-monospace, monospace`;
    }
    const wide = ctx.measureText(word).width;
    const row = Math.floor(h * BREAK_ROWS[index % BREAK_ROWS.length]);
    const jump = at < 0.12 ? Math.round((rnd(tick + index) - 0.5) * 10) : 0;
    const x = Math.floor(
      Math.min(w - wide - 6, w * 0.06 + rnd(index * 3.3 + 1) * w * 0.3) + jump
    );
    ctx.globalAlpha = (last ? force : 1) * 0.92;
    ctx.fillStyle = "#c81414";
    ctx.fillRect(0, row - Math.floor(size * 0.62), w, Math.floor(size * 1.24));
    ctx.fillStyle = "#ff8a1e";
    ctx.fillText(word, x - 2, row + 1);
    ctx.fillText(word, x + 2, row + 1);
    ctx.fillStyle = "#ffe23a";
    ctx.fillText(word, x - 1, row + 1);
    ctx.fillText(word, x + 1, row + 1);
    ctx.fillStyle = "#fff8d6";
    ctx.fillText(word, x, row + 1);
  });
  ctx.direction = "ltr";

  if (crack > BREAK_REWIND) {
    const back = (crack - BREAK_REWIND) / (BREAK_TIME - BREAK_REWIND);
    ctx.globalAlpha = 0.5 * (1 - back);
    ctx.fillStyle = PALE;
    for (let i = 0; i < 5; i++) {
      const y = Math.floor(
        (h * (1 + rnd(i * 4.1)) - crack * h * (1.6 + i * 0.5)) % h
      );
      ctx.fillRect(0, (y + h) % h, w, 1 + Math.floor(rnd(tick + i) * 3));
    }
  }
  ctx.globalAlpha = 0.4 * force;
  ctx.fillStyle = "#000";
  for (let x = 2; x < w; x += 3) {
    ctx.fillRect(x, 0, 1, h);
  }
  ctx.globalAlpha = 1;
};

const drawClose = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  w: number,
  full: number,
  t: number,
  since: number,
  now: number,
  ui: SceneText,
  play: PlayState
) => {
  const place = layout(w, full, now, 3);
  const stage = stageOf(w, place.line);
  const h = place.tall ? stage.high : full;
  const tick = Math.floor(t * 24);
  const zoom = Math.max(0, Math.min(1, since / ZOOM_TIME));
  const headTall = place.tall ? Math.min(h * 0.95, w * 0.98) : h * 0.95;
  const fromTall = h * 0.9;
  const toTall = (headTall * 3.7) / 0.95;
  const tall = 1 / (1 / fromTall + (1 / toTall - 1 / fromTall) * zoom);
  const near = (tall - fromTall) / (toTall - fromTall);
  const headTop = h * 0.19;
  const up = h * 0.05 + (headTop + headTall * 0.02 - h * 0.05) * near;
  const crack = since - ZOOM_TIME;
  const after = since - HEAD_AT;
  const broken = crack >= 0 && after < 0;
  const fill = smooth(after / 1.2);
  const reveal = smooth((after - 0.9) / 1.1);
  const clear = smooth((after - 1.4) / 1.3);
  const beat = closeBeat(ui, since);
  const steps = POSE_SETS[WALK_SET].frames.length;
  const stride = Math.floor(
    (since * (1 + (0.42 * since) / ZOOM_TIME)) / WALK_STEP
  );
  const walkFrame = [
    WALK_SET,
    crack >= 0 ? 0 : 2 + (stride % (steps - 2)),
  ];

  const gone = since - tellEnd(ui) - CITY_WAIT;
  const into = gone - 1.2 - CITY_BUILD - CITY_HOLD;
  SWAP.tick = tick;
  SWAP.share = Math.max(
    0,
    Math.min(
      1,
      (awayState(into).walked - GIANT_AT - GLITCH_AT) /
        (IDM_AT + IDM_TEAR - GLITCH_AT)
    )
  );
  fade(ctx, w, full, tick, 0.58);
  drawBackdrop(ctx, w, full, t, 0.5 + 0.5 * near);
  const melt = smooth(into / CITY_MELT);
  const crane = smooth((awayState(into).walked - 0.5) / CRANE_TIME);
  const giant = awayState(into).walked - GIANT_AT;
  const level = giantLevel(giant);
  STAGE.y = place.tall
    ? Math.round(
        stage.centre +
          (stage.low - stage.centre) *
            (smooth(gone / 2.5) - smooth((giant - FINAL_AT + 1) / 2))
      )
    : 0;
  STAGE.tall = place.tall;
  ctx.save();
  ctx.translate(0, STAGE.y);
  CAMERA.eye = CITY_EYE + 9.5 * crane + 0.5 * level;
  CAMERA.horizon = CITY_HORIZON - 0.04 * crane + 0.12 * level;
  CAMERA.lens = 0.9 - 0.3 * crane + 0.2 * level;
  const flown = Math.max(0, awayState(into).walked - 0.5);
  const spot = ledgeSpot(w, h);
  const closer = smooth((giant - CLOSE_IN_AT) / CLOSE_IN);
  const wider = smooth((giant - FROZEN_AT) / 5);
  const whole = smooth((giant - RISE_AT) / 4);
  VIEW.z = 1 + 3.2 * closer - 2.8 * wider - 0.4 * whole;
  VIEW.x =
    spot.stop +
    (w * 0.6 - spot.stop) * closer +
    w * 0.14 * wider -
    (w * 0.74 - spot.stop) * whole -
    spot.stop * VIEW.z;
  VIEW.y =
    spot.level +
    (h * 0.8 - spot.level) * closer -
    h * 0.18 * wider -
    (h * 0.62 - spot.level) * whole -
    spot.level * VIEW.z;
  VIEW.x +=
    giantPath(w, spot.tall, giant).moved *
    VIEW.z *
    smooth((giant - LEAVE_AT) / 4);
  drawCity(
    ctx,
    w,
    h,
    t,
    tick,
    (gone - 1.2) / CITY_BUILD,
    into <= 0
      ? 0
      : 3.1 * smooth(into / CITY_APPROACH) +
          Math.min(2.4, Math.max(0, into - CITY_APPROACH * 0.6) * 0.06) +
          (FLY_SPEED * flown * flown) / (flown + 3),
    crane,
    awayState(into).walked,
    ui.signs.split("|"),
    level,
    () => drawGiant(ctx, w, h, giant, tick)
  );
  drawLedge(ctx, w, h, giant - LEDGE_AT, t, tick);
  drawMemory(
    ctx,
    w,
    h,
    t,
    tick,
    since,
    crack < 0 ? smooth(since / 0.9) : 0,
    ui.lang,
    ui.rtl
  );

  ctx.globalCompositeOperation = "source-over";
  if (broken) {
    drawBreak(ctx, w, h, t, tick, crack, ui, up, tall);
  } else if (reveal < 1) {
    drawTones(ctx, walkFrame, w / 2, up, tall, 1 - reveal, t);
  }
  if (reveal > 0) {
    drawTones(
      ctx,
      [HEAD_SET, beat.frame],
      w / 2,
      headTop,
      headTall,
      reveal * (1 - melt),
      t
    );
  }
  ctx.globalAlpha = 1;
  if (into > 0) {
    const cells = headCells();
    const head = POSE_SETS[HEAD_SET];
    const cell = headTall / POSE_ROWS;
    const left = w / 2 - head.anchor * head.cols * cell;
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < MELT_STARS; i++) {
      const spot = cells[Math.floor(rnd(i * 7.7 + 1) * cells.length)];
      const leave = rnd(i * 4.9 + 2) * CITY_MELT * 0.8;
      const moved = smooth((into - leave) / 2.6);
      if (moved >= 1) continue;
      const fromX = left + (spot[1] + rnd(i * 2.9)) * cell;
      const fromY = headTop + (spot[0] + rnd(i * 4.1)) * cell;
      const side = i % 2 ? 1 : -1;
      const toX = w / 2 + side * (0.16 + 0.36 * rnd(i * 6.3)) * w;
      const toY = h * (0.03 + 0.52 * rnd(i * 8.1));
      const reach = moved * moved;
      const pick = rnd(i * 8.7);
      star(
        ctx,
        Math.floor(fromX + (toX - fromX) * reach),
        Math.floor(
          fromY + (toY - fromY) * reach - Math.sin(moved * Math.PI) * h * 0.06
        ),
        moved > 0.75 ? 0 : pick > 0.88 ? 3 : pick > 0.55 ? 1 : 0,
        Math.floor(rnd(i * 2.3) * 3),
        smooth(into / 0.7) *
          (1 - Math.pow(moved, 3)) *
          (0.55 + 0.45 * Math.abs(Math.sin(t * (1.6 + rnd(i) * 3) + i))),
        i,
        moved > 0.75,
        true
      );
    }
    ctx.globalCompositeOperation = "source-over";
  }
  const leaving = awayState(into);
  leaving.shown *= 1 - level;
  if (leaving.shown > 0) {
    const feet = cityPoint(w, h, 1, 0, 0, leaving.depth);
    const crown = cityPoint(w, h, 1, 0, AWAY_TALL, leaving.depth);
    const small = feet.sy - crown.sy;
    const sway = Math.sin(leaving.walked * 5.2) * small * 0.012;
    ctx.globalCompositeOperation = "source-over";
    drawTones(
      ctx,
      [AWAY_SET, leaving.frame],
      w / 2 + sway,
      crown.sy,
      small,
      leaving.shown * leaving.formed,
      t
    );
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "lighter";
    const points = posePoints(AWAY_SET, leaving.frame);
    figureSpots().forEach((spot, i) => {
      if (i % 5 || spot.kind >= 4) return;
      const homeX = w / 2 + sway + points[i * 3] * small;
      const homeY = crown.sy + points[i * 3 + 1] * small;
      const wide = 1 - leaving.formed;
      const side = i % 2 ? 1 : -1;
      const fromX = w / 2 + side * (0.2 + 0.3 * rnd(i * 6.3)) * w;
      const fromY = h * (0.05 + 0.5 * rnd(i * 8.1));
      const pick = rnd(i * 8.7);
      star(
        ctx,
        Math.floor(homeX + (fromX - homeX) * wide * wide),
        Math.floor(homeY + (fromY - homeY) * wide * wide),
        wide > 0.3 ? (pick > 0.7 ? 1 : 0) : 0,
        Math.floor(rnd(i * 2.3) * 3),
        leaving.shown *
          (0.4 + 0.6 * wide) *
          (0.5 + 0.5 * Math.abs(Math.sin(t * (1.4 + rnd(i) * 2) + i))),
        i,
        wide < 0.3,
        true
      );
    });
    ctx.globalCompositeOperation = "source-over";
  }

  ctx.globalCompositeOperation = "lighter";
  if (crack >= 0 && crack < SHATTER_TIME) {
    const spread = crack / SHATTER_TIME;
    const thrown = 1 - Math.pow(1 - spread, 3);
    const reach = Math.hypot(w, h) * 0.62;
    if (crack < 0.4) {
      ctx.globalAlpha = 0.85 * (1 - crack / 0.4);
      ctx.fillStyle = PALE;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < SHATTER_STARS; i++) {
      const angle = rnd(i * 5.1 + 2) * Math.PI * 2;
      const far = (0.05 + rnd(i * 9.3)) * reach * thrown;
      const pick = rnd(i * 8.7);
      star(
        ctx,
        Math.floor(w / 2 + Math.cos(angle) * far * 1.25),
        Math.floor(h * 0.5 + Math.sin(angle) * far + spread * spread * 26 * rnd(i * 1.7)),
        pick > 0.8 ? 4 : pick > 0.45 ? 3 : 1,
        Math.floor(rnd(i * 2.3) * 3),
        (1 - spread) * (0.5 + 0.5 * rnd(i * 6.1 + tick)),
        i,
        false,
        true
      );
    }
  }
  const worn = broken ? 0 : 1 - smooth((after - 0.2) / 0.9);
  if (worn > 0) {
    const points = posePoints(walkFrame[0], walkFrame[1]);
    figureSpots().forEach((spot, i) => {
      const sx = Math.floor(w / 2 + points[i * 3] * tall);
      const sy = Math.floor(up + points[i * 3 + 1] * tall);
      if (sy < -6 || sy > h + 6 || sx < -6 || sx > w + 6) return;
      const rim = spot.kind < 4;
      const sparkle = 0.5 + 0.5 * Math.abs(Math.sin(t * (1.1 + rnd(i) * 2) + i));
      const pick = rnd(i * 8.7);
      star(
        ctx,
        sx,
        sy,
        rim ? (pick > 0.9 ? 3 : pick > 0.58 ? 1 : 0) : 0,
        Math.floor(rnd(i * 2.3) * 3),
        sparkle * worn * (rim ? 0.85 : 0.14 + 0.6 * points[i * 3 + 2]),
        i,
        !rim,
        true
      );
    });
  }
  if (fill > 0 && clear < 1) {
    const cells = headCells();
    const head = POSE_SETS[HEAD_SET];
    const cell = headTall / POSE_ROWS;
    const left = w / 2 - head.anchor * head.cols * cell;
    for (let i = 0; i < COVER_STARS; i++) {
      const spot = cells[Math.floor(rnd(i * 7.7 + 1) * cells.length)];
      const arrive = smooth((fill * 1.25 - spot[2]) / 0.25);
      const leave = 1 - smooth((clear * 1.25 - rnd(i * 3.3)) / 0.25);
      if (arrive <= 0 || leave <= 0) continue;
      const sparkle = 0.55 + 0.45 * Math.abs(Math.sin(t * (1.6 + rnd(i) * 3) + i));
      const pick = rnd(i * 8.7);
      star(
        ctx,
        Math.floor(left + (spot[1] + rnd(i * 2.9)) * cell),
        Math.floor(headTop + (spot[0] + rnd(i * 4.1)) * cell),
        pick > 0.9 ? 3 : pick > 0.6 ? 1 : 0,
        Math.floor(rnd(i * 2.3) * 3),
        sparkle * arrive * leave,
        i,
        false,
        true
      );
    }
  }
  ctx.globalCompositeOperation = "source-over";

  ctx.font = `${place.narrow ? 9 : 10}px Vcr, ui-monospace, monospace`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const lines = [
    {
      value: ui.refactor,
      shown: Math.max(
        0,
        beat.a -
          Math.max(0, Math.floor(gone / CITY_ERASE) - ui.block.length)
      ),
      y: h * 0.07,
    },
    {
      value: ui.block,
      shown: Math.max(0, beat.b - Math.max(0, Math.floor(gone / CITY_ERASE))),
      y: h * 0.125,
    },
  ];
  lines.forEach((line, index) => {
    const active = index === 0 ? beat.b === 0 : beat.b > 0;
    typedLine(
      ctx,
      tick,
      line.value,
      line.shown,
      w / 2,
      Math.floor(line.y),
      ui.rtl,
      active &&
        since > HEAD_AT + CLOSE_SETTLE &&
        Math.floor(t * 2.5) % 2 === 0
    );
  });
  if (giant > ASK_AT) {
    const said = ui.ask.split("|");
    const widest = Math.max(...said.map((line) => ctx.measureText(line).width));
    if (widest > w - 12) ctx.font = "7px Vcr, ui-monospace, monospace";
    const room = Math.max(...said.map((line) => ctx.measureText(line).width));
    const centre = Math.max(room / 2 + 5, Math.min(w - room / 2 - 5, spot.stop));
    const typed = Math.floor((giant - ASK_AT) / ASK_STEP);
    const wiped = Math.max(0, Math.floor((giant - BEND_AT + 1.2) / 0.02));
    const total = said.reduce((sum, line) => sum + line.length, 0);
    let before = 0;
    said.forEach((line, index) => {
      const after = total - before - line.length;
      const shown = Math.min(line.length, typed - before) - Math.max(0, wiped - after);
      typedLine(
        ctx,
        tick,
        line,
        shown,
        centre,
        Math.floor(spot.level - spot.small - 12 - (said.length - 1 - index) * 12),
        ui.rtl,
        typed >= before &&
          typed < before + line.length + (index === said.length - 1 ? 20 : 0) &&
          wiped === 0 &&
          Math.floor(t * 2.5) % 2 === 0
      );
      before += line.length;
    });
  }
  if (giant > HUMAN_AT) {
    const room = ctx.measureText(ui.human).width;
    typedLine(
      ctx,
      tick,
      ui.human,
      Math.floor((giant - HUMAN_AT) / (ASK_STEP * 1.6)) -
        Math.max(0, Math.floor((giant - HUMAN_WIPE) / 0.03)),
      Math.max(
        room / 2 + 5,
        Math.min(w - room / 2 - 5, VIEW.x + w * GIANT_STOP * VIEW.z)
      ),
      Math.max(10, Math.floor(VIEW.y + (spot.feet - spot.tall * 0.66) * VIEW.z - 14)),
      ui.rtl,
      giant < HUMAN_WIPE && Math.floor(t * 2.5) % 2 === 0
    );
  }
  drawIdm(ctx, w, h, giant, t, tick, ui);
  DOCK.on = smooth((giant - DOCK_AT) / 2);
  ctx.restore();
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  if (place.tall) {
    ctx.fillStyle = "#030008";
    ctx.fillRect(0, Math.floor(place.line), w, full - Math.floor(place.line));
    ctx.fillStyle = PALE;
    ctx.fillRect(0, Math.floor(place.line), w, 1);
  }

  drawControls(ctx, t, tick, place, play, w, full, ui);
  drawLangs(ctx, w, t, tick, place, ui.lang);

  finish(ctx, canvas, w, full, t, tick);
};

const inside = (box: HitBox, px: number, py: number) =>
  px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h;

const useScope = (
  ref: RefObject<HTMLCanvasElement | null>,
  ui: SceneText,
  setLang: (code: LangCode) => void,
  onSkip: () => void
) => {
  const live = useRef({ ui, setLang, onSkip });
  live.current = { ui, setLang, onSkip };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    accented(ctx);
    let frame = 0;
    let last = performance.now();
    let scene = 0;
    let switched = 0;
    let anim = 0;
    let carry = 30;
    let playing = true;
    let muted = true;
    let dirty = 0;
    let typedSeen = 0;
    let stepSeen = -1;
    let yearSeen = -1;
    let stageSeen = 0;
    let swelled = false;
    let breakSeen = 0;
    let joltSeen = -1;
    let melted = false;
    let touched = false;
    let spoken = 0;
    let cued = 0;
    let swelling = 0;
    let footSeen = -1;
    let pace = 1;
    let rewound = false;
    let flood = -1;
    let poured = false;
    const score = sharedScore();
    if (score.live()) {
      muted = false;
      score.setScene(0);
      score.restart();
    } else {
      score.setMuted(true);
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const chapters = () => {
      const city = tellEnd(live.current.ui) + CITY_WAIT;
      const melt = city + 1.2 + CITY_BUILD + CITY_HOLD;
      const giant = melt + AWAY_AT + AWAY_FORM + 0.7 + AWAY_TURN * 8 + GIANT_AT;
      return [
        0,
        ZOOM_TIME,
        HEAD_AT,
        city,
        melt,
        melt + AWAY_AT,
        giant,
        giant + LEDGE_AT,
        giant + HUMAN_WIPE,
        giant + SAY_AT - 1,
        giant + LEAVE_AT,
        giant + FINAL_AT,
      ];
    };

    const ahead = () =>
      scene === 3
        ? chapters().find((time) => time > anim - switched + 0.05)
        : undefined;

    const state = (): PlayState => ({
      scene,
      count: SCENES.length + (ahead() === undefined ? 0 : 1),
      playing,
      muted,
      sound: !muted,
    });

    SMASH.at = 0;

    const render = () => {
      SWAP.share = 0;
      DOCK.on = 0;
      STAGE.y = 0;
      STAGE.tall = false;
      const heard = score.beats();
      PULSE.beats = heard < 0 ? anim * 2 : heard;
      if (scene === 0) {
        drawScope(
          ctx,
          canvas,
          canvas.width,
          canvas.height,
          anim,
          Date.now(),
          live.current.ui,
          state(),
          flood < 0 ? -1 : anim - flood
        );
      } else if (scene === 1) {
        drawHorizon(
          ctx,
          canvas,
          canvas.width,
          canvas.height,
          anim,
          still ? TRANSITION : anim - switched,
          Date.now(),
          live.current.ui,
          state(),
          poured
        );
      } else if (scene === 2) {
        drawFigure(
          ctx,
          canvas,
          canvas.width,
          canvas.height,
          anim,
          still ? 60 : anim - switched,
          carry,
          Date.now(),
          live.current.ui,
          state()
        );
      } else {
        drawClose(
          ctx,
          canvas,
          canvas.width,
          canvas.height,
          anim,
          still ? 60 : anim - switched,
          Date.now(),
          live.current.ui,
          state()
        );
      }
      if (SMASH.at) {
        drawSmash(
          ctx,
          canvas.width,
          canvas.height,
          (performance.now() - SMASH.at) / 1000
        );
      }
    };

    const settle = () => {
      for (let i = 0; i < 14; i++) {
        anim += 1 / 24;
        render();
      }
    };

    const refresh = () => {
      if (still) {
        settle();
      } else {
        dirty = 4;
      }
    };

    const size = () => {
      const room = canvas.parentElement;
      const roomWide = room ? room.clientWidth : canvas.clientWidth;
      const roomHigh = room ? room.clientHeight : canvas.clientHeight;
      const format =
        roomHigh <= roomWide
          ? null
          : roomWide < 600
          ? FORMATS.mobile
          : FORMATS.tablet;
      canvas.style.height = format
        ? `${Math.min(roomHigh, Math.round(roomWide * format.tall[scene]))}px`
        : "100%";
      const least = format ? format.wide : MIN_WIDE;
      const scale = Math.max(
        0.5,
        Math.min(canvas.clientHeight / LINES, canvas.clientWidth / least)
      );
      canvas.width = Math.max(160, Math.round(canvas.clientWidth / scale));
      canvas.height = Math.max(160, Math.round(canvas.clientHeight / scale));
      TOUCH.k = Math.max(1, Math.min(2, Math.round(60 / (11 * scale)) / 2));
      ctx.fillStyle = "#030008";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      refresh();
    };

    const sound = () => {
      score.setMuted(muted);
      score.setPlaying(playing);
    };

    const enter = (next: number) => {
      scene = next;
      switched = anim;
      playing = true;
      typedSeen = 0;
      stepSeen = -1;
      yearSeen = -1;
      swelled = false;
      melted = false;
      touched = false;
      spoken = 0;
      cued = 0;
      footSeen = -1;
      breakSeen = 0;
      rewound = false;
      flood = -1;
      if (scene === 0) poured = false;
      stageSeen = scene;
      score.setScene(scene);
      pace =
        scene === 3 ? ZOOM_TIME / (ZOOM_TIME + score.untilBar(ZOOM_TIME)) : 1;
      score.sweep();
      if (scene === 2) score.shimmer();
      sound();
      size();
    };

    const go = (target: number) => {
      const next = Math.max(0, Math.min(SCENES.length - 1, target));
      if (next === scene) return;
      carry = scene === 1 ? anim - switched : 30;
      enter(next);
      refresh();
    };

    const cues = () => {
      const since = anim - switched;
      if (scene === 0 && flood >= 0) {
        const poured = anim - flood;
        score.gather(Math.min(1, poured / FLOOD_TIME));
        const drops = Math.floor(poured * poured * 1.2);
        if (drops !== typedSeen) score.glint();
        typedSeen = drops;
      }
      if (scene === 1) {
        const ui = live.current.ui;
        const count = typedCount(ui, since);
        if (count > typedSeen) score.type();
        typedSeen = count;
        const rise = Math.min(1, since / FALL_RAMP);
        const swell = Math.max(
          0,
          Math.min(1, (since - surgeAt(ui)) / SURGE_TIME)
        );
        score.energy(0.3 * rise + 0.7 * swell);
      }
      if (
        scene === 2 &&
        since > WALK_AT &&
        since < FIGURE_GROW_AT + FIGURE_GROW
      ) {
        const foot = Math.floor((since - WALK_AT) / (WALK_STEP * 7));
        if (foot !== stepSeen) score.step();
        stepSeen = foot;
      }
      if (scene === 3) {
        const year = memoryYear(since);
        yearSeen = year;
        if (since >= ZOOM_TIME - 1.5 && !swelled) {
          score.swell();
          swelled = true;
        }
        const stage = since < ZOOM_TIME ? 3 : since < HEAD_AT ? 4 : 5;
        if (stage === 3) {
          score.rise(since / ZOOM_TIME);
          const wind = Math.max(0, (since - ZOOM_TIME + 5) / 5);
          const hits = Math.floor(wind * wind * 36);
          if (hits !== stepSeen) {
            if (hits > 0) score.roll(wind);
            stepSeen = hits;
          }
        }
        if (stage !== stageSeen) {
          score.setScene(stage);
          if (stage === 4) {
            score.shatter();
            score.fall();
            breakSeen = 0;
            rewound = false;
            joltSeen = -1;
          }
          stageSeen = stage;
        }
        const jolt = Math.floor((since - ZOOM_TIME) / 0.2);
        if (stage === 4 && since - ZOOM_TIME < BREAK_REWIND && jolt !== joltSeen) {
          if (jolt > 0 && rnd(jolt * 7.7) > 0.4) score.scratch(rnd(jolt * 3.1));
          joltSeen = jolt;
        }
        const crack = since - ZOOM_TIME;
        if (crack >= 0 && crack < BREAK_TIME) {
          const shown = Math.min(
            breakWords(live.current.ui).length,
            breakCount(crack)
          );
          if (shown > breakSeen) score.glitch(shown);
          breakSeen = shown;
          if (crack >= BREAK_REWIND && !rewound) {
            score.rewind();
            rewound = true;
          }
        }
        if (stage === 5) {
          const into =
            since -
            tellEnd(live.current.ui) -
            CITY_WAIT -
            1.2 -
            CITY_BUILD -
            CITY_HOLD;
          if (into > 0 && !melted) {
            score.shimmer();
            melted = true;
          }
          const leaving = awayState(into);
          if (leaving.walked - GIANT_AT >= TOUCH_DONE && !touched) {
            score.glint();
            score.shimmer();
            touched = true;
          }
          const stage = leaving.walked - GIANT_AT;
          const words = live.current.ui;
          const voiced =
            Math.max(
              0,
              Math.min(
                words.ask.length - 1,
                Math.floor((stage - ASK_AT) / ASK_STEP)
              )
            ) +
            Math.max(
              0,
              Math.min(
                words.human.length,
                Math.floor((stage - HUMAN_AT) / (ASK_STEP * 1.6))
              )
            ) +
            (stage > SAY_AT
              ? stutter(stammer(words.iamEn), stage - SAY_AT, SAY_STEP, SAY_HOLD).ops
              : 0) +
            cycleStep(stage - CYCLE_AT).step +
            1;
          const cue =
            (stage > GLITCH_AT ? 1 : 0) +
            (stage > COIN_AT ? 1 : 0) +
            (stage > IDM_AT ? 1 : 0) +
            (stage > FINAL_AT ? 1 : 0);
          const swell = Math.round(smooth((stage - SAY_AT) / OUTRO_TIME) * 200);
          if (swell !== swelling) score.outro(swell / 200);
          swelling = swell;
          if (cue > cued) {
            if (cue === 1) score.glitch(0);
            if (cue === 2) score.glint();
            if (cue === 3) score.shimmer();
            if (cue === 4) {
              score.shimmer();
              score.swell();
            }
          }
          cued = cue;
          if (voiced > spoken) score.type();
          spoken = voiced;
          const foot = Math.floor(leaving.walked / (AWAY_STEP * 3.5));
          if (leaving.walked > 0 && leaving.shown > 0.4 && foot !== footSeen) {
            score.step();
            footSeen = foot;
          }
        }
        const said = closeBeat(live.current.ui, since);
        if (said.a + said.b > typedSeen) score.type();
        typedSeen = said.a + said.b;
      }
    };

    const act = (name: ControlName) => {
      score.unlock();
      const jump = (time: number) => {
        switched = anim - time;
        typedSeen = 0;
        stepSeen = -1;
        yearSeen = -1;
        swelled = time >= ZOOM_TIME;
        melted = false;
        touched = false;
        spoken = 0;
        cued = 0;
        footSeen = -1;
        breakSeen = 0;
        rewound = false;
        joltSeen = -1;
        stageSeen = -1;
        pace = 1;
        playing = true;
        sound();
      };
      if (name === "back") {
        const before =
          scene === 3
            ? chapters().filter((time) => time < anim - switched - 1.5)
            : [];
        if (before.length > 0) jump(before[before.length - 1]);
        else go(scene - 1);
      }
      if (name === "forward") {
        const next = ahead();
        if (scene === 3) {
          if (next !== undefined) jump(next);
        } else if (scene === 0 && !still) {
          if (flood < 0) {
            flood = anim;
            playing = true;
            typedSeen = 0;
            sound();
          }
        } else {
          go(scene + 1);
        }
      }
      if (name === "play") {
        playing = !playing;
        sound();
      }
      if (name === "replay") {
        enter(0);
        score.restart();
      }
      if (name === "volume") {
        muted = !muted;
        sound();
      }
      if (name === "skip") {
        window.sessionStorage.setItem(SOUND_KEY, muted ? "off" : "on");
        if (scene === 3 && DOCK.on > 0.5) {
          if (SMASH.at) return;
          SMASH.at = performance.now();
          score.shatter();
          playing = true;
          sound();
          window.setTimeout(() => {
            live.current.onSkip();
          }, 1500);
          return;
        }
        live.current.onSkip();
        return;
      }
      refresh();
    };

    const point = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      return {
        px: ((event.clientX - rect.left) / rect.width) * canvas.width,
        py: ((event.clientY - rect.top) / rect.height) * canvas.height,
      };
    };

    const control = (event: MouseEvent) => {
      const raw = point(event);
      const boxes = controlBoxes(
        layout(canvas.width, canvas.height, Date.now(), scene),
        canvas.width,
        canvas.height,
        scene,
        skipWide(ctx, skipLabel(live.current.ui))
      );
      const anchor = dockAnchor(boxes, canvas.width, canvas.height);
      const px = anchor.ax + (raw.px - anchor.ax) / TOUCH.k;
      const py = anchor.ay + (raw.py - anchor.ay) / TOUCH.k;
      if (
        scene === 0 &&
        muted &&
        inside(
          hintBox(
            layout(canvas.width, canvas.height, Date.now(), scene),
            canvas.width,
            canvas.height,
            skipWide(ctx, live.current.ui.skip)
          ),
          px,
          py
        )
      ) {
        return "volume" as ControlName;
      }
      return (Object.keys(boxes) as ControlName[]).find((name) =>
        inside(boxes[name], px, py)
      );
    };

    const language = (event: MouseEvent) => {
      const { px, py } = point(event);
      const boxes = langBoxes(
        canvas.width,
        layout(canvas.width, canvas.height, Date.now(), scene)
      );
      return boxes.findIndex((box) => inside(box, px, py));
    };

    const click = (event: MouseEvent) => {
      score.unlock();
      const picked = language(event);
      if (picked >= 0) {
        live.current.setLang(LANGUAGES[picked].code);
        dirty = 8;
        if (still) window.setTimeout(settle, 60);
        return;
      }
      const name = control(event);
      if (name) act(name);
    };

    const move = (event: MouseEvent) => {
      canvas.style.cursor =
        language(event) >= 0 || control(event) ? "pointer" : "default";
    };

    const key = (event: KeyboardEvent) => {
      if (event.key === " ") {
        event.preventDefault();
        act("play");
      }
      if (event.key === "ArrowRight" || event.key === "Enter") act("forward");
      if (event.key === "ArrowLeft") act("back");
      if (event.key === "r" || event.key === "R") act("replay");
      if (event.key === "m" || event.key === "M") act("volume");
      if (event.key === "Escape") act("skip");
    };

    const loop = (now: number) => {
      if (now - last >= FRAME_MS) {
        const step = Math.min(1, (now - last) / 1000);
        last = now;
        if (playing) {
          anim += step;
          if (scene === 3 && anim - switched < ZOOM_TIME) {
            switched += step * (1 - pace);
          }
          const config = SCENES[scene];
          const limit =
            config.auto !== null
              ? config.auto
              : config.name === "horizon"
              ? surgeAt(live.current.ui) + SURGE_TIME
              : config.name === "figure"
              ? FIGURE_GROW_AT +
                FIGURE_GROW +
                POSE_BLEND +
                POSE_ORDER.length * POSE_STEP
              : null;
          if (limit !== null && anim - switched >= limit) go(scene + 1);
          if (scene === 0 && flood >= 0 && anim - flood >= FLOOD_TIME) {
            poured = true;
            go(1);
          }
          cues();
          render();
        } else if (dirty > 0) {
          render();
        }
        if (dirty > 0) dirty -= 1;
      }
      frame = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(size);
    observer.observe(canvas);
    size();
    canvas.addEventListener("click", click);
    canvas.addEventListener("mousemove", move);
    window.addEventListener("keydown", key);
    document.fonts.load("16px Dos");
    document.fonts.load("16px Vcr");
    if (!still) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("click", click);
      canvas.removeEventListener("mousemove", move);
      window.removeEventListener("keydown", key);
    };
  }, [ref]);
};

export default useScope;
