// Main navigation (taken from the live site's menu).
export const MEGA = [
  { title: "By Category", links: [
    ["Dresses", "/collections/dresses"], ["Outerwear", "/collections/outerwear"], ["Tops", "/collections/tops"],
    ["Bottoms", "/collections/bottoms"], ["Swimwear", "/collections/swimwear"], ["Coverups", "/collections/coverups"],
    ["Jumpsuits", "/collections/jumpsuits"], ["Scarves & Accessories", "/collections/scarves"], ["Menswear", "/collections/menswear"] ] },
  { title: "By Season", links: [
    ["Spring Summer", "/collections/spring_summer"], ["Resort Cruise", "/collections/resort_cruise"],
    ["Trans Seasonal", "/collections/trans_seasonal"], ["Fall Winter", "/collections/fall_winter"] ] },
  { title: "By Technique", links: [
    ["Handwoven", "/collections/handwoven"], ["Embroidery", "/collections/embroidery"], ["Applique", "/collections/applique"],
    ["Patchwork", "/collections/patchwork"], ["Handblock printing", "/collections/handblock"], ["Repurposed", "/collections/repurposed"] ] },
  { title: "By Occasion", links: [
    ["Vacation Wear", "/collections/vacation_wear"], ["Evening Wear", "/collections/evening_wear"], ["Casual Wear", "/collections/casual_wear"] ] },
  { title: "By Style", links: [
    ["Streetwear", "/collections/street_wear"], ["Minimalist", "/collections/minimalist"],
    ["Floral Reverie", "/collections/floral_reverie"], ["Monochrome", "/collections/monochrome"] ] },
];
// column layout in the dropdown: [col1: category+season] [col2: technique+occasion] [col3: style + explore]
export const MEGA_COLS = [[0, 1], [2, 3], [4]];
export const MEGA_TILES = [
  { label: "MENSWEAR", href: "/collections/menswear", img: "Q_Parent_Menswear-M.png" },
  { label: "Brand Assembly Showcase", href: "/collections/brand_assembly_showcase", img: "Q_Parent_Brand_Assembly-2-M.png" },
];
export const FOOTER_CONTACT = [
  ["Our Story", "/pages/about-qala"], ["Contact Us", "/pages/contact"],
  ["Request for Access", "/pages/request-access-form"], ["Sell with Qala", "/pages/sell-on-qala"],
];
export const FOOTER_INFO = [
  ["FAQs", "/pages/faqs"], ["Privacy Policy", "/pages/buyer-terms-policy"], ["Terms & Conditions", "/pages/terms-conditions"],
  ["Shipping Policy", "/pages/shipping-policy"], ["Return & Refunds", "/pages/return-refunds-policy"],
];
