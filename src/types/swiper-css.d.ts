// Allow importing Swiper's global CSS files in TypeScript
// This prevents "Cannot find module or type declarations for side-effect import"
declare module 'swiper/css';
declare module 'swiper/css/effect-fade';
declare module 'swiper/css/pagination';

// Generic fallback for any other plain CSS imports
declare module '*.css';
