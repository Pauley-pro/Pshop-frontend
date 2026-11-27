"use client";

import React from "react";
import { useSelector, useDispatch } from "react-redux";
import Link from "@/lib/router-compat";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import {
  FiCheck,
  FiClock,
  FiPackage,
  FiArrowUpRight,
  FiZap,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { addTocart } from "@/redux/actions/cart";
import { addToWishlist, removeFromWishlist } from "@/redux/actions/wishlist";
import CountDown from "@components/Events/CountDown";

type EventProduct = {
  _id: string;
  name?: string;
  description?: string;
  images?: { url?: string }[];
  image_Url?: { url?: string }[];
  originalPrice?: number | string;
  discountPrice?: number | string;
  sold_out?: number;
  stock?: number;
  Finish_Date?: string;
  [key: string]: any;
};

const money = (value: number | string | undefined) => {
  const amount = Number(value);

  if (
    value === undefined ||
    value === null ||
    value === "" ||
    !Number.isFinite(amount)
  ) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
};

const EventCard = ({
  active = false,
  data,
}: {
  active?: boolean;
  data: EventProduct;
}) => {
  const { cart = [] } = useSelector((state: any) => state.cart);
  const { wishlist = [] } = useSelector((state: any) => state.wishlist);
  const dispatch: any = useDispatch();

  if (!data) return null;

  const imageUrl = data.images?.[0]?.url ?? data.image_Url?.[0]?.url;
  const originalPrice = Number(data.originalPrice);
  const discountPrice = Number(data.discountPrice);
  const stock = Number(data.stock ?? 0);
  const sold = Number(data.sold_out ?? 0);

  const hasValidPrices =
    Number.isFinite(originalPrice) &&
    Number.isFinite(discountPrice) &&
    originalPrice > 0;

  const discount =
    hasValidPrices && originalPrice > discountPrice
      ? Math.round(
        ((originalPrice - discountPrice) / originalPrice) * 100
      )
      : 0;

  const outOfStock = stock < 1;
  const lowStock = stock > 0 && stock <= 5;
  const isWishlisted = wishlist.some((item: EventProduct) => item._id === data._id);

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
    const isItemExists = cart.some(
      (item: EventProduct) => item._id === data._id
    );

    if (isItemExists) {
      toast.error("Item already in your cart!");
      return;
    }

    if (outOfStock) {
      toast.error("This product is out of stock.");
      return;
    }

    dispatch(addTocart({ ...data, qty: 1 }));
    toast.success("Item added to cart successfully!");
  };

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_8px_30px_rgba(10,46,92,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-[0_18px_45px_rgba(10,46,92,0.12)] ${active ? "" : "mb-6"
        }`}
    >
      {/* Image area */}
      <div className="relative flex h-60 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/50 to-orange-50/40 sm:h-64">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/80 blur-2xl" />

        {/* Discount badge */}
        {discount > 0 && (
          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-[#ff4b1f] px-3 py-2 text-xs font-black text-white shadow-lg shadow-orange-500/20">
            <FiZap size={13} />
            SAVE {discount}%
          </span>
        )}

        {/* Wishlist button */}
        <button
          type="button"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isWishlisted}
          onClick={toggleWishlist}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white/95 text-[#0a2e5c] shadow-md transition hover:scale-105 hover:bg-orange-50 hover:text-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
        >
          {isWishlisted ? (
            <AiFillHeart size={21} className="text-red-500" />
          ) : (
            <AiOutlineHeart size={21} />
          )}
        </button>

        {imageUrl ? (
          <img
            src={imageUrl}
            alt={
              data.name
                ? `${data.name} product image`
                : "Event product"
            }
            loading="lazy"
            className="relative z-0 h-full w-full scale-[1.25] object-cover transition-transform duration-500 group-hover:scale-[1.3]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-slate-400">
            <FiPackage size={42} strokeWidth={1.3} />
            <span className="text-sm font-medium">
              Product image unavailable
            </span>
          </div>
        )}

        {/* Stock status */}
        {outOfStock ? (
          <span className="absolute bottom-3 left-3 rounded-lg bg-slate-900/90 px-3 py-1.5 text-xs font-bold text-white">
            Sold out
          </span>
        ) : lowStock ? (
          <span className="absolute bottom-3 left-3 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800">
            Only {stock} left
          </span>
        ) : (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-100 bg-white/95 px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm">
            <FiCheck size={13} />
            Available
          </span>
        )}
      </div>

      {/* Product information */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/product/${data._id}?isEvent=true`}
            className="line-clamp-2 min-h-12 flex-1 text-base font-extrabold leading-6 text-[#0a2e5c] transition-colors hover:text-orange-600"
          >
            {data.name ?? "Featured event product"}
          </Link>

          <span className="mt-0.5 flex shrink-0 items-center gap-1 rounded-lg bg-orange-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-orange-700">
            <FiZap size={11} />
            Deal
          </span>
        </div>

        {/*
        {data.description && (
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
            {data.description}
          </p>
        )}
        */}

        {/* Pricing */}
        <div className="mt-4 flex flex-wrap items-end gap-x-2 gap-y-1">
          <span className="text-2xl font-black tracking-tight text-[#0a2e5c]">
            {money(data.discountPrice)}
          </span>

          {discount > 0 && (
            <span className="mb-0.5 text-sm font-medium text-slate-400 line-through">
              {money(data.originalPrice)}
            </span>
          )}

          {discount > 0 && (
            <span className="mb-0.5 rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-extrabold text-emerald-700">
              -{discount}%
            </span>
          )}
        </div>

        {/* Sales and stock */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <FiShoppingCartIcon />
            <span>
              {sold.toLocaleString()} sold
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <FiPackage size={14} />
            <span>{outOfStock ? "Unavailable" : `${stock} in stock`}</span>
          </div>
        </div>

        {/* Countdown */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50/80 to-amber-50/60 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0a2e5c]">
              <FiClock className="text-orange-500" size={14} />
              Offer ends in
            </span>

            <span className="text-[10px] font-semibold uppercase tracking-wider text-orange-600">
              Limited time
            </span>
          </div>

          <CountDown data={data} />
        </div>

        {/* Action buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/product/${data._id}?isEvent=true`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-[#0a2e5c] transition hover:border-[#0a2e5c] hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a2e5c]"
          >
            Details
            <FiArrowUpRight size={15} />
          </Link>

          <button
            type="button"
            disabled={outOfStock}
            onClick={addToCartHandler}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-[#ff4b1f] px-3 text-sm font-bold text-white shadow-md shadow-orange-500/15 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <AiOutlineShoppingCart size={18} />
            {outOfStock ? "Sold Out" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
};

const FiShoppingCartIcon = () => (
  <AiOutlineShoppingCart size={15} />
);

export default EventCard;
