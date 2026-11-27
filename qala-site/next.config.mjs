import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  // Use this folder as the project root (stops the "multiple lockfiles" warning).
  turbopack: { root },
  outputFileTracingRoot: root,
  // Data files are read from disk at runtime, make sure Vercel ships them.
  outputFileTracingIncludes: {
    "/products/[handle]": ["./data/p/**/*", "./data/*.json"],
    "/collections/[handle]": ["./data/*.json"],
    "/pages/[handle]": ["./data/*.json"],
    "/api/quickview/[handle]": ["./data/p/**/*", "./data/*.json"],
  },
  async redirects() {
    return [
      { source: "/pages/about-us", destination: "/pages/about-qala", permanent: true },
    ];
  },
  async headers() {
    const edge = [{ key: "Cache-Control", value: "public, s-maxage=86400, stale-while-revalidate=604800" }];
    return [
      { source: "/collections/:handle", headers: edge },
      { source: "/products/:handle", headers: edge },
    ];
  },
};
export default nextConfig;
