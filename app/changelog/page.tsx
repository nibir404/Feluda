import type { Metadata } from "next";
import Page from "@/components/v2/pages/Changelog";

export const metadata: Metadata = { title: "Changelog", description: "What shipped in Feluda.", alternates: { canonical: "/changelog" } };

export default function Route() {
  return <Page />;
}
