"use client";

import { Suspense } from "react";
import ForgotPassword from "@components/Auth/ForgotPassword";

export default function ShopForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f3f6fc]" />}>
      <ForgotPassword accountType="seller" />
    </Suspense>
  );
}
