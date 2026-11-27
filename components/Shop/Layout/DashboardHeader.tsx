"use client";

import React from "react";
import { AiOutlineGift } from "react-icons/ai";
import { MdOutlineLocalOffer } from "react-icons/md";
import { FiPackage, FiShoppingBag, FiUser } from "react-icons/fi";
import { useSelector } from "react-redux";
import { Link } from "@/lib/router-compat";
import { BiMessageSquareDetail } from "react-icons/bi";

const DashboardHeader = () => {
  const { seller } = useSelector((state: any) => state.seller ?? {});

  const sellerId = seller?._id;
  const avatarUrl = seller?.avatar?.url;

  const navigation = [
    {
      href: "/dashboard/cupouns",
      label: "Discount Codes",
      icon: AiOutlineGift,
    },
    {
      href: "/dashboard-events",
      label: "Events",
      icon: MdOutlineLocalOffer,
    },
    {
      href: "/dashboard-products",
      label: "Products",
      icon: FiShoppingBag,
    },
    {
      href: "/dashboard-orders",
      label: "Orders",
      icon: FiPackage,
    },
    {
      href: "/dashboard-messages",
      label: "Messages",
      icon: BiMessageSquareDetail,
    },
  ];

  return (
    <header className="sticky top-0 z-40 flex h-[76px] w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-3 shadow-sm backdrop-blur-md sm:px-5 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
          <FiPackage size={20} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#0a2e5c] sm:text-base">Seller workspace</p>
          <p className="hidden text-xs text-slate-400 sm:block">Manage your marketplace shop</p>
        </div>
      </div>

      {/* Right navigation */}
      <div className="flex min-w-0 items-center gap-1 sm:gap-2 lg:gap-3">
        <nav
          aria-label="Quick navigation"
          className="hidden items-center gap-0.5 sm:flex sm:gap-1"
        >
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              aria-label={label}
              title={label}
              className="group flex h-10 w-9 items-center justify-center rounded-xl text-slate-500 transition-all duration-200 hover:bg-blue-50 hover:text-[#0a2e5c] sm:h-11 sm:w-11"
            >
              <Icon
                size={21}
                className="transition-transform duration-200 group-hover:scale-110 sm:h-[23px] sm:w-[23px]"
              />
            </Link>
          ))}
        </nav>

        {/* Divider */}
        <div className="mx-1 hidden h-9 w-px bg-slate-200 sm:block" />

        {/* Shop profile */}
        <Link
          href={sellerId ? `/shop/${sellerId}` : "/dashboard"}
          aria-label="View shop profile"
          title="View shop profile"
          className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-50 sm:gap-3 sm:pl-2"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Shop profile"
              className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-sm ring-1 ring-slate-200 sm:h-10 sm:w-10"
            />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-[#0a2e5c] ring-1 ring-blue-100 sm:h-10 sm:w-10">
              {seller?.name ? (
                <span className="text-sm font-bold">
                  {seller.name.charAt(0).toUpperCase()}
                </span>
              ) : (
                <FiUser size={19} />
              )}
            </span>
          )}

          <div className="hidden max-w-[140px] sm:block">
            <p className="truncate text-sm font-bold text-slate-800">
              {seller?.name || "My Shop"}
            </p>
            <p className="text-xs text-slate-400">Seller account</p>
          </div>
        </Link>
      </div>
    </header>
  );
};

export default DashboardHeader;
