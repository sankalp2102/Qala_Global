import { productDetail } from "@/lib/data";
import { product } from "@/lib/media";

// Small public JSON used by the Quick view popup (only fields already shown on the live product page).
export async function GET(_req, { params }) {
  const { handle } = await params;
  const d = productDetail(handle);
  if (!d) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(
    { h: d.h, t: d.t, cat: d.cat || "", desc: d.desc || "", img: (d.img || []).slice(0, 8).map((i) => product(i, d.h, 900)) },
    { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } }
  );
}
