'use client'

import React, { Fragment } from 'react'
import Link from 'next/link'

type CheckoutBreadcrumbsProps = {
  middleLabel?: string | null
}

const CheckoutBreadcrumbs = ({ middleLabel }: CheckoutBreadcrumbsProps) => {
  const crumbs = [
    { label: 'Home', href: '/' },
    ...(middleLabel ? [{ label: middleLabel, href: null }] : []),
    { label: 'Checkout', href: null },
  ]

  return (
    <nav className="flex items-center gap-2">
      {crumbs.map((crumb, i, arr) => (
        <Fragment key={crumb.label}>
          {crumb.href ? (
            <Link
              href={crumb.href}
              className="text-[14px] font-light leading-5 text-[#25252599] hover:text-[#252525] transition-colors"
            >
              {crumb.label}
            </Link>
          ) : (
            <span className="text-[14px] font-light leading-5 text-[#252525]">
              {crumb.label}
            </span>
          )}

          {i < arr.length - 1 && (
            <svg width="6" height="10" viewBox="0 0 6 10" fill="none">
              <path
                d="M1 1L5 5L1 9"
                stroke="#25252599"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </Fragment>
      ))}
    </nav>
  )
}

export default CheckoutBreadcrumbs