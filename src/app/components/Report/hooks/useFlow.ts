import { useEffect, useState } from "react";
import { FlowState } from "../types/report.types";

export const FLOW_TRACK = 12;

const useFlow = (count: number): FlowState => {
  const [tick, setTick] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), 140);
    return () => clearInterval(timer);
  }, []);

  const round = (count + 3) * FLOW_TRACK;
  const place = tick % round;
  return {
    active: Math.floor(place / FLOW_TRACK),
    spot: place % FLOW_TRACK,
  };
};

export default useFlow;
