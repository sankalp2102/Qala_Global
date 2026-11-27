import Link from "next/link";

export default function CollectionCard({ c }) {
  return (
    <Link href={"/collections/" + c.handle} className="card-collection">
      <div className="card-collection__media"><img className="lazy-img" src={c.img} alt={c.title} loading="lazy" /></div>
      <div className="card-collection__content">
        <h3 className="card-collection__title">{c.title}</h3>
        {c.by && <p className="brand-name">by {c.by}</p>}
        <span className="link card-collection__link">Explore</span>
      </div>
    </Link>
  );
}
