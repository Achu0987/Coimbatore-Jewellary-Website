"use client";

import { useEffect, useRef } from "react";

// Words (or Tamil letters) climb out from behind their own baseline the first time they are seen.
// They are plain visible text until this runs, and stay so for reduced motion.
export default function Rise({ text, letters = false }) {
  const ref = useRef(null);
  const parts = letters
    ? [...new Intl.Segmenter("ta", { granularity: "grapheme" }).segment(text)].map((s) => s.segment)
    : text.split(" ");

  useEffect(() => {
    const node = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    node.classList.add("is-waiting");
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.classList.remove("is-waiting");
        watcher.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    watcher.observe(node);
    return () => {
      watcher.disconnect();
      node.classList.remove("is-waiting");
    };
  }, []);

  return (
    <span ref={ref} className="rise">
      {parts.map((part, i) => (
        <span key={i}>
          <span className="rise-mask"><span style={{ "--i": i }}>{part}</span></span>
          {!letters && i < parts.length - 1 && " "}
        </span>
      ))}
    </span>
  );
}
