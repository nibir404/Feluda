"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EASE = "expo.out";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const GLYPHS = "!<>-_\\/[]{}=+*^?#%&01";

/* ---------- helpers ---------- */
function scramble(el: HTMLElement, final: string, ms = 900) {
  const start = performance.now();
  const tick = (t: number) => {
    const p = Math.min(1, (t - start) / ms);
    const keep = Math.floor(final.length * p);
    el.textContent = final
      .split("")
      .map((c, i) => (i < keep || c === " " || c === "\n" ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
      .join("");
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function countUp(el: HTMLElement, final: string) {
  const m = final.match(/^([^\d]*)([\d.,]+)(.*)$/s);
  if (!m) return scramble(el, final);
  const [, pre, num, post] = m;
  const target = parseFloat(num.replace(/,/g, ""));
  const decimals = (num.split(".")[1] || "").length;
  const o = { v: 0 };
  gsap.to(o, {
    v: target, duration: 1.4, ease: "power3.out",
    onUpdate: () => {
      const v = o.v.toFixed(decimals);
      el.textContent = pre + (num.includes(",") ? Number(v).toLocaleString("en-US") : v) + post;
    },
  });
}

/** Swap the active look between siblings of a segmented group. */
function wireSegments(root: HTMLElement, cleanups: (() => void)[]) {
  root.querySelectorAll<HTMLElement>('[data-fx="seg"]').forEach((group) => {
    const kids = Array.from(group.children) as HTMLElement[];
    const textOf = (k: HTMLElement) => Array.from(k.querySelectorAll<HTMLElement>("*")).filter((n) => n.childElementCount === 0 && n.textContent?.trim());
    const isActive = (k: HTMLElement) => /rgb\(36, 38, 32\)|176, 179, 252/.test(getComputedStyle(k).backgroundColor + getComputedStyle(k).borderColor + getComputedStyle(k).borderLeftColor);
    let active = kids.find(isActive) || kids[0];
    group.setAttribute("role", "tablist");
    kids.forEach((k) => {
      k.setAttribute("role", "tab");
      k.tabIndex = 0;
      k.setAttribute("aria-selected", String(k === active));
      k.style.cursor = "pointer";
      k.style.transition = "background-color .16s cubic-bezier(.23,1,.32,1), border-color .16s, color .16s, box-shadow .16s, transform .12s";
      const select = () => {
        if (k === active) return;
        const a = active;
        // swap root look
        const [ra, rk] = [a.getAttribute("style") || "", k.getAttribute("style") || ""];
        const look = /(background(-color)?|border(-left)?(-color|-style|-width)?|box-shadow|color)\s*:[^;]+;?/g;
        const pick = (css: string) => (css.match(look) || []).join("");
        const strip = (css: string) => css.replace(look, "");
        a.setAttribute("style", strip(ra) + pick(rk));
        k.setAttribute("style", strip(rk) + pick(ra));
        // swap first text colour
        const [ta, tk] = [textOf(a)[0], textOf(k)[0]];
        if (ta && tk) { const c = ta.style.color; ta.style.color = tk.style.color; tk.style.color = c; }
        a.setAttribute("aria-selected", "false");
        k.setAttribute("aria-selected", "true");
        active = k;
        gsap.fromTo(k, { scale: 0.97 }, { scale: 1, duration: 0.28, ease: EASE });
        group.dispatchEvent(new CustomEvent("fx:select", { detail: { index: kids.indexOf(k), label: k.textContent?.trim() }, bubbles: true }));
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); }
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); (kids[(kids.indexOf(k) + 1) % kids.length]).focus(); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); (kids[(kids.indexOf(k) - 1 + kids.length) % kids.length]).focus(); }
      };
      k.addEventListener("click", select);
      k.addEventListener("keydown", onKey);
      cleanups.push(() => { k.removeEventListener("click", select); k.removeEventListener("keydown", onKey); });
    });
  });
}

