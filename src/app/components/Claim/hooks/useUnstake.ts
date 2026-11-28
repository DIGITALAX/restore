import { useEffect } from "react";
import {
  useAccount,
  useReadContract,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { mainnet } from "wagmi/chains";
import { LP_STAKING_ABI, LP_STAKING_ADDRESS } from "../../../lib/constants";
import { UnstakeState } from "../types/claim.types";

const ZERO = BigInt(0);

const useUnstake = (): UnstakeState => {
  const { address, chainId } = useAccount();
  const { switchChain } = useSwitchChain();

  const {
    data,
    isLoading: loading,
    refetch,
  } = useReadContract({
    address: LP_STAKING_ADDRESS,
    abi: LP_STAKING_ABI,
    functionName: "getStakedBalance",
    args: [address ?? LP_STAKING_ADDRESS],
    chainId: mainnet.id,
    query: { enabled: !!address },
  });

  const {
    writeContract,
    data: hash,
    isPending: signing,
    error: writeError,
  } = useWriteContract();
  const { isLoading: mining, isSuccess: done } = useWaitForTransactionReceipt({
    hash,
    chainId: mainnet.id,
  });

  useEffect(() => {
    if (done) {
      console.log("unstake confirmed", hash);
      refetch();
    }
  }, [done]);

  const staked = address ? (data as bigint | undefined) ?? ZERO : ZERO;

  const withdraw = () => {
    if (staked === ZERO) return;
    writeContract({
      address: LP_STAKING_ADDRESS,
      abi: LP_STAKING_ABI,
      functionName: "unstake",
      args: [staked],
      chainId: mainnet.id,
    });
  };

  const emergency = () => {
    if (staked === ZERO) return;
    writeContract({
      address: LP_STAKING_ADDRESS,
      abi: LP_STAKING_ABI,
      functionName: "emergencyUnstake",
      chainId: mainnet.id,
    });
  };

  return {
    account: address,
    staked,
    loading,
    wrongChain: !!address && chainId !== mainnet.id,
    pending: signing || mining,
    done,
    hash,
    error: writeError?.message.split("\n")[0],
    withdraw,
    emergency,
    switchToEthereum: () => switchChain({ chainId: mainnet.id }),
  };
};

export default useUnstake;
