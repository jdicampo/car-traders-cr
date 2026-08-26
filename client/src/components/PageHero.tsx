import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";

export function PageHero({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return <><SiteHeader /><section className="page-hero"><div className="container"><span className="eyebrow light">{eyebrow}</span><h1>{title}</h1><p>{description}</p>{children}</div><span className="hero-glow hero-glow-one" /><span className="hero-glow hero-glow-two" /></section></>;
}
