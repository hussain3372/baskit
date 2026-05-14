"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Flower2, LogInIcon, Menu, PackagePlus, ShoppingBasket, ShoppingCart } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { openCartDrawer } from "@/utils/cart";
import { MOBILE_MENU_STATE_EVENT, openMobileMenu } from "@/utils/navigation";

const MobileNav = () => {
    const pathname = usePathname();
    const { totalItems } = useCart();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        const handleMenuState = (event: Event) => {
            const customEvent = event as CustomEvent<{ open: boolean }>;
            setIsMenuOpen(Boolean(customEvent.detail?.open));
        };

        window.addEventListener(MOBILE_MENU_STATE_EVENT, handleMenuState as EventListener);
        return () => window.removeEventListener(MOBILE_MENU_STATE_EVENT, handleMenuState as EventListener);
    }, []);

    const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

    const navButtonClass = (active: boolean) =>
        [
            "flex flex-1 items-center justify-center rounded-[20px] py-3 transition-all duration-150 active:scale-95",
            active
                ? "bg-[#1E1E1A]"
                : "hover:bg-[#F0EBE0]",
        ].join(" ");

    const iconClass = (active: boolean) =>
        active ? "text-[#F5F0E8]" : "text-[#9B9486]";

    return (
        <nav className="fixed inset-x-0 bottom-0 flex items-center justify-center pb-2 pt-2 md:hidden z-60">
            <div className="flex items-center gap-1 bg-gray-50 border border-[#E2DBCC] rounded-[28px] px-2.5 py-2 shadow-[0_2px_12px_rgba(0,0,0,0.07)] w-[320px]">

                {/* Menu */}
                <button type="button" onClick={openMobileMenu} className={navButtonClass(isMenuOpen)}>
                    <Menu size={26} strokeWidth={1.8} className={iconClass(isMenuOpen)} />
                </button>

                {/* Bouquets */}
                <Link href="/bouqets" className={navButtonClass(isActive("/bouqets"))}>
                    <Flower2 size={26} strokeWidth={1.8} className={iconClass(isActive("/bouqets"))} />
                </Link>

                {/* Gift Baskets */}
                <Link href="/gift-hampers" className={navButtonClass(isActive("/gift-hampers"))}>
                    <ShoppingBasket size={26} strokeWidth={1.8} className={iconClass(isActive("/gift-hampers"))} />
                </Link>

                {/* Cart */}
                {/* <button type="button" onClick={openCartDrawer} className={`${navButtonClass(totalItems > 0)} relative`}>
                    <ShoppingCart size={26} strokeWidth={1.8} className={iconClass(totalItems > 0)} />
                    {totalItems > 0 && (
                        <span className="absolute top-1.5 right-[calc(50%-18px)] flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C94050] px-1 text-[9px] font-semibold text-white">
                            {totalItems > 99 ? "99+" : totalItems}
                        </span>
                    )}
                </button> */}


                {/* Build Basket */}
                <Link href="/basket-customization" className={navButtonClass(isActive("/basket-customization"))}>
                    <PackagePlus size={26} strokeWidth={1.8} className={iconClass(isActive("/basket-customization"))} />
                </Link>

                <Link href="/user/signin" className={navButtonClass(isActive("/user/signin"))}>
                    <LogInIcon size={26} strokeWidth={1.8} className={iconClass(isActive("/user/signin"))} />
                </Link>

            </div>
        </nav>
    );
}

export default MobileNav;