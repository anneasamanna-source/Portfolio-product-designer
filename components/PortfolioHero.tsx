"use client";
import { forwardRef } from "react";
import { heroHtml } from "./folio-markup";

const inner = { __html: heroHtml }; // stable identity (see Folio.tsx)

/** Her portfolio's real hero. Sits beneath the curtains inside the pinned stage; revealed when they open. */
const PortfolioHero = forwardRef<HTMLDivElement>(function PortfolioHero(_, ref) {
  return (
    <div ref={ref} className="hero am" style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}>
      <div className="hero-fill" dangerouslySetInnerHTML={inner} />
    </div>
  );
});
export default PortfolioHero;
