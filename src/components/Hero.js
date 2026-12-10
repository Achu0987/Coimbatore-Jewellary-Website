"use client";

import { useEffect, useRef, useState } from "react";
import Photo from "./Photo";
import { AddToVisit } from "./Visit";
import facets from "@/lib/facets.json";
import { STACKED, clamp, follow, mix, smooth, startLightStage } from "@/lib/lightStage";
import { asset, pieces, site } from "@/lib/site";
import { useMotion } from "@/lib/useMotion";

const RATIO = 3840 / 2160;
const STEPS = pieces.length;
const WHOLE = { x: 0.365, y: 0.42, edge: 0.58, zoom: 1, phoneZoom: 1 };
const OPENING = 2.4; // seconds from darkness to full light
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function pose(index, W, H, stacked) {
  const p = index === 0 ? WHOLE : pieces[index - 1];
  const base = Math.max(W, H * RATIO) * 1.03; // spare edge for the depth shift
  const room = (0.38 * W) / ((p.edge - p.x) * base);
  const w = base * (stacked ? p.phoneZoom : Math.max(1, Math.min(p.zoom, room)));
  const h = w / RATIO;
  return {
    w,
    x: clamp(W * (stacked ? 0.5 : 0.25) - p.x * w, W - w, 0),
    y: clamp(H * 0.48 - p.y * h, H - h, 0),
  };
}

// One photograph, one camera, one lamp. Scrolling moves the camera from the whole bride to each
// piece she wears; the pointer carries the lamp.
export default function Hero() {
  const root = useRef(null);
  const frame = useRef(null);
  const photo = useRef(null);
  const live = useMotion();
  const [step, setStep] = useState(0);
  const [moved, setMoved] = useState(false); // no exit transitions before the first move

  useEffect(() => {
    if (!live) return;
    const box = frame.current;
    const stacked = window.matchMedia(STACKED);
    let at = null;
    let opened = 1;
    let shown = 0;
    let flash = 0;
    const lamp = { x: 0.4, y: -0.1 };
    const tilt = { x: 0, y: 0 };

    const update = ({ W, H, dt, time, now, pointer }) => {
      const travel = root.current.offsetHeight - window.innerHeight;
      const target = clamp(-root.current.getBoundingClientRect().top / travel) * STEPS;
      at = at === null ? target : follow(at, target, dt, 0.11);
      const from = Math.min(Math.floor(at), STEPS - 1);
      const t = ease(clamp((at - from - 0.2) / 0.6));
      const a = pose(from, W, H, stacked.matches);
      const b = pose(from + 1, W, H, stacked.matches);
      const view = { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t) };

      const step = Math.round(from + t);
      if (step !== shown) {
        shown = step;
        flash = 1;
        setStep(step);
        setMoved(true);
      }
      flash = follow(flash, 0, dt, 0.7);

      // Scrolling during the opening brings the light up at once.
      opened = Math.min(1, opened + dt / (target > 0.05 ? 0.5 : OPENING));

      const piece = step === 0 ? null : pieces[step - 1];
      const held = now - pointer.at < 2500;
      const goal = held
        ? { x: (pointer.x - view.x) / view.w, y: ((pointer.y - view.y) / view.w) * RATIO }
        : piece
          ? { x: piece.x + Math.sin(time * 0.9) * 0.05, y: piece.y + Math.cos(time * 0.7) * 0.05 }
          : { x: 0.38 + Math.sin(time * 0.55) * 0.13, y: 0.5 + Math.sin(time * 0.8) * 0.34 };
      if (opened < 0.7) {
        goal.x = 0.38;
        goal.y = mix(0, 0.9, opened / 0.7);
      }
      lamp.x = follow(lamp.x, goal.x, dt, 0.16);
      lamp.y = follow(lamp.y, goal.y, dt, 0.16);

      const lean = held ? { x: pointer.x / W - 0.5, y: pointer.y / H - 0.5 } : { x: Math.sin(time * 0.4) * 0.35, y: Math.cos(time * 0.3) * 0.25 };
      tilt.x = follow(tilt.x, lean.x, dt, 0.35);
      tilt.y = follow(tilt.y, lean.y, dt, 0.35);

      const focus = clamp(at);
      const light = smooth(clamp((opened - 0.4) / 0.6));
      const zoom = view.w / Math.max(W, H * RATIO);
      return {
        ...view,
        tilt: [(tilt.x * 0.022) / zoom, (tilt.y * 0.022) / zoom],
        light: [lamp.x, lamp.y],
        radius: mix(0.42, 0.3, focus),
        ambient: light * mix(0.76, 0.56, focus),
        gold: smooth(clamp(opened / 0.08)) * (1 - light),
        sweep: opened < 1 ? mix(0.2, 1.35, smooth(clamp(opened / 0.55))) : 2,
        shine: 0.95 * light + flash * 0.6,
        stars: 1 + flash * 0.8 + (1 - light) * 0.5,
        starSize: (stacked.matches ? 60 : 88) * Math.sqrt(zoom),
        metal: [1.06, 0.88, 0.62],
        prism: 0,
      };
    };

    return startLightStage({
      frame: box,
      img: photo.current,
      mapSrc: asset("/photos/hero-light.webp"),
      facets: facets.hero,
      update,
      // Play the opening only if the photograph is still in the dark.
      onReady: () => {
        if (Number(getComputedStyle(box, "::after").opacity) > 0.9) opened = 0;
      },
    });
  }, [live]);

  const goTo = (index) => {
    const top = root.current.getBoundingClientRect().top + window.scrollY;
    const travel = root.current.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (travel * index) / STEPS, behavior: "smooth" });
  };

  return (
    <section ref={root} id="top" className={live ? `hero is-live${moved ? " is-moved" : ""}` : "hero"}>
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
          <h1>
            <span className="line"><span>Dressed in gold,</span></span>{" "}
            <span className="line"><span>head to toe</span></span>
          </h1>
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
                <h3><span className="line"><span>{p.name}</span></span></h3>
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
