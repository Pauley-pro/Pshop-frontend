"use client";

import { Suspense } from "react";
import ShopAllEvents from "@components/Pages/ShopAllEvents";
import SellerDashboardLayout from "@components/Shop/Layout/SellerDashboardLayout";
import Guard from "@/routes/SellerProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fb]" />}>
      <Guard>
        <SellerDashboardLayout active={5}>
          <ShopAllEvents />
        </SellerDashboardLayout>
      </Guard>
    </Suspense>
  );
}
