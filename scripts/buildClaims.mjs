import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RPC = process.env.POLYGON_RPC || "https://polygon.gateway.tenderly.co";
const MONA = "0x6968105460f67c3bf751be7c15f92f5286fd0ce5";
const TRANSFER =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const ZERO = "0x0000000000000000000000000000000000000000";
const FROM_BLOCK = 92753529;
const TO_BLOCK = 92764000;
const STEP = 3000;

const ATTACKER_SENDERS = [
  "0xf007050df7015800294c890afb3046750900e670",
  "0x41a1d3ec1aa6c2d35a3c20a378b7b1d10137f27b",
  "0x75e39c427904f3693604385e62e1b41eeb9dc73d",
  "0x00bfd5004d8503007c007bfb7500158500f90052",
  "0xdf531b3bc444c23bfc683766802da368aa051403",
  "0x91138476a3fde4bf69c253c134b1647377348b5b",
  "0x200d026bb295557b8accbb25d59ee32bba50fd24",
];

const ATTACKERS = new Set([
  ...ATTACKER_SENDERS,
  "0x754a8e7b8f25b210ebda8e92f0e238a87a33e0ff",
  "0xce480aa6ad5cdd5b6f206ac67f1d0301fd06eae1",
  "0x12528226bb878bd98d41c0bc1b5bcb9ce03746d2",
  "0x183de46305d68a5fad44bc43c7a00b8fd0072bbd",
  "0x2bb8270b5df265fb915056767e98f9f4707cb1f1",
  "0x5b7c079c2408180c7be8ec1c8807de51663778d9",
  "0xce86721a3d1269bfd226e50b52d9af87410feb59",
  "0x3fb3073becfab1c786fc9c03cd2d38b193a84360",
  "0x1036169f2fd980042802d7c86f7336fc94ad898c",
  "0x888372fe2a07383a9337f2c1d4ad173df4647e60",
  "0x7c008c0029b9000007bbdb8bf809190000ce222c",
]);

const TEAM = new Set([
  "0x858dbc91b4d0de8c695d3b2de4329844e99987d4",
  "0xaa3e5ee4fdc831e5274fe7836c95d670dc2502e6",
  "0x10c0b0da2a682c12bd36516a95cb8474c02d83de",
  "0x7482bcf17de6af1dd82eef1e3b56529d764e6e45",
  "0x8f235a04cc541eff19fd42efbff0fcacadd09dbc",
  "0xded3dd7cd8fc3b3523b40745c35508c22fe99164",
  "0x2f55acce6958d390dc32606230b6bda2dfec2102",
  "0x50de2058a4a3a22cfa843847fc04d00e7ebf4e52",
  "0xd860cbcc83c4cdf3a08f89cd93da9302be38644e",
  "0xda2c9ee02abe4445908550c0f7af2a3ff40c04f1",
]);

const hex = (n) => "0x" + n.toString(16);

const rpc = async (method, params) => {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(RPC, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      });
      const json = await res.json();
      if (json.result !== undefined) return json.result;
      if (attempt === 4) throw new Error(JSON.stringify(json.error));
    } catch (err) {
      if (attempt === 4) throw err;
    }
    await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
  }
};

const pool = async (items, size, fn) => {
  const out = new Array(items.length);
  let index = 0;
  const worker = async () => {
    while (index < items.length) {
      const i = index++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: size }, worker));
  return out;
};

const main = async () => {
  const ranges = [];
  for (let a = FROM_BLOCK; a <= TO_BLOCK; a += STEP) {
    ranges.push([a, Math.min(a + STEP - 1, TO_BLOCK)]);
  }
  const chunks = await pool(ranges, 3, ([a, b]) =>
    rpc("eth_getLogs", [
      { address: MONA, topics: [TRANSFER], fromBlock: hex(a), toBlock: hex(b) },
    ])
  );
  const logs = chunks.flat();
  console.log("transfer logs", logs.length);

  const hashes = [...new Set(logs.map((l) => l.transactionHash))];
  const senders = {};
  await pool(hashes, 6, async (h) => {
    const tx = await rpc("eth_getTransactionByHash", [h]);
    senders[h] = tx.from.toLowerCase();
  });
  const attackTxs = new Set(
    hashes.filter((h) => ATTACKER_SENDERS.includes(senders[h]))
  );
  console.log("attack transactions", attackTxs.size);

  const loss = {};
  for (const l of logs) {
    if (!attackTxs.has(l.transactionHash)) continue;
    const from = "0x" + l.topics[1].slice(26);
    if (from === ZERO || ATTACKERS.has(from)) continue;
    loss[from] = (loss[from] || 0n) + BigInt(l.data);
  }
  const victims = Object.keys(loss).filter((a) => loss[a] > 0n);
  console.log("addresses drained", victims.length);

  const kinds = {};
  await pool(victims, 8, async (a) => {
    const code = await rpc("eth_getCode", [a, "latest"]);
    if (code === "0x") {
      kinds[a] = "wallet";
      return;
    }
    if (code.startsWith("0xef0100")) {
      kinds[a] = "delegated";
      return;
    }
    let safe = false;
    try {
      const threshold = await rpc("eth_call", [
        { to: a, data: "0xe75235b8" },
        "latest",
      ]);
      safe = threshold.length === 66 && BigInt(threshold) > 0n;
    } catch (err) {
      safe = false;
    }
    kinds[a] = safe ? "safe" : "contract";
  });

  const byAmount = (x, y) =>
    loss[y] > loss[x] ? 1 : loss[y] < loss[x] ? -1 : x.localeCompare(y);
  const claims = [];
  const review = [];
  for (const a of victims.sort(byAmount)) {
    const amount = loss[a].toString();
    if (TEAM.has(a)) review.push({ address: a, amount, reason: "team" });
    else if (kinds[a] === "wallet" || kinds[a] === "safe")
      claims.push({ address: a, amount, kind: kinds[a] });
    else review.push({ address: a, amount, reason: kinds[a] });
  }
  const sum = (list) =>
    list.reduce((s, c) => s + BigInt(c.amount), 0n).toString();
  const out = {
    token: MONA,
    fromBlock: FROM_BLOCK,
    toBlock: TO_BLOCK,
    attackTransactions: attackTxs.size,
    totalDrained: sum([...claims, ...review]),
    totalClaims: sum(claims),
    totalReview: sum(review),
    claims,
    review,
  };
  const target = resolve(
    dirname(fileURLToPath(import.meta.url)),
    "../src/app/lib/claims.json"
  );
  writeFileSync(target, JSON.stringify(out, null, 1));
  console.log("claims", claims.length, out.totalClaims);
  console.log("review", review.length, out.totalReview);
  console.log("total drained", out.totalDrained);
};

main();
