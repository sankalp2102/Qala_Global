"use client";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { file } from "@/lib/media";

// Live site: Flickity, centred cells (60% wide), wrap-around, autoplay 4s, pauses on hover, no dots.
export default function StoriesSlider({ stories }) {
  const slides = stories.length < 4 ? [...stories, ...stories] : stories; // loop needs spare slides
  return (
    <div className="stories-slider">
      <Swiper
        modules={[Autoplay]}
        loop centeredSlides slidesPerView="auto" spaceBetween={0} speed={900}
        autoplay={{ delay: 4000, pauseOnMouseEnter: true, disableOnInteraction: false }}
        grabCursor
      >
        {slides.map((s, i) => (
          <SwiperSlide key={i} className="stories-slide">
            <Link href={s.href} className="stories-slide__link" aria-label={s.title} />
            <img src={file(s.img, 1400)} alt="" />
            <div className="stories-slide__content">
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
