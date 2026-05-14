'use client'

import React from 'react'
import Image from 'next/image'
import Button from '@/components/ui/button/Button'
import Link from 'next/link'
export default function CtaBanner() {
  return (
    <section className="w-full">
      <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[560px] overflow-hidden">

        {/* Background Image */}
        <Image
          src="/images/last-banner.png"
          alt="Family celebrating with gifts"
          fill
          className="object-cover object-center"
          priority
        />



        {/* Content */}
        <div className="relative z-10 h-full mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-16 flex max-w-[1440px] ">
          <div className="flex flex-col gap-6 sm:flex-row sm:my-[160px] mt-8 sm:justify-between w-full">

            {/* Left: Heading */}
            <h2 className="tobia-normal text-white text-[32px] sm:text-[44px] lg:text-[64px] leading-tight tracking-tight max-w-[683px]">
              Don&apos;t wait make
              <br />
              someone smile today!
            </h2>

            {/* Right: Description + CTA */}
            <div className="flex flex-col gap-5 max-w-[300px] sm:max-w-[420px]">
              <p className="text-[#FFFEF2] sm:text-[18px] text-[15px] leading-6 font-normal">
                Send joy, love and celebration across Lahore with The Baskit. Order now and get 20% off on your first order.
              </p>
              <Link href="/product">

                <div className="sm:flex ">
                  <Button
                    variant="primary"
                    className="w-fit bg-[#C24452] hover:bg-[#B84552]  hover:shadow-[0_4px_24px_rgba(211,85,101,0.4)] duration-500  px-6 py-3 text-[18px] leading-6 font-normal"
                  >
                    Explore Categories
                  </Button>
                </div>
              </Link>
            </div>

          </div>
        </div>

      </div>
    </section>
  )
}