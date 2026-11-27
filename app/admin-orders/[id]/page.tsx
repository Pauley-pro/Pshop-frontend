"use client";

import { Suspense } from "react";
import AdminOrderDetails from "@components/Pages/AdminOrderDetails";
import AdminLayout from "@components/Admin/Layout/AdminLayout";
import Guard from "@/routes/ProtectedAdminRoute";

export default function AdminOrderDetailsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f7fc]" />}>
      <Guard>
        <AdminLayout active={2}>
          <AdminOrderDetails />
        </AdminLayout>
      </Guard>
    </Suspense>
  );
}
