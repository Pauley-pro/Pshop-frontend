"use client";

import { Suspense } from "react";
import AdminDashboardSellers from "@components/Pages/AdminDashboardSellers";
import AdminLayout from "@components/Admin/Layout/AdminLayout";
import Guard from "@/routes/ProtectedAdminRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <AdminLayout active={3}>
          <AdminDashboardSellers />
        </AdminLayout>
      </Guard>
    </Suspense>
  );
}
