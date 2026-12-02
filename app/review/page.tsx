import type { Metadata } from "next";
import Page from "@/components/v2/pages/Review";

export const metadata: Metadata = { title: "Review", description: "Feluda investigates every pull request on GitHub and GitLab and comments only on what it can prove.", alternates: { canonical: "/review" } };

export default function Route() {
  return <Page />;
}
