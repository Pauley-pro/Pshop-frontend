"use client";

import { Suspense } from "react";
import ShopAllProducts from "@components/Pages/ShopAllProducts";
import SellerDashboardLayout from "@components/Shop/Layout/SellerDashboardLayout";
import Guard from "@/routes/SellerProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fb]" />}>
      <Guard>
        <SellerDashboardLayout active={3}>
          <ShopAllProducts />
        </SellerDashboardLayout>
      </Guard>
    </Suspense>
  );
}
