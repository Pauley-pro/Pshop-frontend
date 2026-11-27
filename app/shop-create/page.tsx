"use client";

import { Suspense } from "react";
import ShopCreate from "@components/Auth/ShopCreate";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ShopCreate />
    </Suspense>
  );
}
