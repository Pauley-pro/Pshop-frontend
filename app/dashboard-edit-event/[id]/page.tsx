"use client";

import { Suspense } from "react";
import { useParams } from "@/lib/router-compat";
import ShopCreateEvents from "@components/Pages/ShopCreateEvents";
import SellerDashboardLayout from "@components/Shop/Layout/SellerDashboardLayout";
import Guard from "@/routes/SellerProtectedRoute";

function EditEventPage() {
  const { id } = useParams<{ id: string }>();

  return <ShopCreateEvents editEventId={id} />;
}

export default function RoutePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fb]" />}>
      <Guard>
        <SellerDashboardLayout active={5}>
          <EditEventPage />
        </SellerDashboardLayout>
      </Guard>
    </Suspense>
  );
}
