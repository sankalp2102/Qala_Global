"use client";
import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import CollectionCard from "./CollectionCard";
import { LongArrow } from "./SliderArrows";

// Live "Featured Brands" / "Editor's Recommendations": 3 per view with 2px gaps; on phones cards are 83% wide.
export default function FeaturedSlider({ cards }) {
  const [swiper, setSwiper] = useState(null);
  const [edge, setEdge] = useState({ begin: true, end: true, locked: true });
  const sync = (s) => setEdge({ begin: s.isBeginning, end: s.isEnd, locked: s.isLocked });
  return (
    <div className="card-slider">
      <Swiper onSwiper={(s) => { setSwiper(s); sync(s); }} onSlideChange={sync} onResize={sync} onLock={sync} onUnlock={sync}
        slidesPerView="auto" spaceBetween={2} resistanceRatio={0.72}
        breakpoints={{ 750: { slidesPerView: 3, spaceBetween: 2 } }}>
        {cards.map((c) => <SwiperSlide key={c.handle} className="card-slider__slide"><CollectionCard c={c} /></SwiperSlide>)}
      </Swiper>
      {!edge.locked && (
        <div className="slider-buttons">
          <button className="slider-button" aria-label="Previous" disabled={edge.begin} onClick={() => swiper && swiper.slidePrev()}><LongArrow dir="left" /></button>
          <button className="slider-button" aria-label="Next" disabled={edge.end} onClick={() => swiper && swiper.slideNext()}><LongArrow /></button>
        </div>
      )}
    </div>
  );
}
