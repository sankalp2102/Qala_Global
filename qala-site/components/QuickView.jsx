"use client";
// Quick view popup (live: images on the left, title, category and description on the right).
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function QuickView() {
  const [handle, setHandle] = useState(null);
  const [data, setData] = useState(null);
  const pathname = usePathname();

  useEffect(() => {
    const open = (e) => setHandle(e.detail);
    window.addEventListener("qala:quickview", open);
    return () => window.removeEventListener("qala:quickview", open);
  }, []);
  useEffect(() => { setHandle(null); }, [pathname]);
  useEffect(() => {
    if (!handle) { setData(null); return; }
    let live = true;
    setData(null);
    fetch("/api/quickview/" + encodeURIComponent(handle)).then((r) => (r.ok ? r.json() : null)).then((d) => { if (live) setData(d); }).catch(() => {});
    const onKey = (e) => e.key === "Escape" && setHandle(null);
    window.addEventListener("keydown", onKey);
    document.body.classList.add("qv-open");
    return () => { live = false; window.removeEventListener("keydown", onKey); document.body.classList.remove("qv-open"); };
  }, [handle]);

  if (!handle) return null;
  const href = "/products/" + handle;
  return (
    <div className="quick-view" role="dialog" aria-modal="true" aria-label="Quick view">
      <div className="quick-view__popup">
        <button className="quick-view__close" aria-label="Close" onClick={() => setHandle(null)}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.9997 10.5865L16.9495 5.63672L18.3637 7.05093L13.4139 12.0007L18.3637 16.9504L16.9495 18.3646L11.9997 13.4149L7.04996 18.3646L5.63574 16.9504L10.5855 12.0007L5.63574 7.05093L7.04996 5.63672L11.9997 10.5865Z" /></svg>
        </button>
        <div className="quick-view__inner">
          {!data ? <div className="quick-view__loading" aria-live="polite">Loading…</div> : (
            <div className="quick-view__main">
              <div className="quick-view__media">
                <Link href={href}>{data.img.map((src, i) => <img key={i} src={src} alt={i === 0 ? data.t : ""} loading={i < 2 ? "eager" : "lazy"} />)}</Link>
              </div>
              <div className="quick-view__info">
                <h5 className="quick-view__title"><Link href={href}>{data.t}</Link></h5>
                {data.cat && <p className="quick-view__cat">{data.cat}</p>}
                <p className="quick-view__label">Description</p>
                <div className="quick-view__desc rte" dangerouslySetInnerHTML={{ __html: data.desc || "" }} />
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="quick-view__overlay" onClick={() => setHandle(null)} />
    </div>
  );
}
