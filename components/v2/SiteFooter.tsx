"use client";
import { useState } from "react";
import Link from "next/link";

const mono = '"IBM Plex Mono", ui-monospace, monospace';
const sans = '"Matter", system-ui, sans-serif';

const cols: [string, [string, string][]][] = [
  ["PRODUCT", [["Review", "/review"], ["Attack", "/attack"], ["How it works", "/how-it-works"], ["Feluda 1.0 model", "/feluda-1-0"], ["Pricing", "/pricing"]]],
  ["RESOURCES", [["Docs", "/docs"], ["Changelog", "/changelog"], ["Roadmap", "/roadmap"], ["Status", "/about#security"]]],
  ["COMPANY", [["About", "/about"], ["Security", "/about#security"], ["Puku", "https://puku.sh"], ["Contact", "/about#contact"]]],
];

export default function SiteFooter() {
  const [sent, setSent] = useState(false);
  return (
    <footer style={{ background: "radial-gradient(circle, rgba(238, 238, 229, 0.05) 1px, transparent 1.5px) 0% 0% / 24px 24px", borderTop: "1px solid #34362E", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 72, padding: "80px 40px 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <form className="newsletter" onSubmit={(e) => { e.preventDefault(); setSent(true); }} style={{ display: "flex", flexDirection: "column", flexShrink: 0, gap: 14, width: 360 }}>
          <div style={{ color: "#B0B3FC", fontFamily: mono, fontSize: 12, letterSpacing: "0.16em", lineHeight: "16px" }}>THE CASE FILE · MONTHLY</div>
          <div style={{ color: "#EEEEE5", fontFamily: sans, fontSize: 22, lineHeight: "30px" }}>Get the trace in your inbox, once a month.</div>
          <label htmlFor="footer-email" style={{ color: "#EEEEE5", fontFamily: sans, fontSize: 14, lineHeight: "18px" }}>Work email</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input id="footer-email" name="email" type="email" required placeholder="you@company.com" onChange={() => setSent(false)} className="field" style={{ flex: 1, height: 44, padding: "0 14px", fontFamily: mono, fontSize: 13 }} />
            <button type="submit" aria-label="Subscribe" className="icon-btn" style={{ width: 44, height: 44 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden><path d={sent ? "M20 6 9 17l-5-5" : "M5 12h14M12 5v14"} fill="none" stroke="#242449" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </form>
        <nav aria-label="Footer" style={{ display: "flex", gap: 72 }}>
          {cols.map(([title, links]) => (
            <div key={title} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ paddingBottom: 8, color: "#EEEEE5", fontFamily: mono, fontSize: 12, letterSpacing: "0.16em", lineHeight: "30px" }}>{title}</div>
              {links.map(([l, h]) => (
                <Link key={l} href={h} className="foot-link" style={{ fontFamily: sans, fontSize: 15, lineHeight: "30px" }}>{l}</Link>
              ))}
            </div>
          ))}
        </nav>
      </div>
      <div style={{ alignItems: "center", display: "flex", gap: 40 }} aria-hidden>
        <div style={{ backgroundImage: "url(/paper/4T3PJCF7G1F0XX4XBWQYB5JC5K.svg)", backgroundSize: "100% 100%", flexShrink: 0, height: 200, width: 200 }} />
        <div style={{ color: "#EEEEE5", fontFamily: sans, fontSize: 248, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: "240px", whiteSpace: "pre" }}>feluda.</div>
      </div>
      <div style={{ borderTop: "1px solid #34362E", display: "flex", justifyContent: "space-between", paddingTop: 20, fontFamily: mono, fontSize: 12, lineHeight: "16px" }}>
        <div style={{ color: "#9DA193" }}>© 2026 Puku · Feluda</div>
        <div style={{ color: "#9DA193" }}>Privacy · Terms</div>
        <div style={{ alignItems: "center", display: "flex", gap: 8 }}>
          <div style={{ backgroundColor: "#94C7A0", borderRadius: 3, height: 6, width: 6 }} />
          <div style={{ color: "#94C7A0" }}>All systems operational</div>
        </div>
      </div>
    </footer>
  );
}
