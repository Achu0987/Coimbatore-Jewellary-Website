"use client";

import { useEffect, useRef, useState } from "react";
import Photo from "./Photo";
import { AddToVisit } from "./Visit";
import { asset, pieces, site } from "@/lib/site";

const RATIO = 3840 / 2160;
const STEPS = pieces.length;
const WHOLE = { x: 0.365, y: 0.42, edge: 0.58, zoom: 1, phoneZoom: 1 };
// Same condition as the stacked layout in globals.css.
const STACKED = "(max-width: 799px), (max-aspect-ratio: 6/5)";
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a, b, t) => a + (b - a) * t;

// One photograph, one camera: scrolling moves it from the whole bride to each piece she wears.
export default function Hero() {
  const root = useRef(null);
  const frame = useRef(null);
  const photo = useRef(null);
  const [live, setLive] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setLive(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const img = photo.current;
    if (!live) return;
    let raf = 0;

    const pose = (index, W, H, phone) => {
      const p = index === 0 ? WHOLE : pieces[index - 1];
      const base = Math.max(W, H * RATIO);
      const room = (0.38 * W) / ((p.edge - p.x) * base);
      const w = base * (phone ? p.phoneZoom : Math.max(1, Math.min(p.zoom, room)));
      const h = w / RATIO;
      return {
        w,
        x: clamp(W * (phone ? 0.5 : 0.25) - p.x * w, W - w, 0),
        y: clamp(H * 0.48 - p.y * h, H - h, 0),
      };
    };

    const draw = () => {
      raf = 0;
      const W = frame.current.clientWidth;
      const H = frame.current.clientHeight;
      const phone = window.matchMedia(STACKED).matches;
      const travel = root.current.offsetHeight - window.innerHeight;
      const at = clamp((-root.current.getBoundingClientRect().top / travel) * STEPS, 0, STEPS);
      const from = Math.min(Math.floor(at), STEPS - 1);
      // Hold on each piece, then move.
      const t = ease(clamp((at - from - 0.2) / 0.6, 0, 1));
      const a = pose(from, W, H, phone);
      const b = pose(from + 1, W, H, phone);
      const base = Math.max(W, H * RATIO);
      img.style.width = `${base}px`;
      img.style.transform = `translate3d(${mix(a.x, b.x, t)}px, ${mix(a.y, b.y, t)}px, 0) scale(${mix(a.w, b.w, t) / base})`;
      setStep(Math.round(from + t));
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      img.removeAttribute("style");
    };
  }, [live]);

  const goTo = (index) => {
    const top = root.current.getBoundingClientRect().top + window.scrollY;
    const travel = root.current.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (travel * index) / STEPS, behavior: "smooth" });
  };

  return (
    <section ref={root} id="top" className={live ? "hero is-live" : "hero"}>
      {live && <span id="wedding" className="wedding-anchor" />}
      <div className="hero-stage">
        <div ref={frame} className="hero-frame">
          <Photo
            ref={photo}
            name="hero"
            widths={[1280, 1920, 2880, 3840]}
            width={3840}
            height={2160}
            sizes="(max-width: 799px) 250vw, 160vw"
            alt="A bride in a red silk saree wearing a gold forehead ornament, bell earrings, a choker and layered necklaces"
            eager
          />
        </div>

        <div className="hero-intro" inert={live && step !== 0}>
          <h1>Dressed in gold, <br />head to toe</h1>
          <p>
            {site.name} is a {site.city} jewellery store for wedding gold, temple pieces, diamonds, and the
            gold and silver you wear every day.
          </p>
          <a className="button" href="#visit">Book a store visit</a>
        </div>

        <div className="pieces" id={live ? undefined : "wedding"}>
          <h2 className="pieces-title">What the bride wears</h2>
          <ul>
            {pieces.map((p, i) => (
              <li key={p.id} className={step === i + 1 ? "piece is-on" : "piece"} inert={live && step !== i + 1}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img loading="lazy" src={asset(`/photos/piece-${p.id}.webp`)} width={700} height={700} alt="" />
                <h3>{p.name}</h3>
                <p className="tamil" lang="ta">{p.tamil}</p>
                <p>{p.text}</p>
                <AddToVisit item={p.name} />
              </li>
            ))}
          </ul>
        </div>

        {live && (
          <nav className="piece-nav" aria-label="Pieces the bride wears">
            {pieces.map((p, i) => (
              <button key={p.id} type="button" aria-current={step === i + 1 ? "true" : undefined} onClick={() => goTo(i + 1)}>
                {p.name}
              </button>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
