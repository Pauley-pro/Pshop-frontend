"use client";

import { Suspense } from "react";
import ShopAllOrders from "@components/Pages/ShopAllOrders";
import SellerDashboardLayout from "@components/Shop/Layout/SellerDashboardLayout";
import Guard from "@/routes/SellerProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fb]" />}>
      <Guard>
        <SellerDashboardLayout active={2}>
          <ShopAllOrders />
        </SellerDashboardLayout>
      </Guard>
    </Suspense>
  );
}
