"use client";

import React, { useState } from "react";
import { FiMenu } from "react-icons/fi";
import AdminHeader from "@components/Layout/AdminHeader";
import AdminSideBar from "@components/Admin/Layout/AdminSideBar";

type AdminLayoutProps = {
  active: number;
  children: React.ReactNode;
};

const AdminLayout = ({ active, children }: AdminLayoutProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-[#f5f7fb]">
      <AdminSideBar
        active={active}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader />

        <div className="border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#0a2e5c] transition hover:border-[#ff5a1f] hover:text-[#ff5a1f] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-100"
          >
            <FiMenu size={19} />
            Admin navigation
          </button>
        </div>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
