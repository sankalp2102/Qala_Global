// Renders one of the section icons stored in data/icons.json (inline SVG).
import icons from "@/data/icons.json";
export default function SectionIcon({ set, i }) {
  const svg = (icons[set] || [])[i];
  return svg ? <span className="source-icon__svg" dangerouslySetInnerHTML={{ __html: svg }} /> : null;
}
