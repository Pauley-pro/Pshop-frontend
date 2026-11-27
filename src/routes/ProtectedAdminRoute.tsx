"use client";

import React from "react";

import { useSelector } from "react-redux";
import { Navigate } from "@/lib/router-compat";

const ProtectedAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { loading, isAuthenticated,user } = useSelector((state: any) => (state as any).user);
  if (loading === false) {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    } else if(user.role !== "Admin"){
        return <Navigate to="/" replace />;
    }
    return children;
  }
};

export default ProtectedAdminRoute;
