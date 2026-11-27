"use client";

import React, { useState } from "react";
import Image from "next/image";
import { usePathname, useNavigate } from "@/lib/router-compat";
import { Link } from "@/lib/router-compat";
import {
  RxDashboard,
} from "react-icons/rx";
import {
  FiShoppingBag,
  FiUsers,
  FiPackage,
  FiTag,
  FiDollarSign,
  FiSettings,
  FiGrid,
  FiChevronRight,
  FiX,
  FiLogOut,
} from "react-icons/fi";
import { HiOutlineBuildingStorefront } from "react-icons/hi2";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { logoutUser } from "@/redux/actions/user";

type AdminSideBarProps = {
  active?: number;
  mobileOpen?: boolean;
  onClose?: () => void;
};

const navigationGroups = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        href: "/admin/dashboard",
        icon: RxDashboard,
        active: 1,
      },
    ],
  },
  {
    title: "MARKETPLACE",
    items: [
      {
        label: "All Orders",
        href: "/admin-orders",
        icon: FiShoppingBag,
        active: 2,
      },
      {
        label: "Sellers",
        href: "/admin-sellers",
        icon: HiOutlineBuildingStorefront,
        active: 3,
      },
      {
        label: "Customers",
        href: "/admin-users",
        icon: FiUsers,
        active: 4,
      },
      {
        label: "Products",
        href: "/admin-products",
        icon: FiPackage,
        active: 5,
      },
      {
        label: "Events & Offers",
        href: "/admin-events",
        icon: FiTag,
        active: 6,
      },
      {
        label: "Categories",
        href: "/admin-categories",
        icon: FiGrid,
        active: 9,
      },
    ],
  },
  {
    title: "FINANCE",
    items: [
      {
        label: "Withdrawals",
        href: "/admin-withdraw-request",
        icon: FiDollarSign,
        active: 7,
      },
    ],
  },
  {
    title: "PREFERENCES",
    items: [
      {
        label: "Settings",
        href: "/profile",
        icon: FiSettings,
        active: 8,
      },
    ],
  },
];

const AdminSideBar = ({
  active,
  mobileOpen = false,
  onClose,
}: AdminSideBarProps) => {
  const pathname = usePathname();
  const navigate = useNavigate();
  const dispatch: any = useDispatch();
  const [loggingOut, setLoggingOut] = useState(false);

  const logoutHandler = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await dispatch(logoutUser());
      toast.success("Logged out successfully.");
      navigate("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex h-screen w-[270px] flex-col
          bg-[#0a2e5c] text-white shadow-xl
          transition-transform duration-300
          lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 lg:shadow-none
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        {/* Brand */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link
            href="/admin/dashboard"
            onClick={onClose}
            className="flex flex-col items-start gap-1.5"
          >
            <div className="flex h-10 w-[142px] items-center justify-center rounded-lg bg-white px-2 py-1">
              <Image
                src="https://res.cloudinary.com/polad/image/upload/v1792163111/pshop_nw9at5.png"
                alt="Pshop"
                width={168}
                height={52}
                priority
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-blue-200">
              Administration
            </span>
          </Link>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={onClose}
            className="rounded-lg p-2 text-blue-100 transition hover:bg-white/10 lg:hidden"
          >
            <FiX size={21} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="custom-scrollbar flex-1 space-y-7 overflow-y-auto px-3 py-6">
          {navigationGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-blue-300/70">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  const isActive =
                    active !== undefined
                      ? active === item.active
                      : pathname === item.href ||
                        (item.href !== "/admin/dashboard" &&
                          pathname?.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      className={`
                        group relative flex min-h-[46px] items-center gap-3
                        rounded-xl px-3 py-3 text-sm font-medium
                        transition-all duration-200
                        ${
                          isActive
                            ? "bg-[#ff5a1f] text-white shadow-lg shadow-orange-950/20"
                            : "text-blue-100/80 hover:bg-white/[0.08] hover:text-white"
                        }
                      `}
                    >
                      {isActive && (
                        <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-white/80" />
                      )}

                      <Icon
                        size={19}
                        className={`shrink-0 ${
                          isActive
                            ? "text-white"
                            : "text-blue-200 transition group-hover:text-[#ff9a70]"
                        }`}
                      />

                      <span className="flex-1">{item.label}</span>

                      <FiChevronRight
                        size={15}
                        className={`transition-transform ${
                          isActive
                            ? "translate-x-0 opacity-100"
                            : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                        }`}
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={logoutHandler}
            disabled={loggingOut}
            aria-label="Log out of admin dashboard"
            className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-200 transition hover:bg-red-500/15 hover:text-red-100 disabled:opacity-60"
          >
            <FiLogOut size={19} className="shrink-0" />
            <span className="flex-1 text-left">
              {loggingOut ? "Logging out…" : "Log Out"}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSideBar;
