"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import MiniSearch from "minisearch";
import { product, coll } from "@/lib/media";
import { CloseIcon, SearchIcon } from "./Icons";

let cached = null;
async function getIndex() {
  if (cached) return cached;
  const j = await fetch("/search-index.json").then((r) => r.json());
  const docs = [
    ...j.c.map(([h, t, img]) => ({ id: "c:" + h, kind: "c", h, t, v: "", img })),
    ...j.p.map(([h, t, v, cat, img]) => ({ id: "p:" + h, kind: "p", h, t, v, cat, img })),
  ];
  const ms = new MiniSearch({ fields: ["t", "v", "cat"], storeFields: ["kind", "h", "t", "v", "img"], searchOptions: { prefix: true, fuzzy: 0.15, boost: { t: 2 } } });
  ms.addAll(docs);
  cached = ms;
  return ms;
}

export default function SearchOverlay({ onClose }) {
  const [q, setQ] = useState("");
  const [ms, setMs] = useState(null);
  const input = useRef(null);
  useEffect(() => { input.current && input.current.focus(); getIndex().then(setMs); }, []);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const results = useMemo(() => (ms && q.trim().length > 1 ? ms.search(q.trim()).slice(0, 24) : []), [ms, q]);
  const colls = results.filter((r) => r.kind === "c").slice(0, 4);
  const prods = results.filter((r) => r.kind === "p").slice(0, 8);

  return (
    <div className="search" role="dialog" aria-label="Search">
      <div className="search__overlay" onClick={onClose} />
      <div className="search__panel">
        <form action="/search" className="search__form" onSubmit={() => onClose()}>
          <SearchIcon />
          <input ref={input} name="q" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Spring Summer, Vacation Wear, Handwoven..." />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search"><CloseIcon /></button>
        </form>
        {q.trim().length > 1 && (
          <div className="search__results">
            {colls.length > 0 && (
              <div className="search__col">
                <p className="search__label">Collections</p>
                <ul>{colls.map((r) => <li key={r.id}><Link href={"/collections/" + r.h} onClick={onClose}><img src={coll(r.img, 160)} alt="" /><span>{r.t}</span></Link></li>)}</ul>
              </div>
            )}
            {prods.length > 0 && (
              <div className="search__col">
                <p className="search__label">Products</p>
                <ul>{prods.map((r) => <li key={r.id}><Link href={"/products/" + r.h} onClick={onClose}><img src={product(r.img, r.h, 160)} alt="" /><span>{r.t}<small>{r.v}</small></span></Link></li>)}</ul>
              </div>
            )}
            {ms && !results.length && <p className="search__none">No results for “{q}”.</p>}
            {results.length > 0 && <Link className="search__all" href={"/search?q=" + encodeURIComponent(q)} onClick={onClose}>View all results</Link>}
          </div>
        )}
      </div>
    </div>
  );
}
