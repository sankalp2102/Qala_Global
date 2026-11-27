"use client";
import { useState } from "react";
import { file } from "@/lib/media";

// Lookbook hotspots: tap/click a marker to show its note (like the live site).
const SPOTS = [
  { text: "Thigma dyed jacket constructed from indigenous Nambu wool from Ladakh", mtext: "Hand dyed sari-inspired dress with applique stripes" },
  { text: "One-of-a-kind shirt made from vintage patchwork bedspreads from Rajasthan with hand embroidered motifs." },
];

const Marker = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M0 10C6.16863 8.43731 8.39952 6.33205 9.89949 0.100507C11.9139 6.30699 14.2387 8.27618 19.799 10C14.0167 12.1734 11.681 14.1936 9.89949 19.8995C8.49656 14.2815 6.3007 12.1133 0 10Z" fill="currentColor" />
  </svg>
);

export default function HomeHero() {
  const [open, setOpen] = useState(-1);
  return (
    <section className="home-hero" aria-label="Qala Global">
      <img className="home-hero__mlogo" src={file("qala_logo_-_black.png", 300)} alt="Qala Global" />
      <div className="lookbook">
        <picture>
          <source media="(max-width: 749px)" srcSet={file("mobile_view_-_white_bg.png", 1200)} />
          <img className="lookbook__img" src={file("landing_section.jpg", 2400)} alt="" />
        </picture>
        {SPOTS.map((s, i) => (
          <div key={i} className={"lb-point lb-point--" + (i + 1)}>
            <button className="lb-point__btn" aria-label="Show details" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}><Marker /></button>
            <div className={"lb-point__text" + (open === i ? " is-shown" : "")}>
              <p className={s.mtext ? "for-desktop" : ""}>{s.text}</p>
              {s.mtext && <p className="for-mobile">{s.mtext}</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
