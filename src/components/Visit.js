"use client";

import { createContext, useContext, useState } from "react";

const VisitContext = createContext(null);

// Pieces picked anywhere on the page arrive already ticked in the booking form.
export function VisitProvider({ children }) {
  const [picked, setPicked] = useState([]);
  const toggle = (item) =>
    setPicked((list) => (list.includes(item) ? list.filter((i) => i !== item) : [...list, item]));
  return <VisitContext.Provider value={{ picked, toggle }}>{children}</VisitContext.Provider>;
}

export const useVisit = () => useContext(VisitContext);

export function AddToVisit({ item }) {
  const { picked, toggle } = useVisit();
  const on = picked.includes(item);
  return (
    <button type="button" className={on ? "add is-added" : "add"} onClick={() => toggle(item)}>
      {on ? "Added. Remove from my visit" : "Add to my visit"}
      <span className="sr-only">: {item}</span>
    </button>
  );
}
