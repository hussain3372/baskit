import React from 'react'
import Image from 'next/image'
import { Van, Heart, Leaf, Gift, Flower, Headset } from 'lucide-react'

const promises = [
    {
        icon: Van,
        title: 'Fast when it matters',
        description: 'Same day delivery within hours, so you never miss a moment.',
    },

    {
        icon: Gift,
        title: 'Thoughtful packaging',
        description: 'Every order is carefully packed to ensure a beautiful unboxing experience.',
    },
    {
        icon: Leaf,
        title: 'Premium in every detail',
        description: 'From product selection to packaging, everything is crafted to impress.',
    },


]
export default function RealMoments() {
    return (
        <div>
            <section className='w-full relative overflow-hidden bg-[#FFFFFF]'>
                <Image
                    src="/images/lines.png"
                    alt="background lines"
                    fill
                    className="object-cover object-center opacity-60"
                />
                <div className='max-w-[1440px] sm:px-10 px-6 mx-auto pt-[72px] pb-20'>
                    <span className='text-brand-contrast text-center flex justify-center mb-2 uppercase text-[16px] font-medium leading-5 '>
                        Happiness Delivered
                    </span>
                    <div className='flex justify-center  text-center'>

                        <p className='tobia-medium sm:text-[56px] text-[30px] max-w-[740px] leading-9 sm:leading-14'>More than gifts. Real moments.</p>
                    </div>

                    {/* Image Grid */}
                    <div className="grid lg:grid-cols-4 sm:grid-cols-2 grid-cols-1 gap-4 mt-13">
                        {[
                            { src: "/images/moment1.png", alt: "moments" },
                            { src: "/images/moment2.png", alt: "moments" },
                            { src: "/images/moment3.png", alt: "moments" },
                            { src: "/images/moment4.png", alt: "moments" },
                        ].map((img, i) => (
                            <div key={i} className="group relative w-full aspect-square overflow-hidden cursor-pointer">
                                <Image
                                    src={img.src}
                                    alt={img.alt}
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]
          brightness-100 group-hover:scale-[1.07] group-hover:brightness-105"
                                />
                                {/* Rose tint overlay */}
                                <div className="absolute inset-0 bg-[#D35565] opacity-0 group-hover:opacity-[0.06] transition-opacity duration-400" />
                                {/* Bottom accent line */}
                                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#D35565] scale-x-0 group-hover:scale-x-100
        origin-center transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" />
                            </div>
                        ))}
                    </div>

                    {/* Promise Cards Grid */}
                    <div className="grid grid-cols-1 mt-10 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {promises.map((item) => {
                            const Icon = item.icon
                            return (
                                <div
                                    key={item.title}
                                    className="group relative flex flex-col items-center border border-[#FF869666] text-center py-8 px-5
          overflow-hidden cursor-default
          transition-transform [border-color,box-shadow] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]
          hover:-translate-y-1.5 hover:border-[#D3556599]
          hover:shadow-[0_16px_40px_rgba(211,85,101,0.12),0_4px_12px_rgba(211,85,101,0.08)]"
                                >
                                    {/* Background blush wash */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-[#fff5f6] to-white opacity-0
          group-hover:opacity-100 transition-opacity duration-400 pointer-events-none" />

                                    {/* Bottom border accent line */}
                                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D35565]
          scale-x-0 origin-left group-hover:scale-x-100
          transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" />

                                    {/* Icon with radial halo */}
                                    <div className="relative mb-4 w-8 h-8 flex items-center justify-center">
                                        <div className="absolute inset-0 rounded-full bg-[#D35565]/[0.08]
            scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100
            transition-[transform,opacity] duration-[450ms] ease-[cubic-bezier(0.23,1,0.32,1)]" />
                                        <Icon
                                            size={32}
                                            strokeWidth={1.5}
                                            className="relative z-10 text-brand-contrast
              transition-transform duration-[450ms] ease-[cubic-bezier(0.23,1,0.32,1)]
              group-hover:scale-115 group-hover:-translate-y-px"
                                        />
                                    </div>

                                    <h3 className="relative tobia-medium text-[28px] text-[#252525] leading-8 mb-4
          transition-colors duration-300 group-hover:text-[#C24452]">
                                        {item.title}
                                    </h3>
                                    <p className="relative text-[16px] font-normal leading-5 text-[#252525CC] max-w-[360px]">
                                        {item.description}
                                    </p>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </section>
        </div>
    )
}
