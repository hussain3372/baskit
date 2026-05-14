"use client"

import { useMemo } from 'react'
import Image from "next/image";
import Link from "next/link";
import { useProductFilters } from '@/hooks/useProductFilters'

interface OccasionCardProps {
    src: string;
    alt: string;

    href: string;
    title: string;
    tagLabel: string;
    emojiCode: string;
    description?: string;
}

type OccasionCardConfig = OccasionCardProps & {
    matchNames: string[]
}

type OccasionMetaCategory = {
    id: string
    name: string
}

const normalizeText = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ')

const buildOccasionSlug = (value: string) => normalizeText(value).replace(/\s+/g, '-')

function OccasionCard({ src, alt, title, href, emojiCode, tagLabel, description }: OccasionCardProps) {
    return (
        <div className="group hover-circle relative w-full max-w-[413px] aspect-[413/415] overflow-hidden bg-neutral-900 cursor-pointer">
            <Image
                src={src}
                alt={alt}
                fill
                quality={90}
                className="object-cover object-center transition-transform duration-900 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.08] brightness-100 group-hover:brightness-105"
            />

            {/* Subtle shine overlay on hover */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.06] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

            {/* Inset border reveal */}
            <div className="pointer-events-none absolute inset-0 border border-white/0 group-hover:border-white/15 transition-[border-color] duration-500 z-10" />

            {/* Gradient */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/85 via-black/40 to-transparent transition-opacity duration-500 group-hover:opacity-75" />
            <div className="absolute inset-x-0 top-6 flex justify-center z-20">
                <span className="flex items-center gap-2 rounded-full bg-[#2222227A] group-hover:bg-[#222222CC] transition-colors duration-400 px-4 py-2 text-[12px] leading-4 font-light uppercase tracking-widest text-white">

                    <picture>
                        <source
                            srcSet={`https://fonts.gstatic.com/s/e/notoemoji/latest/${emojiCode}/512.webp`}
                            type="image/webp"
                        />
                        <img
                            src={`https://fonts.gstatic.com/s/e/notoemoji/latest/${emojiCode}/512.gif`}
                            alt=""
                            width={16}
                            height={16}
                            className="shrink-0"
                        />
                    </picture>

                    {tagLabel}
                </span>
            </div>

            {/* Content */}
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-8 text-center z-20 translate-y-0 group-hover:-translate-y-1 transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]">
                <h3 className="mb-2 text-[28px] sm:text-[36px] leading-10 tobia-normal text-[#FFFEF2]">
                    {title}
                </h3>
                <p className="font-light text-[20px] leading-6 mb-6  text-[#FFFEF2CC] max-w-[311px]">
                    {description}
                </p>
                <Link
                    href={href}
                    className="relative overflow-hidden w-full max-w-[170px] bg-[#D35565] p-4 text-[16px] leading-5 font-normal   text-sm tracking-[0.08em]  text-white
                    hover:bg-[#FFFEF2] hover:text-black 

                    duration-500
     
        
  "
                >
                    Shop Now
                </Link>
            </div>
        </div>
    );
}

export default function OccasionsSection() {
    const { data: filterData, isLoading, isFetching, isError, refetch } = useProductFilters('basket')

    const occasionCards = useMemo(() => {
        const categories = (filterData?.categories ?? []) as OccasionMetaCategory[]

        const cardConfigs: OccasionCardConfig[] = [
            {
                src: '/images/new-occasion1.png',
                alt: 'Birthday gift',
                tagLabel: 'Birthday',
                emojiCode: '1f389',
                href: '/product',
                title: 'Birthday Celebrations',
                description: 'Go beyond cakes & candles make their day',
                matchNames: ['birthday', 'birthdays', 'birthday celebrations', 'Birthday'],
            },
            {
                src: '/images/new-occasion2.png',
                alt: 'Anniversary gift',
                tagLabel: 'Anniversary',
                emojiCode: '1f49e',
                href: '/product',
                title: 'Anniversary Specials',
                description: 'Say it without overthinking it and make your day special',
                matchNames: ['anniversary', 'anniversaries', 'anniversary specials', 'Anniversary'],
            },
            {
                src: '/images/new-occasion3.png',
                 alt: 'Apology gift',
                tagLabel: 'Apology',
                emojiCode: '1f643',
                href: '/product',
                title: 'Apology Gifts',
                description: 'You messed up… we got you, make it right',
                matchNames: ['apology', 'sorry', 'apology gifts', "Corporate", "Sorry", "Apology"],               
            },
            {
                src: '/images/new-occasion4.png',
                alt: 'Graduation gift',
                tagLabel: 'Graduation',
                emojiCode: '1f393',
                href: '/product',
                title: 'Graduation Yippees',
                description: 'They did it, celebrate the win properly',
                matchNames: ['graduation', 'graduate', 'graduation yippees'],
            },
            {
                src: '/images/new-occasion5.png',
                alt: 'Thank you gift',
                tagLabel: 'Thank You',
                emojiCode: '1f64f',
                href: '/product',
                title: 'Thank You Gifts',
                description: 'A simple way to say thanks beautifully',
                matchNames: ['thank you', 'thanks', 'thank-you', "Thank you"],
            },
            {
                src: '/images/new-occasion6.png',
                 alt: 'Wedding gift',
                tagLabel: 'Wedding',
                emojiCode: '1f48d',
                href: '/product',
                title: 'Wedding Bells',
                description: 'A gift they will remember long after, curated for big day energy',
                matchNames: ['wedding', 'weddings', 'wedding bells', 'Wedding'],
            },
        ]

        return cardConfigs.map((card) => {
            const matchedCategory = categories.find((category) =>
                card.matchNames.some((matchName) => {
                    const normalizedCategory = normalizeText(category.name)
                    const normalizedMatch = normalizeText(matchName)
                    return normalizedCategory === normalizedMatch || normalizedCategory.includes(normalizedMatch) || normalizedMatch.includes(normalizedCategory)
                })
            )

            return {
                ...card,
                href: matchedCategory
                    ? `/product?category=${encodeURIComponent(matchedCategory.id)}`
                    : card.href,
            }
        })
    }, [filterData?.categories])


    return (
        <section className="w-full bg-gray-50 py-8 lg:py-20">
            <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-20">

                {/* Top Text Row */}

                <div className="flex flex-col justify-center text-center mx-auto">
                    <span className="text-[16px] leading-5 font-medium text-[#D35565] mb-2 uppercase">Shop By Occasion</span>
                    <h2 className="tobia-medium sm:text-[56px] mb-5 text-[30px] leading-9 sm:leading-14 tracking-tight text-[#252525] max-w-[840px] mx-auto">
                        Every moment has a gift waiting
                    </h2>
                    <p className="font-light max-w-150 mx-auto text-center text-[20px] leading-6 text-[#222222] sm:mt-2">
                        Big moments, small surprises we have got something for all of them.

                    </p>
                </div>
                {isError && (
                    <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-center text-[14px] text-amber-950">
                        <span className="font-medium">Category links couldn&apos;t load.</span>{' '}
                        <span className="text-amber-900/90">You can still browse gift hampers — or </span>
                        <button
                            type="button"
                            onClick={() => void refetch()}
                            className="font-medium text-amber-950 underline underline-offset-2 hover:text-amber-800"
                        >
                            try again
                        </button>
                        .
                    </div>
                )}

                {(isLoading || isFetching) && (
                    <div className="mb-6 h-0.5 w-full overflow-hidden rounded-full bg-[#25252514]" aria-hidden>
                        <div className="animate-product-grid-fetch h-full w-1/3 bg-[#D35565]" />
                    </div>
                )}

                <div className="mt-10 grid grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 md:grid-cols-3">
                    {occasionCards.map((card) => (
                        <OccasionCard
                            key={card.title}
                            src={card.src}
                            alt={card.alt}
                            tagLabel={card.tagLabel}
                            emojiCode={card.emojiCode}
                            href={card.href}
                            title={card.title}
                            description={card.description}
                        />
                    ))}
                </div>

            </div>
        </section>
    );
}