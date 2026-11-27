"use client";

import { Suspense } from "react";
import AdminDashboardUsers from "@components/Pages/AdminDashboardUsers";
import AdminLayout from "@components/Admin/Layout/AdminLayout";
import Guard from "@/routes/ProtectedAdminRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <AdminLayout active={4}>
          <AdminDashboardUsers />
        </AdminLayout>
      </Guard>
    </Suspense>
  );
}
