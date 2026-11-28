import { useEffect, useState } from "react";
import { useSignMessage } from "wagmi";
import { SIGN_PREFIX } from "../../../lib/restore";
import {
  WalletLoss,
  WalletProof,
  WalletState,
} from "../types/report.types";

const proofs = new Map<string, WalletProof>();

const useWallet = (address?: string): WalletState => {
  const [loss, setLoss] = useState<WalletLoss | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const { signMessageAsync } = useSignMessage();
  const lower = address?.toLowerCase();

  const load = async (owner: string, proof: WalletProof) => {
    setLoading(true);
    try {
      const response = await fetch("/api/wallet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address: owner, ...proof }),
      });
      const data: WalletLoss = await response.json();
      if (response.ok && typeof data?.amount === "string") {
        setLoss(data);
      } else {
        proofs.delete(owner);
      }
    } catch (error) {
      console.log("wallet lookup", error);
    }
    setLoading(false);
  };

  const sign = async () => {
    if (!lower || loading) return;
    try {
      const message = `${SIGN_PREFIX} ${lower} ${Date.now()}`;
      const signature = await signMessageAsync({ message });
      const proof = { message, signature };
      proofs.set(lower, proof);
      await load(lower, proof);
    } catch (error) {
      console.log("wallet signature", error);
    }
  };

  useEffect(() => {
    setLoss(null);
    if (!lower) return;
    const proof = proofs.get(lower);
    if (proof) load(lower, proof);
  }, [lower]);

  return { loss, loading, sign };
};

export default useWallet;
