"use client";

import React from "react";
import { useSelector } from "react-redux";
import { FiGrid, FiShield } from "react-icons/fi";
import { Link } from "@/lib/router-compat";

const AdminHeader = () => {
  const { user } = useSelector((state: any) => state.user);
  const displayName = user?.name?.trim() || "Administrator";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 bg-white/95 shadow-[0_4px_18px_-16px_rgba(10,46,92,0.35)] backdrop-blur">
      <div className="flex h-[76px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
            <FiGrid size={19} />
          </span>
          <div>
            <p className="text-sm font-bold leading-5 text-[#0a2e5c]">Administration</p>
            <p className="mt-0.5 text-xs text-slate-500">Marketplace workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 px-3 py-2 sm:flex">
            <FiShield className="text-[#0a2e5c]" size={15} />
            <span className="text-xs font-semibold text-[#0a2e5c]">Admin console</span>
          </div>

          <Link
            href="/profile"
            aria-label={`Open profile for ${displayName}`}
            className="flex items-center gap-2.5 rounded-full p-1 pr-2 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-100 sm:gap-3 sm:pr-3"
          >
            {user?.avatar?.url ? (
              <img
                src={user.avatar.url}
                alt=""
                className="h-10 w-10 rounded-full border-2 border-white object-cover shadow-sm ring-1 ring-slate-200 sm:h-11 sm:w-11"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0a2e5c] text-sm font-bold text-white ring-2 ring-white sm:h-11 sm:w-11">
                {initials || "P"}
              </span>
            )}
            <span className="hidden text-left sm:block">
              <span className="block max-w-[150px] truncate text-sm font-bold text-slate-800">
                {displayName}
              </span>
              <span className="mt-0.5 block text-xs font-medium text-slate-500">
                Administrator
              </span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
