"use client";

import { Suspense } from "react";
import BestSelling from "@components/Pages/BestSelling";
import Header from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
        <div>
          <Header activeHeading={2} />
          <BestSelling />
          <Footer />
        </div>
    </Suspense>
  );
}
