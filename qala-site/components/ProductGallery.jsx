"use client";
import { useEffect, useRef, useState } from "react";
import { product } from "@/lib/media";

export default function ProductGallery({ handle, images, alts, title }) {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (vis) setActive(Number(vis.target.dataset.i));
    }, { threshold: [0.25, 0.5, 0.75] });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, [images]);
  const go = (i) => refs.current[i] && refs.current[i].scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <div className="product__gallery">
      {images.length > 1 && (
        <div className="media-thumbs">
          <ul>
            {images.map((img, i) => (
              <li key={i} className={i === active ? "is-active" : ""} onClick={() => go(i)}>
                <img src={product(img, handle, 160)} alt="" />
              </li>
            ))}
          </ul>
        </div>
      )}
      {images.map((img, i) => (
        <div className="product__media" key={i} data-i={i} ref={(el) => (refs.current[i] = el)} style={{ scrollMarginTop: "var(--header-h)" }}>
          <img src={product(img, handle, 1600)} alt={alts[i] || title} loading={i === 0 ? "eager" : "lazy"} />
        </div>
      ))}
    </div>
  );
}
