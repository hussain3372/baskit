import Button from "@/components/ui/button/Button";
import React from "react";
import Link from "next/link";

const HeroSection = () => {
  return (

    <section className="relative isolate w-full overflow-hidden bg-cover bg-center bg-no-repeat sm:bg-[url('/images/gift-hamper-hero.png')] bg-[url('/images/mobile-basketshero.png')] sm:p-10">

      {/* Content */}
      <div
        className="relative sm:max-w-[860px] max-w-[334px]  z-10 mx-auto flex items-center justify-center py-[220px] text-center sm:px-8 sm:py-10"
      >
        <div >
          <span className="bg-[#25252566] inline-block text-white rounded-[40px] py-2 px-3 md:p-3 font-light text-[12px] leading-4 sm:leading-5">
            🎁 FULLY CUSTOMIZABLE
          </span>

          <h1 className="text-white tobia-normal sm:leading-16 leading-8 sm:mt-0 mt-4 sm:text-[30px] text-[28px] md:text-[56px] mb-15">
            Want something truly personal?
            Customize your basket
          </h1>
          <Link href="/basket-customization">
            <Button variant="primary" className="bg-[#FFFFFF] hover:bg-[#D35565] hover:text-white transition-colors duration-300 font-normal text-black">
              Create your Baskit
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;