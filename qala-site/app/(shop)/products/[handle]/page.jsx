import { notFound } from "next/navigation";
import Link from "next/link";
import { productDetail, collectionProducts, pageFor, collectionsMap } from "@/lib/data";
import { product as productImg } from "@/lib/media";
import ProductGallery from "@/components/ProductGallery";
import ProductInfo from "@/components/ProductInfo";
import ProductCard from "@/components/ProductCard";
import ProductSlider from "@/components/ProductSlider";
import { CollectionCards } from "@/components/CollectionSections";

export async function generateMetadata(props) {
  const params = await props.params;
  const d = productDetail(params.handle);
  if (!d) return { title: "Product not found" };
  const text = (d.desc || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  return {
    title: d.t,
    description: text || undefined,
    openGraph: { title: d.t, description: text || undefined, images: d.img[0] ? [productImg(d.img[0], d.h, 1200)] : [] },
  };
}

export default async function ProductPage(props) {
  const params = await props.params;
  const d = productDetail(params.handle);
  if (!d) notFound();
  const firstColl = d.co && d.co[0];
  const related = (firstColl ? collectionProducts(firstColl) : collectionProducts(d.b)).filter((p) => p.h !== d.h).slice(0, 8);
  const brandPage = pageFor(d.b);
  const moreColls = brandPage && brandPage.subs ? brandPage.subs.filter((h) => collectionsMap()[h]).slice(0, 4) : [];
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: d.t, brand: { "@type": "Brand", name: d.v },
    image: d.img.slice(0, 4).map((i) => productImg(i, d.h, 1200)),
  };

  return (
    <>
      <div className="product">
        <ProductGallery handle={d.h} images={d.img} alts={d.alt} title={d.t} />
        <ProductInfo d={d} />
      </div>
      {related.length > 0 && (
        <section className="recs js-fade">
          <div className="container">
            <div className="section-heading"><h2 className="h2">More from this collection</h2></div>
            <ProductSlider>{related.map((p) => <ProductCard key={p.h} p={p} />)}</ProductSlider>
          </div>
        </section>
      )}
      {moreColls.length > 0 && (
        <section className="recs">
          <div className="container"><div className="section-heading"><h2 className="h2">More Collections From {d.v}</h2></div></div>
          <CollectionCards handles={moreColls} byFallback={d.v} fade={false} />
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
