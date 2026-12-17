"use client";
import { useEffect } from "react";
import { folioHtml } from "./folio-markup";

let loaded = false;
// Must be a stable object: React 19 re-assigns innerHTML whenever this prop's identity changes, which would wipe what the script builds.
const inner = { __html: folioHtml };
const load = (src: string) =>
  new Promise<void>((resolve) => {
    const s = document.createElement("script");
    s.src = src; s.onload = () => resolve(); s.onerror = () => resolve();
    document.body.appendChild(s);
  });

/**
 * Anneasa's portfolio, carried over from her own site: the same markup, stylesheet (scoped under .am),
 * project data and interactions. Project data lives at the top of /public/portfolio.js,
 * collections in /public/collections-data.js.
 */
export default function Folio() {
  useEffect(() => {
    if (loaded) return; loaded = true;
    load("/collections-data.js").then(() => load("/portfolio.js")).then(() => load("/sticker-lanes.js")).then(() => load("/recognition.js"));
  }, []);
  return <div id="folio" className="am" dangerouslySetInnerHTML={inner} />;
}
