"use client";
import Link from "next/link";
import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { file } from "@/lib/media";
import { SmallArrow } from "./SliderArrows";

// Live site: Swiper, autoplay 3s, speed 300ms, 3 per view with 40px gap (1 per view on phones),
// round arrows over the left/right edges, dots underneath.
export default function DesignersCarousel({ cards }) {
  const [swiper, setSwiper] = useState(null);
  const [edge, setEdge] = useState({ begin: true, end: false });
  const sync = (s) => setEdge({ begin: s.isBeginning, end: s.isEnd });
  return (
    <div className="section-carousel">
      <Swiper
        modules={[Autoplay, Pagination]}
        onSwiper={(s) => { setSwiper(s); sync(s); }}
        onSlideChange={sync} onResize={sync}
        speed={300} autoplay={{ delay: 3000 }}
        slidesPerView={1} spaceBetween={20}
        breakpoints={{ 750: { slidesPerView: 3, spaceBetween: 40 } }}
        pagination={{ clickable: true }}
      >
        {cards.map((c) => (
          <SwiperSlide key={c.href}>
            <Link href={c.href} className="designer-card">
              <img className="lazy-img" src={file(c.img, 1000)} alt={c.title} loading="lazy" />
              <h3>{c.title}</h3>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="carousel-arrows">
        <button className={"carousel-arrow carousel-arrow--prev" + (edge.begin ? " is-disabled" : "")} aria-label="Previous" onClick={() => swiper && swiper.slidePrev()}><SmallArrow dir="left" /></button>
        <button className={"carousel-arrow carousel-arrow--next" + (edge.end ? " is-disabled" : "")} aria-label="Next" onClick={() => swiper && swiper.slideNext()}><SmallArrow /></button>
      </div>
    </div>
  );
}
