import type { Metadata } from "next";
import Page from "@/components/v2/pages/Model";

export const metadata: Metadata = { title: "Feluda 1.0", description: "The model behind Feluda: built for code investigation and runs on dedicated GPU servers.", alternates: { canonical: "/feluda-1-0" } };

export default function Route() {
  return <Page />;
}
