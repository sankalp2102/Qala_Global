import Link from "next/link";
import Header from "@/components/Header";
import HomeHero from "@/components/HomeHero";
import StoriesSlider from "@/components/StoriesSlider";
import DesignersCarousel from "@/components/DesignersCarousel";
import SectionIcon from "@/components/Icon";

const STORIES = [
  { img: "Saldon_Editorial_Cover_Image.jpg", title: "Padma Saldon’s mission to revive Nambu wool from Ladakh", text: "Through her brand 2112 Saldon, she reinterprets the heritage of Nambu in contemporary design.", href: "/pages/home-editorials" },
  { img: "Ismail_Editorial_Cover_Image.jpg", title: "Ismail Khatri: Taking the generational craft of Ajrakh forward", text: "On his journey and challenges, to now the future of Ajrakh.", href: "/pages/home-editorials-2" },
];
const HOW = [
  ["1. Discover Luxury Brands", "Explore a selection of contemporary Indian designers and their craft led collections"],
  ["2. Find the best fit", "Select clothes that speak to your store’s ethos and clientele"],
  ["3. Refine & Enquire", "Share your Curations and Enquire to receive more information on pricing and linesheets"],
  ["4. Source with ease", "From enquiry to the order, receive direct to store delivery"],
];
const DESIGNERS = [
  { title: "Ka-Sha", img: "Q_HP_Brand_Ka_Sha.heic", href: "/collections/ka_sha" },
  { title: "Day & Age", img: "Q_HP_Brand_Day_Age.heic", href: "/collections/day_-_age" },
  { title: "2112 Saldon", img: "Q_HP_Brand_2112_Saldon.heic", href: "/collections/2112_saldon" },
  { title: "Ituvana", img: "Q_HP_Brand_Ituvana.heic", href: "/collections/ituvana" },
  { title: "Rafu'd", img: "Q_HP_Brand_Rafud.heic", href: "/collections/rafud" },
];
const SELL = [
  ["A Global Spotlight", "Position your brand within the global luxury industry"],
  ["Craft-led Narratives", "Share your textile and technique led mastery with global buyers"],
  ["Retail Expansion", "Unlock access to boutiques and multi-brand stores across USA and Europe"],
];

export const metadata = { title: { absolute: "Qala Global" } };

export default function Home() {
  return (
    <>
      <HomeHero />
      <Header />
      <main id="MainContent">
        <section className="home-section home-rich">
          <div className="container js-fade">
            <h2>Qala is a luxury fashion platform showcasing independent contemporary designers who are changing the narrative of how India dresses the world</h2>
            <p>For centuries, the subcontinent has been at the centre of the world’s textile trade but now we extend the legacy to design itself, while drawing upon our own ancient textile and craft knowledge systems. This platform becomes a portal: reclaiming ancestral practices and reimagining the future of Indian design</p>
          </div>
        </section>

        <section className="home-section stories">
          <div className="container"><div className="section-heading js-fade"><h2>On makers and making</h2></div></div>
          <StoriesSlider stories={STORIES} />
        </section>

        <section className="home-section source">
          <div className="container">
            <div className="section-heading js-fade">
              <h2>How it Works</h2>
              <Link className="button" href="/pages/shop">Explore Showroom</Link>
            </div>
            <div className="source-row">
              {HOW.map(([h, t], i) => (
                <div className="source-item js-fade" key={h}>
                  <div className="source-icon"><span className="source-num">0{i + 1}</span><SectionIcon set="how" i={i} /></div>
                  <div className="source-content"><p><strong>{h}</strong></p><p>{t}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="home-section designers">
          <div className="container">
            <div className="section-heading js-fade">
              <h2>Our Designers</h2>
              <p>Meet the independent designers and conscious brands that define Qala. Each collection is a reflection of heritage, craft, and innovation.</p>
              <Link className="button" href="/pages/shop">Explore Showroom</Link>
            </div>
            <div className="js-fade"><DesignersCarousel cards={DESIGNERS} /></div>
          </div>
        </section>

        <section className="home-section sell">
          <div className="container">
            <div className="section-heading js-fade">
              <h2>Sell Globally with Qala</h2>
              <Link className="button" href="/pages/sell-on-qala">Onboard with Qala</Link>
            </div>
            <div className="source-row">
              {SELL.map(([h, t], i) => (
                <div className="source-item js-fade" key={h}>
                  <div className="source-icon"><SectionIcon set="sell" i={i} /></div>
                  <div className="source-content"><p><strong>{h}</strong></p><p>{t}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
