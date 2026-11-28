import type { Metadata } from "next";
import ReportEntry from "../../components/Report/modules/ReportEntry";

export const metadata: Metadata = {
  title: "Incident report",
};

export default function Report() {
  return <ReportEntry />;
}
