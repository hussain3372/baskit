'use client'

import React, { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/button/Button'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Navigation, Autoplay } from 'swiper/modules'
import { Heart } from 'lucide-react'
import { useUserProducts } from '@/hooks/useUserProducts'
import { useModal } from '@/hooks/useModal'
import { Favourite } from '@/api/favourite'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import { addItemToCart, normalizeImageUrl, openCartDrawer } from '@/utils/cart'
import ConfirmationModal from '@/components/example/ModalExample/ConfirmationModal'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'

type Product = {
    id: string
    slug: string
    image: string
    name: string
    description: string
    price: string
    is_favorite: boolean
}

// ---------- Product Card ----------
const ProductCard = ({
    product,
    onFavoriteClick,
    isFavoriteLoading,
}: {
    product: Product
    onFavoriteClick: (product: Product) => void
    isFavoriteLoading: boolean
}) => {
    const router = useRouter()

    const handleAddToCart = () => {
        addItemToCart({
            id: product.id,
            name: product.name,
            imageUrl: product.image,
            priceLabel: product.price,
            quantity: 1,
        })
        openCartDrawer()
    }

    return (
        <div className="flex flex-col items-center text-center space-y-4 sm:space-y-6 group h-full justify-between">
            {/* Image Container */}
            <div className="relative flex h-80 w-full items-center justify-center overflow-hidden px-3 py-5 transition-all duration-300 group-hover:bg-[#ebd9c7] sm:h-[280px] lg:h-80">
                {/* Wishlist heart */}
                <button
                    type="button"
                    onClick={() => onFavoriteClick(product)}
                    disabled={isFavoriteLoading}
                    className={`absolute top-2 right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full transition-transform hover:scale-110 ${isFavoriteLoading ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'}`}
                    aria-label={product.is_favorite ? 'Remove from favourites' : 'Add to favourites'}
                >
                    <Heart
                        size={24}
                        strokeWidth={1.8}
                        className="transition-colors duration-150"
                        fill={product.is_favorite ? 'red' : 'transparent'}
                        stroke={product.is_favorite ? '#393A1B' : '#252525'}
                    />
                </button>

                <Link href={`/product/${product.slug}`} className="relative block h-full w-full">
                    <div className="h-full w-full">
                        <ImageWithEmptyState
                            src={product.image}
                            alt={product.name}
                            className="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                            sizes="(max-width: 1024px) 50vw, 33vw"
                        />
                    </div>
                </Link>
            </div>

            {/* Info */}
            <div className="space-y-1.5">
                <h3 className="text-[18px] sm:text-[20px] font-medium text-[#252525]">
                    {product.name}
                </h3>
                <p className="flex-1 text-[#252525CC] text-[13px] sm:text-[14px] font-normal leading-5">
                    {product.description}
                </p>
            </div>

            <p className="text-[18px] sm:text-[20px] leading-6 font-semibold text-[#252525]">
                {product.price}
            </p>

            <div className="w-full">
                <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => {
                        router.push(`/product/${product.slug}`)
                    }}
                >
                    Add to Baskit
                </Button>
            </div>
        </div>
    )
}

