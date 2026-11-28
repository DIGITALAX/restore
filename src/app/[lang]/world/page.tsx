import type { Metadata } from "next";
import IdmEntry from "../../components/Idm/modules/IdmEntry";

export const metadata: Metadata = {
  title: "World",
};

export default function World() {
  return <IdmEntry />;
}
