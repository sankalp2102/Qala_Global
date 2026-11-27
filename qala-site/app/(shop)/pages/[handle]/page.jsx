import { notFound } from "next/navigation";
import PageBlocks from "@/components/PageBlocks";
import { staticPage } from "@/lib/staticPages";

export async function generateMetadata(props) {
  const params = await props.params;
  const p = staticPage(params.handle);
  return { title: p ? p.title : "Page" };
}

export default async function StaticPage(props) {
  const params = await props.params;
  const p = staticPage(params.handle);
  if (!p) notFound();
  return <div className={"page-" + params.handle}><PageBlocks blocks={p.blocks} /></div>;
}
