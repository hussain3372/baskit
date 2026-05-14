"use client";

import { useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { EncryptedEmail } from "@/components/ui/EncryptedEmail";

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "Help & support", active: true },
];

export default function HelpSupport() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreen = () => setIsMobile(window.innerWidth < 1024);

    checkScreen();
    window.addEventListener("resize", checkScreen);

    return () => {
      window.removeEventListener("resize", checkScreen);
    };
  }, []);

  const phoneLink = isMobile
    ? "tel:+923007336679"
    : "https://wa.me/923007336679";
  const emailLink =
    "mailto:info@thebaskit.shop";

  const supportCards = [
    {
      icon: Mail,
      title: "Email support",
      detail: "info@thebaskit.shop",
      buttonLabel: "Send Email",
      href: emailLink,
      target: "_blank",
    },
    {
      icon: Phone,
      title: "Phone support",
      detail: "+92 3007336679",
      buttonLabel: isMobile ? "Call now" : "Send Message",
      href: phoneLink,
      target: isMobile ? undefined : "_blank",
    },
  ];

  return (
    <section className="max-w-[1440px] mx-auto">
      {/* Breadcrumb */}
      <nav className="sm:px-20 px-6 mt-3">
        <ol className="flex flex-wrap items-center gap-1.5">
          {breadcrumbs.map((crumb, i) => (
            <li key={crumb.label} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-sm font-light text-gray-400">{">"}</span>}
              {crumb.active ? (
                <span className="text-sm font-light leading-5 tracking-wide text-[#252525]">
                  {crumb.label}
                </span>
              ) : (
                <a
                  href={crumb.href}
                  className="text-sm font-regular leading-5 tracking-wide text-[#252525] transition-colors hover:text-gray-600"
                >
                  {crumb.label}
                </a>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Content */}
      <div className="mx-auto w-full max-w-[1040px] sm:py-10  sm:px-0 px-6">
        {/* Heading */}
        <h1 className="tobia-medium max-w-[462px] mx-auto lg:text-[56px] sm:text-[40px] text-[25px] lg:leading-14 leading-8 text-[#252525] sm:mb-15 mb-6 sm:mt-0 mt-3 flex justify-center ">
          How we can help?
        </h1>

        {/* Cards */}
        <div className="flex gap-5 md:flex-row flex-col ">
          {supportCards.map(({ icon: Icon, title, detail, buttonLabel, href, target }) => (
            <div
              key={title}
              className="flex bg-[#FFFFFF] border border-[#D3556533] flex-1 flex-col items-center gap-4 p-10 text-center"
            >
              <Icon size={36} strokeWidth={1.25} className="text-[#252525]" />
              <p className="tobia-medium text-[28px] leading-8 text-[#252525]">{title}</p>
              <p className="text-[16px] font-normal leading-5  text-[#25252599]">
                {title === "Email support" ? <EncryptedEmail email="info@thebaskit.shop" text="info@thebaskit.shop" /> : detail}
              </p>
              {title === "Email support" ? (
                <EncryptedEmail 
                  className="mt-1 bg-[#252525] px-5 py-3 text-sm font-normal tracking-wide border border-transparent hover:border-[#252525] text-white hover:text-[#252525] text-[18px] leading-6 transition-colors hover:bg-transparent" 
                  email="info@thebaskit.shop"
                  text="Send Email"
                />
              ) : (
                <a
                  href={href}
                  target={target}
                  rel={target === "_blank" ? "noopener noreferrer" : undefined}
                  className="mt-1 bg-[#252525] px-5 py-3 text-sm font-normal text-[18px] leading-6 tracking-wide border border-transparent hover:border-[#252525] text-white hover:text-[#252525] transition-colors hover:bg-transparent"
                >
                  {buttonLabel}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}