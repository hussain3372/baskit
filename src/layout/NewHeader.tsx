
"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { ChevronRight, LogOut, Search, X, Heart, User, Phone, Mail, MapPin } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingCart } from 'lucide-react';
import CartDrawer from "@/app/(user-pages)/product/CartDrawer";
import { useCart } from "@/hooks/useCart";
import { CART_OPEN_EVENT } from "@/utils/cart";
import Button from "@/components/ui/button/Button";
import { useAuth } from "@/hooks/useAuth";
import { UserProduct } from "@/api/userProducts";
import type { ApiProduct } from "@/api/userProducts/types";
import { Favourite } from "@/api/favourite";
import { EncryptedEmail } from "@/components/ui/EncryptedEmail";
import { MOBILE_MENU_OPEN_EVENT, MOBILE_MENU_STATE_EVENT } from "@/utils/navigation";
import { ArrowRight } from 'lucide-react';
import LogOutModal from "@/app/(user-pages)/NewHome/LogOutModal";
const FAVORITES_UPDATED_EVENT = "favorites-updated";

const navLinks = [
  { label: "Gift Baskets", href: "/gift-hampers" },
  { label: "Flower Bouquets", href: "/bouqets" },
  { label: "Build your Basket", href: "/basket-customization" },
];

const NewHeader = () => {
  const { totalItems } = useCart();
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSidebarSearchOpen, setIsSidebarSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<ApiProduct[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [storedRole, setStoredRole] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasFavourites, setHasFavourites] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)

  const searchInputRef = useRef<HTMLInputElement>(null);
  const modalSearchInputRef = useRef<HTMLInputElement>(null);
  const searchReq = useRef(0);

  const isCustomer = storedRole === "CUSTOMER";
  const isHomePage = pathname === "/";
  const isFavoritesPage = pathname === "/favorites";
  const headerBg = isHomePage && !isScrolled
    ? "bg-transparent"
    : "bg-[#FFFEF2]";

  const closeSidebar = () => {
    setMenuOpen(false);
    setIsSidebarSearchOpen(false);
  };

  const openSearchModal = () => {
    setIsSearchOpen(true);
    setSearchTerm("");
    setSearchResults([]);
  };

  const closeSearchModal = () => {
    setIsSearchOpen(false);
    setSearchTerm("");
    setSearchResults([]);
  };

  useEffect(() => {
    setStoredRole((localStorage.getItem("role") || "").toUpperCase());
    const handler = () => setIsCartOpen(true);
    window.addEventListener(CART_OPEN_EVENT, handler);
    return () => window.removeEventListener(CART_OPEN_EVENT, handler);
  }, []);

  useEffect(() => {
    const handleOpenMenu = () => setMenuOpen(true);
    window.addEventListener(MOBILE_MENU_OPEN_EVENT, handleOpenMenu);
    return () => window.removeEventListener(MOBILE_MENU_OPEN_EVENT, handleOpenMenu);
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent(MOBILE_MENU_STATE_EVENT, {
        detail: { open: menuOpen },
      })
    );
  }, [menuOpen]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-profile-root]")) setIsProfileOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const favouriteApi = new Favourite();
    const fetchFavouriteState = async () => {
      const token = localStorage.getItem("accessToken");
      const role = (localStorage.getItem("role") || "").toUpperCase();
      if (!token || role !== "CUSTOMER") {
        setHasFavourites(false);
        return;
      }
      try {
        const favourites = await favouriteApi.getFavourites();
        setHasFavourites(favourites.length > 0);
      } catch {
        setHasFavourites(false);
      }
    };
    fetchFavouriteState();
    window.addEventListener(FAVORITES_UPDATED_EVENT, fetchFavouriteState);
    return () => window.removeEventListener(FAVORITES_UPDATED_EVENT, fetchFavouriteState);
  }, [pathname]);

  // Focus modal input when modal opens
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => modalSearchInputRef.current?.focus(), 80);
      // Lock body scroll
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isSearchOpen]);

  // Close modal on route change
  useEffect(() => {
    closeSearchModal();
    setIsSidebarSearchOpen(false);
  }, [pathname]);

  // Escape key closes modal
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSearchOpen) closeSearchModal();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isSearchOpen]);

  // Search debounce — works for both modal and sidebar
  useEffect(() => {
    const query = searchTerm.trim();
    if ((!isSearchOpen && !isSidebarSearchOpen) || !query) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }
    const id = ++searchReq.current;
    const t = setTimeout(async () => {
      setIsSearching(true);
      try {
        const api = new UserProduct();
        const res = await api.getUserProducts({ search: query });
        if (searchReq.current === id) setSearchResults(Array.isArray(res) ? res.slice(0, 8) : []);
      } catch {
        if (searchReq.current === id) setSearchResults([]);
      } finally {
        if (searchReq.current === id) setIsSearching(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [isSearchOpen, isSidebarSearchOpen, searchTerm]);

  const handleLogout = async () => {
    await signOut();
    setIsProfileOpen(false);
    closeSidebar();
    router.push("/");
  };

  const getProductRoute = (product: ApiProduct) => {
    const slug = String((product as ApiProduct & { slug?: string }).slug || "").trim();
    return `/product/${slug || product.id}`;
  };

  const getProductImage = (product: ApiProduct) => {
    const mediaImage =
      product.media?.find((item) => item.is_primary)?.media_url ||
      product.media?.[0]?.media_url;
    const imageUrl = product.image_url || product.base_image_url || mediaImage;
    if (!imageUrl) return "/images/logo-new.png";
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) return imageUrl;
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
    if (!apiBase) return imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`;
    return `${apiBase}${imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`}`;
  };

  const goToProduct = (p: ApiProduct) => {
    router.push(getProductRoute(p));
    closeSearchModal();
    closeSidebar();
    setSearchTerm("");
  };
  const handleLogoutConfirm = async () => {
    setIsLogoutModalOpen(false)
    await handleLogout()
  }
  return (
    <>
      <header className={`fixed top-0 z-50 w-full transition-colors duration-500 ${headerBg} ${isScrolled ? "shadow-[0_1px_0_#00000014]" : ""}`}>
        <div className={`max-w-[1440px] mx-auto flex items-center justify-between px-6 md:px-12 lg:px-20 h-[60px] ${isHomePage && !isScrolled ? "text-white" : "text-black"}`}>

          {/* LEFT: Logo */}
          <div className="flex items-center gap-4 shrink-0">
            <Link href="/">
              <Image
                src={
                  isHomePage && !isScrolled
                    ? "/images/white-logo.png"
                    : "/images/logo-black-new.png"
                }
                width={110}
                height={30}
                alt="logo"
              />
            </Link>
          </div>

          {/* CENTER: Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8 absolute left-1/2 -translate-x-1/2 group">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`text-[14px] leading-5 whitespace-nowrap transition
        ${pathname === item.href
                    ? "font-bold"
                    : isHomePage && !isScrolled
                      ? "text-gray-50"
                      : "text-[#222222]"
                  }
        group-hover:opacity-40 hover:opacity-100!
      `}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* RIGHT: Action Icons */}
          <div className="flex items-center gap-4 md:gap-5 shrink-0">

            {/* Search icon — desktop only. Becomes X when modal is open */}
            <button
              className="hidden md:flex items-center justify-center"
              onClick={isSearchOpen ? closeSearchModal : openSearchModal}
              aria-label={isSearchOpen ? "Close search" : "Open search"}
            >
              {isSearchOpen ? (
                <X
                  size={24}
                  className="text-[#222222] transition-all duration-200"
                />
              ) : (
                <Search
                  size={24}
                  className={`transition-all duration-200 ${isHomePage && !isScrolled ? "text-white" : "text-[#222222]"}`}
                />
              )}
            </button>

            {/* Profile — desktop only */}
            <div className="relative hidden md:block" data-profile-root>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                aria-label="Open account menu"
                aria-haspopup="menu"
                aria-expanded={isProfileOpen}
                className="mt-1"
              >
                <User size={24} className={isHomePage && !isScrolled ? "text-white" : "text-[#222222]"} />
              </button>
              {isProfileOpen && (
                <div className="absolute right-0 top-full mt-4 w-[320px] bg-[#FFFEF2] p-5 shadow-[0_12px_30px_rgba(37,37,37,0.18)]">
                  {isCustomer ? (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="overflow-hidden">
                          <Image
                            src="/images/icons/profile2.svg"
                            width={52}
                            height={52}
                            alt="Profile"
                          />
                        </div>
                        <Link
                          href="/profile"
                          onClick={() => setIsProfileOpen(false)}
                          className="cursor-pointer"
                        >
                          <p className="text-[16px] leading-5 text-[#252525] tobia-normal">
                            {user?.data?.first_name || "Customer"} {user?.data?.last_name || ""}
                          </p>
                          <p className="text-[14px] leading-5 text-[#25252599] font-normal">
                            {user?.data?.email || ""}
                          </p>
                        </Link>
                      </div>
                      {/* <div className="my-5 h-px bg-[#2525251A]" /> */}
                      <div className="mt-8">
                        {/* <Link
                          href="#"
                          onClick={() => setIsProfileOpen(false)}
                          className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] flex items-center justify-between text-[16px] leading-5 text-[#252525CC]"
                        >
                          <span>Drafts</span>
                          <ChevronRight size={30} strokeWidth={1.25} className="text-[#25252599]" />
                        </Link> */}
                        <Link
                          href="/my-orders"
                          onClick={() => setIsProfileOpen(false)}
                          className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] flex items-center justify-between text-[16px] leading-5 text-[#252525CC]"
                        >
                          <span>My orders</span>
                          <ArrowRight size={30} strokeWidth={1.25} className="text-[#25252599]" />
                        </Link>
                      </div>
                      {/* <div className="my-5 h-px bg-[#2525251A]" /> */}
                      <div className="space-y-3">
                        {/* <Link
                          href="/settings"
                          onClick={() => setIsProfileOpen(false)}
                          className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] flex items-center justify-between text-[16px] leading-5 text-[#252525CC]"
                        >
                          <span>Account settings</span>
                          <ChevronRight size={30} strokeWidth={1.25} className="text-[#25252599]" />
                        </Link> */}
                        <Link
                          href="/help"
                          onClick={() => setIsProfileOpen(false)}
                          className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] flex items-center justify-between text-[16px] leading-5 text-[#252525CC]"
                        >
                          <span>Help & support</span>
                          <ArrowRight size={30} strokeWidth={1.25} className="text-[#25252599]" />
                        </Link>
                      </div>
                      <div className="my-5 h-px bg-[#2525251F]" />
                      <button
                        type="button"
                        // onClick={handleLogout}
                        onClick={() => { setIsLogoutModalOpen(true); setIsProfileOpen(false); closeSidebar(); }}
                        className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] flex w-full items-center justify-between text-[16px] leading-5 text-[#252525CC]"
                      >
                        <span>Logout</span>
                        <LogOut size={28} strokeWidth={1.5} className="text-[#25252599]" />
                      </button>
                    </>
                  ) : (
                    <>
                      <h3 className="text-[16px] leading-5 text-[#252525] font-normal">Welcome</h3>
                      <p className="mt-2 text-[14px] leading-5 text-[#25252599] font-normal">
                        Sign in to track orders and save your preferences.
                      </p>
                      <Button
                        variant="primary"
                        onClick={() => {
                          router.push("/user/signin");
                          setIsProfileOpen(false);
                        }}
                        className="w-full my-8"
                      >
                        Sign in
                      </Button>
                      <div className="space-y-3">
                        <Link
                          href="/track-order"
                          onClick={() => setIsProfileOpen(false)}
                          className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] flex items-center justify-between text-[16px] leading-5 text-[#252525CC]"
                        >
                          <span>Track order</span>
                          <ChevronRight size={22} strokeWidth={1.5} className="text-[#25252599]" />
                        </Link>
                        <Link
                          href="/help"
                          onClick={() => setIsProfileOpen(false)}
                          className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] flex items-center justify-between text-[16px] leading-5 text-[#252525CC]"
                        >
                          <span>Help & support</span>
                          <ChevronRight size={22} strokeWidth={1.5} className="text-[#25252599]" />
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Favorites — desktop only */}
            <Link href="/favorites" className="hidden md:block" aria-label="Favorites">
              <Heart
                size={24}
                className={`transition-all ${isFavoritesPage
                  ? "fill-red-500 text-red-500"
                  : isHomePage && !isScrolled
                    ? "text-white hover:text-red-400"
                    : "text-[#222222] hover:text-red-500"
                  }`}
              />
            </Link>

            {/* Cart — desktop only, mobile uses the bottom nav */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center"
              aria-label="Cart"
            >
              <ShoppingCart
                size={24}
                className={isHomePage && !isScrolled ? "text-white" : "text-[#222222]"}
              />
              <span className="ml-1 text-xs">( {totalItems} )</span>
            </button>
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────
          FULL-SCREEN SEARCH MODAL
          Slides down from top, covers entire viewport
      ───────────────────────────────────────────── */}
      <div
        className={`fixed inset-0 z-[80] bg-[#FFFEF2] flex flex-col transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isSearchOpen
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 -translate-y-8 pointer-events-none"
          }`}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
      >
        {/* Modal Header — same height as site header (60px) */}
        <div className="h-[60px] flex items-center justify-between px-6 md:px-12 lg:px-20 border-b border-[#2525251A] shrink-0">
          {/* Logo in modal header */}
          <Link href="/" onClick={closeSearchModal}>
            <Image
              src="/images/logo-black-new.png"
              width={110}
              height={30}
              alt="logo"
            />
          </Link>
          {/* Close button replaces search icon */}
          <button
            onClick={closeSearchModal}
            aria-label="Close search"
            className="flex items-center justify-center text-[#222222] hover:opacity-60 transition-opacity duration-150"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Input Row */}
        <div className="px-6 md:px-12 lg:px-20 pt-10 pb-6 shrink-0">
          <div className="flex items-center gap-4 border-b-2 border-[#252525] pb-3">
            <Search size={28} className="text-[#25252566] shrink-0" />
            <input
              ref={modalSearchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchResults.length > 0) goToProduct(searchResults[0]);
              }}
              placeholder="Search products..."
              className="flex-1 bg-transparent text-[28px] md:text-[36px] lg:text-[48px] leading-tight font-light text-[#252525] placeholder:text-[#25252533] outline-none caret-[#252525] min-w-0"
            />
            {/* {searchTerm && (
              <button
                onClick={() => { setSearchTerm(""); setSearchResults([]); modalSearchInputRef.current?.focus(); }}
                className="shrink-0 text-[#25252566] hover:text-[#252525] transition-colors duration-150"
                aria-label="Clear search"
              >
                <X size={22} />
              </button>
            )} */}
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto px-6 md:px-12 lg:px-20 pb-10">
          {/* Idle state — no query entered */}
          {!searchTerm.trim() && (
            <p className="text-[15px] tracking-[2px] text-[#25252540] font-medium mt-2">
              Start typing to search our products
            </p>
          )}

          {/* Searching spinner */}
          {searchTerm.trim() && isSearching && (
            <p className="text-[14px] text-[#25252599] mt-2">Searching...</p>
          )}

          {/* No results */}
          {searchTerm.trim() && !isSearching && searchResults.length === 0 && (
            <div className="mt-4">
              <p className="text-[14px] text-[#25252599]">
                We're curating more options for <span className="font-medium text-[#252525]">"{searchTerm}"</span>
              </p>
            </div>
          )}

          {/* Results grid */}
          {searchResults.length > 0 && (
            <>
              <p className="text-[28px] leading-8 text-[#252525] tobia-medium mb-6">
                Result{searchResults.length !== 1 ? "s" : ""} ({searchResults.length})
              </p>
              {/* Responsive: 1 col mobile → 2 col md → 3 col lg → 4 col xl */}
              {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2 gap-4">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => goToProduct(p)}
                    className="group flex items-center gap-4 py-14  bg-white border border-[#2525250D] hover:border-[#25252520] hover:shadow-[0_4px_20px_rgba(37,37,37,0.08)] transition-all duration-200 text-left"
                  >
                    <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-[#F5F1E8]">
                      <Image
                        src={getProductImage(p)}
                        alt={p.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] leading-5 text-[#252525] font-medium truncate">
                        {p.name}
                      </p>
                      <p className="text-[12px] leading-4 text-[#25252566] mt-1 line-clamp-2">
                        {p.short_description || p.description || "View product"}
                      </p>
                    </div>
                    <ChevronRight
                      size={18}
                      strokeWidth={1.5}
                      className="text-[#25252533] group-hover:text-[#25252599] shrink-0 transition-colors duration-150"
                    />
                  </button>
                ))}
              </div> */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => goToProduct(p)}
                    className="group flex h-24 items-center gap-4 bg-white text-left border border-[#2525250D] transition-all duration-300 hover:border-[#25252520] hover:shadow-[0_12px_40px_rgba(37,37,37,0.15)] lg:h-[180px] lg:gap-8"
                  >
                    <div className="relative h-full w-24 shrink-0 overflow-hidden bg-[#F5F1E8] shadow-md lg:w-[180px] lg:shadow-lg">
                      <Image
                        src={getProductImage(p)}
                        alt={p.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105 lg:duration-500 lg:group-hover:scale-110"
                        sizes="(max-width: 1024px) 96px, 180px"
                      />
                    </div>

                    <div className="flex w-full items-center justify-between py-6 pr-6 h-full">
                      <div className="flex flex-col h-full justify-between">

                        <div className="min-w-0 flex-1">
                          <p className="mb-2 truncate text-[14px] font-medium leading-5 text-[#252525] lg:mb-4 lg:text-[30px] lg:leading-7">
                            {p.name}
                          </p>

                          <p className="line-clamp-2 text-[12px] leading-4 text-[#25252566] lg:line-clamp-3 lg:text-[20px] lg:leading-6">
                            {p.short_description || p.description || "View product"}
                          </p>
                        </div>

                        <div>
                          <p className="truncate text-[20px] tobia-medium leading-6 text-[#252525]">
                            PKR {parseInt(p.price)}
                          </p>
                        </div>
                      </div>

                      <Image src="/images/plus-icon.png" alt="plus" width={40} height={40} />
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* MOBILE SIDEBAR — slides in from LEFT (matches logo side) */}
      <div
        className={`fixed inset-0 z-100 h-dvh overflow-hidden transition-visibility duration-300 ${menuOpen ? "visible" : "invisible"
          }`}
      >
        <div
          className={`absolute inset-0 h-dvh bg-black/60 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"
            }`}
          onClick={closeSidebar}
        />
        <div
          className={`absolute left-0 top-0 h-dvh w-full overflow-hidden bg-[#F5F1E8] shadow-2xl transition-transform duration-300 ease-in-out ${menuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          <div className="flex h-full flex-col overflow-hidden">
            {/* Drawer Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-white">
              <Link href="/">
                <Image
                  src="/images/logo-new.png"
                  width={90}
                  height={25}
                  alt="logo"
                  className="brightness-0"
                />
              </Link>
              <button onClick={closeSidebar} className="p-1" aria-label="Close menu">
                <X size={24} className="text-black" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 overscroll-contain">
              {/* Sidebar Search */}
              <div className="relative">
                <Search
                  size={24}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full bg-white border border-gray-200 rounded-full py-2 pl-10 pr-4 text-sm outline-none focus:border-black"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setIsSidebarSearchOpen(true)}
                />
                {searchTerm && (
                  <div className="absolute top-full left-0 w-full bg-white shadow-xl rounded-b-lg z-10 border mt-1 max-h-48 overflow-y-auto">
                    {isSearching ? (
                      <p className="p-3 text-xs text-gray-400">Searching...</p>
                    ) : searchResults.length === 0 ? (
                      <p className="p-3 text-xs text-gray-400">
                        Exciting new collections are coming soon!for "{searchTerm}"
                      </p>
                    ) : (
                      searchResults.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => goToProduct(p)}
                          className="p-3 text-sm border-b last:border-0 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                        >
                          <Image
                            src={getProductImage(p)}
                            alt={p.name}
                            width={32}
                            height={32}
                            className="h-8 w-8 rounded object-cover shrink-0"
                          />
                          <span className="truncate">{p.name}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Nav Links */}
              <nav className="flex flex-col gap-5">
                <p className="text-[10px] uppercase tracking-[2px] text-gray-400 font-bold">
                  Categories
                </p>
                {navLinks.map((l) => (
                  <Link
                    key={l.label}
                    href={l.href}
                    onClick={closeSidebar}
                    className="text-lg text-black font-medium flex justify-between items-center"
                  >
                    {l.label}
                    <ChevronRight size={18} className="text-gray-300" />
                  </Link>
                ))}
                <Link
                  href="/favorites"
                  onClick={closeSidebar}
                  className="text-lg text-black font-medium flex justify-between items-center"
                >
                  Favorites
                  <Heart
                    size={18}
                    className={
                      hasFavourites ? "fill-red-500 text-red-500" : "text-gray-300"
                    }
                  />
                </Link>
              </nav>

              {/* Account */}
              <div className="pt-6 border-t border-gray-200">
                <p className="text-[10px] uppercase tracking-[2px] text-gray-400 font-bold mb-4">
                  Account
                </p>
                {isCustomer ? (
                  <div className="space-y-4">
                    <Link href="/profile" onClick={closeSidebar}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white shrink-0">
                          <User size={20} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate">
                            {user?.data?.first_name || ""} {user?.data?.last_name || ""}
                          </p>
                          <p className="text-xs text-gray-400 truncate">{user?.data?.email}</p>
                        </div>
                      </div>
                    </Link>
                    <Link
                      href="/my-orders"
                      onClick={closeSidebar}
                      className="block text-black text-sm mt-7"
                    >
                      My Orders
                    </Link>
                    <Link
                      href="/help"
                      onClick={closeSidebar}
                      className="rounded-md  py-2 transition-colors duration-150 hover:bg-[#2525250D] flex items-center justify-between text-[16px] leading-5 text-[#252525]"
                    >
                      <span>Help & support</span>
                      <ChevronRight size={22} strokeWidth={1.5} className="text-[#25252599]" />
                    </Link>
                    <button
                      onClick={() => { setIsLogoutModalOpen(true); closeSidebar(); }}
                      className="flex items-center gap-2 text-red-600 font-semibold text-sm"
                    >
                      <LogOut size={18} /> Logout
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Button
                      variant="primary"
                      onClick={() => {
                        router.push("/user/signin");
                        closeSidebar();
                      }}
                      className="w-full"
                    >
                      Sign In
                    </Button>
                    <Link
                      href="/track-order"
                      onClick={closeSidebar}
                      className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] flex items-center justify-between text-[16px] leading-5 text-[#252525]"
                    >
                      <span>Track order</span>
                      <ChevronRight size={22} strokeWidth={1.5} className="text-[#25252599]" />
                    </Link>
                    <Link
                      href="/help"
                      onClick={closeSidebar}
                      className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] flex items-center justify-between text-[16px] leading-5 text-[#252525]"
                    >
                      <span>Help & support</span>
                      <ChevronRight size={22} strokeWidth={1.5} className="text-[#25252599]" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Contact Info */}
              <div className="space-y-3 pt-6 border-t border-gray-200 text-gray-600">
                <div className="flex items-center gap-3 text-sm">
                  <Phone size={16} className="shrink-0" />
                  <a
                    href="https://wa.me/923007336679"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    +92 3007336679
                  </a>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Mail size={16} className="shrink-0" />
                  <EncryptedEmail text="info@thebaskit.shop" />
                </div>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=DHA+Phase+1+Lahore"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 mt-3 text-sm cursor-pointer"
                >
                  <MapPin size={16} className="shrink-0" />
                  <span>DHA Phase 1, Lahore</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      {isLogoutModalOpen && (
        <LogOutModal
          onClose={() => setIsLogoutModalOpen(false)}
          onLogout={handleLogoutConfirm}
        />
      )}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};

export default NewHeader;