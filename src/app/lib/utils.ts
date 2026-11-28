import { formatUnits } from "viem";

export const formatMona = (wei: bigint | string, digits: number = 4): string => {
  const value = typeof wei === "string" ? BigInt(wei) : wei;
  const text = formatUnits(value, 18);
  const [whole, fraction = ""] = text.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const trimmed = fraction.slice(0, digits).replace(/0+$/, "");
  if (value > BigInt(0) && whole === "0" && trimmed === "") {
    return "<0." + "0".repeat(digits - 1) + "1";
  }
  return trimmed ? `${grouped}.${trimmed}` : grouped;
};

export const shortAddress = (address: string): string =>
  `${address.slice(0, 8)}…${address.slice(-4)}`;
