"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";

/**
 * "Watch Feluda close a case" — a coded product film rendered live from the
 * platform UI. Play / pause / scrub / chapters, keyboard controls, captions.
 */
const mono = '"IBM Plex Mono", ui-monospace, monospace';
const C = { bg: "#10110F", panel: "#1C1D1A", border: "#34362E", text: "#EEEEE5", muted: "#9DA193", accent: "#B0B3FC", ink: "#242449", ok: "#94C7A0", warn: "#E8B187", bad: "#FF9198" };

const CHAPTERS = [
  { t: 0, label: "PR opened" },
  { t: 6, label: "Read the diff" },
  { t: 13, label: "Trace the call path" },
  { t: 20, label: "Check memory" },
  { t: 27, label: "Finding" },
  { t: 34, label: "Fix committed" },
  { t: 40, label: "Verified" },
];
const DURATION = 48;
const CAPTIONS: [number, string][] = [
  [0, "A pull request lands: “Retry webhook deliveries”."],
  [6, "Feluda reads the diff. retryWebhook() now loops on failure."],
  [13, "It traces the call path to POST /deliver — a third-party host limited to 10 requests per second."],
  [20, "It checks team memory: external calls are supposed to use withBackoff()."],
  [27, "Verdict: retry storm risk. One comment, pinned to the exact line, with a fix."],
  [34, "The author commits the suggestion in one click."],
  [40, "Feluda re-runs the case. Fix verified, check passes."],
];

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function CasePlayer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!open || !stage.current) return;
    const q = gsap.utils.selector(stage.current);
    const t = gsap.timeline({ paused: true, onUpdate: () => setTime(t.time()), onComplete: () => setPlaying(false) });
    t.set(q(".s"), { opacity: 0, y: 12 })
      .set(q(".hl"), { opacity: 0 })
      .set(q(".cmt"), { opacity: 0, y: 16, scale: 0.98 })
      .set(q(".fix"), { opacity: 0 })
      .set(q(".chk"), { opacity: 0, scale: 0.6 })
      .to(q(".pr"), { opacity: 1, y: 0, duration: 0.8, ease: "expo.out" }, 0.4)
      .to(q(".s1"), { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 6)
      .to(q(".hl1"), { opacity: 1, duration: 0.4 }, 7)
      .to(q(".s2"), { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 13)
      .to(q(".hl2"), { opacity: 1, duration: 0.4 }, 14)
      .to(q(".path"), { strokeDashoffset: 0, duration: 3, ease: "power2.inOut" }, 14)
      .to(q(".s3"), { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 20)
      .to(q(".s4"), { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, 27)
      .to(q(".cmt"), { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "expo.out" }, 28)
      .to(q(".commit"), { backgroundColor: "#c4c6ff", scale: 0.96, duration: 0.15, yoyo: true, repeat: 1 }, 34)
      .to(q(".fix"), { opacity: 1, duration: 0.5 }, 34.6)
      .to(q(".old"), { opacity: 0.25, textDecoration: "line-through", duration: 0.4 }, 34.6)
      .to(q(".chk"), { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(2)" }, 40)
      .to({}, { duration: DURATION - 41 });
    t.eventCallback("onUpdate", () => {
      const now = t.time();
      setTime(now);
      const st = stage.current?.querySelector(".status");
      if (st) st.textContent = now < 3 ? "Opened 4s ago" : now < 40 ? "Feluda is investigating…" : "Fix verified · check passed";
    });
    tl.current = t;
    t.play(0);
    setPlaying(true);
    return () => { t.kill(); tl.current = null; };
  }, [open]);

  const toggle = useCallback(() => {
    const t = tl.current; if (!t) return;
    if (t.progress() >= 1) { t.play(0); setPlaying(true); return; }
    if (t.paused()) { t.play(); setPlaying(true); } else { t.pause(); setPlaying(false); }
  }, []);
  const seek = useCallback((s: number) => { tl.current?.seek(Math.max(0, Math.min(DURATION, s))); }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " " || e.key === "k") { e.preventDefault(); toggle(); }
      if (e.key === "ArrowRight") seek((tl.current?.time() || 0) + 5);
      if (e.key === "ArrowLeft") seek((tl.current?.time() || 0) - 5);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; };
  }, [open, onClose, toggle, seek]);

  const caption = [...CAPTIONS].reverse().find(([t]) => time >= t)?.[1] || "";
  const chapter = [...CHAPTERS].reverse().find((c) => time >= c.t);

  return (
    <AnimatePresence>
      {open && (
        <motion.div role="dialog" aria-modal="true" aria-label="Watch Feluda close a case" className="player-backdrop"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className="player" onClick={(e) => e.stopPropagation()}
            initial={{ y: 24, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 16, scale: 0.98, opacity: 0 }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}>
            {/* title bar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ fontFamily: mono, fontSize: 12, letterSpacing: "0.16em", color: C.accent }}>CASE FILE · PR #1482 · {chapter?.label.toUpperCase()}</span>
              <button onClick={onClose} aria-label="Close video" className="player-x">
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden><path d="M18 6 6 18M6 6l12 12" stroke={C.text} strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>

            {/* stage: the platform UI, animated */}
            <div ref={stage} onClick={toggle} style={{ position: "relative", height: 540, display: "flex", background: `radial-gradient(circle, rgba(238,238,229,.05) 1px, transparent 1.4px) 0 0/12px 12px ${C.bg}`, cursor: "pointer", overflow: "hidden" }}>
              <div style={{ width: 56, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, paddingTop: 18 }}>
                <span style={{ backgroundImage: "url(/paper/4T3PJCF7G1F0XX4XBWQYB5JC5K.svg)", backgroundSize: "100% 100%", width: 22, height: 22 }} />
                {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${i === 2 ? C.accent : C.border}` }} />)}
              </div>
              <div style={{ flex: 1, padding: "22px 28px", display: "flex", gap: 24 }}>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="s pr" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ fontFamily: mono, fontSize: 12, color: C.muted }}>Pull requests / api-gateway / !1482</span>
                    <span style={{ fontSize: 28, fontWeight: 300, letterSpacing: "-0.02em", color: C.text }}>Retry webhook deliveries</span>
                    <span className="status" style={{ fontFamily: mono, fontSize: 12, color: C.accent }}>Opened 4s ago</span>
                  </div>
                  <div style={{ border: `1px solid ${C.border}`, borderRadius: 12, background: C.panel, padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
                    <span style={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.14em", color: C.accent }}>REASONING TRACE</span>
                    {[
                      ["s1", "1", "Read the diff", "retryWebhook() now loops on failure."],
                      ["s2", "2", "Traced the call path", "Reaches POST /deliver on a 3rd-party host, rate-limited at 10/s."],
                      ["s3", "3", "Checked memory", "Team convention: external calls use withBackoff()."],
                    ].map(([k, n, t, d]) => (
                      <div key={k} className={`s ${k}`} style={{ display: "flex", gap: 12 }}>
                        <span style={{ width: 22, height: 22, borderRadius: 11, border: `1px solid ${C.accent}`, color: C.accent, fontFamily: mono, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</span>
                        <div><div style={{ color: C.text, fontSize: 15 }}>{t}</div><div style={{ color: C.muted, fontSize: 13 }}>{d}</div></div>
                      </div>
                    ))}
                    <div className="s s4" style={{ display: "flex", gap: 12 }}>
                      <span style={{ width: 22, height: 22, borderRadius: 11, background: "rgba(232,177,135,.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: C.warn }} /></span>
                      <div><div style={{ color: C.warn, fontSize: 15 }}>Finding · retry storm risk</div><div style={{ color: C.muted, fontSize: 13 }}>No backoff: retries exceed the 10/s limit and cascade.</div></div>
                    </div>
                  </div>
                </div>
                {/* code + comment */}
                <div style={{ width: 470, display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ border: `1px solid ${C.border}`, borderRadius: 12, background: "#151614", padding: "12px 0", fontFamily: mono, fontSize: 13, lineHeight: "24px", position: "relative" }}>
                    <div className="hl hl1" style={{ position: "absolute", left: 0, right: 0, top: 60, height: 24, background: "rgba(176,179,252,.10)", borderLeft: `2px solid ${C.accent}` }} />
                    <div className="hl hl2" style={{ position: "absolute", left: 0, right: 0, top: 108, height: 24, background: "rgba(255,145,152,.10)", borderLeft: `2px solid ${C.bad}` }} />
                    {[
                      "export async function retryWebhook(evt) {",
                      "  let attempt = 0",
                      "  while (attempt < 5) {",
                      "    try {",
                      "      return await deliver(evt)",
                      "    } catch { attempt++ }",
                      "  }",
                      "}",
                    ].map((l, i) => (
                      <div key={i} className={i === 4 ? "old" : ""} style={{ padding: "0 14px", color: C.muted, whiteSpace: "pre", position: "relative" }}>
                        <span style={{ color: "#5c6056", display: "inline-block", width: 26 }}>{40 + i}</span>{l}
                      </div>
                    ))}
                    <div className="fix" style={{ padding: "0 14px", color: C.ok, whiteSpace: "pre" }}><span style={{ display: "inline-block", width: 26 }}>+</span>      return await withBackoff(() =&gt; deliver(evt), {"{"} max: 5 {"}"})</div>
                  </div>
                  <svg width="470" height="60" viewBox="0 0 470 60" aria-hidden>
                    {["api-gateway", "retryWebhook()", "POST /deliver", "partner.io · 10/s"].map((n, i) => (
                      <g key={n}><rect x={i * 118} y="18" width="108" height="26" rx="6" fill={C.panel} stroke={i === 3 ? C.bad : C.border} /><text x={i * 118 + 54} y="35" textAnchor="middle" fontFamily="IBM Plex Mono" fontSize="9.5" fill={i === 3 ? C.bad : C.muted}>{n}</text></g>
                    ))}
                    <path className="path" d="M108 31 H118 M226 31 H236 M344 31 H354" stroke={C.accent} strokeWidth="2" strokeDasharray="200" strokeDashoffset="200" />
                  </svg>
                  <div className="cmt" style={{ border: `1px solid ${C.accent}8C`, borderRadius: 12, background: C.panel, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ backgroundImage: "url(/paper/4T3PJCF7G1F0XX4XBWQYB5JC5K.svg)", backgroundSize: "100% 100%", width: 18, height: 18 }} />
                      <span style={{ color: C.text, fontSize: 14 }}>feluda</span>
                      <span style={{ fontFamily: mono, fontSize: 10, padding: "1px 6px", borderRadius: 3, background: "rgba(232,177,135,.15)", color: C.warn }}>MED · 92% confident</span>
                    </div>
                    <span style={{ color: C.text, fontSize: 14, lineHeight: "21px" }}>On failure this retries with no backoff and will exceed partner.io’s 10/s limit. Wrap the call in withBackoff().</span>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span className="commit" style={{ padding: "6px 12px", borderRadius: 6, background: C.accent, color: C.ink, fontSize: 13 }}>Commit suggestion</span>
                      <span className="chk" style={{ fontFamily: mono, fontSize: 12, color: C.ok }}>✓ feluda / review passed</span>
                    </div>
                  </div>
                </div>
              </div>
              {/* play overlay */}
              <AnimatePresence>
                {!playing && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(16,17,15,.45)" }}>
                    <span style={{ width: 72, height: 72, borderRadius: 36, background: C.text, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden><path d="M7 4v16l13-8z" fill={C.bg} /></svg>
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
              {/* captions */}
              <div aria-live="polite" style={{ position: "absolute", left: "50%", bottom: 18, transform: "translateX(-50%)", maxWidth: 760, padding: "8px 14px", borderRadius: 8, background: "rgba(16,17,15,.85)", border: `1px solid ${C.border}`, color: C.text, fontSize: 15, textAlign: "center" }}>{caption}</div>
            </div>

            {/* controls */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "12px 16px 14px", borderTop: `1px solid ${C.border}` }}>
              <div className="scrub" role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={DURATION} aria-valuenow={Math.round(time)} tabIndex={0}
                onPointerDown={(e) => {
                  const bar = e.currentTarget; const r = bar.getBoundingClientRect();
                  const at = (x: number) => seek(((x - r.left) / r.width) * DURATION);
                  at(e.clientX);
                  const mv = (ev: PointerEvent) => at(ev.clientX);
                  const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
                  window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
                }}>
                <div className="scrub-fill" style={{ width: `${(time / DURATION) * 100}%` }} />
                {CHAPTERS.map((c) => <span key={c.t} className="scrub-tick" style={{ left: `${(c.t / DURATION) * 100}%` }} />)}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="player-btn">
                  {playing ? <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden><rect x="6" y="5" width="4" height="14" fill={C.text} /><rect x="14" y="5" width="4" height="14" fill={C.text} /></svg>
                    : <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden><path d="M7 4v16l13-8z" fill={C.text} /></svg>}
                </button>
                <span style={{ fontFamily: mono, fontSize: 12, color: C.muted, width: 84 }}>{fmt(time)} / {fmt(DURATION)}</span>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {CHAPTERS.map((c) => (
                    <button key={c.t} onClick={() => seek(c.t + 0.01)} className={`chap${chapter?.t === c.t ? " on" : ""}`}>{c.label}</button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
