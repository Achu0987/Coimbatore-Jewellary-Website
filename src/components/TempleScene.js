"use client";

import { useEffect, useRef } from "react";
import { STACKED, clamp, follow, smooth } from "@/lib/lightStage";
import { useMotion } from "@/lib/useMotion";

// The portrait starts as a full-screen close-up of the necklaces and draws back to half the
// screen, uncovering the text. Stacked, it draws back within its own frame as it arrives.
// CSS reads the progress from --q.
export default function TempleScene({ portrait, children }) {
  const root = useRef(null);
  const live = useMotion();

  useEffect(() => {
    if (!live) return;
    const node = root.current;
    const stacked = window.matchMedia(STACKED);
    let raf = 0;
    let q = null;
    let last = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(now - last, 50) / 1000 : 0.016;
      last = now;
      const travelled = -node.getBoundingClientRect().top / window.innerHeight;
      const target = clamp(stacked.matches ? travelled + 0.9 : travelled / 0.85);
      const next = q === null ? target : follow(q, target, dt, 0.1);
      if (q !== null && Math.abs(next - q) < 0.0002) return;
      q = next;
      node.style.setProperty("--q", smooth(q).toFixed(4));
    };
    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    watcher.observe(node);
    return () => {
      cancelAnimationFrame(raf);
      watcher.disconnect();
      node.style.removeProperty("--q");
    };
  }, [live]);

  return (
    <section ref={root} className={live ? "temple is-live" : "temple"}>
      <div className="temple-portrait">{portrait}</div>
      <div className="temple-side">{children}</div>
    </section>
  );
}
