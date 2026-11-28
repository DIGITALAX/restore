const KINDS: Record<string, string> = {
  t: "text",
  h: "head",
  b: "big",
  s: "sub",
  m: "math",
  l: "list",
  T: "table",
  r: "rows",
  x: "skip",
};

const flow = (parts: string[]): string[] =>
  parts
    .join("")
    .split("")
    .map((code) => KINDS[code]);

export const SIGN_PREFIX =
  "MONA restore. Show what left this wallet. No transaction, no cost.";
export const SIGN_WINDOW = 86400000;

export const RESTORE_FLOW: string[] = flow([
  "tt",
  "h",
  "tt",
  "m",
  "ttttt",
  "m",
  "t",
  "h",
  "tttt",
  "m",
  "tt",
  "s",
  "tt",
  "s",
  "ttttt",
  "m",
  "t",
  "h",
  "tt",
  "h",
  "tt",
  "mm",
  "ttt",
]);
export const RESTORE_WALLET_AFTER = 34;
export const RESTORE_WALLET_LABELS: string[] = [
  "rest.w01",
  "rest.w02",
  "rest.w05",
  "rest.w06",
];

export const REPORT_FLOW: string[] = flow([
  "tt",
  "h",
  "ttttttt",
  "m",
  "tttt",
  "h",
  "tttttttt",
  "h",
  "ttttt",
  "h",
  "ttt",
  "h",
  "tttt",
  "h",
  "tttt",
  "hh",
  "tt",
  "hh",
  "tt",
  "h",
  "tttt",
]);
export const REPORT_SLOTS = { flow: 45, accounting: 46, txs: 49, wallet: 54 };
export const REPORT_WALLET_LABELS: string[] = [
  "rpt.w01",
  "rpt.w02",
  "rpt.w03",
  "rpt.w04",
  "rpt.w05",
  "rpt.w06",
];

export const REFACTOR_FLOW: string[] = flow([
  "ttttttt",
  "b",
  "h",
  "ttttttttttttt",
  "h",
  "tttttttttttt",
  "h",
  "tttttttttt",
  "s",
  "ttt",
  "T",
  "tt",
  "l",
  "tt",
  "s",
  "tt",
  "T",
  "t",
  "T",
  "tttttt",
  "s",
  "t",
  "r",
  "tttt",
  "s",
  "ttt",
  "l",
  "ttt",
  "T",
  "ttt",
  "r",
  "tt",
  "T",
  "ttt",
]);

export const EXIT_FLOW: string[] = flow([
  "t",
  "h",
  "tt",
  "s",
  "t",
  "h",
  "ttt",
  "xxxxxxxxxxx",
  "h",
  "tt",
  "x",
  "tt",
  "h",
  "t",
  "xxx",
  "ttt",
  "h",
  "x",
  "tttt",
]);
export const EXIT_SLOTS = { unstake: 6 };

export const FAREWELL_FLOW: string[] = flow(["ttttttttt"]);

export const REWIND_URL = "https://rewind.dx.computer";
export const REWIND_NAME = "rewind.dx.computer";
export const REWIND_FLOW: string[] = flow([
  "tttttt",
  "h",
  "tttt",
  "l",
  "ttt",
  "h",
  "ttttttt",
]);