const SignatureBouquet = () => {
    const router = useRouter()
    const { isOpen, openModal, closeModal } = useModal()

    const { data: apiProducts, isLoading } = useUserProducts({ product_type: 'BOUQUET' })

    const [canUseFavourites, setCanUseFavourites] = useState(false)
    const [favouriteLoadingId, setFavouriteLoadingId] = useState<string | null>(null)
    const [favouriteOverrides, setFavouriteOverrides] = useState<Record<string, boolean>>({})
    const [itemsPerSlide, setItemsPerSlide] = useState(6)

    const favouriteApi = new Favourite()

    useEffect(() => {
        const syncFavouriteAccess = () => {
            const token = localStorage.getItem('accessToken')
            const role = (localStorage.getItem('role') || '').toUpperCase()
            setCanUseFavourites(Boolean(token) && role === 'CUSTOMER')
        }

        syncFavouriteAccess()

        const handleStorage = () => {
            syncFavouriteAccess()
        }

        window.addEventListener('storage', handleStorage)

        return () => {
            window.removeEventListener('storage', handleStorage)
        }
    }, [])

    useEffect(() => {
        const updateItemsPerSlide = () => {
            if (window.innerWidth >= 1024) {
                setItemsPerSlide(6)
            } else if (window.innerWidth >= 640) {
                setItemsPerSlide(4)
            } else {
                setItemsPerSlide(2)
            }
        }

        updateItemsPerSlide()
        window.addEventListener('resize', updateItemsPerSlide)

        return () => {
            window.removeEventListener('resize', updateItemsPerSlide)
        }
    }, [])

    const products: Product[] = useMemo(() => {
        return apiProducts.map((apiProduct: any) => {
            const imageUrl = apiProduct.image_url || apiProduct.base_image_url
            const normalized = normalizeImageUrl(imageUrl)
            return {
                id: apiProduct.id,
                slug: apiProduct.slug,
                image: normalized || '/images/product1.png',
                name: apiProduct.name,
                description: apiProduct.short_description || apiProduct.description || '',
                price: apiProduct.price,
                is_favorite: favouriteOverrides[apiProduct.id] ?? Boolean(apiProduct.is_favorite),
            }
        })
    }, [apiProducts, favouriteOverrides])

    const showSlider = products.length > itemsPerSlide

    const handleFavoriteClick = async (product: Product) => {
        if (!canUseFavourites) {
            openModal()
            return
        }

        try {
            setFavouriteLoadingId(product.id)
            await favouriteApi.addToFavourites(product.id)
            setFavouriteOverrides((prev) => ({
                ...prev,
                [product.id]: !product.is_favorite,
            }))
        } catch (error) {
            console.error('Failed to toggle product favourite:', error)
        } finally {
            setFavouriteLoadingId((prev) => (prev === product.id ? null : prev))
        }
    }

    return (
        <>
            <style jsx global>{`
                .bouquet-swiper .swiper-pagination {
                    position: relative;
                    margin-top: 40px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 6px;
                }

                .bouquet-swiper .swiper-pagination-bullet {
                    width: 28px;
                    height: 5px;
                    border-radius: 999px;
                    background: #25252530;
                    opacity: 1;
                    transition: background 0.3s, width 0.3s;
                    cursor: pointer;
                    margin: 0 !important;
                }

                .bouquet-swiper .swiper-pagination-bullet-active {
                    background: #252525;
                    width: 48px;
                }
            `}</style>

            <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-8 lg:px-20 max-w-[1440px] mx-auto">
                <div className="max-w-[640px] mx-auto space-y-4 sm:space-y-5 text-center mb-10 sm:mb-14 lg:mb-16">
                    <h1 className="text-[#252525] text-[26px] sm:text-[40px] lg:text-[48px] tobia-normal leading-tight">
                        Explore our exclusive signature bouquet collection
                    </h1>
                    <p className="text-[#252525CC] text-[20px] sm:text-[18px] lg:text-[20px] font-normal leading-7">
                        Discover a blooming collection of fresh, handpicked bouquets
                        designed to express every emotion beautifully.
                    </p>
                </div>

                {isLoading && (
                    <div className="text-center py-20 text-gray-500">
                        Loading products...
                    </div>
                )}

                {!isLoading && products.length === 0 && (
                    <div className="text-center py-20 text-gray-500">
                        Exciting new collections are coming soon!
                    </div>
                )}

                {!isLoading && products.length > 0 && (
                    <>
                        {showSlider ? (
                            <Swiper
                                modules={[Pagination, Navigation, Autoplay]}
                                slidesPerView={1}
                                pagination={{ clickable: true }}
                                autoplay={{
                                    delay: 7000,
                                    disableOnInteraction: false,
                                    pauseOnMouseEnter: true,
                                }}
                                speed={900}
                                loop={Math.ceil(products.length / itemsPerSlide) > 1}
                                className="bouquet-swiper"
                            >
                                {Array.from(
                                    { length: Math.ceil(products.length / itemsPerSlide) },
                                    (_, slideIndex) => (
                                        <SwiperSlide key={slideIndex}>
                                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-10 sm:gap-y-12 lg:gap-y-16">
                                                {products
                                                    .slice(
                                                        slideIndex * itemsPerSlide,
                                                        slideIndex * itemsPerSlide + itemsPerSlide
                                                    )
                                                    .map((product) => (
                                                        <ProductCard
                                                            key={product.id}
                                                            product={product}
                                                            onFavoriteClick={handleFavoriteClick}
                                                            isFavoriteLoading={favouriteLoadingId === product.id}
                                                        />
                                                    ))}
                                            </div>
                                        </SwiperSlide>
                                    )
                                )}
                            </Swiper>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-10 sm:gap-y-12 lg:gap-y-16">
                                {products.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        onFavoriteClick={handleFavoriteClick}
                                        isFavoriteLoading={favouriteLoadingId === product.id}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </section>

            <ConfirmationModal
                isOpen={isOpen}
                onClose={closeModal}
                onConfirm={() => router.push('/signin')}
                title="Login required"
                message="You need to login to enable this feature."
                confirmLabel="Sign In"
                cancelLabel="Close"
                variant="info"
            />
        </>
    )
}

export default SignatureBouquet 