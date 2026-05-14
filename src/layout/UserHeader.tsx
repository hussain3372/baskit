
"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { ChevronRight, LogOut, Menu, Search, X, Heart, User, Phone, Mail, MapPin } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import CartDrawer from "@/app/(user-pages)/product/CartDrawer";
import { useCart } from "@/hooks/useCart";
import { CART_OPEN_EVENT } from "@/utils/cart";
import Button from "@/components/ui/button/Button";
import { useAuth } from "@/hooks/useAuth";
import { UserProduct } from "@/api/userProducts";
import type { ApiProduct } from "@/api/userProducts/types";
import { Favourite } from "@/api/favourite";
import { EncryptedEmail } from "@/components/ui/EncryptedEmail";

const FAVORITES_UPDATED_EVENT = "favorites-updated";

const navLinks = [
  { label: "Gift Baskets", href: "/gift-hampers" },
  { label: "Flower Bouquets", href: "/bouqets" },
  { label: "Build Your Own", href: "/bouqets-customization" },
];

const NewHeader = () => {
  const { totalItems } = useCart();
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  // ── State ──────────────────────────────────────────────────────────────────
  const [isMobile, setIsMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<ApiProduct[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [storedRole, setStoredRole] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasFavourites, setHasFavourites] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchReq = useRef(0);

  // ── Derived ────────────────────────────────────────────────────────────────
  const isCustomer = storedRole === "CUSTOMER";
  const isHomePage = pathname === "/";
  const isFavoritesPage = pathname === "/favorites";
  const headerBg = isHomePage && !isScrolled ? "bg-transparent" : "bg-[#1a1a1a]";

  /**
   * UserHeader switches between tel: (mobile) and wa.me (desktop) for the
   * phone link, and opens Gmail compose for email.
   */
  const phoneLink = isMobile
    ? "tel:+923007336679"
    : "https://wa.me/923007336679";
  const emailLink =
    "mailto:info@thebaskit.shop";

  // ── Initialisation & global listeners ─────────────────────────────────────
  useEffect(() => {
    setStoredRole((localStorage.getItem("role") || "").toUpperCase());

    const checkScreen = () => setIsMobile(window.innerWidth < 1024);
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    const handleOpenCart = () => setIsCartOpen(true);

    checkScreen();
    handleScroll();

    window.addEventListener("resize", checkScreen);
    window.addEventListener("scroll", handleScroll);
    window.addEventListener(CART_OPEN_EVENT, handleOpenCart);

    return () => {
      window.removeEventListener("resize", checkScreen);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener(CART_OPEN_EVENT, handleOpenCart);
    };
  }, []);

  // ── Profile dropdown – outside click (separate scope from search) ──────────
  useEffect(() => {
    if (!isProfileOpen) return;

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-profile-root]")) setIsProfileOpen(false);
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsProfileOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isProfileOpen]);

  // ── Search – outside click (separate scope from profile) ──────────────────
  useEffect(() => {
    if (!isSearchOpen) return;

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-search-root]")) {
        setIsSearchOpen(false);
        setSearchTerm("");
        setSearchResults([]);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setSearchTerm("");
        setSearchResults([]);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isSearchOpen]);

  // ── Scroll detection ───────────────────────────────────────────────────────
  // (Handled inside the initialisation useEffect above, matching UserHeader.)

  // ── Favourites tracking ────────────────────────────────────────────────────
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
    return () =>
      window.removeEventListener(FAVORITES_UPDATED_EVENT, fetchFavouriteState);
  }, [pathname]);

  // ── Search auto-focus ──────────────────────────────────────────────────────
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  // ── Close search on route change ───────────────────────────────────────────
  useEffect(() => {
    setIsSearchOpen(false);
    setSearchTerm("");
    setSearchResults([]);
  }, [pathname]);

  // ── Debounced search with request-id guard ─────────────────────────────────
  useEffect(() => {
    const query = searchTerm.trim();

    if (!isSearchOpen || !query) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const requestId = ++searchReq.current;

    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const api = new UserProduct();
        const res = await api.getUserProducts({ search: query });

        if (searchReq.current === requestId) {
          setSearchResults(Array.isArray(res) ? res.slice(0, 6) : []);
        }
      } catch {
        if (searchReq.current === requestId) setSearchResults([]);
      } finally {
        if (searchReq.current === requestId) setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [isSearchOpen, searchTerm]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Error occurred while logging out:", error);
    }
    setIsProfileOpen(false);
    setMenuOpen(false);
    router.push("/");
  };

  const getProductRoute = (product: ApiProduct) => {
    const slug = String(
      (product as ApiProduct & { slug?: string }).slug || ""
    ).trim();
    return `/product/${slug || product.id}`;
  };

  const getProductImage = (product: ApiProduct) => {
    const mediaImage =
      product.media?.find((item) => item.is_primary)?.media_url ||
      product.media?.[0]?.media_url;
    const imageUrl = product.image_url || product.base_image_url || mediaImage;

    if (!imageUrl) return "/images/logo-new.png";
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://"))
      return imageUrl;

    const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
    if (!apiBase)
      return imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`;
    return `${apiBase}${imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`}`;
  };

  const goToProduct = (p: ApiProduct) => {
    router.push(getProductRoute(p));
    setIsSearchOpen(false);
    setMenuOpen(false);
    setSearchTerm("");
    setSearchResults([]);
  };

  const showResultsDropdown = isSearchOpen && searchTerm.trim().length > 0;

  // ── Shared profile dropdown JSX ───────────────────────────────────────────
  const ProfileDropdown = ({ onClose }: { onClose: () => void }) =>
    isCustomer ? (
      <>
        <div className="flex items-center gap-3">
          <div className="overflow-hidden rounded-full bg-[#D9D9D9]">
            <Image
              src="/images/icons/profile.svg"
              width={52}
              height={52}
              alt="Profile"
            />
          </div>
          <Link
            href="/profile"
            onClick={onClose}
            className="cursor-pointer"
          >
            <p className="text-[16px] leading-5 text-[#252525] font-normal">
              {user?.data?.first_name || "Customer"}{" "}
              {user?.data?.last_name || ""}
            </p>
            <p className="text-[14px] leading-5 text-[#25252599] font-normal">
              {user?.data?.email || ""}
            </p>
          </Link>
        </div>

        <div className="my-5 h-px bg-[#2525251A]" />

        <div className="space-y-3">
          <Link
            href="#"
            onClick={onClose}
            className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] hover:text-[#252525] flex items-center justify-between text-[16px] leading-5 text-[#252525CC] font-normal"
          >
            <span>Drafts</span>
            <ChevronRight size={30} strokeWidth={1.25} className="text-[#25252599]" />
          </Link>
          <Link
            href="/my-orders"
            onClick={onClose}
            className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] hover:text-[#252525] flex items-center justify-between text-[16px] leading-5 text-[#252525CC] font-normal"
          >
            <span>My orders</span>
            <ChevronRight size={30} strokeWidth={1.25} className="text-[#25252599]" />
          </Link>
        </div>

        <div className="my-5 h-px bg-[#2525251A]" />

        <div className="space-y-3">
          <Link
            href="/settings"
            onClick={onClose}
            className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] hover:text-[#252525] flex items-center justify-between text-[16px] leading-5 text-[#252525CC] font-normal"
          >
            <span>Account settings</span>
            <ChevronRight size={30} strokeWidth={1.25} className="text-[#25252599]" />
          </Link>
          <Link
            href="/help"
            onClick={onClose}
            className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] hover:text-[#252525] flex items-center justify-between text-[16px] leading-5 text-[#252525CC] font-normal"
          >
            <span>Help &amp; support</span>
            <ChevronRight size={30} strokeWidth={1.25} className="text-[#25252599]" />
          </Link>
        </div>

        <div className="my-5 h-px bg-[#2525251A]" />

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] hover:text-[#252525] flex w-full items-center justify-between text-[16px] leading-5 text-[#252525CC] font-normal"
        >
          <span>Logout</span>
          <LogOut size={28} strokeWidth={1.5} className="text-[#25252599]" />
        </button>
      </>
    ) : (
      <>
        <h3 className="text-[16px] leading-5 text-[#252525] font-normal">
          Welcome
        </h3>
        <p className="mt-2 text-[14px] leading-5 text-[#25252599] font-normal">
          Sign in to track orders and save your preferences.
        </p>

        <Button
          variant="primary"
          onClick={() => {
            router.push("/user/signin");
            onClose();
          }}
          className="w-full my-8"
        >
          Sign in
        </Button>

        <div className="space-y-3">
          <Link
            href="/track-order"
            onClick={onClose}
            className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] hover:text-[#252525] flex items-center justify-between text-[16px] leading-5 text-[#252525CC] font-normal"
          >
            <span>Track order</span>
            <ChevronRight size={22} strokeWidth={1.5} className="text-[#25252599]" />
          </Link>
          <Link
            href="/help"
            onClick={onClose}
            className="rounded-md px-2 py-2 transition-colors duration-150 hover:bg-[#2525250D] hover:text-[#252525] flex items-center justify-between text-[16px] leading-5 text-[#252525CC] font-normal"
          >
            <span>Help &amp; support</span>
            <ChevronRight size={22} strokeWidth={1.5} className="text-[#25252599]" />
          </Link>
        </div>
      </>
    );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ══════════════════════════════════════════════════════════════════════
          HEADER
      ══════════════════════════════════════════════════════════════════════ */}
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${headerBg}`}
      >
        <div className="max-w-[1440px] mx-auto relative flex items-center justify-between px-6 md:px-20 h-[70px] text-white">

          {/* ── DESKTOP: Left nav links ── */}
          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`text-[14px] transition ${pathname === item.href
                    ? "font-bold"
                    : "text-gray-300 hover:text-white"
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* ── CENTRE: Logo (always centred via absolute) ── */}
          <div className="absolute left-1/2 -translate-x-1/2">
            <Link href="/">
              <Image
                src="/images/logo-new.png"
                width={110}
                height={30}
                alt="logo"
              />
            </Link>
          </div>

          {/* ── RIGHT: Icons ── */}
          <div className="flex items-center gap-5">

            {/* Desktop Search */}
            <div
              className="relative hidden md:flex items-center"
              data-search-root
            >
              {isSearchOpen ? (
                <div className="flex items-center gap-2">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchResults.length > 0) {
                        goToProduct(searchResults[0]);
                      }
                    }}
                    className="bg-transparent border-b border-white text-sm px-2 outline-none w-40 placeholder:text-white/60"
                    placeholder="Search products…"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => {
                        setSearchTerm("");
                        setSearchResults([]);
                        searchInputRef.current?.focus();
                      }}
                      className="text-white/60 hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSearchOpen(false);
                      setSearchTerm("");
                      setSearchResults([]);
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  aria-label="Toggle product search"
                  aria-expanded={isSearchOpen}
                  onClick={() => setIsSearchOpen(true)}
                >
                  <Search size={20} />
                </button>
              )}
            </div>

            {/* Desktop Profile */}
            <div
              className="relative hidden md:block"
              data-profile-root
            >
              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                aria-label="Open account menu"
                aria-haspopup="menu"
                aria-expanded={isProfileOpen}
              >
                <Image
                  src="/images/profile2.svg"
                  width={20}
                  height={20}
                  alt="profile"
                />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-full z-60 mt-4 w-[320px] bg-gray-50 p-5 shadow-[0_12px_30px_rgba(37,37,37,0.18)]">
                  <ProfileDropdown onClose={() => setIsProfileOpen(false)} />
                </div>
              )}
            </div>

            {/* Favourites — filled ONLY on the favourites page */}
            <Link href="/favorites" className="hidden md:block">
              <Heart
                size={20}
                className={`transition-all ${isFavoritesPage
                    ? "fill-red-500 text-red-500"
                    : "text-white hover:text-red-400"
                  }`}
              />
            </Link>

            {/* Cart */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-1 cursor-pointer transition-opacity duration-300 hover:opacity-70"
            >
              <Image
                src="/images/cart2.svg"
                width={20}
                height={20}
                alt="cart icon"
              />
              <span className="ml-1 text-xs">({totalItems})</span>
            </button>

            {/* Mobile hamburger */}
            <button
              className="lg:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>
          </div>
        </div>

        {/* ── Desktop search results dropdown ── */}
        {showResultsDropdown && (
          <div
            data-search-root
            className="absolute top-[70px] left-0 w-full bg-white text-black shadow-xl z-50 border-t"
          >
            <div className="max-w-3xl mx-auto p-4">
              {isSearching ? (
                <p className="px-3 py-3 text-[13px] text-[#25252599]">
                  Searching…
                </p>
              ) : searchResults.length === 0 ? (
                <p className="px-3 py-3 text-[13px] text-[#25252599]">
                  We're curating more options for &ldquo;{searchTerm}&rdquo;
                </p>
              ) : (
                searchResults.map((p, index) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => goToProduct(p)}
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-[#2525250A] ${index < searchResults.length - 1
                        ? "border-b border-[#25252514]"
                        : ""
                      }`}
                  >
                    <Image
                      src={getProductImage(p)}
                      alt={p.name}
                      width={44}
                      height={44}
                      className="h-11 w-11 rounded-md object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium leading-5 text-[#252525]">
                        {p.name}
                      </p>
                      <p className="line-clamp-1 text-[12px] leading-4 text-[#25252599]">
                        {p.short_description ||
                          p.description ||
                          "No description available"}
                      </p>
                    </div>
                    <ChevronRight
                      size={16}
                      className="text-[#25252566] shrink-0"
                    />
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </header>

      {/* ══════════════════════════════════════════════════════════════════════
          MOBILE SIDEBAR
      ══════════════════════════════════════════════════════════════════════ */}
      <div
        className={`fixed inset-0 z-[100] transition-[visibility] duration-300 ${menuOpen ? "visible" : "invisible"
          }`}
      >
        {/* Dark overlay */}
        <div
          className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"
            }`}
          onClick={() => setMenuOpen(false)}
        />

        {/* Sidebar panel */}
        <div
          className={`absolute right-0 top-0 h-full w-[300px] bg-[#F5F1E8] shadow-2xl transition-transform duration-300 ease-in-out ${menuOpen ? "translate-x-0" : "translate-x-full"
            }`}
        >
          <div className="flex flex-col h-full">

            {/* Sidebar header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-white">
              <Image
                src="/images/logo-new.png"
                width={90}
                height={25}
                alt="logo"
                className="brightness-0"
              />
              <button onClick={() => setMenuOpen(false)} className="p-1">
                <X size={24} className="text-black" />
              </button>
            </div>

            {/* Sidebar body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">

              {/* Mobile search */}
              <div
                className="relative"
                data-search-root
              >
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full bg-white border border-gray-200 rounded-full py-2 pl-10 pr-4 text-sm outline-none focus:border-black"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {/* Mobile search results */}
                {searchTerm.trim() && (
                  <div className="absolute top-full left-0 w-full bg-white shadow-xl rounded-b-lg z-10 border mt-1 max-h-48 overflow-y-auto">
                    {isSearching ? (
                      <p className="p-3 text-xs text-gray-400">Searching…</p>
                    ) : searchResults.length === 0 ? (
                      <p className="p-3 text-xs text-gray-400">
                        We're curating more options for &ldquo;{searchTerm}&rdquo;
                      </p>
                    ) : (
                      searchResults.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => goToProduct(p)}
                          className="p-3 text-sm border-b last:border-0 hover:bg-gray-50 cursor-pointer"
                        >
                          {p.name}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Navigation links */}
              <nav className="flex flex-col gap-5">
                <p className="text-[10px] uppercase tracking-[2px] text-gray-400 font-bold">
                  Categories
                </p>
                {navLinks.map((l) => (
                  <Link
                    key={l.label}
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="text-lg text-black font-medium flex justify-between items-center"
                  >
                    {l.label}
                    <ChevronRight size={18} className="text-gray-300" />
                  </Link>
                ))}
                {/* Favourites link — filled only on favourites page */}
                <Link
                  href="/favorites"
                  onClick={() => setMenuOpen(false)}
                  className="text-lg text-black font-medium flex justify-between items-center"
                >
                  Favorites
                  <Heart
                    size={18}
                    className={
                      isFavoritesPage
                        ? "fill-red-500 text-red-500"
                        : "text-gray-300"
                    }
                  />
                </Link>
              </nav>

              {/* User account section */}
              <div className="pt-6 border-t border-gray-200">
                <p className="text-[10px] uppercase tracking-[2px] text-gray-400 font-bold mb-4">
                  Account
                </p>
                {isCustomer ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white">
                        <User size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate max-w-[150px]">
                          {user?.data?.first_name || "Customer"}{" "}
                          {user?.data?.last_name || ""}
                        </p>
                        <p className="text-xs text-gray-400 truncate max-w-[150px]">
                          {user?.data?.email || ""}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/my-orders"
                      onClick={() => setMenuOpen(false)}
                      className="block text-black"
                    >
                      My Orders
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="block text-black"
                    >
                      Account Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-red-600 font-semibold"
                    >
                      <LogOut size={18} /> Logout
                    </button>
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    onClick={() => {
                      router.push("/user/signin");
                      setMenuOpen(false);
                    }}
                    className="w-full"
                  >
                    Sign In
                  </Button>
                )}
              </div>

              {/* Contact info — matches UserHeader's phone/email links */}
              <div className="space-y-3 pt-6 border-t border-gray-200 text-gray-600">
                <Link
                  href={phoneLink}
                  target="_blank"
                  className="flex items-center gap-3 text-sm"
                >
                  <Phone size={16} /> +92 3007336679
                </Link>
                <div className="flex items-center gap-3 text-sm">
                  <Mail size={16} />
                  <EncryptedEmail text="info@thebaskit.shop" />
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <MapPin size={16} /> DHA Phase 1, Lahore
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          CART DRAWER
      ══════════════════════════════════════════════════════════════════════ */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};

export default NewHeader; 