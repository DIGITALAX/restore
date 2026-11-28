import type { Metadata } from "next";
import ClaimEntry from "../../components/Claim/modules/ClaimEntry";

export const metadata: Metadata = {
  title: "Farewell",
};

export default function Farewell() {
  return <ClaimEntry />;
}
