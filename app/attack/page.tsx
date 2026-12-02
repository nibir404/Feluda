import type { Metadata } from "next";
import Page from "@/components/v2/pages/Attack";

export const metadata: Metadata = { title: "Attack", description: "Agentic pentests that verify every exploit, with request/response proof and retests after merge.", alternates: { canonical: "/attack" } };

export default function Route() {
  return <Page />;
}
