import type { Metadata } from "next";
import FlowEntry from "../../components/Flow/modules/FlowEntry";

export const metadata: Metadata = {
  title: "Exit",
};

export default function Exit() {
  return <FlowEntry />;
}
