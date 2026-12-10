"use client";

import { useEffect, useRef, useState } from "react";
import Photo from "./Photo";
import Rise from "./Rise";
import { AddToVisit } from "./Visit";
import facets from "@/lib/facets.json";
import { STACKED, clamp, follow, mix, smooth, startLightStage } from "@/lib/lightStage";
import { asset } from "@/lib/site";
import { useMotion } from "@/lib/useMotion";

const STONE = { x: 0.506, y: 0.5 }; // centre of the diamond in the photograph

// Opens inside the stone, then draws back until the whole ring is in view.
export default function Diamonds() {
  const root = useRef(null);
  const frame = useRef(null);
  const photo = useRef(null);
  const live = useMotion();
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!live) return;
    const stacked = window.matchMedia(STACKED);
    let at = null;
    let wasSettled = false;
    const lamp = { x: STONE.x, y: STONE.y };

    const update = ({ W, H, dt, time, now, pointer }) => {
      const travel = root.current.offsetHeight - window.innerHeight;
      const target = clamp(-root.current.getBoundingClientRect().top / travel);
      at = at === null ? target : follow(at, target, dt, 0.13);
      const t = smooth(clamp(at / 0.7));
      const near = Math.max(W, H) * 3.4;
      const far = stacked.matches ? Math.min(W * 1.9, (H - 360) * 2) : Math.min(W * 1.35, H * 2.1);
      const w = near * Math.pow(far / near, t); // even pace to the eye at every distance
      const cx = W * mix(0.5, stacked.matches ? 0.5 : 0.68, t);
      const cy = mix(H * 0.5, stacked.matches ? (H - 330) / 2 : H * 0.5, t); // stacked: centred above the text
      const view = { x: cx - STONE.x * w, y: cy - STONE.y * w, w };

      const done = t > 0.72;
      if (done !== wasSettled) {
        wasSettled = done;
        setSettled(done);
      }

      const held = now - pointer.at < 2500;
      const goal = held
        ? { x: (pointer.x - view.x) / w, y: (pointer.y - view.y) / w }
        : { x: STONE.x + Math.sin(time * 0.7) * 0.16, y: STONE.y + Math.cos(time * 0.9) * 0.12 };
      lamp.x = follow(lamp.x, goal.x, dt, 0.14);
      lamp.y = follow(lamp.y, goal.y, dt, 0.14);

      return {
        ...view,
        tilt: [0, 0],
        light: [lamp.x, lamp.y],
        radius: 0.24,
        ambient: 0.72,
        gold: 0,
        sweep: 2,
        shine: 0.5,
        stars: 1.25,
        starSize: mix(230, stacked.matches ? 90 : 140, t),
        metal: [1, 1, 1],
        prism: 1,
      };
    };

    return startLightStage({
      frame: frame.current,
      img: photo.current,
      mapSrc: asset("/photos/ring-light.webp"),
      facets: facets.ring,
      update,
    });
  }, [live]);

  const state = live ? (settled ? "diamonds is-live is-settled" : "diamonds is-live") : "diamonds";
  return (
    <section ref={root} id={live ? undefined : "diamonds"} className={state}>
      {live && <span id="diamonds" className="diamonds-anchor" />}
      <div className="diamonds-stage">
        <div ref={frame} className="diamonds-ring">
          <Photo
            ref={photo}
            name="ring"
            widths={[900, 1800, 2800]}
            width={2800}
            height={2800}
            sizes="(max-width: 799px) 250vw, 190vw"
            alt="A round solitaire diamond ring reflected on a black surface"
          />
        </div>
        <div className="diamonds-text">
          <h2><Rise text="Diamonds" /></h2>
          <p>
            Try the ring on and walk to the daylight. A well-cut stone stays bright away from the counter
            lamps.
          </p>
          <p>
            Then ask for its grading report. It lists the cut, colour, clarity and carat weight, so you can
            compare two stones fairly.
          </p>
          <AddToVisit item="Diamonds" />
        </div>
      </div>
    </section>
  );
}
