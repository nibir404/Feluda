import type { Metadata } from "next";
import Page from "@/components/v2/pages/Pricing";

export const metadata: Metadata = { title: "Pricing", description: "Feluda is included with Puku Team and Enterprise.", alternates: { canonical: "/pricing" } };

export default function Route() {
  return <Page />;
}
