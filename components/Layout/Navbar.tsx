"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "@/lib/router-compat";
import {
  AiOutlineHeart,
  AiOutlineSearch,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { BiMenuAltLeft } from "react-icons/bi";
import { CgProfile } from "react-icons/cg";
import { IoIosArrowDown, IoIosArrowForward } from "react-icons/io";
import { RxCross1 } from "react-icons/rx";
import { useCategoryOptions } from "../../src/lib/useCategoryOptions";
import DropDown from "./DropDown";
import Cart from "../cart/Cart";
import Wishlist from "../Wishlist/Wishlist";

type NavbarProps = {
  activeHeading?: number;
  active?: number;
  compact?: boolean;
};

type Product = {
  _id?: string;
  id?: string;
  name?: string;
  images?: Array<{ url?: string }>;
  image_Url?: Array<{ url?: string }>;
};

const LOGO_SRC =
  "https://res.cloudinary.com/polad/image/upload/v1792163111/pshop_nw9at5.png";

const Navbar = ({ activeHeading, active, compact = false }: NavbarProps) => {
  const current = activeHeading ?? active;
  const navigate = useNavigate();
  const categoryOptions = useCategoryOptions();
  const navigationItems = [
    { title: "Home", url: "/" },
    { title: "Best Selling", url: "/best-selling" },
    { title: "Products", url: "/products" },
    // { title: "Events", url: "/events" },
    { title: "FAQ", url: "/faq" },
  ];
  const { isAuthenticated, user } = useSelector((state: any) => state.user ?? {});
  const { isSeller } = useSelector((state: any) => state.seller ?? {});
  const { wishlist = [] } = useSelector((state: any) => state.wishlist ?? {});
  const { cart = [] } = useSelector((state: any) => state.cart ?? {});
  const { allProducts = [] } = useSelector((state: any) => state.products ?? {});

  const [searchTerm, setSearchTerm] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dropDown, setDropDown] = useState(false);
  const [openCart, setOpenCart] = useState(false);
  const [openWishlist, setOpenWishlist] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const searchResults = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term || !Array.isArray(allProducts)) return [];
    return (allProducts as Product[])
      .filter((product) => product.name?.toLowerCase().includes(term))
      .slice(0, 7);
  }, [allProducts, searchTerm]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > (compact ? 70 : 180));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [compact]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setDropDown(false);
        setOpenCart(false);
        setOpenWishlist(false);
        setSearchFocused(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const productHref = (product: Product) => `/product/${product._id ?? product.id ?? ""}`;
  const productImage = (product: Product) =>
    product.images?.[0]?.url ?? product.image_Url?.[0]?.url ?? "/images/product-placeholder.png";

  const renderNavLinks = (vertical = false) => (
    <nav
      aria-label={vertical ? "Mobile navigation" : "Main navigation"}
      className={vertical ? "flex flex-col" : "flex items-center gap-6 xl:gap-8"}
    >
      {navigationItems.map((item, index) => (
          <Link
            key={item.url ?? index}
            href={item.url}
            aria-current={current === index + 1 ? "page" : undefined}
            className={`whitespace-nowrap text-sm font-medium transition hover:text-orange-600 ${
              current === index + 1 ? "text-orange-600" : "text-slate-700"
            }`}
          >
            {item.title}
          </Link>
      ))}
    </nav>
  );

  const renderSearchBox = (mobile = false) => (
    <div className={`relative w-full ${mobile ? "" : "max-w-[650px] flex-1"}`}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          setSearchFocused(false);
          const term = searchTerm.trim();
          if (term) {
            navigate(`/products?search=${encodeURIComponent(term)}`);
          }
        }}
        className="flex h-11 w-full items-center overflow-hidden rounded-full border border-slate-200 bg-white shadow-sm transition focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-100 md:h-12"
      >
        <AiOutlineSearch className="ml-4 shrink-0 text-xl text-slate-500" aria-hidden="true" />
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => window.setTimeout(() => setSearchFocused(false), 150)}
          placeholder="Search products, brands and more..."
          aria-label="Search products"
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 md:text-base"
        />
        <button
          type="submit"
          aria-label="Search"
          className="m-1 flex h-9 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white transition hover:brightness-105 md:h-10 md:w-14"
        >
          <AiOutlineSearch size={22} />
        </button>
      </form>

      {searchFocused && searchTerm.trim() !== "" && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[70] max-h-[min(70vh,420px)] overflow-y-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
          {searchResults.length ? (
            searchResults.map((product, index) => (
              <Link
                key={product._id ?? product.id ?? `${product.name}-${index}`}
                href={productHref(product)}
                onClick={() => setSearchFocused(false)}
                className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-orange-50"
              >
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  <Image
                    src={productImage(product)}
                    alt={product.name ?? "Product"}
                    fill
                    sizes="44px"
                    className="object-contain"
                  />
                </span>
                <span className="line-clamp-2 text-sm font-medium text-slate-800">
                  {product.name ?? "Unnamed product"}
                </span>
              </Link>
            ))
          ) : (
            <p className="px-3 py-4 text-sm text-slate-500">
              No products found for “{searchTerm.trim()}”.
            </p>
          )}
        </div>
      )}
    </div>
  );

  const CountBadge = ({ count }: { count: number }) => (
    <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
      {count > 99 ? "99+" : count}
    </span>
  );

  return (
    <header className="relative z-[80] w-full bg-white text-[#0b285d]">
      {/* Slim utility strip */}
      <div className={`${compact ? "hidden" : "hidden bg-[#0a2e5c] text-white lg:block"}`}>
        <div className="mx-auto flex h-10 max-w-[1440px] items-center justify-between px-5 text-xs xl:px-8 xl:text-sm">
          <div className="flex items-center gap-5">
            <span className="whitespace-nowrap">Free shipping on selected orders</span>
            <span className="h-4 w-px bg-white/25" />
            <span className="whitespace-nowrap">Secure payments</span>
            <span className="h-4 w-px bg-white/25" />
            <span className="whitespace-nowrap">Customer support</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/track-order" className="transition hover:text-orange-300">Track order</Link>
            <Link href="/help" className="transition hover:text-orange-300">Help</Link>
            {isAuthenticated ? (
              <Link href="/profile" className="transition hover:text-orange-300">My account</Link>
            ) : (
              <Link href="/login" className="transition hover:text-orange-300">Sign in / Register</Link>
            )}
          </div>
        </div>
      </div>

      {/* Main desktop header */}
      <div className={`w-full border-b border-slate-100 bg-white transition-shadow duration-300 ${scrolled ? "lg:shadow-sm" : ""}`}>
        <div className="mx-auto hidden max-w-[1440px] items-center gap-5 px-5 py-4 lg:flex xl:gap-8 xl:px-8">
          <Link href="/" aria-label="Pshop home" className="relative block h-[58px] w-[170px] shrink-0 xl:w-[190px]">
            <Image src={LOGO_SRC} alt="Pshop" fill priority sizes="190px" className="object-contain object-left" />
          </Link>

          {renderSearchBox()}

          <div className="ml-auto flex shrink-0 items-center gap-5 xl:gap-7">
            <Link href={isAuthenticated ? "/profile" : "/login"} className="flex min-w-[66px] flex-col items-center gap-1 text-slate-700 transition hover:text-orange-600">
              {isAuthenticated && user?.avatar?.url ? (
                <span className="relative h-7 w-7 overflow-hidden rounded-full border border-slate-200">
                  <Image src={user.avatar.url} alt="Your profile" fill sizes="28px" className="object-cover" />
                </span>
              ) : <CgProfile size={27} />}
              <span className="text-xs">Account</span>
            </Link>
            <button type="button" onClick={() => setOpenWishlist(true)} aria-label={`Open wishlist, ${wishlist.length} items`} className="relative flex min-w-[66px] flex-col items-center gap-1 text-slate-700 transition hover:text-orange-600">
              <AiOutlineHeart size={28} />
              <CountBadge count={mounted ? wishlist.length : 0} />
              <span className="text-xs">Wishlist</span>
            </button>
            <button type="button" onClick={() => setOpenCart(true)} aria-label={`Open cart, ${cart.length} items`} className="relative flex min-w-[54px] flex-col items-center gap-1 text-slate-700 transition hover:text-orange-600">
              <AiOutlineShoppingCart size={29} />
              <CountBadge count={mounted ? cart.length : 0} />
              <span className="text-xs">Cart</span>
            </button>
          </div>
        </div>

        {/* Mobile top row */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:hidden">
          <button type="button" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation menu" className="rounded-xl p-2 text-[#0a2e5c] transition hover:bg-slate-100">
            <BiMenuAltLeft size={29} />
          </button>
          <Link href="/" aria-label="Pshop home" className="relative block h-10 min-w-0 flex-1">
            <Image src={LOGO_SRC} alt="Pshop" fill priority sizes="135px" className="object-contain" />
          </Link>
          <button type="button" onClick={() => setOpenCart(true)} aria-label={`Open cart, ${cart.length} items`} className="relative rounded-xl p-2 text-[#0a2e5c] transition hover:bg-slate-100">
            <AiOutlineShoppingCart size={27} />
            <CountBadge count={mounted ? cart.length : 0} />
          </button>
        </div>

        {/* Mobile search row */}
        <div className="px-4 pb-3 lg:hidden">
          {renderSearchBox(true)}
        </div>
      </div>

      {/* Desktop category and navigation row */}
      {!compact && <div className="hidden border-b border-slate-100 bg-white lg:block">
        <div className="mx-auto flex max-w-[1440px] items-center gap-5 px-5 py-3 xl:gap-9 xl:px-8">
          <div className="relative shrink-0">
            <button
              type="button"
              aria-expanded={dropDown}
              onClick={() => setDropDown((current) => !current)}
              className="flex h-11 min-w-[205px] items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 font-semibold text-white shadow-sm transition hover:brightness-105"
            >
              <span className="flex items-center gap-2"><BiMenuAltLeft size={22} /> All Categories</span>
              <IoIosArrowDown className={`transition-transform ${dropDown ? "rotate-180" : ""}`} />
            </button>
            {dropDown && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-[60] min-w-full">
                <DropDown items={categoryOptions} setDropDown={setDropDown} />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {renderNavLinks()}
          </div>
          <Link href={isSeller ? "/dashboard" : "/shop-create"} className="hidden shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-[#0a2e5c] transition hover:text-orange-600 xl:flex">
            {isSeller ? "Seller dashboard" : "Become a seller"}<IoIosArrowForward />
          </Link>
        </div>
      </div>}

      <div
        aria-hidden={!scrolled}
        style={{
          visibility: scrolled ? "visible" : "hidden",
          transition: scrolled
            ? "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out, visibility 0s"
            : "transform 200ms ease-in, opacity 160ms ease-in, visibility 0s linear 200ms",
        }}
        className={`fixed inset-x-0 top-0 z-[60] border-b border-slate-100 bg-white/95 shadow-[0_8px_24px_rgba(10,46,92,0.12)] backdrop-blur-md ${scrolled ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"}`}
      >
          {/* Compact desktop navbar: categories, search and account actions share one row. */}
          <div className="mx-auto hidden h-[76px] max-w-[1600px] items-center gap-4 px-5 lg:flex xl:gap-6 xl:px-8">
            <Link href="/" aria-label="Pshop home" className="relative block h-12 w-[145px] shrink-0 xl:w-[165px]">
              <Image src={LOGO_SRC} alt="Pshop" fill sizes="165px" className="object-contain object-left" />
            </Link>
            <div className="relative shrink-0">
              <button
                type="button"
                aria-expanded={dropDown}
                onClick={() => setDropDown((current) => !current)}
                className="flex h-11 min-w-[165px] items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
              >
                <span className="flex items-center gap-2"><BiMenuAltLeft size={21} /> Categories</span>
                <IoIosArrowDown className={`transition-transform ${dropDown ? "rotate-180" : ""}`} />
              </button>
              {dropDown && <div className="absolute left-0 top-[calc(100%+8px)] z-[70] min-w-full"><DropDown items={categoryOptions} setDropDown={setDropDown} /></div>}
            </div>
            <div className="min-w-0 flex-1">{renderSearchBox()}</div>
            <div className="ml-auto flex shrink-0 items-center gap-4 xl:gap-6">
              <Link href={isAuthenticated ? "/profile" : "/login"} className="flex min-w-[58px] flex-col items-center gap-1 text-slate-700 transition hover:text-orange-600">
                {isAuthenticated && user?.avatar?.url ? <span className="relative h-6 w-6 overflow-hidden rounded-full border border-slate-200"><Image src={user.avatar.url} alt="Your profile" fill sizes="24px" className="object-cover" /></span> : <CgProfile size={25} />}
                <span className="text-xs">Account</span>
              </Link>
              <button type="button" onClick={() => setOpenWishlist(true)} aria-label={`Open wishlist, ${wishlist.length} items`} className="relative flex min-w-[58px] flex-col items-center gap-1 text-slate-700 transition hover:text-orange-600">
                <AiOutlineHeart size={26} /><CountBadge count={mounted ? wishlist.length : 0} /><span className="text-xs">Wishlist</span>
              </button>
              <button type="button" onClick={() => setOpenCart(true)} aria-label={`Open cart, ${cart.length} items`} className="relative flex min-w-[50px] flex-col items-center gap-1 text-slate-700 transition hover:text-orange-600">
                <AiOutlineShoppingCart size={27} /><CountBadge count={mounted ? cart.length : 0} /><span className="text-xs">Cart</span>
              </button>
            </div>
          </div>

          {/* Compact mobile state keeps search and shopping actions reachable. */}
          <div className="px-3 py-2 lg:hidden">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation menu" className="rounded-lg p-2 text-[#0a2e5c] hover:bg-slate-100"><BiMenuAltLeft size={25} /></button>
              <Link href="/" aria-label="Pshop home" className="relative block h-9 min-w-0 flex-1"><Image src={LOGO_SRC} alt="Pshop" fill sizes="120px" className="object-contain" /></Link>
              <Link href={isAuthenticated ? "/profile" : "/login"} aria-label="Account" className="rounded-lg p-2 text-[#0a2e5c] hover:bg-slate-100"><CgProfile size={23} /></Link>
              <button type="button" onClick={() => setOpenWishlist(true)} aria-label={`Open wishlist, ${wishlist.length} items`} className="relative rounded-lg p-2 text-[#0a2e5c] hover:bg-slate-100"><AiOutlineHeart size={23} /><CountBadge count={mounted ? wishlist.length : 0} /></button>
              <button type="button" onClick={() => setOpenCart(true)} aria-label={`Open cart, ${cart.length} items`} className="relative rounded-lg p-2 text-[#0a2e5c] hover:bg-slate-100"><AiOutlineShoppingCart size={23} /><CountBadge count={mounted ? cart.length : 0} /></button>
            </div>
            <div className="mt-2">{renderSearchBox(true)}</div>
          </div>
        </div>

      {/* Mobile slide-out menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <button type="button" aria-label="Close navigation menu" onClick={() => setMobileMenuOpen(false)} className="absolute inset-0 h-full w-full bg-slate-950/50" />
          <aside className="absolute inset-y-0 left-0 flex w-[min(86vw,360px)] flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="relative block h-10 w-32">
                <Image src={LOGO_SRC} alt="Pshop" fill sizes="128px" className="object-contain object-left" />
              </Link>
              <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu" className="rounded-lg p-2 hover:bg-slate-100"><RxCross1 size={20} /></button>
            </div>
            <div className="border-b border-slate-100 p-4">
              <button type="button" onClick={() => setDropDown((current) => !current)} aria-expanded={dropDown} className="flex w-full items-center justify-between rounded-xl bg-orange-50 px-4 py-3 font-semibold text-[#0a2e5c]">
                All Categories <IoIosArrowDown className={`transition-transform ${dropDown ? "rotate-180" : ""}`} />
              </button>
              {dropDown && <div className="mt-2"><DropDown items={categoryOptions} setDropDown={setDropDown} /></div>}
            </div>
            <div className="px-4 py-3 [&_a]:block [&_a]:border-b [&_a]:border-slate-100 [&_a]:py-3 [&_a]:text-sm [&_a]:font-medium [&_a]:text-slate-700">
              {renderNavLinks(true)}
            </div>
            <div className="mt-auto space-y-2 border-t border-slate-100 p-4">
              <Link href={isSeller ? "/dashboard" : "/shop-create"} onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3 font-semibold text-white">
                {isSeller ? "Go to seller dashboard" : "Become a seller"}<IoIosArrowForward />
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => { setOpenWishlist(true); setMobileMenuOpen(false); }} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm"><AiOutlineHeart size={20} /> Wishlist ({wishlist.length})</button>
                <Link href={isAuthenticated ? "/profile" : "/login"} onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm"><CgProfile size={20} /> {isAuthenticated ? "Account" : "Sign in"}</Link>
              </div>
            </div>
          </aside>
        </div>
      )}

      {openCart && <Cart setOpenCart={setOpenCart} />}
      {openWishlist && <Wishlist setOpenWishlist={setOpenWishlist} />}
    </header>
  );
};

export default Navbar;
