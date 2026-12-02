"use client";
import { useSignedIn } from "@/lib/session";

/** Renders the signed-in artboard when the visitor has a Puku session hint. */
export default function SessionSwitch({ out, in: signedIn }: { out: React.ReactNode; in: React.ReactNode }) {
  return <>{useSignedIn() ? signedIn : out}</>;
}
