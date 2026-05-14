
// "use client";

// import Image from "next/image";
// import NewHeader from "@/layout/NewHeader";
// import Link from "next/link";
// import { Swiper, SwiperSlide } from "swiper/react";
// import { Autoplay, EffectFade, Pagination } from "swiper/modules";
// import Button from "@/components/ui/button/Button";
// // Import Swiper styles
// import "swiper/css";
// import "swiper/css/effect-fade";
// import "swiper/css/pagination";

// export default function Hero() {
//   return (
//     <section className="relative w-full h-full overflow-hidden">
//       {/* Custom Pagination Styling */}
//       <style jsx global>{`
//         .hero-swiper .swiper-pagination {
//           bottom: 40px !important; /* Adjust distance from bottom */
//           display: flex;
//           justify-content: center;
//           align-items: center;
//           gap: 6px;
//           z-index: 20;
//         }
//         .hero-swiper .swiper-pagination-bullet {
//           width: 6px;
//           height: 6px;
//           border-radius: 999px;
//           background: rgba(255, 255, 255, 0.4); /* White transparent for dark hero */
//           opacity: 1;
//           transition: all 0.3s ease;
//           cursor: pointer;
//           margin: 0 !important;
//         }
//         .hero-swiper .swiper-pagination-bullet-active {
//           background: #ffffff;
//           width: 10px;
//         }
//       `}</style>

//       <div className="absolute inset-0 z-0">
//         <Swiper
//           modules={[Autoplay, Pagination]}
//           autoplay={{
//             delay: 4000,
//             disableOnInteraction: false,
//           }}
//           pagination={{
//             clickable: true,
//           }}
//           loop={true}
//           // effect="fade"
//           speed={1200}
//           allowTouchMove={true} // Enabled touch for better mobile UX
//           className="h-full w-full hero-swiper"
//         >
//           {[
//             "/images/landing-hero-new1.png",
//             "/images/landing-hero-new-2.png",
//             "/images/landing-hero-new2.png",
//           ].map((src, i) => (
//             <SwiperSlide key={i}>
//               <div className="relative h-full w-full">
//                 <Image
//                   src={src}
//                   alt={`Hero ${i}`}
//                   fill
//                   priority={i === 0}
//                   fetchPriority={i === 0 ? "high" : "auto"} // 🔥 add this
//                   className="object-cover"
//                 />
//               </div>
//             </SwiperSlide>
//           ))}
//         </Swiper>

//         {/* Overlay */}
//         <div className="absolute inset-0 bg-black/20 z-[1]" />
//       </div>

//       <NewHeader />

//       {/* Content Wrapper */}
//       <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16">
//         <div className="flex h-full flex-col items-center justify-center pt-[156px] pb-[240px] text-center">
//           {/* Promo Badge */}

//           {/* Promo Badge */}
//           <div className="mb-5 inline-flex max-w-full items-center justify-center gap-2 rounded-full bg-[#252525]/95 px-3 py-2.5 backdrop-blur-sm sm:mb-6 sm:px-4 sm:py-3">
//             <Image
//               src="/images/sparkles.svg"
//               alt="sparkle"
//               height={18}
//               width={18}
//               className="shrink-0 self-center"
//             />

//             <span className="text-[11px] leading-[15px] font-medium text-white sm:text-[14px] sm:leading-[18px]">
//               Flat <span className="text-rose-400">20% OFF</span>
//               <span className="mx-1">|</span>
//               <span>Free Delivery in Lahore Today</span>
//             </span>
//           </div>

//           {/* Heading */}
//           <h1 className="tobia-medium max-w-[900px] text-[34px] leading-[40px] tracking-tight text-white sm:text-[56px] sm:leading-[64px] lg:text-[80px] lg:leading-[92px]">
//             Make Every Moment
//             <span className="block">
//               Unforgettable.{" "}
//               <span className="text-[#FF576C]">Delivered</span>
//             </span>
//             <span className="block text-[#FF576C]">Across Lahore</span>
//           </h1>

//           {/* Sub Heading */}
//           <p className="mt-5 max-w-[900px] px-2 text-[16px] leading-[24px] font-light text-[#FFFEF2] sm:mt-6 sm:text-[24px] sm:leading-[32px] lg:text-[24px]">
//             Premium gift baskets and handcrafted bouquets — same day delivery
//           </p>

//           {/* CTA Buttons */}
//           <div className="mt-8 flex w-full max-w-[390px] flex-col items-stretch gap-3 sm:mt-9 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-5">
//             {/* <Link href="/product" className="w-full sm:w-auto">
//               <button className="w-full border border-transparent bg-[#B84552] px-6 py-3 text-[16px] text-white transition-all duration-500 hover:border-transparent  hover:bg-[#B84552]  hover:shadow-[0_4px_24px_rgba(211,85,101,0.4)] duration-500 sm:min-w-[189px] sm:text-[18px]">
//                 Shop Categories
//               </button>
//             </Link>

