"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

interface CategoryCardProps {
  src: string;
  alt: string;
  tags: string[];
  title: string;
  description: string;
  ctaLabel: string;
  ctaLink: string;
}

function CategoryCard({ src, alt, tags, title, description, ctaLabel, ctaLink }: CategoryCardProps) {
  const router = useRouter();
  return (
    <div className="group relative aspect-square w-full overflow-hidden bg-neutral-200">
      {/* Background Image */}
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 640px) 100vw, 50vw"
        quality={85}
        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-black/10 pointer-events-none" />
      {/* Dark gradient overlay — slides up from bottom on hover */}
      <div
        className="absolute inset-x-0 bottom-0 translate-y-0 sm:translate-y-full transition-transform duration-500 ease-in-out group-hover:translate-y-0"
        style={{
          height: "100%",
          background: "#25252599",
        }}
      />

      {/* Content — slides up from bottom on hover */}
      <div className="absolute inset-x-0 bottom-0  translate-y-0 px-4 sm:px-8 pb-8 pt-6 transition-transform duration-500 ease-in-out">
        {/* Tags */}
        <div className="sm:mb-5 mb-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#FFFFFF29] sm:p-3 p-2 text-[12px] font-light leading-4 uppercase tracking-widest text-white backdrop-blur-sm"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Title */}
        <h3 className="sm:mb-4 mb-2 tobia-normal sm:text-[40px] leading-11 text-[30px] font-light text-white">
          {title}
        </h3>

        {/* Description */}
        <p className="mb-5 text-[20px] leading-6 max-w-[500px]  text-[#FFFEF2] font-light lg:text-base">
          {description}
        </p>

        {/* CTA Button - Darkened for Accessibility Contrast */}
        <button
          type="button"
          className="bg-[#D35565]  p-4 text-[16px] font-normal leading-5 text-white transition-colors hover:bg-[#B84552]  hover:shadow-[0_4px_24px_rgba(211,85,101,0.4)] duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
          onClick={() => router.push(ctaLink)}>
          {ctaLabel}
        </button>
      </div>
    </div>
  );
}

export default function CategoriesSection() {
  return (
    <section className="w-full relative bg-[#FFFEF2] py-16 lg:py-20">
      <Image
        src="/images/lines.png"
        alt=""
        fill
        sizes="100vw"
        quality={50}
        className="object-cover relative z-0 object-center opacity-60"
        aria-hidden="true"
      />
      <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-25 relative z-10">

        {/* Top Text Row */}
        <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between lg:mb-12">
          <div className="flex flex-col max-w-[740px]">

            <span className="uppercase text-[16px] leading-5 text-brand-contrast font-medium mb-2">
              Shop by type
            </span>
            <h2 className="tobia-medium sm:text-[56px] text-[30px] leading-9 sm:leading-14 tracking-tight text-[#252525]">
              Two ways to make someone’s day, both done right.
            </h2>
          </div>
          <p className="max-w-[388px] font-light sm:text-right text-[20px] leading-6 text-[#222222] sm:mt-5">
            Thoughtfully packed baskets or beautifully wrapped bouquets. No shortcuts no last minute vibes.
          </p>
        </div>

        {/* Two Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CategoryCard
            src="/images/category1.png"
            alt="Curated premium chocolate and snack gift basket hamper"
            tags={["Customizable", "Ready to Order"]}
            title="Hamper Baskets"
            description="Chocolates, snacks, soft drinks, energy drinks and message cards arranged ina finished basket."
            ctaLabel="Explore Baskets"
            ctaLink="/gift-hampers"
          />
          <CategoryCard
            src="/images/cateegory2.png"
            alt="Hand-tied fresh floral bouquet with seasonal flowers and professional wrapping"
            tags={["Customizable", "Ready to Order"]}
            title="Flower Bouquets"
            description="Wrapped, balanced and ready to hand over. No individual flowers, loose stems or plants."
            ctaLabel="Explore Bouquets"
            ctaLink="/bouqets"
          />
        </div>

      </div>
    </section>
  );
}
