"use client";

import React from "react";
import ShopInfo from "@components/Shop/ShopInfo";
import ShopProfileData from "@components/Shop/ShopProfileData";

const ShopPreview = () => {
  return (
    <div className="min-h-screen w-full bg-[#f4f7fc]">
      <div className="mx-auto w-full max-w-[1800px] px-3 py-6 sm:px-5 md:py-10 lg:px-8">
        {/* Page heading */}
        <div className="mb-7">
          <p className="text-sm font-semibold text-[#ff5a1f] uppercase tracking-[2px]">
            Pshop Marketplace
          </p>

          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#0a2e5c]">
            Discover Our Storefront
          </h1>

          <p className="mt-2 text-sm sm:text-base text-slate-500">
            Explore products, discover upcoming events, and read customer
            reviews.
          </p>
        </div>

        {/* Storefront layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
          {/* Shop information */}
          <aside className="min-w-0 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <ShopInfo isOwner={false} />
            </div>
          </aside>

          {/* Products, events, and reviews */}
          <main className="min-w-0">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-6 lg:p-7">
              <ShopProfileData isOwner={false} />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ShopPreview;
