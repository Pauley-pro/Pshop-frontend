"use client";

import { Suspense } from "react";
import AdminDashboardProducts from "@components/Pages/AdminDashboardProducts";
import AdminLayout from "@components/Admin/Layout/AdminLayout";
import Guard from "@/routes/ProtectedAdminRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <AdminLayout active={5}>
          <AdminDashboardProducts />
        </AdminLayout>
      </Guard>
    </Suspense>
  );
}
