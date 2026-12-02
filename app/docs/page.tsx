import type { Metadata } from "next";
import SessionSwitch from "@/components/v2/SessionSwitch";
import DocsOut from "@/components/v2/pages/DocsOut";
import DocsIn from "@/components/v2/pages/DocsIn";

export const metadata: Metadata = { title: "Docs", description: "Get Feluda running: connect a provider, configure reviews and run your first pentest.", alternates: { canonical: "/docs" } };

export default function Docs() {
  return <SessionSwitch out={<DocsOut />} in={<DocsIn />} />;
}
