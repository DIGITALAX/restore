export interface ChainStream {
  label: string;
  launch: number;
  end: number | null;
  total: number;
  holders: number;
  gini: number;
  top1: number;
  top10: number;
  buckets: number[];
  outer: string;
  inner: string;
  clock: string;
  shift: number;
  speed: number;
  offset: number;
}

export interface ScopeLayout {
  narrow: boolean;
  tall: boolean;
  origin: number;
  span: number;
  dock: number;
  line: number;
  read: number;
  langs: number;
  top: number;
  bottom: number;
  ruler: number;
  mid: number;
  amp: number;
  start: number;
  xNow: number;
  xAttack: number;
  gap: number;
  x: (time: number) => number;
}

export interface SceneText {
  lang: string;
  farewell: string;
  until: string;
  refactor: string;
  block: string;
  sound: string;
  skip: string;
  shout: string;
  signs: string;
  ask: string;
  human: string;
  idle: string;
  idleEn: string;
  iam: string;
  iamEn: string;
  cycle: string;
  cycleEn: string;
  enter: string;
  update: string;
  box: string;
  rtl: boolean;
}

export type StemName =
  | "pad"
  | "lead"
  | "bass"
  | "arp"
  | "beat"
  | "rush"
  | "rain"
  | "deep";

export interface Score {
  unlock: () => void;
  live: () => boolean;
  setPlaying: (playing: boolean) => void;
  setMuted: (value: boolean) => void;
  setScene: (index: number) => void;
  energy: (value: number) => void;
  restart: () => void;
  type: () => void;
  step: () => void;
  shimmer: () => void;
  sweep: () => void;
  chime: (index: number) => void;
  swell: () => void;
  shatter: () => void;
  gather: (value: number) => void;
  glint: () => void;
  rise: (value: number) => void;
  outro: (value: number) => void;
  roll: (value: number) => void;
  glitch: (index: number) => void;
  rewind: () => void;
  scratch: (value: number) => void;
  fall: () => void;
  untilBar: (ahead: number) => number;
  beats: () => number;
  dispose: () => void;
}

export interface TimelineEntry {
  year: number;
  month: number;
  title: string;
  local?: Record<string, string>;
}

export interface FigureSpot {
  v: number;
  s: number;
  kind: number;
}

export interface PoseSet {
  name: string;
  cols: number;
  anchor: number;
  frames: number[][][];
  tones: string[][];
  marks?: (number[] | null)[];
}

export interface SceneConfig {
  name: string;
  auto: number | null;
}

export interface PlayState {
  scene: number;
  count: number;
  playing: boolean;
  muted: boolean;
  sound: boolean;
}

export type ControlName =
  | "back"
  | "play"
  | "forward"
  | "replay"
  | "volume"
  | "skip";

export interface HitBox {
  x: number;
  y: number;
  w: number;
  h: number;
}
