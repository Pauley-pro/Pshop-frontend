"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams, useSearchParams } from "@/lib/router-compat";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
  AiOutlineShoppingCart,
  AiOutlineCheckCircle,
  AiOutlineStar,
  AiOutlinePlus,
  AiOutlineMinus,
  AiOutlineArrowRight,
  AiOutlineShop,
  AiOutlineSafetyCertificate
} from "react-icons/ai";
import { HiOutlineTruck } from "react-icons/hi2";
import { IoShieldCheckmarkSharp } from "react-icons/io5";
import { FiPackage } from "react-icons/fi";
import { HiOutlineSparkles } from "react-icons/hi";
import { toast } from "react-toastify";
import axios from "axios";

import styles from "@/styles/styles";
import { server } from "@/lib/server";
import { getAllProductsShop } from "@/redux/actions/product";
import { addTocart } from "@/redux/actions/cart";
import {
  addToWishlist,
  removeFromWishlist,
} from "@/redux/actions/wishlist";
import { recordRecentlyViewed } from "@/lib/recentlyViewed";

import Ratings from "@components/Products/Ratings";
import ProductCard from "@components/Route/ProductCard/ProductCard";
import CountDown from "@components/Events/CountDown";

const currency = "$";

const formatPrice = (value: number | string | undefined) => {
  const price = Number(value);

  if (!Number.isFinite(price)) return "0.00";

  return price.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const ProductDetails = () => {
  const { allProducts = [], allProductsLoaded = false } = useSelector(
    (state: any) => state.products ?? {}
  );

  const { allEvents = [], allEventsLoaded = false } = useSelector(
    (state: any) => state.events ?? {}
  );

  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const eventData = searchParams.get("isEvent");
  const detailsLoaded = eventData !== null ? allEventsLoaded : allProductsLoaded;

  const data = useMemo(() => {
    const items = eventData !== null ? allEvents : allProducts;

    return Array.isArray(items)
      ? items.find((item: any) => item._id === id) ?? null
      : null;
  }, [allProducts, allEvents, id, eventData]);

  useEffect(() => {
    if (eventData === null && typeof id === "string" && id) {
      recordRecentlyViewed(id);
    }
  }, [id, eventData]);

  const relatedProducts = useMemo(() => {
    if (!data || !Array.isArray(allProducts)) return [];

    return allProducts.filter(
      (product: any) =>
        product._id !== data._id &&
        product.category === data.category
    );
  }, [allProducts, data]);

  return (
    <main className="min-h-screen bg-[#f7f9fc] pb-16">
      <ProductDetailsContent
        data={data}
        loading={!detailsLoaded}
        itemType={eventData !== null ? "event" : "product"}
      />

      {eventData === null && data && relatedProducts.length > 0 && (
        <section className={`${styles.section} mt-12`}>
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
                <HiOutlineSparkles size={19} />
                YOU MAY ALSO LIKE
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Related products
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Discover more products from this category.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {relatedProducts.slice(0, 8).map((product: any) => (
              <ProductCard
                data={product}
                key={product._id}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

const ProductDetailsContent = ({ data, loading = false, itemType = "product" }: any) => {
  const dispatch: any = useDispatch();
  const navigate = useNavigate();

  const { wishlist = [] } = useSelector(
    (state: any) => state.wishlist ?? {}
  );

  const { cart = [] } = useSelector(
    (state: any) => state.cart ?? {}
  );

  const { user, isAuthenticated } = useSelector(
    (state: any) => state.user ?? {}
  );

  const { products = [] } = useSelector(
    (state: any) => state.products ?? {}
  );

  const [count, setCount] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState<
    "details" | "reviews" | "seller"
  >("details");

  const [messageLoading, setMessageLoading] = useState(false);

  useEffect(() => {
    setCount(1);
    setSelectedImage(0);
    setActiveTab("details");
  }, [data?._id]);

  useEffect(() => {
    if (data?.shop?._id) {
      dispatch(getAllProductsShop(data.shop._id));
    }
  }, [dispatch, data?.shop?._id]);

  const images = Array.isArray(data?.images) ? data.images : [];

  const safeSelectedImage =
    selectedImage < images.length ? selectedImage : 0;

  const currentImage = images[safeSelectedImage]?.url;

  const isWishlisted = wishlist.some(
    (item: any) => item._id === data?._id
  );

  const isInCart = cart.some(
    (item: any) => item._id === data?._id
  );

  const reviews = Array.isArray(data?.reviews) ? data.reviews : [];

  const averageRating =
    reviews.length > 0
      ? reviews.reduce(
          (sum: number, review: any) =>
            sum + Number(review.rating || 0),
          0
        ) / reviews.length
      : 0;

  const originalPrice = Number(data?.originalPrice || 0);
  const discountPrice = Number(data?.discountPrice || 0);

  const hasDiscount =
    originalPrice > discountPrice && discountPrice > 0;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((originalPrice - discountPrice) / originalPrice) * 100
      )
    : 0;

  const stock = Math.max(0, Number(data?.stock || 0));
  const isOutOfStock = stock < 1;

  const shopProducts = Array.isArray(products) ? products : [];

  const shopReviews = shopProducts.reduce(
    (total: number, product: any) =>
      total + (Array.isArray(product.reviews) ? product.reviews.length : 0),
    0
  );

  const toggleWishlist = () => {
    if (!data) return;

    if (isWishlisted) {
      dispatch(removeFromWishlist(data));
      toast.success("Removed from wishlist.");
    } else {
      dispatch(addToWishlist(data));
      toast.success("Added to wishlist.");
    }
  };

  const addToCartHandler = () => {
    if (!data) return;

    if (isOutOfStock) {
      toast.error("This product is currently out of stock.");
      return;
    }

    if (isInCart) {
      toast.info("This product is already in your cart.");
      return;
    }

    if (count > stock) {
      toast.error(`Only ${stock} item(s) are available.`);
      return;
    }

    dispatch(addTocart({ ...data, qty: count }));
    toast.success("Product added to cart!");
  };

  const handleMessageSubmit = async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to contact the seller.");
      navigate("/login");
      return;
    }

    if (!user?._id || !data?.shop?._id || !data?._id) {
      toast.error("Unable to start a conversation right now.");
      return;
    }

    setMessageLoading(true);

    try {
      const groupTitle = data._id + user._id;

      const response = await axios.post(
        `${server}/conversation/create-new-conversation`,
        {
          groupTitle,
          userId: user._id,
          sellerId: data.shop._id,
        },
        { withCredentials: true }
      );

      const conversationId = response.data?.conversation?._id;

      if (!conversationId) {
        toast.error("Unable to create a conversation.");
        return;
      }

      navigate(`/inbox?${conversationId}`);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ??
          "Unable to contact the seller. Please try again."
      );
    } finally {
      setMessageLoading(false);
    }
  };

  const incrementCount = () => {
    setCount((current) => Math.min(current + 1, stock));
  };

  const decrementCount = () => {
    setCount((current) => Math.max(1, current - 1));
  };

  if (!data && loading) {
    return (
      <section className="mx-auto flex min-h-[300px] max-w-7xl flex-col items-center justify-center gap-3 px-5">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]" />
        <p className="text-sm text-slate-500">
          Loading {itemType} details...
        </p>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-7xl flex-col items-center justify-center px-5 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <FiPackage size={36} />
        </div>

        <h2 className="text-2xl font-bold text-slate-900">
          Product not available
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
          This product could not be found in the currently loaded products.
          Please return to the marketplace and try again.
        </p>

        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0a2e5c] px-6 py-3 font-semibold text-white transition hover:bg-blue-900"
        >
          Return to marketplace
          <AiOutlineArrowRight />
        </Link>
      </section>
    );
  }

  return (
    <section className="border-b border-slate-100 bg-white">
      <div className={`${styles.section} py-7 sm:py-10`}>
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex flex-wrap items-center gap-2 text-sm text-slate-500"
        >
          <Link href="/" className="transition hover:text-blue-700">
            Home
          </Link>

          <span>/</span>

          <span>{data.category || "Products"}</span>

          <span>/</span>

          <span className="max-w-[220px] truncate font-medium text-slate-900">
            {data.name}
          </span>
        </nav>

        {/* Main product layout */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Product gallery */}
          <div className="min-w-0">
            <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-3xl border border-slate-100 bg-[#f7f9fc] p-5 sm:min-h-[480px] sm:p-10">
              {hasDiscount && (
                <span className="absolute left-5 top-5 z-10 rounded-full bg-rose-500 px-4 py-2 text-xs font-bold text-white shadow-sm">
                  SAVE {discountPercentage}%
                </span>
              )}

              <button
                type="button"
                onClick={toggleWishlist}
                aria-label={
                  isWishlisted
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:scale-105 hover:text-rose-500"
              >
                {isWishlisted ? (
                  <AiFillHeart size={23} className="text-rose-500" />
                ) : (
                  <AiOutlineHeart size={23} />
                )}
              </button>

              {currentImage ? (
                <img
                  src={currentImage}
                  alt={data.name || "Product image"}
                  className="max-h-[420px] w-full object-contain transition duration-300 hover:scale-[1.03]"
                />
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <FiPackage size={60} />
                  <p className="mt-3 text-sm">No product image available</p>
                </div>
              )}
            </div>

            {/* Image thumbnails */}
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.slice(0, 5).map((image: any, index: number) => (
                  <button
                    key={`${image?.url || "image"}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={safeSelectedImage === index}
                    className={`flex h-20 items-center justify-center overflow-hidden rounded-xl border-2 bg-white p-2 transition sm:h-24 ${
                      safeSelectedImage === index
                        ? "border-[#0a2e5c] shadow-sm"
                        : "border-slate-100 hover:border-slate-300"
                    }`}
                  >
                    {image?.url && (
                      <img
                        src={image.url}
                        alt={`${data.name} view ${index + 1}`}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Trust features */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
                  <HiOutlineTruck size={22} />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Delivery
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Check at checkout
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <IoShieldCheckmarkSharp size={21} />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Secure shopping
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Protected checkout
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <AiOutlineSafetyCertificate size={22} />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Marketplace
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Seller information
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Product purchase details */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#0a2e5c]">
                {data.category || "Marketplace product"}
              </span>

              {hasDiscount && (
                <span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                  {discountPercentage}% off
                </span>
              )}
            </div>

            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {data.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Ratings rating={averageRating} />

                <span className="text-sm font-semibold text-slate-700">
                  {averageRating.toFixed(1)}
                </span>
              </div>

              <span className="h-4 w-px bg-slate-200" />

              <button
                type="button"
                onClick={() => setActiveTab("reviews")}
                className="text-sm text-slate-500 transition hover:text-[#0a2e5c]"
              >
                {reviews.length}{" "}
                {reviews.length === 1 ? "review" : "reviews"}
              </button>

              <span className="h-4 w-px bg-slate-200" />

              <span
                className={`text-sm font-medium ${
                  isOutOfStock ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {isOutOfStock ? "Out of stock" : "In stock"}
              </span>
            </div>

            <p className="mt-5 line-clamp-4 text-sm leading-7 text-slate-600 sm:text-base">
              {data.description || "No product description available."}
            </p>

            {itemType === "event" && (
              <div className="mt-6 rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50/80 to-amber-50/60 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-[#0a2e5c] sm:text-base">
                    Offer ends in
                  </h2>
                  <span className="rounded-full bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-600">
                    Limited time
                  </span>
                </div>
                <CountDown data={data} />
              </div>
            )}

            {/* Price card */}
            <div className="mt-7 rounded-2xl border border-slate-100 bg-[#f8faff] p-5 sm:p-6">
              <div className="flex flex-wrap items-end gap-3">
                <span className="text-3xl font-bold tracking-tight text-[#0a2e5c] sm:text-4xl">
                  {currency}
                  {formatPrice(discountPrice)}
                </span>

                {hasDiscount && (
                  <>
                    <span className="pb-1 text-lg text-slate-400 line-through">
                      {currency}
                      {formatPrice(originalPrice)}
                    </span>

                    <span className="mb-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      You save {currency}
                      {formatPrice(originalPrice - discountPrice)}
                    </span>
                  </>
                )}
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Final shipping charges, if applicable, are shown at checkout.
              </p>
            </div>

            {/* Quantity selector */}
            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-800">
                  Quantity
                </label>

                <span className="text-xs text-slate-500">
                  {isOutOfStock
                    ? "Currently unavailable"
                    : `${stock} available`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex h-12 items-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={decrementCount}
                    disabled={count <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-full w-12 items-center justify-center text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <AiOutlineMinus size={15} />
                  </button>

                  <span
                    aria-live="polite"
                    className="min-w-12 px-3 text-center text-sm font-bold text-slate-900"
                  >
                    {count}
                  </span>

                  <button
                    type="button"
                    onClick={incrementCount}
                    disabled={isOutOfStock || count >= stock}
                    aria-label="Increase quantity"
                    className="flex h-full w-12 items-center justify-center text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <AiOutlinePlus size={15} />
                  </button>
                </div>

                <p className="text-xs text-slate-500">
                  {count} {count === 1 ? "item" : "items"} selected
                </p>
              </div>
            </div>

            {/* Purchase actions */}
            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
              <button
                type="button"
                onClick={addToCartHandler}
                disabled={isOutOfStock || isInCart}
                className="flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[#0a2e5c] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-950/10 transition hover:bg-[#123f78] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                <AiOutlineShoppingCart size={22} />

                {isOutOfStock
                  ? "Out of stock"
                  : isInCart
                    ? "Already in cart"
                    : "Add to cart"}
              </button>

              <button
                type="button"
                onClick={toggleWishlist}
                aria-pressed={isWishlisted}
                className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border px-5 py-4 text-sm font-semibold transition ${
                  isWishlisted
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-200 bg-white text-slate-700 hover:border-rose-200 hover:text-rose-500"
                }`}
              >
                {isWishlisted ? (
                  <AiFillHeart size={21} />
                ) : (
                  <AiOutlineHeart size={21} />
                )}

                {isWishlisted ? "Saved" : "Wishlist"}
              </button>
            </div>

            {/* Seller card */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                <div className="flex items-center gap-2">
                  <AiOutlineShop size={20} className="text-[#0a2e5c]" />

                  <h2 className="text-sm font-bold text-slate-900">
                    Sold by this vendor
                  </h2>
                </div>

                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                  MARKETPLACE SELLER
                </span>
              </div>

              <div className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <Link
                    href={`/shop/preview/${data.shop?._id}`}
                    className="group flex min-w-0 items-center gap-3"
                  >
                    {data.shop?.avatar?.url ? (
                      <img
                        src={data.shop.avatar.url}
                        alt={data.shop.name || "Vendor"}
                        className="h-14 w-14 shrink-0 rounded-full border border-slate-100 object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0a2e5c]">
                        <AiOutlineShop size={26} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-slate-900 transition group-hover:text-blue-700">
                        {data.shop?.name || "Marketplace vendor"}
                      </h3>

                      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <AiOutlineStar className="text-amber-500" size={15} />

                        <span>
                          {averageRating.toFixed(1)} product rating
                        </span>
                      </div>
                    </div>
                  </Link>

                  <Link
                    href={`/shop/preview/${data.shop?._id}`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-[#0a2e5c] transition hover:border-[#0a2e5c] hover:bg-blue-50"
                  >
                    Visit shop
                    <AiOutlineArrowRight size={17} />
                  </Link>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Products in shop
                    </p>

                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {shopProducts.length}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Shop reviews
                    </p>

                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {shopReviews}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleMessageSubmit}
                  disabled={messageLoading || !data.shop?._id}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3.5 text-sm font-bold text-[#0a2e5c] transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <AiOutlineMessage size={20} />

                  {messageLoading ? "Opening conversation..." : "Message seller"}
                </button>
              </div>
            </div>

            {/* Stock notice */}
            <div className="mt-5 flex items-start gap-3 rounded-xl bg-emerald-50/70 p-4">
              <AiOutlineCheckCircle
                className="mt-0.5 shrink-0 text-emerald-600"
                size={20}
              />

              <p className="text-xs leading-6 text-slate-600">
                Review the seller's information and product details before
                purchasing. Delivery availability and charges depend on your
                location and the seller's shipping arrangements.
              </p>
            </div>
          </div>
        </div>

        {/* Product information tabs */}
        <section className="mt-14 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 pt-5 sm:px-8 sm:pt-7">
            <div className="flex gap-6 overflow-x-auto sm:gap-9">
              {[
                { id: "details", label: "Product details" },
                { id: "reviews", label: `Reviews (${reviews.length})` },
                { id: "seller", label: "Seller information" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative shrink-0 pb-4 text-sm font-bold transition sm:text-base ${
                    activeTab === tab.id
                      ? "text-[#0a2e5c]"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  {tab.label}

                  {activeTab === tab.id && (
                    <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-[#0a2e5c]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 sm:p-8">
            {activeTab === "details" && (
              <div className="max-w-4xl">
                <h3 className="text-xl font-bold text-slate-900">
                  About this product
                </h3>

                <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-600 sm:text-base">
                  {data.description ||
                    "The seller has not provided a detailed description for this product yet."}
                </p>

                <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-100 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Product category
                    </p>

                    <p className="mt-2 font-semibold text-slate-900">
                      {data.category || "Not specified"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-100 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Availability
                    </p>

                    <p
                      className={`mt-2 font-semibold ${
                        isOutOfStock ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {isOutOfStock ? "Out of stock" : "Available"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div>
                <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Customer reviews
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Feedback submitted for this product.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-bold text-[#0a2e5c]">
                      {averageRating.toFixed(1)}
                    </span>

                    <div>
                      <Ratings rating={averageRating} />

                      <p className="mt-1 text-xs text-slate-500">
                        {reviews.length}{" "}
                        {reviews.length === 1 ? "review" : "reviews"}
                      </p>
                    </div>
                  </div>
                </div>

                {reviews.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {reviews.map((review: any, index: number) => (
                      <article
                        key={review._id || index}
                        className="flex gap-4 py-5 first:pt-0 last:pb-0"
                      >
                        {review.user?.avatar?.url ? (
                          <img
                            src={review.user.avatar.url}
                            alt={review.user?.name || "Customer"}
                            className="h-12 w-12 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-[#0a2e5c]">
                            {(review.user?.name || "C")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <h4 className="font-bold text-slate-900">
                              {review.user?.name || "Customer"}
                            </h4>

                            <Ratings rating={Number(review.rating || 0)} />
                          </div>

                          <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
                            {review.comment || "No written comment provided."}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center py-12 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#0a2e5c]">
                      <AiOutlineStar size={30} />
                    </div>

                    <h4 className="mt-4 font-bold text-slate-900">
                      No reviews yet
                    </h4>

                    <p className="mt-2 text-sm text-slate-500">
                      Customer reviews will appear here when available.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "seller" && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    About the seller
                  </h3>

                  <Link
                    href={`/shop/preview/${data.shop?._id}`}
                    className="mt-5 inline-flex items-center gap-4"
                  >
                    {data.shop?.avatar?.url ? (
                      <img
                        src={data.shop.avatar.url}
                        alt={data.shop.name || "Seller"}
                        className="h-16 w-16 rounded-full border border-slate-100 object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#0a2e5c]">
                        <AiOutlineShop size={28} />
                      </div>
                    )}

                    <div>
                      <h4 className="font-bold text-slate-900">
                        {data.shop?.name || "Marketplace seller"}
                      </h4>

                      <p className="mt-1 text-sm text-blue-700">
                        View shop profile
                      </p>
                    </div>
                  </Link>

                  <p className="mt-5 text-sm leading-7 text-slate-600">
                    {data.shop?.description ||
                      "No additional seller description is available."}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-5 sm:p-6">
                  <h4 className="font-bold text-slate-900">
                    Shop information
                  </h4>

                  <div className="mt-5 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-sm text-slate-500">
                        Member since
                      </span>

                      <span className="text-right text-sm font-semibold text-slate-800">
                        {data.shop?.createdAt
                          ? new Date(data.shop.createdAt).toLocaleDateString()
                          : "Not available"}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <span className="text-sm text-slate-500">
                        Products
                      </span>

                      <span className="text-sm font-semibold text-slate-800">
                        {shopProducts.length}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <span className="text-sm text-slate-500">
                        Shop reviews
                      </span>

                      <span className="text-sm font-semibold text-slate-800">
                        {shopReviews}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/shop/preview/${data.shop?._id}`}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0a2e5c] px-4 py-3 font-semibold text-white transition hover:bg-[#123f78]"
                  >
                    Visit shop
                    <AiOutlineArrowRight size={18} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </section>
  );
};

export default ProductDetails;