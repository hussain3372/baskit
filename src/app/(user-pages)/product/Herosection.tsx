'use client';

import Button from "@/components/ui/button/Button";
import { useRouter } from "next/navigation";
import React from "react";
import Link from "next/link";
const HeroSection = () => {

  const router = useRouter();

  const handleCustomize = () => {
    router.push("/basket-customization");
  }
  return (
    <section className="relative isolate w-full overflow-hidden bg-cover bg-center bg-no-repeat bg-[url('/images/shop-new.png')] py-10 sm:py-16">
      <div className="absolute inset-0 bg-black/0" />
      {/* Content */}
      <div
        className="relative max-w-[860px]  z-10 mx-auto flex items-center justify-center px-5 py-16 text-center sm:px-8 sm:py-10"
      >
        <div >
          <span className="bg-[#25252566] inline-block text-white rounded-[40px] p-2 md:p-3 font-light text-[12px] leading-[20px] ">
            🎁 FULLY CUSTOMIZABLE
          </span>

          <h1 className="text-white tobia-normal sm:leading-[64px] leading-6 sm:mt-0 mt-4 sm:text-[30px] text-[18px] md:text-[56px] mb-5 md:mb-15">
            Want something truly personal?
            Customize your bouquet
          </h1>
          <Link href="/basket-customization">
            <Button variant="primary" className="bg-[#FFFFFF] hover:bg-[#D35565] hover:text-white   font-normal text-black">
              Create your Baskit
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;