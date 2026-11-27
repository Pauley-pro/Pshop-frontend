"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { FiCheck, FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import { Link } from "@/lib/router-compat";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addTocart } from "../../../src/redux/actions/cart";
import {
  addToWishlist,
  removeFromWishlist,
} from "../../../src/redux/actions/wishlist";
import Ratings from "../../Products/Ratings";

const ProductDetailsCard = ({ setOpen, data }: any) => {
  const { cart = [] } = useSelector((state: any) => state.cart ?? {});
  const { wishlist = [] } = useSelector((state: any) => state.wishlist ?? {});
  const dispatch: any = useDispatch();
  const [count, setCount] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState("Description");
  const [selectedColor, setSelectedColor] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  const images = useMemo(
    () => (Array.isArray(data?.images) ? data.images.filter((image: any) => image?.url) : []),
    [data?.images]
  );
  const isWishlisted = wishlist.some((item: any) => item._id === data?._id);
  const stock = Number(data?.stock ?? 0);
  const reviewList = Array.isArray(data?.reviews) ? data.reviews : [];
  const rating = Number(data?.ratings || 0);
  const originalPrice = Number(data?.originalPrice || 0);
  const price = Number(data?.discountPrice || 0);
  const hasDiscount = originalPrice > price && price > 0;
  const savings = hasDiscount ? originalPrice - price : 0;
  const discountPercent = hasDiscount ? Math.round((savings / originalPrice) * 100) : 0;
  const colors = Array.isArray(data?.colors) ? data.colors : [];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setMounted(true);
    const frame = window.requestAnimationFrame(() => setVisible(true));

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [setOpen]);

  const addToCartHandler = () => {
    if (cart.some((item: any) => item._id === data._id)) {
      toast.error("Item already in cart!");
      return;
    }
    if (stock < count) {
      toast.error(stock < 1 ? "Product is out of stock." : "Product stock limited!");
      return;
    }
    dispatch(addTocart({ ...data, qty: count }));
    toast.success("Item added to cart successfully!");
  };

  const toggleWishlist = () => {
    if (isWishlisted) {
      dispatch(removeFromWishlist(data._id));
      toast.success("Removed from wishlist.");
    } else {
      dispatch(addToWishlist(data));
      toast.success("Added to wishlist.");
    }
  };

  if (!mounted || !data) return null;

  const selectedImage = images[activeImage]?.url || images[0]?.url;
  const tabs = ["Description", "Specifications", "Shipping & Returns", `Reviews (${reviewList.length})`];

  return createPortal(
    <div className="fixed inset-0 z-[10000]">
      <button
        type="button"
        aria-label="Close product details"
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-slate-950/45 backdrop-blur-[1px] transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className={`fixed inset-y-0 right-0 z-10 flex w-full flex-col overflow-hidden bg-white shadow-2xl transition-transform duration-300 ease-out sm:inset-y-3 sm:right-3 sm:rounded-2xl lg:w-[min(1180px,50vw)] xl:w-[min(1180px,44vw)] 2xl:w-[min(1180px,40vw)] ${visible ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="sticky top-0 z-20 flex shrink-0 items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-2.5 backdrop-blur sm:px-5">
          <h2 className="text-base font-bold text-[#0a2e5c] sm:text-lg">Product Details</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close product details" className="grid h-9 w-9 place-items-center rounded-full text-[#0a2e5c] transition hover:bg-slate-100 hover:text-orange-600">
            <FiX size={22} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div className="grid min-w-0 grid-cols-[48px_minmax(0,1fr)] gap-2 sm:grid-cols-[54px_minmax(0,1fr)]">
              <div className="flex max-h-[290px] flex-col gap-1.5 overflow-y-auto">
                {images.map((image: any, index: number) => (
                  <button
                    type="button"
                    key={image.public_id || image.url || index}
                    onClick={() => setActiveImage(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={activeImage === index}
                    className={`grid aspect-square w-full shrink-0 place-items-center overflow-hidden rounded-lg border bg-slate-50 p-1 transition ${activeImage === index ? "border-blue-500 ring-1 ring-blue-300" : "border-transparent hover:border-slate-300"}`}
                  >
                    <img src={image.url} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
              <div className="group relative flex aspect-[0.92] min-h-[220px] max-h-[310px] items-center justify-center overflow-hidden rounded-xl bg-slate-50 p-3 sm:min-h-[250px] md:min-h-0">
                {selectedImage ? (
                  <img src={selectedImage} alt={data.name || "Product"} className="h-full w-full object-contain" />
                ) : (
                  <span className="text-sm text-slate-400">Image unavailable</span>
                )}
                {images.length > 1 && <>
                  <button type="button" onClick={() => setActiveImage((activeImage + images.length - 1) % images.length)} aria-label="Previous image" className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-600 shadow-sm opacity-0 transition group-hover:opacity-100"><FiChevronLeft /></button>
                  <button type="button" onClick={() => setActiveImage((activeImage + 1) % images.length)} aria-label="Next image" className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-slate-600 shadow-sm opacity-0 transition group-hover:opacity-100"><FiChevronRight /></button>
                </>}
              </div>
            </div>

            <div className="min-w-0 py-0.5">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {hasDiscount && <span className="rounded-md bg-orange-600 px-2.5 py-1 text-[11px] font-extrabold text-white">-{discountPercent}%</span>}
                <span className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{stock > 0 ? "In Stock" : "Out of Stock"}</span>
              </div>
              <h1 id="quick-view-title" className="text-base font-extrabold leading-[1.2] text-[#0a2e5c] sm:text-lg">{data.name || "Product"}</h1>
              <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
                {data.brand || data.shop?.name ? <><span className="font-semibold text-[#0a2e5c]">Brand:</span> {data.brand || data.shop?.name}</> : null}
                {data.model && <> <span className="mx-1">|</span> <span className="font-semibold text-[#0a2e5c]">Model:</span> {data.model}</>}
                {!data.brand && !data.shop?.name && !data.model && data.category && <><span className="font-semibold text-[#0a2e5c]">Category:</span> {data.category}</>}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <Ratings rating={rating} />
                {reviewList.length > 0 && <span className="text-slate-500">({reviewList.length} reviews)</span>}
                <span className="text-slate-300">|</span>
                <span className="font-semibold text-slate-600">{Number(data.sold_out || 0).toLocaleString()} sold</span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
                <span className="text-xl font-extrabold text-orange-600 sm:text-2xl">${price.toFixed(2)}</span>
                {hasDiscount && <span className="text-xs font-semibold text-slate-400 line-through sm:text-sm">${originalPrice.toFixed(2)}</span>}
              </div>
              {hasDiscount && (
                <div className="mt-2 flex items-center gap-2.5 rounded-lg bg-orange-50 px-3 py-2 text-orange-700">
                  <span className="text-lg font-bold">⚡</span>
                  <div><p className="text-xs font-bold">Save ${savings.toFixed(2)} ({discountPercent}% OFF)</p><p className="mt-0.5 text-[11px] text-slate-500">Discount applied to this item</p></div>
                </div>
              )}
            </div>
          </div>

          <div className="mx-4 border-y border-slate-100 sm:mx-5">
            <div className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-2.5">
                {data.shop?.avatar?.url ? <img src={data.shop.avatar.url} alt="" className="h-10 w-10 rounded-full bg-slate-100 object-cover" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-50 font-bold text-blue-700">{data.shop?.name?.charAt(0) || "S"}</span>}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500">Sold by</p>
                  <p className="truncate text-sm font-bold text-[#0a2e5c]">{data.shop?.name || "Marketplace seller"}</p>
                  <p className="text-[11px] text-slate-500">{Number(data.sold_out || 0).toLocaleString()} products sold</p>
                </div>
              </div>
              {data.shop?._id && <Link href={`/shop/preview/${data.shop._id}`} className="inline-flex shrink-0 items-center justify-center rounded-lg border border-blue-400 px-3 py-1.5 text-xs font-bold text-blue-600 transition hover:bg-blue-50">Visit Store <FiChevronRight className="ml-1" /></Link>}
            </div>
            <div className="grid grid-cols-1 gap-2 border-t border-slate-100 py-3 text-xs sm:grid-cols-3 sm:text-sm">
              <ServiceNote title="Shipping" detail="Options shown at checkout" icon="🚚" />
              <ServiceNote title="Easy checkout" detail="Secure payment" icon="↻" />
              <ServiceNote title="Support" detail="Help when you need it" icon="✓" />
            </div>
          </div>

          <div className="px-4 py-3 sm:px-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              {colors.length > 0 && (
                <div>
                  <p className="mb-1.5 text-sm font-bold text-[#0a2e5c]">Color: {typeof colors[selectedColor] === "string" ? colors[selectedColor] : colors[selectedColor]?.name}</p>
                  <div className="flex gap-1.5">
                    {colors.map((color: any, index: number) => {
                      const name = typeof color === "string" ? color : color?.name;
                      const value = typeof color === "string" ? color : color?.value;
                      return <button type="button" key={`${name || "color"}-${index}`} onClick={() => setSelectedColor(index)} aria-label={`Select ${name || "color"}`} aria-pressed={selectedColor === index} className={`grid h-9 w-9 place-items-center rounded-full border-2 p-1 ${selectedColor === index ? "border-blue-500" : "border-slate-200"}`}><span className="h-full w-full rounded-full border border-black/5" style={{ backgroundColor: value || "#e2e8f0" }}>{selectedColor === index && <FiCheck className="m-auto mt-1.5 text-white drop-shadow" />}</span></button>;
                    })}
                  </div>
                </div>
              )}
              <div className="ml-auto">
                <p className="mb-1.5 text-sm font-bold text-[#0a2e5c]">Quantity</p>
                <div className="inline-flex h-9 items-center overflow-hidden rounded-lg border border-slate-200">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setCount((current) => Math.max(1, current - 1))} className="h-full w-10 text-lg text-[#0a2e5c] transition hover:bg-slate-50">−</button>
                  <span className="grid h-full min-w-10 place-items-center border-x border-slate-200 px-2 text-sm font-semibold">{count}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setCount((current) => Math.min(Math.max(stock, 1), current + 1))} className="h-full w-10 text-lg text-[#0a2e5c] transition hover:bg-slate-50">+</button>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-[1.2fr_0.8fr]">
              <button type="button" onClick={addToCartHandler} disabled={stock < 1} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">
                <AiOutlineShoppingCart size={19} /> Add to Cart
              </button>
              <button type="button" onClick={toggleWishlist} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-orange-500 px-4 text-sm font-bold text-orange-600 transition hover:bg-orange-50">
                {isWishlisted ? <AiFillHeart size={19} /> : <AiOutlineHeart size={19} />}
                {isWishlisted ? "Added to Wishlist" : "Add to Wishlist"}
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 px-4 sm:px-6">
            <div role="tablist" aria-label="Product information" className="flex gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {tabs.map((tab) => <button type="button" role="tab" aria-selected={activeTab === tab} key={tab} onClick={() => setActiveTab(tab)} className={`shrink-0 border-b-2 px-1 py-2.5 text-xs font-semibold transition sm:text-sm ${activeTab === tab ? "border-orange-500 text-orange-600" : "border-transparent text-slate-500 hover:text-[#0a2e5c]"}`}>{tab}</button>)}
            </div>
            <div className="min-h-24 py-3 text-sm leading-5 text-slate-600">
              {activeTab === "Description" && <p className="whitespace-pre-line">{data.description || "No product description has been provided."}</p>}
              {activeTab === "Specifications" && <dl className="grid grid-cols-2 gap-x-5 gap-y-2">{data.category && <><dt className="font-semibold text-[#0a2e5c]">Category</dt><dd>{data.category}</dd></>}{data.brand && <><dt className="font-semibold text-[#0a2e5c]">Brand</dt><dd>{data.brand}</dd></>}{data.model && <><dt className="font-semibold text-[#0a2e5c]">Model</dt><dd>{data.model}</dd></>}{data.stock !== undefined && <><dt className="font-semibold text-[#0a2e5c]">Availability</dt><dd>{stock > 0 ? `${stock} in stock` : "Out of stock"}</dd></>}</dl>}
              {activeTab === "Shipping & Returns" && <p>Available shipping and return information for this item is shown during checkout.</p>}
              {activeTab.startsWith("Reviews") && (reviewList.length > 0 ? <div className="space-y-4">{reviewList.slice(0, 5).map((review: any, index: number) => <article key={review._id || index} className="border-b border-slate-100 pb-3 last:border-0"><div className="flex items-center justify-between gap-3"><span className="font-semibold text-[#0a2e5c]">{review.user?.name || "Customer"}</span><Ratings rating={Number(review.rating || 0)} /></div>{review.comment && <p className="mt-1">{review.comment}</p>}</article>)}</div> : <p>No reviews yet.</p>)}
            </div>
          </div>
        </div>
      </section>
    </div>,
    document.body
  );
};

const ServiceNote = ({ title, detail, icon }: { title: string; detail: string; icon: string }) => (
  <div className="flex items-center gap-2 text-[#0a2e5c]"><span className="grid h-9 w-9 shrink-0 place-items-center text-xl">{icon}</span><span><span className="block font-bold">{title}</span><span className="block text-xs text-slate-500">{detail}</span></span></div>
);

export default ProductDetailsCard;
