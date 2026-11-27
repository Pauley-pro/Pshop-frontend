"use client";

import { Suspense } from "react";
import ForgotPassword from "@components/Auth/ForgotPassword";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ForgotPassword />
    </Suspense>
  );
}
