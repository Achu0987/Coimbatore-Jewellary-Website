"use client";

import { useState } from "react";
import { site } from "@/lib/site";

const links = [
  ["Wedding", "#wedding"],
  ["Temple", "#temple"],
  ["Diamonds", "#diamonds"],
  ["Everyday", "#everyday"],
  ["Visit", "#visit"],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="header" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <a className="wordmark" href="#top">{site.name}</a>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="menu" aria-label="Main" className={open ? "nav is-open" : "nav"}>
        {links.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
    </header>
  );
}
