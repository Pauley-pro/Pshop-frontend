"use client";

import React, { Suspense } from "react";

import AdminDashboard from "@components/Pages/AdminDashboard";
import AdminLayout from "@components/Admin/Layout/AdminLayout";
import Guard from "@/routes/ProtectedAdminRoute";

const AdminDashboardPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#ff5a1f]" />
        </div>
      }
    >
      <Guard>
        <AdminLayout active={1}>
          <AdminDashboard />
        </AdminLayout>
      </Guard>
    </Suspense>
  );
};

export default AdminDashboardPage;
