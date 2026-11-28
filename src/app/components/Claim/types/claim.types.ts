export interface ClaimEntry {
  address: string;
  amount: string;
  kind: string;
}

export interface ReviewEntry {
  address: string;
  amount: string;
  reason: string;
}

export interface ClaimsFile {
  token: string;
  fromBlock: number;
  toBlock: number;
  attackTransactions: number;
  totalDrained: string;
  totalClaims: string;
  totalReview: string;
  claims: ClaimEntry[];
  review: ReviewEntry[];
}

export interface UnstakeState {
  account: `0x${string}` | undefined;
  staked: bigint;
  loading: boolean;
  wrongChain: boolean;
  pending: boolean;
  done: boolean;
  hash: `0x${string}` | undefined;
  error: string | undefined;
  withdraw: () => void;
  emergency: () => void;
  switchToEthereum: () => void;
}
