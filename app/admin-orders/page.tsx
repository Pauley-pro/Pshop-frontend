"use client";

import { Suspense } from "react";
import AdminDashboardOrders from "@components/Pages/AdminDashboardOrders";
import AdminLayout from "@components/Admin/Layout/AdminLayout";
import Guard from "@/routes/ProtectedAdminRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <AdminLayout active={2}>
          <AdminDashboardOrders />
        </AdminLayout>
      </Guard>
    </Suspense>
  );
}
