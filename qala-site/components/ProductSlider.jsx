"use client";
import { Children, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { LongArrow } from "./SliderArrows";

// Live "More from this collection": 4 per view (3 on tablets) with 8px gaps, long arrows at the sides;
// on phones the cards peek (83% wide) and you swipe.
export default function ProductSlider({ children }) {
  const [swiper, setSwiper] = useState(null);
  const [edge, setEdge] = useState({ begin: true, end: false, locked: false });
  const sync = (s) => setEdge({ begin: s.isBeginning, end: s.isEnd, locked: s.isLocked });
  return (
    <div className="card-product-slider">
      <Swiper onSwiper={(s) => { setSwiper(s); sync(s); }} onSlideChange={sync} onResize={sync} onLock={sync} onUnlock={sync}
        slidesPerView="auto" spaceBetween={8}
        breakpoints={{ 750: { slidesPerView: 3, spaceBetween: 8 }, 1100: { slidesPerView: 4, spaceBetween: 8 } }}>
        {Children.toArray(children).map((ch, i) => <SwiperSlide key={i} className="card-product-slider__slide">{ch}</SwiperSlide>)}
      </Swiper>
      {!edge.locked && (
        <div className="card-product-slider__buttons">
          <button className="slider-button slider-button--prev" aria-label="Previous" disabled={edge.begin} onClick={() => swiper && swiper.slidePrev()}><LongArrow dir="left" /></button>
          <button className="slider-button slider-button--next" aria-label="Next" disabled={edge.end} onClick={() => swiper && swiper.slideNext()}><LongArrow /></button>
        </div>
      )}
    </div>
  );
}
