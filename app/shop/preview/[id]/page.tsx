"use client";

import { Suspense } from "react";
import ShopPreview from "@components/Pages/ShopPreview";
import Footer from "@components/Layout/Footer";
import Navbar from "@/Layout/Navbar";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="min-h-screen">
        <Navbar />
        <ShopPreview />
        <Footer />
      </div>
    </Suspense>
  );
}
