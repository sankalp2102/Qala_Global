import { notFound } from "next/navigation";
import { PER_PAGE, collectionProducts, collectionKind, collectionsMap, pageFor, brandOf } from "@/lib/data";
import ProductGrid from "@/components/ProductGrid";
import Pagination from "@/components/Pagination";
import { Banner, Seo, UspStrip, Heading, CollectionCards, PressStrip, DualTiles, Featured } from "@/components/CollectionSections";

export async function generateMetadata(props) {
  const params = await props.params;
  const c = collectionsMap()[params.handle];
  return { title: c ? c.title : "Collection" };
}

export default async function CollectionPage(props) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { handle } = params;
  const c = collectionsMap()[handle];
  if (!c || handle === "all") notFound();
  const kind = collectionKind(handle);
  const page = pageFor(handle) || {};
  const isBA = handle.startsWith("ba");
  const showGrid = kind === "sub" || kind === "category" || isBA;
  let products = [], total = 0, cur = 1, pagesTotal = 1, slice = [];
  if (showGrid) {
    products = collectionProducts(handle);
    total = products.length;
    pagesTotal = Math.max(1, Math.ceil(total / PER_PAGE));
    cur = Math.min(Math.max(parseInt(searchParams?.page || "1", 10) || 1, 1), pagesTotal);
    slice = products.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);
  }
  const base = "/collections/" + handle;
  const isBrandLike = kind === "brand" || isBA;

  return (
    <div className={"collection collection--" + kind}>
      {kind === "category" && !page.banner && null}
      {page.banner && <Banner banner={page.banner} plain={kind === "sub" || kind === "parent"} />}
      {isBrandLike && <Seo text={page.seoText} />}
      {isBrandLike && <UspStrip tags={page.uspTags} />}
      {isBrandLike && showGrid && null}
      {kind === "brand" && <Heading text={page.hd} />}
      {kind === "brand" && <CollectionCards handles={page.subs} byFallback={c.title} />}
      {showGrid && (
        <>
          <ProductGrid products={slice} count={total} />
          {total === 0 && <p className="empty-note">No products found in this collection.</p>}
          <Pagination base={base} page={cur} total={pagesTotal} />
        </>
      )}
      {isBA && <PressStrip logos={page.pressLogos} />}
      {isBA && <Heading text={page.hd} />}
      {isBA && <CollectionCards handles={page.subs} byFallback={c.title} />}
      {kind === "brand" && <PressStrip logos={page.pressLogos} />}
      {kind === "parent" && <Featured title={page.feat && page.feat[0]} handles={page.feat && page.feat[1]} />}
      {kind === "parent" && <Heading text={page.hd} />}
      {kind === "parent" && <CollectionCards handles={page.subs} />}
      {page.tileRows && <DualTiles rows={page.tileRows} />}
      {kind === "sub" && page.feat && <Featured title={page.feat[0]} handles={page.feat[1]} byFallback={brandOf(handle)} />}
    </div>
  );
}
