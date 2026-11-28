import type { Metadata } from "next";
import AuditEntry from "../../components/Audit/modules/AuditEntry";

export const metadata: Metadata = {
  title: "Refactor",
};

export default function Refactor() {
  return <AuditEntry />;
}
