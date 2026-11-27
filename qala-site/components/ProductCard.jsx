import Link from "next/link";
import { product } from "@/lib/media";
import QuickViewButton from "./QuickViewButton";

export default function ProductCard({ p, priority }) {
  const href = "/products/" + p.h;
  return (
    <div className="card-product">
      <div className="card-product__wrap">
        <Link href={href} className={"card-product__media" + (p.i[1] ? " has-hover" : "")} aria-label={p.t}>
          {p.i[0] && <img className="card-product__img lazy-img" src={product(p.i[0], p.h, 720)} alt={p.t} loading={priority ? "eager" : "lazy"} />}
          {p.i[1] && <img className="hover-img" src={product(p.i[1], p.h, 720)} alt="" loading="lazy" />}
        </Link>
        <QuickViewButton handle={p.h} />
      </div>
      <Link href={href}><h5 className="card-product__title">{p.t}</h5></Link>
    </div>
  );
}
