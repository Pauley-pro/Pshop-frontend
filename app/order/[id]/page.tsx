"use client";

import { Suspense } from "react";
import ShopOrderDetails from "@components/Pages/ShopOrderDetails";
import Footer from "@components/Layout/Footer";
import SellerDashboardLayout from "@components/Shop/Layout/SellerDashboardLayout";
import Guard from "@/routes/SellerProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fb]" />}>
      <Guard>
        <SellerDashboardLayout active={2}>
          <ShopOrderDetails />
          <Footer />
        </SellerDashboardLayout>
      </Guard>
    </Suspense>
  );
}
