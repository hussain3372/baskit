'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import ImageWithEmptyState from '@/components/ui/ImageWithEmptyState'
import { formatPrice, getCartSelectionEntries, updateCartItemGreeting } from '@/utils/cart'
import { readGreetingDraft, writeGreetingDraft } from '@/utils/orderDraft'
import { useCart } from '@/hooks/useCart'
import Image from 'next/image'

type GreetingCardState = {
    enabled: boolean | null
    type: string
    to: string
    from: string
    message: string
}

type CheckoutItemState = ReturnType<typeof useCart>['items'][number] & {
    greeting: GreetingCardState
}

const greetingTypes = [
    'Birthday',
    'Anniversary',
    'Wedding',
    'Get Well Soon',
    'Thank You',
    'Just Because',
]

const Breadcrumb = () => (
    <nav className="flex items-center gap-2">
        {[
            { label: 'Home', href: '/' },

            { label: 'Baskit', href: null },
        ].map((crumb, i, arr) => (
            <React.Fragment key={i}>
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
                        <path d="M1 1L5 5L1 9" stroke="#25252599" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                )}
            </React.Fragment>
        ))}
    </nav>
)

type CartRowProps = {
    item: CheckoutItemState
    onQuantityChange: (id: string, quantity: number) => void
    onRemove: (id: string) => void
    onGreetingChange: (
        id: string,
        field: keyof GreetingCardState,
        value: string | boolean | null
    ) => void
}

