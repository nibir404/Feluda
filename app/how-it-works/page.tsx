import type { Metadata } from "next";
import Page from "@/components/v2/pages/How";

export const metadata: Metadata = { title: "How it works", description: "The method behind every Feluda case: observe, trace, prove and verify.", alternates: { canonical: "/how-it-works" } };

export default function Route() {
  return <Page />;
}
