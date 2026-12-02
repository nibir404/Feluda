import type { Metadata } from "next";
import Page from "@/components/v2/pages/About";

export const metadata: Metadata = { title: "About & Security", description: "Why a detective, and how Feluda keeps your code safe.", alternates: { canonical: "/about" } };

export default function Route() {
  return <Page />;
}
