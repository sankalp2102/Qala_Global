import Link from "next/link";
import { file, video } from "@/lib/media";
import FaqAccordion from "./FaqAccordion";
import HeroSlider from "./HeroSlider";

const internal = (h) => (h || "/").replace(/^https?:\/\/(www\.)?qala\.global/, "") || "/";

function TileMedia({ t }) {
  if (t.v && t.v.length) return <video src={video(t.v[0]) + "#t=0.1"} autoPlay muted loop playsInline preload="metadata" />;
  if (t.i && t.i.length) {
    const [d, m] = t.i;
    return (
      <picture>
        {m && <source media="(max-width: 749px)" srcSet={file(m, 1000)} />}
        <img src={file(d, 1600)} alt="" loading="lazy" />
      </picture>
    );
  }
  return null;
}

function Tile({ t, textOnly }) {
  const hasMedia = (t.v && t.v.length) || (t.i && t.i.length);
  return (
    <div className={"pg-tile" + (hasMedia ? " pg-tile--media" : "") + (textOnly ? " pg-tile--plain" : "")}>
      {hasMedia && <div className="pg-tile__media"><TileMedia t={t} /></div>}
      {(t.h || t.p || (t.b && t.b.length > 0)) && (
        <div className="pg-tile__content">
          {t.h && <h2 className="pg-tile__title">{t.h}</h2>}
          {t.p && <p className="pg-tile__text">{t.p}</p>}
          {(t.b || []).map(([label, href], i) => (
            <Link key={i} href={internal(href)} className={"button button--outlined-inverse" + (textOnly ? " button--text" : "")}>{label}</Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PageBlocks({ blocks }) {
  // consecutive accordion blocks are merged into one searchable FAQ
  const out = []; let faq = null;
  blocks.forEach((b, i) => {
    if (b.t === "acc") {
      if (!faq) { faq = { t: "faq", groups: [], i }; out.push(faq); }
      faq.groups.push({ title: b.title, items: b.items });
    } else { out.push({ ...b, i }); }
  });
  return (
    <div className="blocks">
      {out.map((b, idx) => <div key={b.i} className={idx ? "js-fade" : undefined}>{(() => {
        switch (b.t) {
          case "hero":
            return (
              <header className={"pg-hero" + (b.center ? " pg-hero--center" : "")} key={b.i}>
                <div className="container container--small">
                  <h1>{b.title}</h1>
                  {b.sub && <p>{b.sub}</p>}
                </div>
              </header>
            );
          case "rte":
            return <div className={"container container--small pg-rte" + (b.center ? " pg-rte--center" : "")} key={b.i}><div className="rte" dangerouslySetInnerHTML={{ __html: b.html }} /></div>;
          case "faq":
            return <div className="container container--narrow" key={b.i}><FaqAccordion groups={b.groups} /></div>;
          case "cards":
            return (
              <section className="pg-cards" key={b.i}>
                <div className="container"><div className="pg-cards__row">{b.items.map((h, j) => <div className="pg-card" key={j} dangerouslySetInnerHTML={{ __html: h }} />)}</div></div>
              </section>
            );
          case "imgs":
            return (
              <div className={"container pg-imgs pg-imgs--" + Math.min(b.imgs.length, 3)} key={b.i}>
                {b.imgs.map((im, j) => <img key={j} src={file(im, 1400)} alt="" loading="lazy" />)}
              </div>
            );
          case "craft":
            return <section className={"pg-craft pg-craft--" + (b.b || "A")} key={b.i}><div dangerouslySetInnerHTML={{ __html: b.html }} /></section>;
          case "tiles": {
            const textOnly = b.tiles.every((t) => t.b && t.b.length && /^(View)$/i.test(t.b[0][0]));
            return (
              <section className={"pg-tiles pg-tiles--" + (b.split || "50-50") + (b.wide ? " pg-tiles--wide" + (idx === 0 ? " pg-tiles--full" : "") : "")} key={b.i}>
                {b.tiles.map((t, j) => <Tile key={j} t={t} textOnly={textOnly} />)}
              </section>
            );
          }
          case "slider": {
            const slides = (b.slides || []).map((s) => ({
              h: s.h, p: s.p, b: s.b,
              video: s.v && s.v.length ? video(s.v[0]) : "",
              poster: s.po && s.po.length ? file(s.po[0], 1600) : "",
              img: s.i && s.i.length ? file(s.i[0], 1800) : "",
              imgM: s.i && s.i[1] && s.i[1] !== s.i[0] ? file(s.i[1], 1000) : "",
            }));
            return slides.length ? <HeroSlider slides={slides} key={b.i} /> : null;
          }
          default: return null;
        }
      })()}</div>)}
    </div>
  );
}
