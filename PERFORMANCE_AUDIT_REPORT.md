# Performance Optimization Plan

## 1. Optimize Hero LCP (Largest Contentful Paint)
- **Problem**: `Hero.tsx` uses a heavy `Swiper` library (client-side) which delays the LCP.
- **Fix**:
    - Ensure the static fallback image in `Hero.tsx` matches the first slide perfectly.
    - Add `fetchpriority="high"` to the first slide image.
    - Dynamically import `Swiper` components to reduce the initial JS bundle.

## 2. Eliminate Rendering Waterfalls
- **Problem**: `BestSellersWrapper.tsx` uses `ssr: false`.
- **Fix**: Enable SSR for `BestSellers` and use a skeleton that matches the final layout.

## 3. Font Optimization & CLS reduction
- **Problem**: Duplicate font loading and `display: 'swap'` causing layout shifts.
- **Fix**: 
    - Remove redundant `@font-face` declarations in `globals.css`.
    - Rely solely on `next/font` in `layout.tsx`.
    - Adjust `size-adjust` to minimize CLS during font swaps.

## 4. Heavy Library Optimization
- **Problem**: `GSAP`, `ApexCharts`, and `FullCalendar` are loaded in the main bundle or early in the page life.
- **Fix**: Use `next/dynamic` with `ssr: false` for these libraries and only load them when needed.

## 5. Image Sizes & Formats
- **Problem**: Missing `sizes` attributes and potential `sharp` dependency issues.
- **Fix**: 
    - Add accurate `sizes` to all `next/image` components.
    - Verify `sharp` is correctly utilized for server-side optimization.

## 6. INP Improvements
- **Problem**: Heavy marquee in `Reviews.tsx` and potential blocking event handlers.
- **Fix**: 
    - Optimize the marquee in `Reviews.tsx` to reduce DOM complexity.
    - Use `useTransition` for non-urgent state updates.
