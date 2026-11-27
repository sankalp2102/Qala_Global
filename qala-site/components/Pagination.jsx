import Link from "next/link";

function pages(cur, total) {
  const out = new Set([1, 2, 3, total, cur - 1, cur, cur + 1]);
  const list = [...out].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const res = []; let prev = 0;
  for (const n of list) { if (n - prev > 1) res.push("…"); res.push(n); prev = n; }
  return res;
}

export default function Pagination({ base, page, total }) {
  if (total <= 1) return null;
  const href = (n) => (n === 1 ? base : `${base}${base.includes("?") ? "&" : "?"}page=${n}`);
  return (
    <nav className="pagination container" aria-label="Pagination">
      <ul>
        {page > 1 && <li><Link href={href(page - 1)} aria-label="Previous">‹</Link></li>}
        {pages(page, total).map((n, i) => (
          <li key={i}>{n === "…" ? <span>…</span> : n === page ? <span className="current" aria-current="page">{n}</span> : <Link href={href(n)}>{n}</Link>}</li>
        ))}
        {page < total && <li><Link href={href(page + 1)} aria-label="Next">›</Link></li>}
      </ul>
    </nav>
  );
}
