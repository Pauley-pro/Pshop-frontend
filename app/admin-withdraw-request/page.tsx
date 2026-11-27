"use client";

import { Suspense } from "react";
import AdminDashboardWithdraw from "@components/Pages/AdminDashboardWithdraw";
import AdminLayout from "@components/Admin/Layout/AdminLayout";
import Guard from "@/routes/ProtectedAdminRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <AdminLayout active={7}>
          <AdminDashboardWithdraw />
        </AdminLayout>
      </Guard>
    </Suspense>
  );
}
