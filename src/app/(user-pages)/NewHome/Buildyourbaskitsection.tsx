
"use client";

import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";



const images = [
  "/images/own-cta2.png",
  "/images/own-cta3.png",
];

export default function BuildYourBaskitSection() {
  return (
    <section className="relative w-full h-full overflow-hidden">
      {/* Custom Pagination Styling */}
      <style jsx global>{`
        .baskit-swiper .swiper-pagination {
          bottom: 40px !important;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          z-index: 20;
        }
        .baskit-swiper .swiper-pagination-bullet {
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.4);
          opacity: 1;
          transition: all 0.3s ease;
          cursor: pointer;
          margin: 0 !important;
        }
        .baskit-swiper .swiper-pagination-bullet-active {
          background: #ffffff;
          width: 10px;
        }
      `}</style>

      {/* Background Carousel */}
      <div className="absolute inset-0 z-0">
        <Swiper
          modules={[Autoplay, Pagination]}
          autoplay={{
            delay: 4000,
            disableOnInteraction: false,
          }}
          pagination={{
            clickable: true,
          }}
          loop={true}
          speed={1200}
          allowTouchMove={true}
          className="h-full w-full baskit-swiper"
        >
          {images.map((src, i) => (
            <SwiperSlide key={i}>
              <div className="relative h-full w-full">
                <Image
                  src={src}
                  alt={`Baskit ${i}`}
                  fill
                  priority={i === 0}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  className="object-cover object-center"
                  quality={90}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/20 z-1" />
      </div>



      {/* Content */}

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center px-6 py-28 text-center sm:px-10 sm:py-[150px] lg:px-20">

        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#25252566] p-3">

          <span className="text-[12px] leading-4 font-light uppercase tracking-widest text-white">

            🎁 FULLY CUSTOMIZABLE

          </span>

        </div>



        <h2 className="mb-5 max-w-[840px] text-4xl tobia-medium leading-10 lg:leading-14 text-white sm:text-5xl lg:text-[56px]">

          Build your own Baskit

        </h2>



        <p className="mb-10 max-w-[600px] text-[20px] font-light leading-6 text-white">

          Create a personalized gift basket exactly how you want it. Choose your chocolates, snacks, drinks, and we'll craft the perfect present.

        </p>



        <Link

          href="/basket-customization"

          className="rounded-none bg-white px-5 py-3 leading-6 text-[18px] text-[#222222] hover:text-white hover:bg-[#B84552] transition-colors duration-500"

        >

          Let's do it together!

        </Link>

      </div>

    </section>

  );

}