"use client";

import React, { useState } from "react";
import {
  AiOutlineFolderAdd,
  AiOutlineGift,
} from "react-icons/ai";
import {
  FiPackage,
  FiShoppingBag,
  FiChevronRight,
  FiLogOut,
} from "react-icons/fi";
import { MdOutlineLocalOffer } from "react-icons/md";
import { RxDashboard } from "react-icons/rx";
import { VscNewFile } from "react-icons/vsc";
import { CiMoneyBill, CiSettings } from "react-icons/ci";
import { Link, useNavigate } from "@/lib/router-compat";
import { BiMessageSquareDetail } from "react-icons/bi";
import { HiOutlineReceiptRefund } from "react-icons/hi";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { logoutSeller } from "@/redux/actions/user";

interface DashboardSideBarProps {
  active: number;
}

const DashboardSideBar = ({ active }: DashboardSideBarProps) => {
  const navigate = useNavigate();
  const dispatch: any = useDispatch();
  const [loggingOut, setLoggingOut] = useState(false);

  const logoutHandler = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await dispatch(logoutSeller());
      toast.success("Logged out successfully.");
      navigate("/shop-login");
    } finally {
      setLoggingOut(false);
    }
  };

  const menuItems = [
    {
      id: 1,
      title: "Dashboard",
      href: "/dashboard",
      icon: RxDashboard,
    },
    {
      id: 2,
      title: "All Orders",
      href: "/dashboard-orders",
      icon: FiShoppingBag,
    },
    {
      id: 3,
      title: "All Products",
      href: "/dashboard-products",
      icon: FiPackage,
    },
    {
      id: 4,
      title: "Create Product",
      href: "/dashboard-create-product",
      icon: AiOutlineFolderAdd,
    },
    {
      id: 5,
      title: "All Events",
      href: "/dashboard-events",
      icon: MdOutlineLocalOffer,
    },
    {
      id: 6,
      title: "Create Event",
      href: "/dashboard-create-event",
      icon: VscNewFile,
    },
    {
      id: 7,
      title: "Withdraw Money",
      href: "/dashboard-withdraw-money",
      icon: CiMoneyBill,
    },
    {
      id: 8,
      title: "Shop Inbox",
      href: "/dashboard-messages",
      icon: BiMessageSquareDetail,
    },
    {
      id: 9,
      title: "Discount Codes",
      href: "/dashboard-coupouns",
      icon: AiOutlineGift,
    },
    {
      id: 10,
      title: "Refunds",
      href: "/dashboard-refunds",
      icon: HiOutlineReceiptRefund,
    },
    {
      id: 11,
      title: "Settings",
      href: "/settings",
      icon: CiSettings,
    },
  ];

  return (
    <nav
      aria-label="Seller dashboard navigation"
      className="h-full w-full overflow-x-hidden overflow-y-auto bg-white px-2 py-5 sm:px-3"
    >
      <div className="mb-5 hidden px-3 min-[800px]:block">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
          Workspace
        </p>
        <h2 className="mt-1 text-sm font-bold text-[#0a2e5c]">
          Seller Center
        </h2>
      </div>

      <div className="space-y-1.5">
        {menuItems.map(({ id, title, href, icon: Icon }) => {
          const isActive = active === id;

          return (
            <Link
              key={id}
              href={href}
              aria-label={title}
              aria-current={isActive ? "page" : undefined}
              title={title}
              className={`group relative flex min-h-[46px] items-center justify-center gap-3 rounded-xl px-2 transition-all duration-200 min-[800px]:justify-start min-[800px]:px-3 ${
                isActive
                  ? "bg-[#0a2e5c] text-white shadow-md shadow-blue-950/10"
                  : "text-slate-500 hover:bg-blue-50 hover:text-[#0a2e5c]"
              }`}
            >
              <Icon
                size={21}
                className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? "text-white" : ""
                }`}
              />

              <span className="hidden flex-1 truncate text-[13px] font-semibold min-[800px]:block">
                {title}
              </span>

              {isActive && (
                <>
                  <span className="absolute -left-2 top-2 h-[30px] w-1 rounded-r-full bg-blue-400 min-[800px]:hidden" />

                  <FiChevronRight
                    size={16}
                    className="hidden shrink-0 min-[800px]:block"
                  />
                </>
              )}
            </Link>
          );
        })}
      </div>

      <div className="mt-4 border-t border-slate-200 pt-3">
        <button
          type="button"
          onClick={logoutHandler}
          disabled={loggingOut}
          aria-label="Log out of seller dashboard"
          title="Log Out"
          className="group flex min-h-[46px] w-full items-center justify-center gap-3 rounded-xl px-2 text-red-600 transition hover:bg-red-50 disabled:opacity-60 min-[800px]:justify-start min-[800px]:px-3"
        >
          <FiLogOut size={21} className="shrink-0" />
          <span className="hidden flex-1 truncate text-left text-[13px] font-semibold min-[800px]:block">
            {loggingOut ? "Logging out…" : "Log Out"}
          </span>
        </button>
      </div>
    </nav>
  );
};

export default DashboardSideBar;
