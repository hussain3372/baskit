'use client'

import React from 'react'
import Image from 'next/image'

// ---------- Types ----------
type Review = {
  id: number
  name: string
  location: string
  review: string
  avatar: string
  productImage: string
  productName: string
  productPrice: string
  rating: number
}

// ---------- Static Data ----------
const reviews: Review[] = [
  {
    id: 1,
    name: 'Ayesha Noor',
    location: 'Lahore',
    review:
      'The bouquet was beautifully arranged and looked very premium. Delivery was on time, and the packaging felt elegant. Perfect for gifting.',
    avatar: 'A',
    productImage: '/images/bouqet1.png',
    productName: 'Mom’s Little Garden',
    productPrice: 'PKR 10,500',
    rating: 5,
  },
  {
    id: 2,
    name: 'Hassan Ali',
    location: 'Lahore',
    review:
      'Bohat acha experience tha. Basket ki packaging neat thi aur items bhi fresh lag rahe thay. Gift receive karne wale ko bohat pasand aya.',
    avatar: 'H',
    productImage: '/images/basket1.png',
    productName: 'Birthday Bloom',
    productPrice: 'PKR 6,500',
    rating: 5,
  },
  {
    id: 3,
    name: 'Maham Raza',
    location: 'Lahore',
    review:
      'Really loved the presentation. The flowers were fresh, the colors looked soft and premium, and the whole gift felt very thoughtfully prepared.',
    avatar: 'M',
    productImage: '/images/bouqet2.png',
    productName: 'The Ammi Bloom',
    productPrice: 'PKR 4,500',
    rating: 5,
  },
  {
    id: 4,
    name: 'Usman Javed',
    location: 'Lahore',
    review:
      'Order bilkul time par deliver hua. Basket ki finishing bohat clean thi aur chocolates bhi achi quality ki thin. Overall paisay worth thay.',
    avatar: 'U',
    productImage: '/images/basket2.png',
    productName: 'Luxe Celebration',
    productPrice: 'PKR 7,000',
    rating: 5,
  },
  {
    id: 5,
    name: 'Zainab Ahmed',
    location: 'Lahore',
    review:
      'The gift looked even better than expected. I liked how minimal and graceful the packaging was. It felt suitable for a special occasion.',
    avatar: 'Z',
    productImage: '/images/bouqet3.png',
    productName: 'Golden Smiles',
    productPrice: 'PKR 7,000',
    rating: 5,
  },
  {
    id: 6,
    name: 'Bilal Sheikh',
    location: 'Lahore',
    review:
      'Maine mother’s day ke liye order kiya tha aur result bohat acha tha. Flowers fresh thay, card bhi cute tha, aur presentation premium lagi.',
    avatar: 'B',
    productImage: '/images/bouqet2.png',
    productName: 'The Ammi Bloom',
    productPrice: 'PKR 4,500',
    rating: 5,
  },
]

const rowOne = reviews.slice(0, 3)
const rowTwo = reviews.slice(3, 6)

// ---------- Star Rating ----------
const StarRating = ({ count }: { count: number }) => (
  <div className="flex items-center gap-0.5 sm:gap-1">
    {Array.from({ length: count }).map((_, i) => (
      <svg
        key={i}
        className="h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]"
        viewBox="0 0 18 18"
        fill="none"
      >
        <path
          d="M9 1.5L11.0063 6.56625L16.5 7.07625L12.375 10.6988L13.6238 16.065L9 13.2525L4.37625 16.065L5.625 10.6988L1.5 7.07625L6.99375 6.56625L9 1.5Z"
          fill="#E8A020"
        />
      </svg>
    ))}
  </div>
)

