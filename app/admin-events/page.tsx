"use client";

import { Suspense } from "react";
import AdminDashboardEvents from "@components/Pages/AdminDashboardEvents";
import AdminLayout from "@components/Admin/Layout/AdminLayout";
import Guard from "@/routes/ProtectedAdminRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <AdminLayout active={6}>
          <AdminDashboardEvents />
        </AdminLayout>
      </Guard>
    </Suspense>
  );
}
