"use client";
import { useEffect, useRef } from "react";

/**
 * The Paper artboards are 1440px canvases. Fit renders them 1:1 at 1440 and
 * scales the whole canvas (CSS zoom) to the viewport width on other sizes.
 */
export default function Fit({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const z = document.documentElement.clientWidth / 1440;
      el.style.setProperty("zoom", String(z));
      document.documentElement.style.setProperty("--fit", String(z));
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);
  return (
    <div ref={ref} className="fit" style={{ width: 1440 }}>
      {children}
    </div>
  );
}
