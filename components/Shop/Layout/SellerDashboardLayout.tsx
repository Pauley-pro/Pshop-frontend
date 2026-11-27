"use client";

import React from "react";
import { Link } from "@/lib/router-compat";
import DashboardHeader from "@components/Shop/Layout/DashboardHeader";
import DashboardSideBar from "@components/Shop/Layout/DashboardSideBar";

type SellerDashboardLayoutProps = {
  active: number;
  children: React.ReactNode;
};

const SellerDashboardLayout = ({ active, children }: SellerDashboardLayoutProps) => (
  <div className="min-h-screen bg-[#f5f7fb]">
    <div className="flex min-h-screen items-start">
      <aside className="sticky top-0 z-30 flex h-screen w-[68px] shrink-0 flex-col border-r border-slate-200/80 bg-white min-[800px]:w-[250px]">
        <Link
          href="/dashboard"
          aria-label="Pshop seller dashboard home"
          className="flex h-[76px] shrink-0 items-center justify-center border-b border-slate-200/80 px-2 min-[800px]:justify-start min-[800px]:px-5"
        >
          <img
            src="https://res.cloudinary.com/polad/image/upload/v1792163111/pshop_nw9at5.png"
            alt="Pshop"
            className="hidden h-11 w-[150px] object-contain min-[800px]:block"
          />
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0a2e5c] text-xl font-extrabold tracking-tight text-white min-[800px]:hidden">
            P<span className="text-orange-400">.</span>
          </span>
        </Link>

        <div className="min-h-0 flex-1">
          <DashboardSideBar active={active} />
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <DashboardHeader />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  </div>
);

export default SellerDashboardLayout;
