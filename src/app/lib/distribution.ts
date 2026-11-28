import { ChainStream } from "../components/Home/types/home.types";

export const ATTACK_TIME = Date.UTC(2026, 7, 27, 12, 55, 18);
export const TOTAL_SUPPLY = 11300;
export const ETHEREUM_SNAPSHOT_BLOCK = 25847475;
export const POLYGON_SNAPSHOT_BLOCK = 92753528;

export const STREAMS: ChainStream[] = [
  {
    label: "ETH",
    launch: Date.UTC(2020, 10, 28, 0, 53, 59),
    end: null,
    total: 10293.26,
    holders: 2016,
    gini: 0.9609,
    top1: 0.2479,
    top10: 0.7484,
    buckets: [
      0.2479, 0.1896, 0.2491, 0.0922, 0.0481, 0.0445, 0.0424, 0.0388, 0.031,
      0.0152, 0.0012,
    ],
    outer: "255, 45, 140",
    inner: "150, 40, 255",
    clock: "#ff5cab",
    shift: -1,
    speed: 0.46,
    offset: 0.9,
  },
  {
    label: "POLY",
    launch: Date.UTC(2021, 2, 19, 2, 8, 41),
    end: ATTACK_TIME,
    total: 1003.31,
    holders: 1330,
    gini: 0.9766,
    top1: 0.1189,
    top10: 0.6732,
    buckets: [
      0.1189, 0.2167, 0.2613, 0.1686, 0.1118, 0.062, 0.0442, 0.0143, 0.0021,
      0.0001,
    ],
    outer: "40, 220, 235",
    inner: "60, 90, 255",
    clock: "#4de8f4",
    shift: 1,
    speed: 0.58,
    offset: -0.4,
  },
  {
    label: "LENS",
    launch: Date.UTC(2025, 3, 13, 18, 11, 43),
    end: null,
    total: 0.0996,
    holders: 1,
    gini: 0,
    top1: 1,
    top10: 1,
    buckets: [1],
    outer: "141, 255, 138",
    inner: "141, 255, 138",
    clock: "#8dff8a",
    shift: 0,
    speed: 0.33,
    offset: 2.1,
  },
];
