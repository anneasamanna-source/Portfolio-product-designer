"use client";
import { useEffect, useState } from "react";
export function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setR(q.matches); f();
    q.addEventListener("change", f); return () => q.removeEventListener("change", f);
  }, []);
  return r;
}
