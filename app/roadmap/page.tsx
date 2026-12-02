import type { Metadata } from "next";
import Page from "@/components/v2/pages/Roadmap";

export const metadata: Metadata = { title: "Roadmap", description: "What Feluda is working on next.", alternates: { canonical: "/roadmap" } };

export default function Route() {
  return <Page />;
}
