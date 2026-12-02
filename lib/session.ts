"use client";
import { useEffect, useState } from "react";

/**
 * Signed-in state for the marketing site.
 * Real auth lives in the Puku app; here we only read a hint so the site can
 * switch to its signed-in design. `?session=in` / `?session=out` set it for previews.
 */
const KEY = "feluda_session";

export function useSignedIn() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get("session");
      if (q === "in") localStorage.setItem(KEY, "1");
      if (q === "out") localStorage.removeItem(KEY);
      setSignedIn(localStorage.getItem(KEY) === "1");
    } catch {
      /* storage blocked: stay signed out */
    }
  }, []);
  return signedIn;
}

export function signOut() {
  try { localStorage.removeItem(KEY); } catch {}
  window.location.reload();
}
