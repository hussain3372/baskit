"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function StepCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="step-card rounded-[12px] border border-[#00000014] bg-transparent px-5 py-6 h-full max-h-[220px]">
      <p className="mb-4 tobia-medium text-[24px] leading-7 tracking-widest text-[#D35565]">
        {number}
      </p>
      <h3 className="mb-4 tobia-normal  max-w-[308px] text-[25px] sm:text-[36px] leading-8 sm:leading-10 text-[#252525]">
        {title}
      </h3>
      <p className="text-[16px] sm:text-[18px] font-light leading-6 text-[#252525CC]">
        {description}
      </p>
    </div>
  );
}

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapperRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);

  const addToRefs = (el: HTMLDivElement | null) => {
    if (el && !cardsRef.current.includes(el)) {
      cardsRef.current.push(el);
    }
  };

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const imageWrapper = imageWrapperRef.current;
    const cards = cardsRef.current;

    if (!section || !imageWrapper || cards.length < 4) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        gsap.set(imageWrapper, {
          y: -100,
          rotation: -12,
          scale: 1.3,
          transformOrigin: "50% 50%",
          willChange: "transform",
        });

        gsap.set(cards, {
          opacity: 0,
          y: 30,
          willChange: "transform, opacity",
        });

        gsap.set(cards[0], { x: -50 });
        gsap.set(cards[1], { x: -50 });
        gsap.set(cards[2], { x: 50 });
        gsap.set(cards[3], { x: 50 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top", 
            end: "+=1800",
            scrub: 0.3,
            pin: true,
            markers: false,
            pinSpacing: true,
            invalidateOnRefresh: true,
            onLeave: (self) => {
              self.animation?.progress(1, false);
            },
            onEnterBack: () => {},
          },
        });

        tl.to(imageWrapper, {
          y: 0,
          rotation: 0,
          scale: 1,
          duration: 1,
          ease: "power2.inOut",
        });

        tl.to(cards[0], {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
        });

        tl.to(cards[1], {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
        });

        tl.to(cards[2], {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
        });

        tl.to(cards[3], {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
        });

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.set(imageWrapper, { clearProps: "all" });
        gsap.set(cards, {
          clearProps: "all",
          opacity: 1,
          x: 0,
          y: 0,
        });
      });

      return () => mm.revert();
    }, section);

    return () => ctx.revert();
  }, []);

  const leftSteps = [
    {
      number: "Step 1",
      title: "Choose your base",
      description:
        "Start with the basket style that fits the moment. Simple, festive, or a little extra.",
    },
    {
      number: "Step 2",
      title: "Add their favorites",
      description:
        "Pick from chocolates, snacks, and drinks to build something they'll actually love.",
    },
  ];

  const rightSteps = [
    {
      number: "Step 3",
      title: "Make it personal",
      description:
        "Add a note, tweak the details make it feel like it's truly from you.",
    },
    {
      number: "Step 4",
      title: "We deliver surprise",
      description:
        "Beautifully packed and delivered across Lahore, right on time.",
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#FFFEF3] py-12 sm:py-16 lg:min-h-screen lg:py-20"
    >
      <Image
        src="/images/lines.png"
        alt="background lines"
        fill
        className="object-cover object-center opacity-60"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-20">
        <p className="mb-2 text-[14px] font-medium uppercase tracking-wide text-[#D35565] sm:text-[16px]">
          Customize your gift
        </p>

        <div className="mb-10 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-start sm:justify-between lg:mb-12">
          <h2 className="max-w-[740px] tobia-medium text-[34px] leading-9 tracking-tight text-[#252525] sm:text-[56px] sm:leading-14">
            Build your perfect basket in 4 easy steps
          </h2>

          <p className="max-w-[320px] text-[17px] font-light leading-6 text-[#222222] sm:mt-2 sm:text-right sm:text-[20px] lg:text-base">
            Pick what they love, add your touch, and we will turn it into a gift
            they won't forget.
          </p>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-6">
          {/* LEFT CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex lg:flex-1 lg:flex-col lg:mt-1">
            {leftSteps.map((step) => (
              <div ref={addToRefs} key={step.number}>
                <StepCard {...step} />
              </div>
            ))}
          </div>

          {/* IMAGE */}
          <div className="relative mx-auto flex w-full max-w-sm shrink-0 justify-center lg:w-[390px]">
            <div
              ref={imageWrapperRef}
              className="relative aspect-466/520 w-full max-w-[466px] overflow-hidden bg-neutral-200 lg:will-change-transform"
            >
              <Image
                src="/images/how-it-works2.png"
                alt="Beautiful gift basket"
                fill
                className="object-cover object-center"
              />
            </div>
          </div>

          {/* RIGHT CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex lg:flex-1 lg:flex-col lg:mt-1">
            {rightSteps.map((step) => (
              <div ref={addToRefs} key={step.number}>
                <StepCard {...step} />
              </div>
            ))}
          </div>
        </div>

        <div className="group mt-10 flex justify-center text-center">
          <Link
            href="/basket-customization"
            className="flex w-full max-w-60 items-center justify-center gap-2 bg-[#D35565] p-4 text-[16px] font-normal leading-5 text-gray-50 transition-all duration-500 hover:bg-[#B84552]"
          >
            Create your Baskit
            <Image
              src="/images/arrow-up.svg"
              alt="arrow"
              height={25}
              width={25}
              className="transition-transform duration-300 group-hover:rotate-45"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}