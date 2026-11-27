"use client";

import { Suspense } from "react";
import SellerActivation from "@components/Auth/SellerActivation";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SellerActivation />
    </Suspense>
  );
}
