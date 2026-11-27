"use client";

import { Suspense } from "react";
import ShopHome from "@components/Pages/ShopHome";
import Guard from "@/routes/SellerProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <ShopHome />
      </Guard>
    </Suspense>
  );
}
