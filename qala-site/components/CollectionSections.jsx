import Link from "next/link";
import { file, coll, video } from "@/lib/media";
import { collectionsMap, brandOf } from "@/lib/data";
import FeaturedSlider from "./FeaturedSlider";
import CollectionCard from "./CollectionCard";

export function Banner({ banner, plain }) {
  if (!banner) return null;
  const [d, m] = banner.img;
  return (
    <section className={"banner js-fade" + (plain ? " banner--plain" : "")}>
      <img className="banner__img banner__img--d" src={file(d, 2400)} alt="" />
      <img className="banner__img banner__img--m" src={file(m || d, 1200)} alt="" />
      {(banner.title || banner.sub || banner.buttons.length > 0) && (
        <div className="banner__content">
          {banner.title && <h2 className="banner__title">{banner.title}</h2>}
          {banner.sub && <p className="banner__sub">{banner.sub}</p>}
          {banner.buttons.length > 0 && !plain && banner.buttons.map(([t, h], i) => (
            <a key={i} className="banner__ig" href={h} target="_blank" rel="noopener noreferrer" aria-label={t}><span className="visually-hidden">{t}</span></a>
          ))}
          {banner.buttons.length > 0 && plain && (
            <div className="banner__buttons">
              {banner.buttons.map(([t, h], i) => (
                <a key={i} className="button button--outlined-inverse" href={h} target="_blank" rel="noopener noreferrer">{t}</a>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function Seo({ text }) { return text ? <div className="seo js-fade"><p>{text}</p></div> : null; }

export function UspStrip({ tags }) {
  if (!tags || !tags.length) return null;
  return (
    <div className="usp-strip js-fade">
      <div className="usp-strip__track">
        {tags.map(([img, label], i) => (
          <div className="usp-tag" key={i}><img src={file(img, 300)} alt="" /><span className="usp-label">{label}</span></div>
        ))}
      </div>
    </div>
  );
}

export function Heading({ text }) { return text ? <h2 className="coll-heading js-fade">{text}</h2> : null; }

function cardData(handles, byFallback) {
  const map = collectionsMap();
  return (handles || []).map((h) => map[h]).filter(Boolean).map((c) => ({
    handle: c.handle, title: c.title, img: coll(c.image, 900), by: brandOf(c.handle) || byFallback || "",
  }));
}

export function CollectionCards({ handles, byFallback, fade = true }) {
  const cards = cardData(handles, byFallback);
  if (!cards.length) return null;
  return (
    <div className={"container" + (fade ? " js-fade" : "")}>
      <div className="list-collections">
        {cards.map((c) => <CollectionCard c={c} key={c.handle} />)}
      </div>
    </div>
  );
}

export function PressStrip({ logos }) {
  if (!logos || !logos.length) return null;
  // Live: each half of the marquee holds ~30 logos (234px apart) and scrolls one half in 90s (180s on phones).
  const reps = Math.max(1, Math.ceil(30 / logos.length));
  const half = Array.from({ length: reps }, () => logos).flat();
  const seconds = Math.round((half.length * 234) / 77.8);
  return (
    <section className="press js-fade" style={{ "--marquee-duration": seconds + "s" }}>
      <div className="press__marquee">
        {[0, 1].map((k) => (
          <div className="press__content" key={k} aria-hidden={k === 1}>
            {half.map(([img, label], i) => (
              <div className="press__item" key={i}><img src={file(img, 400)} alt={k === 0 && i < logos.length ? label : ""} /></div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function Tile({ t, align }) {
  const hasMedia = t.images.length > 0 || t.videos.length > 0;
  if (hasMedia && !t.heading && !t.text) {
    const poster = t.images[0];
    return (
      <div className={"dual__tile dual__tile--media" + (t.videos.length ? " is-video" : "")}>
        {t.videos.length > 0
          ? <video src={video(t.videos[0]) + "#t=0.1"} autoPlay muted loop playsInline preload="metadata" />
          : <picture>
              {t.images[1] && <source media="(max-width: 749px)" srcSet={file(t.images[1], 1000)} />}
              <img className="lazy-img" src={file(t.images[0], 1600)} alt="" loading="lazy" />
            </picture>}
      </div>
    );
  }
  return (
    <div className="dual__tile">
      <div className={"dual__content" + (align === "right" ? " dual__text-right" : "")}>
        {t.heading && <h2 className="dual__title">{t.heading}</h2>}
        {t.text && <p className="dual__text">{t.text}</p>}
        {t.buttons.map(([label, href], i) => {
          const internal = href.replace(/^https?:\/\/(www\.)?qala\.global/, "");
          return <Link key={i} className="button dual__btn" href={internal || "/"}>{label}</Link>;
        })}
      </div>
    </div>
  );
}

export function DualTiles({ rows }) {
  return rows.map((r, i) => (
    <section className={`dual js-fade dual--${r.split || "50-50"}`} key={i} style={{ marginTop: 0 }}>
      {r.tiles.map((t, j) => <Tile key={j} t={t} align={j === 1 && r.reverse === false ? "right" : "left"} />)}
    </section>
  ));
}

export function Featured({ title, handles, byFallback }) {
  const cards = cardData(handles, byFallback);
  if (!cards.length) return null;
  return (
    <section className="featured-collection js-fade">
      <div className="container">
        <div className="section-heading"><h2 className="h2">{title}</h2></div>
        <FeaturedSlider cards={cards} />
      </div>
    </section>
  );
}
