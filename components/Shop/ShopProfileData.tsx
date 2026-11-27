"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "@/lib/router-compat";
import { getAllProductsShop } from "../../src/redux/actions/product";
import { getAllEventsShop } from "../../src/redux/actions/event";
import styles from "../../src/styles/styles";
import ProductCard from "../Route/ProductCard/ProductCard";
import Ratings from "../Products/Ratings";

import {
  FiPackage,
  FiCalendar,
  FiMessageCircle,
  FiArrowRight,
  FiShoppingBag,
  FiStar,
} from "react-icons/fi";

type TabType = 1 | 2 | 3;

interface ShopProfileDataProps {
  isOwner: boolean;
}

const ShopProfileData: React.FC<ShopProfileDataProps> = ({
  isOwner,
}) => {
  const { products = [] } = useSelector(
    (state: any) => state.products
  );

  const { events = [] } = useSelector(
    (state: any) => state.events
  );

  const dispatch: any = useDispatch();
  const { id } = useParams();

  const [active, setActive] = useState<TabType>(1);

  useEffect(() => {
    if (!id) return;

    dispatch(getAllProductsShop(id));
    dispatch(getAllEventsShop(id));
  }, [dispatch, id]);

  const allReviews = useMemo(
    () =>
      products.flatMap((product: any) =>
        (product?.reviews ?? []).map((review: any) => ({
          ...review,
          productName: product?.name ?? "Product",
          productId: product?._id,
        }))
      ),
    [products]
  );

  const tabs = [
    {
      id: 1 as TabType,
      label: "Products",
      count: products.length,
      icon: FiPackage,
    },
    {
      id: 2 as TabType,
      label: "Events",
      count: events.length,
      icon: FiCalendar,
    },
    {
      id: 3 as TabType,
      label: "Reviews",
      count: allReviews.length,
      icon: FiMessageCircle,
    },
  ];

  const renderEmptyState = (
    icon: React.ReactNode,
    title: string,
    description: string
  ) => (
    <div className="flex flex-col items-center justify-center text-center py-16 px-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70">
      <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-[#ff5a1f]">
        {icon}
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#0a2e5c]">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {description}
      </p>

      {isOwner && active === 1 && (
        <Link
          href="/dashboard"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0a2e5c] px-5 py-3 text-sm font-semibold text-white hover:bg-[#123f76] transition-colors"
        >
          Manage Your Shop
          <FiArrowRight />
        </Link>
      )}
    </div>
  );

  return (
    <div className="w-full min-w-0">
      {/* Storefront heading */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-7">
        <div>
          <p className="text-xs uppercase tracking-[2px] font-bold text-[#ff5a1f]">
            Explore the Store
          </p>

          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#0a2e5c]">
            Shop Collection
          </h2>

          <p className="mt-2 text-sm text-slate-500 leading-6">
            Browse products, discover events, and see what customers
            think about this shop.
          </p>
        </div>

        {isOwner && (
          <Link
            href="/dashboard"
            className={`${styles.button} !w-auto !min-w-[145px] !h-[44px] !rounded-xl !px-4 shrink-0`}
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-white">
              Go to Dashboard
              <FiArrowRight />
            </span>
          </Link>
        )}
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3 mb-7">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-slate-500">
            <FiShoppingBag className="text-[#ff5a1f]" size={17} />
            <span className="text-xs sm:text-sm">Products</span>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold text-[#0a2e5c]">
            {products.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-slate-500">
            <FiCalendar className="text-[#ff5a1f]" size={17} />
            <span className="text-xs sm:text-sm">Events</span>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold text-[#0a2e5c]">
            {events.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-slate-500">
            <FiStar className="text-[#ff5a1f]" size={17} />
            <span className="text-xs sm:text-sm">Reviews</span>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold text-[#0a2e5c]">
            {allReviews.length}
          </p>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="border-b border-slate-200 mb-7">
        <div
          role="tablist"
          aria-label="Shop content"
          className="flex items-center gap-1 sm:gap-3 overflow-x-auto"
        >
          {tabs.map(({ id: tabId, label, count, icon: Icon }) => (
            <button
              key={tabId}
              type="button"
              role="tab"
              id={`shop-tab-${tabId}`}
              aria-selected={active === tabId}
              aria-controls={`shop-panel-${tabId}`}
              onClick={() => setActive(tabId)}
              className={`relative shrink-0 flex items-center gap-2 px-3 sm:px-4 py-4 text-sm font-semibold transition-colors ${
                active === tabId
                  ? "text-[#0a2e5c]"
                  : "text-slate-500 hover:text-[#0a2e5c]"
              }`}
            >
              <Icon
                size={17}
                className={
                  active === tabId
                    ? "text-[#ff5a1f]"
                    : "text-slate-400"
                }
              />

              <span>{label}</span>

              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  active === tabId
                    ? "bg-orange-50 text-[#ff5a1f]"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {count}
              </span>

              {active === tabId && (
                <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-full bg-[#ff5a1f]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Products */}
      {active === 1 && (
        <section
          id="shop-panel-1"
          role="tabpanel"
          aria-labelledby="shop-tab-1"
        >
          {products.length > 0 ? (
            <>
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="font-bold text-[#0a2e5c] text-lg">
                    Available Products
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Find something you'll love.
                  </p>
                </div>

                <span className="text-sm text-slate-500 shrink-0">
                  {products.length}{" "}
                  {products.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
                {products.map((product: any) => (
                  <div
                    key={product._id}
                    className="min-w-0 transition-transform duration-200 hover:-translate-y-1"
                  >
                    <ProductCard
                      data={product}
                      featured
                      isShop={true}
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            renderEmptyState(
              <FiPackage size={28} />,
              "No products yet",
              "This shop has not added any products. Check back soon to discover new arrivals."
            )
          )}
        </section>
      )}

      {/* Events */}
      {active === 2 && (
        <section
          id="shop-panel-2"
          role="tabpanel"
          aria-labelledby="shop-tab-2"
        >
          {events.length > 0 ? (
            <>
              <div className="mb-5">
                <h3 className="font-bold text-[#0a2e5c] text-lg">
                  Upcoming Events
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Explore this shop's events and special offers.
                </p>
              </div>

              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
                {events.map((event: any) => (
                  <div
                    key={event._id}
                    className="min-w-0 transition-transform duration-200 hover:-translate-y-1"
                  >
                    <ProductCard
                      data={event}
                      isShop={true}
                      isEvent={true}
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            renderEmptyState(
              <FiCalendar size={28} />,
              "No events available",
              "There are no events to display at the moment. Visit again later for new promotions and offers."
            )
          )}
        </section>
      )}

      {/* Reviews */}
      {active === 3 && (
        <section
          id="shop-panel-3"
          role="tabpanel"
          aria-labelledby="shop-tab-3"
        >
          <div className="mb-5">
            <h3 className="font-bold text-[#0a2e5c] text-lg">
              Customer Reviews
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Feedback from customers who reviewed this shop's products.
            </p>
          </div>

          {allReviews.length > 0 ? (
            <div className="space-y-4">
              {allReviews.map((review: any, index: number) => (
                <article
                  key={
                    review._id ??
                    `${review.productId ?? "product"}-${index}`
                  }
                  className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5 hover:border-blue-100 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    {review.user?.avatar?.url ? (
                      <img
                        src={review.user.avatar.url}
                        alt={review.user?.name ?? "Customer"}
                        className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border border-slate-100 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-blue-50 text-[#0a2e5c] flex items-center justify-center font-bold shrink-0">
                        {(review.user?.name ?? "C")
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                          <h4 className="font-bold text-[#0a2e5c]">
                            {review.user?.name ?? "Customer"}
                          </h4>

                          <div className="mt-1">
                            <Ratings rating={review.rating ?? 0} />
                          </div>
                        </div>

                        <span className="inline-flex w-fit items-center rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-[#ff5a1f]">
                          {review.productName}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-6 text-slate-600 break-words">
                        {review.comment || "No written comment provided."}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            renderEmptyState(
              <FiMessageCircle size={28} />,
              "No reviews yet",
              "This shop has not received any product reviews. Customer feedback will appear here when available."
            )
          )}
        </section>
      )}
    </div>
  );
};

export default ShopProfileData;
