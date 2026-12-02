"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import CasePlayer from "./CasePlayer";

const ServerScene = dynamic(() => import("./ServerScene"), { ssr: false });

const LOADS = [92, 88, 95, 81, 97, 86, 90, 84];

/** Mounts live React islands (video player, 3D server) into the Paper markup. */
export default function Mounts() {
  const path = usePathname();
  const [play, setPlay] = useState(false);
  const [threeHost, setThreeHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return;
    // "Watch Feluda close a case"
    const btns = Array.from(main.querySelectorAll<HTMLElement>('[data-fx="play"]'));
    const open = () => setPlay(true);
    btns.forEach((b) => {
      b.style.cursor = "pointer"; b.setAttribute("role", "button"); b.tabIndex = 0;
      b.addEventListener("click", open);
      b.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && open());
      const time = Array.from(b.querySelectorAll("span")).find((s) => /\d:\d\d/.test(s.textContent || ""));
      if (time) time.textContent = "0:48";
    });
    // 3D server replaces the static render (render stays as poster until WebGL is up)
    const img = main.querySelector<HTMLElement>('[data-fx="three"]');
    if (img && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      img.style.backgroundImage = "none";
      setThreeHost(img);
    } else setThreeHost(null);
    return () => btns.forEach((b) => b.removeEventListener("click", open));
  }, [path]);

  const onState = ({ gpu, running }: { gpu: number | null; running: boolean }) => {
    const main = document.getElementById("main");
    if (!main) return;
    const find = (label: string) => Array.from(main.querySelectorAll<HTMLElement>("div")).find((d) => d.childElementCount === 0 && d.textContent?.trim() === label)?.parentElement;
    const caseBox = find("ACTIVE CASE")?.lastElementChild as HTMLElement | undefined;
    const accel = find("ACCELERATORS")?.lastElementChild as HTMLElement | undefined;
    if (accel) accel.textContent = gpu !== null ? `GPU ${gpu + 1} · ${LOADS[gpu]}% load` : running ? "8 / 8 GPUs lit" : "8 / 8 GPUs busy";
    if (caseBox) caseBox.textContent = running ? "PR #482 · tracing…" : "PR #482 · review";
  };

  return (
    <>
      <CasePlayer open={play} onClose={() => setPlay(false)} />
      {threeHost && createPortal(<ServerScene onState={onState} />, threeHost)}
    </>
  );
}
