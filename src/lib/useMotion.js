"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (notify) => {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

// False on the server and for visitors who ask for less motion: the page is laid out complete.
export const useMotion = () =>
  useSyncExternalStore(subscribe, () => !window.matchMedia(QUERY).matches, () => false);
