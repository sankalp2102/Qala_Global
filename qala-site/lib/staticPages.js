// Content for the simple pages. Blocks use the same format that scripts/scrape_live.mjs writes
// to data/static_pages.json, so both sources render through components/PageBlocks.jsx.
import { readData } from "./data";

const MAIL = (a) => `<a href="mailto:${a}"><strong>${a}</strong></a>`;

const BUILT_IN = {
  "about-qala": {
    title: "About Qala",
    blocks: [
      { t: "hero", title: "About Us", center: true },
      { t: "rte", center: true, html:
        "<p>Qala is a fashion-tech platform showcasing emerging contemporary designers who are changing the narrative of how India dresses the world.</p>" +
        "<p>Rooted in the spirit of reclaiming ancestral craft practices, Qala builds on the subcontinent’s centuries-old legacy as a global textile hub; now extending that influence to design itself. This platform becomes a portal: harnessing technology to enable smarter logistics, transparent sourcing and traceability, while advancing Indian designers set to become the next generation of global luxury fashion houses.</p>" },
    ],
  },
  contact: {
    title: "Contact Us",
    blocks: [
      { t: "hero", title: "Contact Us", center: true },
      { t: "rte", center: true, html: `<p>For general enquiries:<br>${MAIL("business@qala.global")}<br><br>For buyer enquiries:<br>${MAIL("arush@qala.global")}</p>` },
      { t: "cards", items: [
        "<p><strong>Head office:</strong><br>1473, Sector - 2, HSR Layout, Bengaluru, India</p>",
        "<p><strong>Sales office A:</strong></p><p>1824 Robbins Street, Santa Barbara, US</p>",
        "<p><strong>Sales office B:</strong><br>F31, 34 Stainsby Road, London, UK</p>",
      ] },
    ],
  },
  "sell-on-qala": {
    title: "Sell with Qala",
    blocks: [
      { t: "hero", title: "Sell with Qala", center: true },
      { t: "rte", center: true, html: `<p>To onboard your brand with Qala, write to us at ${MAIL("business@qala.global")}.</p>` },
    ],
  },
  "request-access-form": {
    title: "Request Access",
    blocks: [
      { t: "hero", title: "Request Access", center: true },
      { t: "rte", center: true, html: `<p>To request access, write to our buyer team at ${MAIL("arush@qala.global")}.</p>` },
    ],
  },
};

export function staticPage(handle) {
  if (BUILT_IN[handle]) return BUILT_IN[handle];
  const all = readData("static_pages.json", {});
  return all[handle] || null;
}