const CartRow = ({ item, onQuantityChange, onRemove, onGreetingChange, }: CartRowProps) => {
    const greetingCheckboxRef = useRef<HTMLInputElement | null>(null)
    const greetingTypeDropdownRef = useRef<HTMLDivElement | null>(null)
    const [isGreetingTypeOpen, setIsGreetingTypeOpen] = useState(false)
    const greetingEnabled = item.greetingEnabled ?? item.greeting.enabled ?? null

    useEffect(() => {
        if (greetingCheckboxRef.current) {
            greetingCheckboxRef.current.indeterminate = false
        }
    }, [greetingEnabled])

    useEffect(() => {
        const handleDocumentClick = (event: MouseEvent) => {
            if (
                greetingTypeDropdownRef.current &&
                !greetingTypeDropdownRef.current.contains(event.target as Node)
            ) {
                setIsGreetingTypeOpen(false)
            }
        }

        document.addEventListener('mousedown', handleDocumentClick)
        return () => document.removeEventListener('mousedown', handleDocumentClick)
    }, [])

    useEffect(() => {
        if (!greetingEnabled) {
            setIsGreetingTypeOpen(false)
        }
    }, [greetingEnabled])

    const selectedGreetingType = item.greeting.type || 'Select type'

    return (
        <div className="max-w-[708px]">
            <div className="flex items-start gap-5 sm:gap-6">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden sm:h-[140px] sm:w-[180px]">
                    <ImageWithEmptyState
                        src={item.imageUrl}
                        alt={item.name}
                        className="object-contain p-2"
                        sizes="140px"
                    />
                </div>

                <div className="flex-1 pt-1">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h3 className="text-[18px] sm:text-[20px] font-medium text-[#252525] leading-6">
                                {item.name}
                            </h3>
                            {/* {getCartSelectionEntries(item.customization).length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1">
                                {getCartSelectionEntries(item.customization).map((entry) => {
                                    const isColorValue =
                                        typeof entry.value === 'string' &&
                                        /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(entry.value.trim())

                                    return (
                                        <div key={entry.label} className="flex items-center gap-1">
                                            <p className="text-[12px] leading-4 text-[#25252599]">
                                                {entry.label}:
                                            </p>
                                            {isColorValue ? (
                                                <span
                                                    className="inline-block h-4 w-4 rounded-full border border-[#25252533]"
                                                    style={{ backgroundColor: entry.value }}
                                                    title={entry.label}
                                                />
                                            ) : (
                                                <p className="text-[12px] leading-4 text-[#252525]">
                                                    {entry.value}
                                                </p>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )} */}
                            <p className="text-[16px] leading-5 tobia-medium text-[#252525] mt-1.5">
                                {formatPrice(item.unitPrice * item.quantity)}
                            </p>
                        </div>

                        <button
                            onClick={() => onRemove(item.id)}
                            className="self-start text-[14px] mt-3 text-brand-contrast hover:opacity-80 transition-opacity"
                            aria-label={`Remove ${item.name}`}
                        >
                            <Image src="/images/icons/delete.svg" alt="del" height={20} width={20} />
                        </button>
                    </div>

                    <div className="sm:mt-10 mt-6 flex sm:items-center gap-4 sm:flex-row flex-col sm:justify-between">
                        <div className="flex items-center border border-[#25252533] w-fit h-8">
                            <button
                                onClick={() => onQuantityChange(item.id, Math.max(1, item.quantity - 1))}
                                className="w-6 h-full flex items-center justify-center text-[#252525] transition-colors text-[16px]"
                            >
                                −
                            </button>
                            <span className="w-8 tobia-normal text-center text-[16px] text-[#252525]">
                                {item.quantity}
                            </span>
                            <button
                                onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                                className="w-6 h-full flex items-center justify-center text-[#252525] transition-colors text-[16px]"
                            >
                                +
                            </button>
                        </div>
                        {/* <label className="flex items-center gap-2 text-[13px] text-[#252525] cursor-pointer">

                            <input
                                ref={greetingCheckboxRef}
                                type="checkbox"
                                checked={greetingEnabled !== false}
                                onChange={(e) => {
                                    onGreetingChange(item.id, 'enabled', e.target.checked)
                                    updateCartItemGreeting(item.id, e.target.checked)
                                }}
                                className="h-4 w-4 appearance-none border border-[#25252533] cursor-pointer checked:bg-black checked:border-black rounded-sm relative checked:after:content-['✓'] checked:after:text-white checked:after:text-[8px] checked:after:absolute checked:after:inset-0 checked:after:flex checked:after:items-center checked:after:justify-center"
                            />
                            Include greeting card
                        </label> */}
                    </div>
                </div>
            </div>

            {greetingEnabled !== false && (
                <div className="pt-8">
                    <div className="flex items-center justify-between gap-4">
                        <h4 className="text-[18px] sm:text-[24px] leading-7 tobia-normal text-[#252525]">
                            Greeting card
                        </h4>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {/* Select type */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[14px] leading-5 text-[#252525] font-normal">
                                Select type
                            </label>

                            <div ref={greetingTypeDropdownRef} className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsGreetingTypeOpen((prev) => !prev)}
                                    className="flex w-full items-center justify-between border border-[#25252533] bg-transparent p-2 text-left text-[14px] leading-5 text-[#25252599] outline-none transition-colors hover:border-[#252525]"
                                >
                                    <span className={`${item.greeting.type ? 'text-[#252525]' : 'text-[#25252599]'}`}>
                                        {selectedGreetingType}
                                    </span>

                                    <span className="ml-3 flex h-7 w-7 items-center justify-center text-[#25252599] transition-transform duration-200">
                                        <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                                            <path
                                                d="M1 1L5 5L9 1"
                                                stroke="#25252599"
                                                strokeWidth="1.2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    </span>
                                </button>

                                {isGreetingTypeOpen && (
                                    <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 max-h-60 overflow-y-auto border border-[#25252533] bg-[#F7F4EC]">
                                        <div className="p-1">
                                            {greetingTypes.map((t) => {
                                                const isSelected = item.greeting.type === t

                                                return (
                                                    <button
                                                        key={t}
                                                        type="button"
                                                        onClick={() => {
                                                            onGreetingChange(item.id, 'type', t)
                                                            setIsGreetingTypeOpen(false)
                                                        }}
                                                        className={`flex w-full items-center justify-between px-3 py-3 text-left text-[14px] leading-5 transition-colors ${isSelected
                                                            ? 'bg-[#252525] text-white'
                                                            : 'text-[#252525] hover:bg-[#2525250d]'
                                                            }`}
                                                    >
                                                        <span>{t}</span>

                                                        {/* {isSelected && (
                                                            <span className="text-[11px] uppercase tracking-[0.18em] text-white/80">
                                                                Selected
                                                            </span>
                                                        )} */}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* To */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[14px] leading-5 text-[#252525] font-normal">To</label>
                            <input
                                type="text"
                                placeholder="e.g Hania"
                                value={item.greeting.to}
                                onChange={(e) => onGreetingChange(item.id, 'to', e.target.value)}
                                className="border border-[#25252533] bg-transparent text-[14px] leading-5 text-[#25252599] placeholder:text-[#25252599] p-3 outline-none focus:border-[#252525] transition-colors"
                            />
                        </div>

                        {/* From */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[14px] leading-5 text-[#252525] font-normal">From</label>
                            <input
                                type="text"
                                placeholder="e.g Atif"
                                value={item.greeting.from}
                                onChange={(e) => onGreetingChange(item.id, 'from', e.target.value)}
                                className="border border-[#25252533] bg-transparent text-[13px] text-[#25252599] placeholder:text-[#25252599] p-3 outline-none focus:border-[#252525] transition-colors"
                            />
                        </div>
                    </div>

                    <div className="mt-3 flex flex-col gap-2">
                        <label className="text-[14px] leading-5 text-[#252525] font-normal">
                            Greeting message
                        </label>

                        <textarea
                            placeholder="Type greeting card message..."
                            value={item.greeting.message}
                            onChange={(e) => onGreetingChange(item.id, 'message', e.target.value)}
                            rows={4}
                            className="w-full border border-[#25252533] bg-transparent text-[14px] leading-5 text-[#252525] placeholder:text-[#25252566] p-3 outline-none focus:border-[#252525] transition-colors resize-none"
                        />
                    </div>
                </div>
            )}
        </div>
    )
}

export default function CheckoutPage() {
    const router = useRouter()
    const { items, subtotal, updateQuantity, removeItem } = useCart()
    const [greetingState, setGreetingState] = useState<Record<string, GreetingCardState>>(() => readGreetingDraft())

    useEffect(() => {
        setGreetingState((prev) => {
            const nextState: Record<string, GreetingCardState> = {}
            items.forEach((item) => {
                nextState[item.id] = {
                    ...(prev[item.id] ?? {
                        type: '',
                        to: '',
                        from: '',
                        message: '',
                    }),
                    enabled: item.greetingEnabled ?? null,
                }
            })
            return nextState
        })
    }, [items])

    useEffect(() => {
        writeGreetingDraft(greetingState)
    }, [greetingState])

    const checkoutItems = useMemo<CheckoutItemState[]>(() => {
        return items.map((item) => ({
            ...item,
            greetingEnabled: item.greetingEnabled ?? null,
            greeting: greetingState[item.id] ?? {
                enabled: null,
                type: '',
                to: '',
                from: '',
                message: '',
            },
        }))
    }, [items, greetingState])

    const handleGreetingChange = (
        id: string,
        field: keyof GreetingCardState,
        value: string | boolean | null
    ) => {
        setGreetingState((prev) => ({
            ...prev,
            [id]: {
                ...(prev[id] ?? {
                    enabled: null,
                    type: '',
                    to: '',
                    from: '',
                    message: '',
                }),
                [field]: value,
            },
        }))
    }

    const handleProceedToShipping = () => {
        writeGreetingDraft(greetingState)
        router.push('/shipping')
    }

    return (
        <div className="max-w-[1440px] mx-auto sm:px-9 px-6 lg:px-20 py-8">
            {/* <Breadcrumb /> */}

            <div className="mt-8 sm:px-9 lg:px-10">
                {items.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="text-[16px] text-[#25252599] font-light">Your baskit is empty.</p>
                    </div>
                ) : (
                    // <div className="flex items-start gap-8 xl:gap-16">


                    //     <div className="flex min-w-0 w-[708px] space-y-15">
                    //         {checkoutItems.map((item) => (
                    //             <CartRow
                    //                 key={item.id}
                    //                 item={item}
                    //                 onQuantityChange={updateQuantity}
                    //                 onRemove={removeItem}
                    //                 onGreetingChange={handleGreetingChange}
                    //             />
                    //         ))}
                    //     </div>


                    //     <div className="shrink-0 hidden lg:block self-start sticky top-8 overflow-hidden  w-[360px] max-w-[360px]">
                    //         <Image
                    //             src="/images/product-anime.gif"
                    //             alt="decorative"
                    //             width={432}
                    //             height={280}
                    //             unoptimized
                    //             className="scale-120"
                    //         />
                    //     </div>

                    // </div>
                    <div className="grid grid-cols-1 lg:grid-cols-[708px_432px] gap-8 xl:gap-16">

                        {/* Left — cart items + action bar */}
                        <div className="flex flex-col gap-10">
                            <div className="space-y-15">
                                {checkoutItems.map((item) => (
                                    <CartRow
                                        key={item.id}
                                        item={item}
                                        onQuantityChange={updateQuantity}
                                        onRemove={removeItem}
                                        onGreetingChange={handleGreetingChange}
                                    />
                                ))}
                            </div>

                            <div className="flex items-center lg:flex-row flex-col sm:justify-between gap-4">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    className="border border-[#252525] min-w-50 text-center text-[18px] w-full lg:w-auto text-[#252525] font-normal leading-6 px-5 py-3 hover:bg-[#f5f0e8] transition-colors"
                                >
                                    Go Back
                                </button>
                                <button
                                    onClick={handleProceedToShipping}
                                    className="bg-[#252525] text-gray-50 font-normal text-[18px] w-full lg:w-auto leading-6 font-light px-5 py-3 hover:opacity-90 transition-opacity text-center"
                                >
                                    Proceed to Payment
                                </button>
                            </div>
                        </div>

                        {/* Right — gif */}
                        <div className="hidden lg:block self-start sticky top-8 overflow-hidden">
                            <Image
                                src="/images/product-anime.gif"
                                alt="decorative"
                                width={432}
                                height={280}
                                unoptimized
                                className="scale-120"
                            />
                        </div>

                    </div>
                )}
            </div>

            {/* Bottom action bar */}
            {/* <div className="mt-10 sm:px-9 lg:px-30">
                <div className="flex items-center lg:flex-row flex-col sm:justify-between gap-4 max-w-[708px]">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="border border-[#252525] min-w-50 text-center text-[18px] w-full lg:w-auto text-[#252525] font-normal leading-6 px-5 py-3 hover:bg-[#f5f0e8] transition-colors"
                    >
                        Go Back
                    </button>

                    <div className="flex w-full lg:w-auto items-center justify-between gap-4 border border-[#25252533] px-5 py-3 sm:min-w-[200px]">
                        <span className="text-[16px] text-[#25252599]">Subtotal</span>
                        <span className="text-[18px] text-[#252525] tobia-normal">{formatPrice(subtotal)}</span>
                    </div>

                    <button
                        onClick={handleProceedToShipping}
                        className="bg-[#252525] text-gray-50 text-[18px] w-full lg:w-auto leading-6 font-light px-5 py-3 hover:opacity-90 transition-opacity text-center"
                    >
                        Proceed to Payment
                    </button>
                </div>
            </div> */}
        </div>
    )
}