// ---------- Review Card ----------
const ReviewCard = ({ review }: { review: Review }) => (
  <div className="review-card flex h-full w-full max-w-[496px] flex-col rounded-[12px] border border-[#2525250F] bg-[#F7F6EA] p-4 sm:p-5">
    <div className="mb-3 flex items-start justify-between sm:mb-4">
      <div>
        <h3 className="tobia-normal text-[16px] leading-5 text-[#222222] sm:text-[18px] sm:leading-6">
          {review.name}
        </h3>
        <p className="mt-0.5 text-[13px] font-light leading-4 text-[#6D6D6D] sm:text-[14px] sm:leading-5">
          {review.location}
        </p>
      </div>

      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FFFEF2] text-[18px] font-medium text-brand-contrast sm:h-12 sm:w-12 sm:text-[20px]">
        {review.avatar}
      </div>
    </div>

    <div className="font-serif text-[38px] leading-none text-brand-contrast sm:text-[50px]">
      &ldquo;
    </div>

    <p className="-mt-3 flex-1 text-[14px] font-light leading-5 text-[#252525] sm:-mt-4 sm:text-[16px]">
      {review.review}
    </p>

    <hr className="my-3 border-[#2525251F] sm:my-4" />

    {/* Product Row */}
    <div className="flex items-center gap-3 rounded-[4px] bg-[#FFFEF2] px-3 py-2 sm:gap-4">
      <div className="relative h-[64px] w-[88px] flex-shrink-0 sm:h-[78px] sm:w-[119px]">
        <Image
          src={review.productImage}
          alt={review.productName}
          fill
          sizes="(max-width: 640px) 120px, 150px"
          className="object-contain"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <StarRating count={review.rating} />

        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-1 text-[14px] font-normal leading-5 text-[#252525] sm:text-[16px]">
            {review.productName}
          </p>

          <p className="shrink-0 text-right text-[14px] leading-5 text-[#252525] tobia-normal sm:text-[16px]">
            {review.productPrice}
          </p>
        </div>
      </div>
    </div>
  </div>
)

// ---------- Marquee Row ----------
const MarqueeRow = ({
  items,
  direction,
}: {
  items: Review[]
  direction: 'left' | 'right'
}) => {
  const repeated = [...items, ...items, ...items, ...items, ...items, ...items]

  return (
    <div className="marquee-outer">
      <div
        className={`marquee-track ${direction === 'left' ? 'marquee-left' : 'marquee-right'
          }`}
      >
        {repeated.map((review, index) => (
          <div key={`${review.id}-${index}`} className="marquee-item">
            <ReviewCard review={review} />
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------- Reviews Section ----------
export default function Reviews() {
  return (
    <>
      <style jsx global>{`
        @keyframes marquee-left {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        @keyframes marquee-right {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0);
          }
        }

        .marquee-outer {
          width: 100%;
          overflow: hidden;
        }

        .marquee-track {
          display: flex;
          gap: 20px;
          width: max-content;
          will-change: transform;
          padding: 8px 0;
        }

        .marquee-left {
          animation: marquee-left 60s linear infinite;
        }

        .marquee-right {
          animation: marquee-right 60s linear infinite;
        }

        .marquee-outer:hover .marquee-track {
          animation-play-state: paused;
        }

        .marquee-item {
          width: 496px;
          flex-shrink: 0;
        }

        @media (max-width: 1024px) {
          .marquee-item {
            width: 400px;
          }
        }

        @media (max-width: 640px) {
          .marquee-track {
            gap: 12px;
            padding: 6px 0;
          }

          .marquee-item {
            width: calc(100vw - 32px);
          }

          .marquee-left,
          .marquee-right {
            animation-duration: 45s;
          }
        }
      `}</style>

      <section className="w-full overflow-hidden bg-[#FFFFFF] py-10 sm:py-16 lg:py-20">
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-20">
          <span className="mb-2 block text-[14px] font-medium uppercase leading-5 text-brand-contrast sm:text-[16px]">
            What people are saying
          </span>

          <div className="mb-6 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-start sm:justify-between lg:mb-14">
            <h2 className="max-w-[740px] tobia-medium text-[30px] leading-9 tracking-tight text-[#252525] sm:text-[56px] sm:leading-14">
              Loved by people like you
            </h2>

            <p className="max-w-[388px] text-[16px] font-light leading-6 text-[#222222] sm:mt-2 sm:text-right sm:text-[20px]">
              From surprise baskets to meaningful bouquets real gifts, real
              reactions, delivered across Lahore.
            </p>
          </div>
        </div>

        <div className="mb-1">
          <MarqueeRow items={rowOne} direction="left" />
        </div>

        <MarqueeRow items={rowTwo} direction="right" />
      </section>
    </>
  )
}
