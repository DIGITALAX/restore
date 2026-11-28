import {
  Fact,
  FlowStep,
  ReportTx,
} from "../components/Report/types/report.types";

export const POLYGON_RPC =
  process.env.NEXT_PUBLIC_POLYGON_RPC || "https://polygon.gateway.tenderly.co";
export const ETHEREUM_RPC =
  process.env.NEXT_PUBLIC_ETHEREUM_RPC || "https://ethereum-rpc.publicnode.com";
export const LP_STAKING_ADDRESS: `0x${string}` =
  "0xA0d1345244C89b5574ba50bd6530d4EBd237e826";
export const LP_STAKING_ABI = [
  {
    type: "function",
    name: "getStakedBalance",
    stateMutability: "view",
    inputs: [{ name: "_user", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "unstake",
    stateMutability: "nonpayable",
    inputs: [{ name: "_amount", type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "emergencyUnstake",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
] as const;
export const WALLET_CONNECT_PROJECT_ID =
  process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || "";
export const EXPLORER = "https://polygonscan.com";
export const ETHEREUM_EXPLORER = "https://etherscan.io";
export const ATTACK_FLOW: FlowStep[] = [
  {
    time: "12:55",
    from: "flow.src1",
    to: "flow.a1",
    amount: "56,862 POL · 527.83 MONA",
    address: "0xf007050df7015800294c890afb3046750900e670",
  },
  {
    time: "13:22",
    from: "flow.src2",
    to: "flow.a2",
    amount: "471.84 MONA",
    address: "0x41a1d3ec1aa6c2d35a3c20a378b7b1d10137f27b",
  },
  {
    time: "13:32",
    from: "flow.a1",
    to: "flow.a2",
    amount: "527.83 MONA",
    address: "0x41a1d3ec1aa6c2d35a3c20a378b7b1d10137f27b",
  },
  {
    time: "14:25",
    from: "flow.a2",
    to: "flow.a3",
    amount: "999.67 MONA",
    address: "0x75e39c427904f3693604385e62e1b41eeb9dc73d",
  },
  {
    time: "15:31",
    from: "flow.a3",
    to: "flow.bridge",
    amount: "999.67 MONA",
  },
  {
    time: "15:35",
    from: "flow.ethbridge",
    to: "flow.uni",
    amount: "999.67 MONA → 9.08 ETH",
  },
  {
    time: "15:55",
    from: "flow.uni",
    to: "flow.tornado",
    amount: "9.08 ETH",
  },
  {
    time: "16:15–16:40",
    from: "flow.src3",
    to: "flow.later",
    amount: "≈ 5.8 MONA",
    address: "0x00bfd5004d8503007c007bfb7500158500f90052",
  },
];

export const LOSS_VALUES: Fact[] = [
  { label: "val.mona", value: "1,003.61 MONA" },
  { label: "val.pool", value: "≈ $6,186" },
  { label: "val.paper", value: "≈ $46,900" },
  { label: "val.pol", value: "56,862 POL ≈ $6,050" },
  { label: "val.eth", value: "999.67 MONA → 9.08 ETH ≈ $22,900" },
];

export const REPORT_TXS: ReportTx[] = [
  {
    label: "tx.grant",
    when: "2021-08-02",
    hash: "0x5747d1641d67d757eb1cb87a480c9b5778488df3ac0cad8cd85cc8b5f37df61b",
  },
  {
    label: "tx.key",
    when: "2026-04-01 11:47",
    hash: "0xc5827bf94d4fc9a6853be77de35d4c99d58d01894cd5a36cfcd77a4124dec056",
  },
  {
    label: "tx.open",
    when: "2026-05-23 13:58",
    hash: "0x369165b51851c962831944678f68c3d7fb5d84077f0579acd5615eaf00076ef8",
  },
  {
    label: "tx.admin",
    when: "2026-08-27 12:55:18",
    hash: "0x71ee86d4d0a60aba534fdc260d9b4e941b559d84b9cf899d781ee68362c06aa3",
  },
  {
    label: "tx.first",
    when: "2026-08-27 12:55:28",
    hash: "0x21dbd7207fdd23d03d511758049af94b6f738e5292ad6d425b7d70ea2a095aab",
  },
  {
    label: "tx.second",
    when: "2026-08-27 13:22",
    hash: "0x1f56a76b9c01e8d20b57166a191ce20c35326611097fb99d7daaba8fe8ca3746",
  },
  {
    label: "tx.third",
    when: "2026-08-27 14:25",
    hash: "0xf95d21282c6b718ed17e7aede3889170e3e9ed3578d96753a513cf4177e50dd7",
  },
  {
    label: "tx.exit",
    when: "2026-08-27 15:31",
    hash: "0x1eb2cf6200e5eeb313aeff7a0138d27e8141f1d14c34a1c83dd713c0c3b3903b",
    ethereum: true,
  },
  {
    label: "tx.sale",
    when: "2026-08-27 15:35",
    hash: "0x9da792c28a4b06280b2cf9ca1fc0c0a6631ed232577f77fad3207fe6827f0a52",
    ethereum: true,
  },
];