/** Terminal: lines print one by one, with a blinking caret. */
function wireTerminals(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-fx="term"]').forEach((term) => {
    const box = Array.from(term.querySelectorAll<HTMLElement>("div")).find((d) => d.innerHTML.includes("<br")) ;
    if (!box || box.dataset.split) return;
    box.dataset.split = "1";
    const parts = box.innerHTML.split(/<br\s*\/?>/);
    box.innerHTML = parts.map((p) => `<span class="term-line" style="display:block;min-height:26px">${p || "&nbsp;"}</span>`).join("") + '<span class="term-caret">▍</span>';
    const lines = box.querySelectorAll(".term-line");
    if (reduced()) return;
    gsap.set(lines, { opacity: 0, x: -6 });
    ScrollTrigger.create({
      trigger: box, start: "top 85%", once: true,
      onEnter: () => gsap.to(lines, { opacity: 1, x: 0, duration: 0.25, stagger: 0.32, ease: "power2.out" }),
    });
  });
}

/* ---------- main ---------- */
export default function Interactions() {
  const path = usePathname();

  // Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    (window as unknown as { lenis?: Lenis }).lenis = lenis;
    return () => { gsap.ticker.remove(raf); lenis.destroy(); };
  }, []);

  useEffect(() => {
    const root = document.getElementById("main");
    if (!root) return;
    const cleanups: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const canvas = root.firstElementChild as HTMLElement | null;
      if (!canvas) return;
      const all = Array.from(canvas.querySelectorAll<HTMLElement>("*"));
      const cs = new Map<HTMLElement, CSSStyleDeclaration>();
      const style = (el: HTMLElement) => { let s = cs.get(el); if (!s) { s = getComputedStyle(el); cs.set(el, s); } return s; };

      /* 1. Section reveals */
      const sections = Array.from(canvas.children).slice(1) as HTMLElement[];
      if (!reduced()) {
        sections.forEach((sec, i) => {
          if (i === 0) return; // hero handled below
          const items = Array.from(sec.children) as HTMLElement[];
          gsap.from(items, { opacity: 0, y: 40, duration: 0.9, ease: EASE, stagger: 0.08, scrollTrigger: { trigger: sec, start: "top 82%", once: true } });
        });
        const hero = sections[0];
        if (hero) gsap.from(Array.from(hero.children), { opacity: 0, y: 24, duration: 1, ease: EASE, stagger: 0.1, delay: 0.05 });
      }

      /* 2. Tab strip (top 32px row): jump to sections */
      const strip = canvas.firstElementChild as HTMLElement | null;
      const tabs = strip?.firstElementChild ? (Array.from(strip.firstElementChild.children) as HTMLElement[]) : [];
      tabs.forEach((t, i) => {
        t.style.cursor = "pointer";
        t.setAttribute("role", "link");
        t.tabIndex = 0;
        const go = () => {
          const target = i === 0 ? 0 : (sections[Math.min(i, sections.length - 1)] as HTMLElement);
          const lenis = (window as unknown as { lenis?: Lenis }).lenis;
          if (lenis) lenis.scrollTo(target as HTMLElement | number, { offset: -120 }); else if (typeof target === "number") window.scrollTo({ top: 0, behavior: "smooth" }); else target.scrollIntoView({ behavior: "smooth" });
        };
        t.addEventListener("click", go);
        t.addEventListener("keydown", (e) => e.key === "Enter" && go());
        cleanups.push(() => t.removeEventListener("click", go));
      });
      // active tab follows scroll
      sections.forEach((sec, i) => {
        const tab = tabs[Math.min(i, tabs.length - 1)];
        if (!tab) return;
        ScrollTrigger.create({
          trigger: sec, start: "top 50%", end: "bottom 50%",
          onToggle: (self) => {
            if (!self.isActive) return;
            tabs.forEach((x) => { x.style.backgroundColor = ""; x.style.borderBottom = "2px solid transparent"; const tx = x.firstElementChild as HTMLElement; if (tx) tx.style.color = "#9DA193"; });
            tab.style.backgroundColor = "#1C1D1A"; tab.style.borderBottom = "2px solid #B0B3FC";
            const tx = tab.firstElementChild as HTMLElement; if (tx) tx.style.color = "#EEEEE5";
          },
        });
      });

      /* 3. Dot-matrix numerals: count up / scramble on enter */
      all.filter((el) => el.childElementCount === 0 && /Doto/.test(el.style.fontFamily) && el.textContent?.trim()).forEach((el) => {
        const final = el.textContent!;
        if (reduced()) return;
        ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => (/\d/.test(final) && !/[<>#&]/.test(final) ? countUp(el, final.trim()) : scramble(el, final, 1200)) });
        el.addEventListener("mouseenter", () => scramble(el, final, 600));
      });

      /* 4. Platform screens: 3D tilt + sheen that follows the cursor */
      all.filter((el) => /\.png/.test(el.style.backgroundImage) && el.offsetWidth > 300 && el.dataset.fx !== "three").forEach((el) => {
        const host = el.parentElement as HTMLElement;
        host.style.perspective = "1400px";
        el.style.transformStyle = "preserve-3d";
        el.style.willChange = "transform";
        const sheen = document.createElement("div");
        sheen.className = "fx-sheen";
        el.style.position = el.style.position || "relative";
        el.appendChild(sheen);
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(el, { rotateY: x * 6, rotateX: -y * 6, duration: 0.6, ease: "power3.out" });
          sheen.style.setProperty("--x", `${(x + 0.5) * 100}%`);
          sheen.style.setProperty("--y", `${(y + 0.5) * 100}%`);
          sheen.style.opacity = "1";
        };
        const leave = () => { gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.8, ease: EASE }); sheen.style.opacity = "0"; };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
        if (!reduced()) gsap.fromTo(el, { scale: 1.04, filter: "brightness(.6)" }, { scale: 1, filter: "brightness(1)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 40%", scrub: true } });
      });

      /* 5. Floating finding labels over screens (absolute, mono, coloured) */
      const labels = all.filter((el) => style(el).position === "absolute" && el.offsetHeight < 40 && el.offsetHeight > 18 && /rgb\((255, 145, 152|148, 199, 160|232, 177, 135)\)/.test(style(el).backgroundColor));
      if (!reduced()) labels.forEach((el, i) => {
        gsap.to(el, { y: i % 2 ? 6 : -6, duration: 2.4 + (i % 3) * 0.4, yoyo: true, repeat: -1, ease: "sine.inOut", delay: i * 0.3 });
        gsap.from(el, { scale: 0.6, opacity: 0, duration: 0.6, ease: "back.out(2)", delay: 0.6 + i * 0.15, scrollTrigger: { trigger: el, start: "top 95%", once: true } });
      });
      // pointer parallax on the hero platform frame
      const hero2 = sections[1];
      if (hero2 && labels.length && !reduced()) {
        const par = (e: PointerEvent) => {
          const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
          labels.forEach((l, i) => gsap.to(l, { x: x * (12 + i * 4), duration: 0.8, ease: "power3.out", overwrite: "auto" }));
          void y;
        };
        hero2.addEventListener("pointermove", par);
        cleanups.push(() => hero2.removeEventListener("pointermove", par));
      }

      /* 6. Halftone art bands: dots drift on hover; cards lift */
      all.filter((el) => /\.svg/.test(el.style.backgroundImage) && el.offsetWidth > 200 && el.offsetHeight >= 100).forEach((el) => {
        const card = el.parentElement?.parentElement as HTMLElement | null;
        if (!card) return;
        card.style.transition = "transform .28s cubic-bezier(.23,1,.32,1), border-color .2s, box-shadow .28s";
        const enter = () => {
          gsap.to(el, { scale: 1.06, duration: 1.2, ease: EASE });
          card.style.transform = "translateY(-4px)";
          card.style.boxShadow = "0 24px 48px rgba(0,0,0,.45), 0 0 0 1px rgba(176,179,252,.25)";
        };
        const leave = () => { gsap.to(el, { scale: 1, duration: 0.8, ease: EASE }); card.style.transform = ""; card.style.boxShadow = ""; };
        card.addEventListener("pointerenter", enter);
        card.addEventListener("pointerleave", leave);
        cleanups.push(() => { card.removeEventListener("pointerenter", enter); card.removeEventListener("pointerleave", leave); });
      });

      /* 7. Inline diagrams & maps: dashed links flow, nodes pulse, hover highlights */
      canvas.querySelectorAll<SVGSVGElement>("svg").forEach((svg) => {
        if (svg.clientWidth < 120) return;
        svg.querySelectorAll<SVGElement>("path, line, polyline").forEach((p) => {
          const dash = p.getAttribute("stroke-dasharray");
          if (dash && !reduced()) gsap.to(p, { strokeDashoffset: -40, duration: 2, repeat: -1, ease: "none" });
        });
        svg.querySelectorAll<SVGCircleElement>("circle").forEach((c, i) => {
          c.style.transformBox = "fill-box"; c.style.transformOrigin = "center"; c.style.cursor = "pointer";
          if (!reduced()) gsap.from(c, { scale: 0, duration: 0.6, ease: "back.out(2.5)", delay: i * 0.05, scrollTrigger: { trigger: svg, start: "top 85%", once: true } });
          c.addEventListener("pointerenter", () => gsap.to(c, { scale: 1.6, duration: 0.3, ease: EASE }));
          c.addEventListener("pointerleave", () => gsap.to(c, { scale: 1, duration: 0.4, ease: EASE }));
        });
        if (!reduced()) {
          const paths = svg.querySelectorAll<SVGPathElement>("path:not([stroke-dasharray])");
          paths.forEach((p) => {
            if (!p.getTotalLength || p.getAttribute("fill") !== "none") return;
            const len = p.getTotalLength();
            if (len < 40) return;
            gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", scrollTrigger: { trigger: svg, start: "top 85%", once: true }, onComplete: () => { p.style.strokeDasharray = ""; } });
          });
        }
      });

      /* 8. Live dots (6px status dots) breathe */
      if (!reduced()) all.filter((el) => el.offsetWidth === 6 && el.offsetHeight === 6 && style(el).borderRadius === "3px").forEach((el, i) => {
        gsap.to(el, { opacity: 0.35, duration: 1.2, repeat: -1, yoyo: true, ease: "sine.inOut", delay: (i % 5) * 0.2 });
      });

      /* 9. Copy buttons */
      all.filter((el) => el.childElementCount <= 3 && /^(Copy|Copy link for an admin|Copy as cURL|Copy cURL)$/.test(el.textContent?.trim() || "") && el.offsetHeight >= 24).forEach((el) => {
        const label = Array.from(el.querySelectorAll<HTMLElement>("*")).concat(el).find((n) => n.childElementCount === 0 && n.textContent?.trim());
        el.style.cursor = "pointer"; el.setAttribute("role", "button"); el.tabIndex = 0;
        const go = () => {
          const block = el.closest('[style*="border-radius: 12px"]') as HTMLElement | null;
          const code = block?.querySelector<HTMLElement>('[style*="white-space: pre"]')?.innerText || window.location.href;
          navigator.clipboard?.writeText(code.replace(/^\s*\d+\s{1,2}/gm, ""));
          if (label) { const old = label.textContent; label.textContent = "Copied ✓"; setTimeout(() => (label.textContent = old), 1400); }
        };
        el.addEventListener("click", go);
        cleanups.push(() => el.removeEventListener("click", go));
      });

      /* 10. Interactive rows/cards: anything with a 1px border lifts its border on hover */
      all.filter((el) => (style(el).borderTopColor === "rgb(52, 54, 46)" && style(el).borderTopWidth === "1px" && parseFloat(style(el).borderRadius) >= 8 && el.offsetHeight > 40 && el.offsetHeight < 260 && el.offsetWidth < 900)).forEach((el) => {
        el.classList.add("fx-hover");
      });

      wireSegments(canvas, cleanups);
      wireTerminals(canvas);
    }, root);

    ScrollTrigger.refresh();
    return () => { cleanups.forEach((c) => c()); ctx.revert(); };
  }, [path]);

  return null;
}
