"use client";

import React from "react";

import { useSelector } from "react-redux";
import { Navigate } from "@/lib/router-compat";
import Loader from "../../components/Layout/Loader";

const SellerProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isLoading, isSeller } = useSelector((state: any) => (state as any).seller);
  if (isLoading === true) {
    return <Loader />;
  } else {
    if (!isSeller) {
      return <Navigate to={`/shop-login`} replace />;
    }
    return children;
  }
};

export default SellerProtectedRoute;
