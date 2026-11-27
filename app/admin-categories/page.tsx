"use client";

import { Suspense } from "react";
import AdminDashboardCategories from "@components/Pages/AdminDashboardCategories";
import AdminLayout from "@components/Admin/Layout/AdminLayout";
import Guard from "@/routes/ProtectedAdminRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <AdminLayout active={9}>
          <AdminDashboardCategories />
        </AdminLayout>
      </Guard>
    </Suspense>
  );
}
