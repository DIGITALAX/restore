import type { Metadata } from "next";
import RebuildEntry from "../../components/Rebuild/modules/RebuildEntry";

export const metadata: Metadata = {
  title: "Rewind",
};

export default function Rewind() {
  return <RebuildEntry />;
}
