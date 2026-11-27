import { index, PER_PAGE, collectionsRaw } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";
import Link from "next/link";

export const metadata = { title: "Search" };

export default async function SearchPage(props) {
  const searchParams = await props.searchParams;
  const q = (searchParams?.q || "").trim();
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = terms.length
    ? index().filter((p) => { const hay = (p.t + " " + p.v + " " + p.c.join(" ")).toLowerCase(); return terms.every((t) => hay.includes(t)); })
    : [];
  const pagesTotal = Math.max(1, Math.ceil(hits.length / PER_PAGE));
  const cur = Math.min(Math.max(parseInt(searchParams?.page || "1", 10) || 1, 1), pagesTotal);
  const slice = hits.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);
  const colls = terms.length ? collectionsRaw().filter((c) => c[3] && terms.every((t) => c[1].toLowerCase().includes(t))).slice(0, 6) : [];
  return (
    <div className="container" style={{ paddingTop: 40 }}>
      <div className="collection-facets"><p className="collection-count">{q ? `${hits.length} results for “${q}”` : "Search"}</p></div>
      {colls.length > 0 && <p style={{ margin: "0 0 20px", fontSize: 14 }}>Collections: {colls.map((c, i) => <span key={c[0]}>{i ? ", " : ""}<Link href={"/collections/" + c[0]} style={{ textDecoration: "underline" }}>{c[1]}</Link></span>)}</p>}
      <div className="product-grid" style={{ "--cols": 3 }}>{slice.map((p) => <ProductCard key={p.h} p={p} />)}</div>
      {q && hits.length === 0 && <p className="empty-note">No results found.</p>}
      <Pagination base={"/search?q=" + encodeURIComponent(q)} page={cur} total={pagesTotal} />
    </div>
  );
}
