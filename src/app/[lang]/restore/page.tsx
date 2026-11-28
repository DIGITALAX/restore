import type { Metadata } from "next";
import UpdateEntry from "../../components/Update/modules/UpdateEntry";

export const metadata: Metadata = {
  title: "Restore",
};

export default function Restore() {
  return <UpdateEntry />;
}
