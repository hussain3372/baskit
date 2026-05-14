import Image from 'next/image'
import Link from 'next/link'

export default function WhyWeStarted() {
  return (
    <section className="w-full max-w-[1280px] mx-auto lg:px-20 sm:px-8 px-5 sm:my-20 my-5">
      <div className="flex flex-col lg:flex-row items-stretch gap-0">

        {/* Left — Text */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center gap-5 sm:mt-0 mt-8  sm:order-1 order-2">
          <h1 className="text-[24px] sm:text-[48px] leading-7  sm:leading-14 tobia-medium  text-[#252525]">
            Why we started Baskit
          </h1>

          <div className="space-y-5">
            <p className="text-[20px] leading-6 text-[#252525CC] font-normal max-w-[374px] sm:max-w-[524px]">
              We’ve all been there remembering an important moment too late, struggling to find the right gift, or settling for something that just doesn’t feel personal. Baskit was built to change that.
            </p>
            <p className="text-[20px] leading-6 text-[#252525CC] font-normal max-w-[374px] sm:max-w-[524px]">
              We wanted to create a simple way to send thoughtful, beautifully curated gifts without the stress, the delays, or the guesswork. Based in Lahore, we’re committed to thoughtful design, premium blooms, and warm, personal service. Whether you're celebrating, surprising someone special, or sharing a smile, we’re here to help you express it beautifully.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 mt-2 w-full">
            <Link
              href="/product"
              className="h-[46px] sm:flex-none flex-1 px-6 bg-[#252525] text-white text-[14px] font-normal leading-5 flex items-center justify-center transition-colors duration-150 hover:bg-[#3a3a3a]"
            >
              Browse products
            </Link>
            <Link
              href="https://wa.me/923240110040"
              target="_blank"

              className="h-[46px] sm:flex-none flex-1 px-6 border border-[#252525] text-[#252525] text-[14px] font-normal leading-5 flex items-center justify-center transition-colors duration-150 hover:bg-[#25252508]"
            >
              Contact us
            </Link>
          </div>
        </div>

        {/* Right — Image */}
        <div className="w-full lg:w-1/2  lg:mt-0  sm:order-2 order-1">
          <Image
            src="/images/why-we-started-new.png"
            alt="Baskit team"
            width={686}
            height={492}
            className="w-full h-full object-cover object-top"
            priority
          />

        </div>
        <div className="border-t border-[#25252514] mb-12 lg:block hidden" />
      </div>
    </section>
  )
}