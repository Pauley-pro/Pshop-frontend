"use client";

import { Suspense } from "react";
import OrderSuccess from "@components/Pages/OrderSuccess";
import Header from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
        <div>
              <Header />
              <OrderSuccess />
              <Footer />
            </div>
    </Suspense>
  );
}
