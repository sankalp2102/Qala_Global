import { index, collectionsRaw } from "@/lib/data";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.qala.global";

export default function sitemap() {
  const now = new Date();
  const pages = ["", "/pages/shop", "/pages/about-qala", "/pages/contact", "/pages/faqs", "/pages/sell-on-qala",
    "/pages/buyer-terms-policy", "/pages/terms-conditions", "/pages/shipping-policy", "/pages/return-refunds-policy"];
  return [
    ...pages.map((p) => ({ url: SITE + p, lastModified: now })),
    ...collectionsRaw().filter((c) => c[0] !== "all").map((c) => ({ url: `${SITE}/collections/${c[0]}`, lastModified: now })),
    ...index().map((p) => ({ url: `${SITE}/products/${p.h}`, lastModified: now })),
  ];
}
