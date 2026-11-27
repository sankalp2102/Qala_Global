const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.qala.global";
export default function robots() {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/search"] }], sitemap: SITE + "/sitemap.xml" };
}