//             <Link href="/basket-customization" className="w-full sm:w-auto">
//               <button className="w-full border border-[#FFFEF266] bg-transparent px-6 py-3 text-[16px] text-[#FFFEF2] transition-all duration-500 hover:bg-[#FFFEF2] hover:text-[#222222] sm:min-w-[189px] sm:text-[18px]">
//                 Create your Baskit
//               </button>
//             </Link> */}
//             <Link href="/product" className="sm:min-w-[189px] border-1 font-normal border-transparent text-[18px] leading-6 py-3 bg-[#B84552] text-white transition-all duration-500 hover:bg-[#FFFFFF] hover:text-black  hover:shadow-[0_4px_24px_rgba(211,85,101,0.4)]">
//               Explore Gifts
//             </Link>
//             <Link href="/basket-customization" className="sm:min-w-[189px] font-normal text-[18px] leading-6 py-3 border border-[#FFFEF266] bg-transparent text-[#FFFEF2]  transition-all duration-500  hover:bg-[#FFFEF2] hover:text-[#222222]">
//                Create your Baskit
//             </Link>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// } 

"use client";

import Image from "next/image";
import NewHeader from "@/layout/NewHeader";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import Button from "@/components/ui/button/Button";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

const slides = [
  {
    desktop: "/images/landing-hero-new1.png",
    mobile: "/images/landing-hero-mobile-new1.png",
  },
  {
    desktop: "/images/landing-hero-new-2.png",
    mobile: "/images/landing-hero-mobile-new-2.png",
  },
  {
    desktop: "/images/landing-hero-new2.png",
    mobile: "/images/landing-hero-mobile-new2.png",
  },
];

export default function Hero() {
  return (
    <section className="relative w-full h-full overflow-hidden">
      {/* Custom Pagination Styling */}
      <style jsx global>{`
        .hero-swiper .swiper-pagination {
          bottom: 40px !important;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          z-index: 20;
        }
        .hero-swiper .swiper-pagination-bullet {
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.4);
          opacity: 1;
          transition: all 0.3s ease;
          cursor: pointer;
          margin: 0 !important;
        }
        .hero-swiper .swiper-pagination-bullet-active {
          background: #ffffff;
          width: 10px;
        }
      `}</style>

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
          className="h-full w-full hero-swiper"
        >
          {slides.map(({ desktop, mobile }, i) => (
            <SwiperSlide key={i}>
              <div className="relative h-full w-full">
                {/* Mobile — below sm */}
                <Image
                  src={mobile}
                  alt={`Hero mobile ${i}`}
                  fill
                  priority={i === 0}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  className="object-cover block sm:hidden"
                />
                {/* Desktop — sm and above */}
                <Image
                  src={desktop}
                  alt={`Hero desktop ${i}`}
                  fill
                  priority={i === 0}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  className="object-cover hidden sm:block"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/20 z-[1]" />
      </div>

      <NewHeader />

      {/* Content Wrapper */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16">
        <div className="flex h-full flex-col items-center justify-center sm:pt-[156px] sm:pb-[240px] sm:py-0   py-[189px] text-center">
          {/* Promo Badge */}
          <div className="inline-flex max-w-full    items-center justify-center gap-2 rounded-full bg-[#252525] px-3 py-2 backdrop-blur-sm mb-6 sm:px-4 sm:py-3">
            <Image
              src="/images/sparkles.svg"
              alt="sparkle"
              height={18}
              width={18}
              className="shrink-0 self-center"
            />
            <span className="text-[10px] leading-[14px] font-medium text-white sm:text-[14px] sm:leading-[18px]">
              Flat <span className="text-rose-400">20% OFF</span>
              <span className="mx-1">|</span>
              <span>Free Delivery in Lahore Today</span>
            </span>
          </div>

          {/* Heading */}
          <h1 className="tobia-medium max-w-[900px] text-[32px] leading-[40px] tracking-tight text-white sm:text-[56px] sm:leading-[64px] lg:text-[80px] lg:leading-[92px]">
            Make Every Moment
            <span className="block">
              Unforgettable.{" "}
              <span className="text-[#FF576C]">Delivered</span>
            </span>
            <span className="block text-[#FF576C]">Across Lahore</span>
          </h1>

          {/* Sub Heading */}
          <p className="sm:max-w-[900px] max-w-[330px] px-2 text-[16px] leading-[20px] font-light text-[#FFFEF2] mt-6 sm:text-[24px] sm:leading-[32px] lg:text-[24px]">
            Premium gift baskets and handcrafted bouquest - Same day delivery
          </p>

          {/* CTA Buttons */}
          <div className="flex w-full sm:max-w-[390px]  items-stretch gap-3 mt-9 sm:max-w-none flex-row items-center justify-center sm:gap-5  cta-buttons">
            <Link href="/product" className="sm:min-w-[189px] min-w-[181px]  border-1 font-normal border-transparent text-[18px] leading-6 py-3 bg-[#B84552] text-white transition-all duration-500 hover:bg-[#FFFFFF] hover:text-black ">
              Explore Gifts
            </Link>
            <Link href="/basket-customization" className="sm:min-w-[189px] min-w-[181px] font-normal text-[18px] leading-6 py-3 border border-[#FFFEF266] bg-transparent text-[#FFFEF2] transition-all duration-500 hover:bg-[#FFFEF2] hover:text-[#222222]">
              Create your Baskit
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}