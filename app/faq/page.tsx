"use client";

import { Suspense } from "react";
import FAQ from "@components/Pages/FAQ";
import Header from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div>
        <Header activeHeading={5} />
        <FAQ />
        <Footer />
      </div>
    </Suspense>
  );
}
