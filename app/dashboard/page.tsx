"use client";

import { Suspense } from "react";
import ShopDashboard from "@components/Pages/ShopDashboard";
import SellerDashboardLayout from "@components/Shop/Layout/SellerDashboardLayout";
import Guard from "@/routes/SellerProtectedRoute";

function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#0a2e5c]" />
        <p className="text-sm font-medium text-slate-500">Loading your seller dashboard...</p>
      </div>
    </div>
  );
}

export default function RoutePage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Guard>
        <SellerDashboardLayout active={1}>
          <ShopDashboard />
        </SellerDashboardLayout>
      </Guard>
    </Suspense>
  );
}
