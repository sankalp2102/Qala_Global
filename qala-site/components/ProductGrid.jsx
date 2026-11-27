"use client";
import { useState } from "react";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products, count }) {
  const [cols, setCols] = useState(3);
  return (
    <>
      <div className="container js-fade">
        <div className="collection-facets">
          <p className="collection-count">{count} product{count === 1 ? "" : "s"}</p>
          <div className="view-toggle" role="group" aria-label="Grid view">
            {[3, 4].map((n) => (
              <button key={n} data-cols={n} className={cols === n ? "is-active" : ""} aria-label={n + " columns"} onClick={() => setCols(n)}>
                {Array.from({ length: n }, (_, i) => <span key={i} />)}
              </button>
            ))}
          </div>
        </div>
        <div className="product-grid" style={{ "--cols": cols }}>
          {products.map((p, i) => <ProductCard key={p.h} p={p} priority={i < 6} />)}
        </div>
      </div>
    </>
  );
}
