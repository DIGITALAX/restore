export interface Fact {
  label: string;
  value: string;
}

export interface FlowStep {
  time: string;
  from: string;
  to: string;
  amount: string;
  address?: string;
}

export interface FlowState {
  active: number;
  spot: number;
}

export interface ReportTx {
  label: string;
  when: string;
  hash: string;
  ethereum?: boolean;
}

export interface WalletLoss {
  address: string;
  amount: string;
  kind: string | null;
  reason: string | null;
}

export interface WalletRowsProps {
  labels: string[];
  taken: string;
}

export interface WalletState {
  loss: WalletLoss | null;
  loading: boolean;
  sign: () => void;
}

export interface WalletProof {
  message: string;
  signature: string;
}
