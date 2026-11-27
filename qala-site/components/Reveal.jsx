"use client";
// Recreates the live site's motion system after the page is interactive:
//  - sections with .js-fade fade in (800ms) once they are 100px inside the viewport
//  - images with .lazy-img fade in (600ms) once loaded
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          });
        }, { rootMargin: "-100px 0px" })
      : null;

    const watched = new WeakSet();
    const markImg = (img) => {
      if (img.hasAttribute("data-loaded")) return;
      const done = () => img.setAttribute("data-loaded", "");
      if (img.complete) done();
      else { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); }
    };
    const scan = (root) => {
      if (!root.querySelectorAll) return;
      const fades = root.matches?.(".js-fade") ? [root, ...root.querySelectorAll(".js-fade")] : root.querySelectorAll(".js-fade");
      fades.forEach((el) => {
        if (el.hasAttribute("data-in") || watched.has(el)) return;
        watched.add(el);
        if (io) io.observe(el); else el.setAttribute("data-in", "");
      });
      if (root.tagName === "IMG" && root.classList.contains("lazy-img")) markImg(root);
      root.querySelectorAll("img.lazy-img").forEach(markImg);
    };
    scan(document.body);
    const mo = new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && scan(n))));
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); io && io.disconnect(); };
  }, [pathname]);
  return null;
}
