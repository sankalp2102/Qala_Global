"use client";
import Link from "next/link";
import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import "swiper/css/effect-fade";
import { LongArrow } from "./SliderArrows";

const internal = (h) => (h || "/").replace(/^https?:\/\/(www\.)?qala\.global/, "") || "/";

// Live "hero banner" on the Showroom page: media 70% / text 30%, slides cross-fade every 12s,
// the text rises into place as each slide becomes active.
export default function HeroSlider({ slides }) {
  const [swiper, setSwiper] = useState(null);
  return (
    <section className="hero-slider">
      <Swiper modules={[Autoplay, EffectFade]} effect="fade" fadeEffect={{ crossFade: true }} speed={600}
        autoplay={{ delay: 12000, disableOnInteraction: false }} rewind onSwiper={setSwiper}>
        {slides.map((s, i) => (
          <SwiperSlide key={i}>
            <div className="hero-slider__inner">
              <div className="hero-slider__media">
                {s.video
                  ? <video src={s.video + "#t=0.1"} poster={s.poster || undefined} autoPlay muted loop playsInline preload="metadata" />
                  : s.img && (
                    <picture>
                      {s.imgM && <source media="(max-width: 749px)" srcSet={s.imgM} />}
                      <img src={s.img} alt="" loading={i ? "lazy" : "eager"} />
                    </picture>
                  )}
              </div>
              <div className="hero-slider__content">
                {s.h && <h3 className="hero-slider__title">{s.h}</h3>}
                {s.p && <div className="hero-slider__text"><p>{s.p}</p></div>}
                {(s.b || []).map(([label, href], j) => <Link key={j} href={internal(href)} className="button button--outline">{label}</Link>)}
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      {slides.length > 1 && (
        <div className="hero-slider__nav">
          <button className="slider-button" aria-label="Previous" onClick={() => swiper && swiper.slidePrev()}><LongArrow dir="left" /></button>
          <button className="slider-button" aria-label="Next" onClick={() => swiper && swiper.slideNext()}><LongArrow /></button>
        </div>
      )}
    </section>
  );
}
