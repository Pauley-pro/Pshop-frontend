"use client";

import { Suspense } from "react";
import Products from "@components/Pages/Products";
import Header from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
        <div>
          <Header activeHeading={3} />
          <Products />
          <Footer />
        </div>
    </Suspense>
  );
}
