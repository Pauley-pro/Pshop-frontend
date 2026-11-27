"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AiFillHeart,
  AiOutlineEye,
  AiOutlineHeart,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { Link } from "@/lib/router-compat";
import { useDispatch, useSelector } from "react-redux";
import ProductDetailsCard from "../ProductDetailsCard/ProductDetailsCard";
import {
  addToWishlist,
  removeFromWishlist,
} from "../../../src/redux/actions/wishlist";
import { addTocart } from "../../../src/redux/actions/cart";
import { toast } from "react-toastify";
import Ratings from "../../Products/Ratings";
import { recordRecentlyViewed } from "../../../src/lib/recentlyViewed";

const ProductCard = ({ data, isEvent = false, featured = false, showStock = false }: any) => {
  const { wishlist = [] } = useSelector((state: any) => state.wishlist);
  const { cart = [] } = useSelector((state: any) => state.cart);
  const dispatch: any = useDispatch();
  const [open, setOpen] = useState(false);
  const [shopAvatarError, setShopAvatarError] = useState(false);
  const shopAvatarUrl =
    typeof data?.shop?.avatar === "string"
      ? data.shop.avatar
      : data?.shop?.avatar?.url;

  useEffect(() => {
    setShopAvatarError(false);
  }, [shopAvatarUrl]);

  const productHref = isEvent
    ? `/product/${data._id}?isEvent=true`
    : `/product/${data._id}`;

  const isWishlisted = useMemo(
    () => wishlist.some((item: any) => item._id === data?._id),
    [wishlist, data?._id]
  );

  useEffect(() => {
    if (open) {
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") setOpen(false);
      };
      window.addEventListener("keydown", handleEscape);
      return () => window.removeEventListener("keydown", handleEscape);
    }
  }, [open]);

  if (!data) return null;

  const imageUrl = data.images?.[0]?.url;
  const shopInitial = data.shop?.name?.trim()?.charAt(0)?.toUpperCase() || "S";
  const shopHref = data.shop?._id ? `/shop/preview/${data.shop._id}` : "/products";
  const originalPrice = Number(data.originalPrice);
  const discountPrice = Number(data.discountPrice);
  const hasDiscount =
    Number.isFinite(originalPrice) &&
    originalPrice > 0 &&
    Number.isFinite(discountPrice) &&
    discountPrice < originalPrice;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - discountPrice) / originalPrice) * 100)
    : 0;
  const rating = Number(data.ratings ?? 0);
  const createdAt = data.createdAt ? new Date(data.createdAt).getTime() : Number.NaN;
  const isNew = Number.isFinite(createdAt) && Date.now() - createdAt < 30 * 24 * 60 * 60 * 1000;
  const reviewCount = Array.isArray(data.reviews) ? data.reviews.length : Number(data.reviews ?? 0);
  const soldCount = Number(data.sold_out ?? 0);
  const formattedSoldCount = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(soldCount);

  const toggleWishlist = () => {
    if (isWishlisted) {
      dispatch(removeFromWishlist(data));
      toast.success("Removed from wishlist.");
    } else {
      dispatch(addToWishlist(data));
      toast.success("Added to wishlist.");
    }
  };

  const addToCartHandler = () => {
    if (cart.some((item: any) => item._id === data._id)) {
      toast.error("Item already in cart!");
      return;
    }
    if (Number(data.stock ?? 0) < 1) {
      toast.error("Product is out of stock.");
      return;
    }
    dispatch(addTocart({ ...data, qty: 1 }));
    toast.success("Item added to cart successfully!");
  };

  const openQuickView = () => {
    if (!isEvent) recordRecentlyViewed(data._id);
    setOpen(true);
  };

  return (
    <>
      <article className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_5px_24px_rgba(10,46,92,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(10,46,92,0.12)]`}>
        <div className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50/70 ${featured ? "-mx-3 -mt-3 mb-2 h-[165px] w-[calc(100%+1.5rem)] rounded-t-2xl p-0 sm:h-[175px] 2xl:h-[185px]" : "mb-3 h-52 rounded-xl p-4 sm:h-56"}`}>
          {hasDiscount && (
            <span className="absolute left-3 top-3 z-10 rounded-lg bg-gradient-to-r from-orange-500 to-[#ff4b1f] px-3 py-1.5 text-xs font-extrabold text-white shadow-sm">
              -{discountPercent}%
            </span>
          )}
          {featured && !hasDiscount && isNew && (
            <span className="absolute left-3 top-3 z-10 rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm">New</span>
          )}

          <button
            type="button"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            onClick={toggleWishlist}
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0a2e5c] shadow-sm transition hover:text-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            {isWishlisted ? <AiFillHeart size={21} className="text-red-500" /> : <AiOutlineHeart size={21} />}
          </button>

          {featured && (
            <button
              type="button"
              aria-label={`View details for ${data.name ?? "product"}`}
              title="View details"
              onClick={openQuickView}
              className="absolute right-3 top-14 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0a2e5c] shadow-sm transition hover:text-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              <AiOutlineEye size={20} />
            </button>
          )}

          <Link href={productHref} className="flex h-full w-full items-center justify-center" aria-label={`View ${data.name ?? "product"}`}>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={data.name ?? "Product"}
                loading="lazy"
                className={`h-full w-full transition duration-500 ${featured ? "scale-110 object-cover group-hover:scale-[1.15]" : "object-contain group-hover:scale-105"}`}
              />
            ) : (
              <span className="text-sm text-slate-400">Image unavailable</span>
            )}
          </Link>
        </div>

        {data.shop?.name && (
          <Link href={shopHref} className="mb-0.5 flex min-w-0 items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-600">
            {shopAvatarUrl && !shopAvatarError ? (
              <img
                src={shopAvatarUrl}
                alt={`${data.shop.name} logo`}
                loading="lazy"
                onError={() => setShopAvatarError(true)}
                className="h-5 w-5 shrink-0 rounded-full border border-slate-200 bg-slate-100 object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue-50 text-[10px] font-bold uppercase text-blue-700"
              >
                {shopInitial}
              </span>
            )}
            <span className="line-clamp-1">{data.shop.name}</span>
          </Link>
        )}

        <Link href={productHref} className="line-clamp-2 text-sm font-bold leading-5 text-[#0a2e5c] transition hover:text-orange-600 sm:text-base">
          {data.name ?? "Product"}
        </Link>

        <div className={`flex min-h-5 items-center gap-2 ${featured ? "mt-1" : "mt-2"}`}>
          <Ratings rating={rating} />
          {reviewCount > 0 && (
            <span className="text-xs text-slate-400">({reviewCount})</span>
          )}
        </div>

        <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${featured ? "mt-1" : "mt-3"}`}>
          <span className="text-lg font-extrabold text-[#0a2e5c] sm:text-xl">
            {Number.isFinite(discountPrice) ? `$${discountPrice.toFixed(2)}` : "Price unavailable"}
          </span>
          {hasDiscount && (
            <span className="text-sm text-slate-400 line-through">
              ${originalPrice.toFixed(2)}
            </span>
          )}
          {typeof data.sold_out === "number" && !showStock && (
            <span className={`ml-auto text-xs ${featured ? "font-semibold text-emerald-600" : "text-emerald-600"}`}>{formattedSoldCount} sold</span>
          )}
          {showStock && (
            <span className={`ml-auto rounded-full px-2.5 py-1 text-[11px] font-semibold ${Number(data.stock || 0) > 0 && Number(data.stock) <= 2 ? "bg-rose-50 text-rose-600" : Number(data.stock || 0) > 0 ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
              {Number(data.stock || 0) > 0 && Number(data.stock) <= 2 ? `Only ${data.stock} left` : Number(data.stock || 0) > 0 ? "In Stock" : "Out of Stock"}
            </span>
          )}
        </div>

        <div className={`grid gap-2 ${featured ? "mt-2 grid-cols-[minmax(0,1fr)_auto]" : "mt-4 grid-cols-[44px_minmax(0,1fr)]"}`}>
          {!featured && <button
            type="button"
            onClick={openQuickView}
            aria-label={`Quick view ${data.name ?? "product"}`}
            title="Quick view"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 text-[#0a2e5c] transition hover:border-blue-300 hover:bg-blue-50"
          >
            <AiOutlineEye size={21} />
          </button>}
          <button
            type="button"
            onClick={addToCartHandler}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${featured ? "h-10 border border-blue-700 bg-blue-700 text-white hover:border-blue-800 hover:bg-blue-800" : "h-11 border border-[#0a2e5c]/40 text-[#0a2e5c] hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700"}`}
          >
            <AiOutlineShoppingCart size={20} />
            Add to Cart
          </button>
          {featured && (
            <button
              type="button"
              onClick={openQuickView}
              className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl border border-orange-400 px-2.5 text-xs font-bold text-orange-700 transition hover:bg-orange-50 sm:px-3 sm:text-sm"
            >
              View Details
            </button>
          )}
        </div>
      </article>

      {open && <ProductDetailsCard setOpen={setOpen} data={data} />}
    </>
  );
};

export default ProductCard;
