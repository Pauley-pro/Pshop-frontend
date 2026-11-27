"use client";

import React from "react";

import { useSelector } from "react-redux";
import { Navigate } from "@/lib/router-compat";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { loading, isAuthenticated } = useSelector((state: any) => (state as any).user);
  if (loading === false) {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    return children;
  }
};

export default ProtectedRoute;
