"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSignedIn, signOut } from "@/lib/session";

const P = { fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const icons: Record<string, (c: string) => React.ReactNode> = {
  review: (c) => (<><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" stroke={c} {...P} /><circle cx="12" cy="12" r="3" stroke={c} {...P} /></>),
  attack: (c) => (<><circle cx="12" cy="12" r="10" stroke={c} {...P} /><path d="M22 12h-4M6 12H2M12 6V2M12 22v-4" stroke={c} {...P} /></>),
  how: (c) => (<><circle cx="6" cy="19" r="3" stroke={c} {...P} /><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" stroke={c} {...P} /><circle cx="18" cy="5" r="3" stroke={c} {...P} /></>),
  pricing: (c) => (<><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" stroke={c} {...P} /><circle cx="7.5" cy="7.5" r=".5" fill={c} stroke={c} strokeWidth={2} /></>),
  docs: (c) => (<><path d="M12 7v14" stroke={c} {...P} /><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" stroke={c} {...P} /></>),
};
const items = [
  { key: "review", label: "Review", href: "/review" },
  { key: "attack", label: "Attack", href: "/attack" },
  { key: "how", label: "How it works", href: "/how-it-works" },
  { key: "pricing", label: "Pricing", href: "/pricing" },
  { key: "docs", label: "Docs", href: "/docs" },
];
const more = [
  { label: "Changelog", href: "/changelog", note: "What shipped" },
  { label: "Roadmap", href: "/roadmap", note: "What's next" },
  { label: "Feluda 1.0", href: "/feluda-1-0", note: "The model" },
  { label: "About & Security", href: "/about", note: "The dossier" },
];
const mono = '"IBM Plex Mono", ui-monospace, monospace';

export default function SiteNav() {
  const path = usePathname() || "/";
  const signedIn = useSignedIn();
  const [menu, setMenu] = useState<null | "more" | "account">(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => setMenu(null), [path]);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    const onDown = (e: MouseEvent) => { if (!navRef.current?.contains(e.target as Node)) setMenu(null); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onDown); };
  }, [menu]);

  if (path.startsWith("/docs")) return null; // Docs has its own bar with a way back.
  const moreActive = more.some((m) => path.startsWith(m.href));

  return (
    <nav ref={navRef} aria-label="Main" className="smart-nav">
      <Link href="/" className="nav-logo" aria-label="Feluda home">
        <span aria-hidden style={{ backgroundImage: "url(/paper/4T3PJCF7G1F0XX4XBWQYB5JC5K.svg)", backgroundSize: "100% 100%", height: 24, width: 24, flexShrink: 0 }} />
        <span style={{ color: "#EEEEE5", fontFamily: '"Matter", sans-serif', fontSize: 18, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: "22px" }}>feluda.</span>
      </Link>
      <span className="nav-sep" aria-hidden />
      {items.map((it) => {
        const active = path.startsWith(it.href);
        return (
          <Link key={it.key} href={it.href} className={`nav-item${active ? " is-active" : ""}`} aria-current={active ? "page" : undefined}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden style={{ flexShrink: 0 }}>{icons[it.key]("currentColor")}</svg>
            <span>{it.label}</span>
            {active && <span className="nav-glow" aria-hidden />}
          </Link>
        );
      })}
      <div style={{ position: "relative" }}>
        <button type="button" className={`nav-item${moreActive || menu === "more" ? " is-active" : ""}`} aria-expanded={menu === "more"} aria-haspopup="menu" onClick={() => setMenu(menu === "more" ? null : "more")} style={{ gap: 6, paddingInline: 14 }}>
          <span>More</span>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden style={{ transition: "transform .16s cubic-bezier(.23,1,.32,1)", transform: menu === "more" ? "rotate(180deg)" : "none" }}><path d="m6 9 6 6 6-6" stroke="#9DA193" {...P} /></svg>
          {moreActive && <span className="nav-glow" aria-hidden />}
        </button>
        {menu === "more" && (
          <div role="menu" className="nav-menu" style={{ left: 0, width: 260 }}>
            {more.map((m) => (
              <Link key={m.href} role="menuitem" href={m.href} className="menu-row">
                <span>{m.label}</span>
                <span style={{ fontFamily: mono, fontSize: 11, color: "#9DA193" }}>{m.note}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
      <span className="nav-sep" aria-hidden />
      {signedIn ? (
        <div style={{ display: "flex", alignItems: "center", gap: 6, position: "relative" }}>
          <a href="https://puku.sh/feluda" className="nav-cta" style={{ fontFamily: '"Matter", sans-serif', fontSize: 15, paddingInline: 16 }}>
            Open Feluda
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden><path d="M5 12h14" stroke="#242449" {...P} /><path d="m12 5 7 7-7 7" stroke="#242449" {...P} /></svg>
          </a>
          <button type="button" className="account-btn" aria-label="Account menu" aria-expanded={menu === "account"} aria-haspopup="menu" onClick={() => setMenu(menu === "account" ? null : "account")}>
            <span className="avatar">PK</span>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="m6 9 6 6 6-6" stroke="#9DA193" {...P} /></svg>
            <span className="presence" aria-hidden />
          </button>
          {menu === "account" && (
            <div role="menu" className="nav-menu" style={{ right: -6, width: 248 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, padding: "10px 10px 12px", borderBottom: "1px solid #34362E", marginBottom: 6 }}>
                <span style={{ fontSize: 15, color: "#EEEEE5" }}>puku</span>
                <span style={{ fontFamily: mono, fontSize: 12, color: "#9DA193" }}>Puku Team · Pro</span>
              </div>
              <a role="menuitem" href="https://puku.sh/feluda" className="menu-row"><span>Workspace</span><span style={{ fontFamily: mono, fontSize: 11, color: "#9DA193" }}>G W</span></a>
              <a role="menuitem" href="https://puku.sh/settings/usage" className="menu-row"><span>Usage</span><span style={{ fontFamily: mono, fontSize: 11, color: "#9DA193" }}>11.2K / 12.4K</span></a>
              <a role="menuitem" href="https://puku.sh/settings" className="menu-row"><span>Settings</span></a>
              <button role="menuitem" type="button" onClick={signOut} className="menu-row" style={{ borderTop: "1px solid #34362E", marginTop: 4, color: "#9DA193" }}><span>Sign out</span></button>
            </div>
          )}
        </div>
      ) : (
        <>
          <a href="https://puku.sh/login" className="nav-signin">Sign in</a>
          <a href="https://puku.sh/login" className="nav-cta">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M12 5v14" fill="none" stroke="#242449" strokeWidth="2.5" strokeLinecap="round" /></svg>
            Try Feluda
          </a>
        </>
      )}
    </nav>
  );
}
