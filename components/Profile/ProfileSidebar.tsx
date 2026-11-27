"use client";

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "@/lib/router-compat";
import axios from "axios";
import { toast } from "react-toastify";
import { server } from "@/lib/server";
import {
  AiOutlineLogin,
  AiOutlineMessage,
  AiOutlineSetting,
} from "react-icons/ai";
import {
  HiOutlineHeart,
  HiOutlineHome,
  HiOutlineLocationMarker,
  HiOutlineCreditCard,
  HiOutlineReceiptRefund,
  HiOutlineShoppingBag,
} from "react-icons/hi";
import { MdOutlineTrackChanges } from "react-icons/md";
import { RiLockPasswordLine } from "react-icons/ri";
import { MdOutlineAdminPanelSettings } from "react-icons/md";

type ProfileSidebarProps = {
  active: number;
  setActive: (value: number) => void;
};

const ProfileSidebar = ({ setActive, active }: ProfileSidebarProps) => {
  const navigate = useNavigate();
  const { user } = useSelector((state: any) => state.user);
  const [loggingOut, setLoggingOut] = useState(false);

  const items = [
    { id: 1, label: "Dashboard", icon: HiOutlineHome },
    { id: 2, label: "My Orders", icon: HiOutlineShoppingBag },
    { id: 5, label: "Track Order", icon: MdOutlineTrackChanges },
    { id: 9, label: "My Wishlist", icon: HiOutlineHeart },
    { id: 7, label: "Addresses", icon: HiOutlineLocationMarker },
    { id: 10, label: "Payment Methods", icon: HiOutlineCreditCard },
    { id: 3, label: "Refunds", icon: HiOutlineReceiptRefund },
    { id: 4, label: "Messages", icon: AiOutlineMessage, badge: 0, href: "/inbox" },
    { id: 8, label: "Account Settings", icon: AiOutlineSetting },
    { id: 6, label: "Change Password", icon: RiLockPasswordLine },
  ];

  const logoutHandler = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const response = await axios.get(`${server}/user/logout`, { withCredentials: true });
      toast.success(response.data?.message || "Logged out successfully.");
      navigate("/login");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleItemClick = (id: number, href?: string) => {
    setActive(id);
    if (href) navigate(href);
  };

  return (
    <nav aria-label="Profile navigation" className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-[0_8px_30px_rgba(10,46,92,0.05)] sm:p-4">
      <div className="mb-4 flex items-center gap-3 border-b border-slate-100 px-1 pb-4">
        {user?.avatar?.url ? (
          <img src={user.avatar.url} alt={user?.name ? `${user.name}'s profile` : "Profile"} className="h-16 w-16 shrink-0 rounded-full bg-slate-100 object-cover sm:h-20 sm:w-20" />
        ) : (
          <span aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-blue-100 text-xl font-bold text-blue-700 sm:h-20 sm:w-20">{user?.name?.trim()?.charAt(0)?.toUpperCase() || "P"}</span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-bold text-[#0b1e55] sm:text-lg">{user?.name || "Your account"}</p>
          <p className="truncate text-sm text-slate-600">{user?.email || ""}</p>
          <button onClick={() => setActive(8)} className="mt-2 rounded-md border border-blue-500 px-3 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-50">
            Edit Profile
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map(({ id, label, icon: Icon, href, badge }) => {
          const selected = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleItemClick(id, href)}
              aria-current={selected ? "page" : undefined}
              className={`relative flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition sm:px-4 lg:w-full ${selected ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : "text-[#0b1e55] hover:bg-blue-50"}`}
            >
              <Icon size={21} className="shrink-0" />
              <span className="whitespace-nowrap">{label}</span>
              {!!badge && <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">{badge}</span>}
            </button>
          );
        })}

        {user?.role === "Admin" && (
          <button type="button" onClick={() => navigate("/admin/dashboard")} className="flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#0b1e55] hover:bg-blue-50 sm:px-4 lg:w-full">
            <MdOutlineAdminPanelSettings size={21} className="shrink-0" />
            <span className="whitespace-nowrap">Admin Dashboard</span>
          </button>
        )}

        <div className="hidden h-px bg-slate-100 lg:block" />
        <button type="button" onClick={logoutHandler} disabled={loggingOut} className="flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-500 transition hover:bg-red-50 disabled:opacity-60 sm:px-4 lg:w-full">
          <AiOutlineLogin size={21} className="shrink-0" />
          <span className="whitespace-nowrap">{loggingOut ? "Logging out…" : "Log Out"}</span>
        </button>
      </div>
    </nav>
  );
};

export default ProfileSidebar;
