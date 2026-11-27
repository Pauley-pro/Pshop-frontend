"use client";

import { Suspense } from "react";
import TrackOrder from "@components/Pages/TrackOrder";
import Header from "@components/Layout/Navbar";
import Footer from "@components/Layout/Footer";
import Guard from "@/routes/ProtectedRoute";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Guard>
        <div>
                <Header />
                <TrackOrder />
                <Footer />
            </div>
      </Guard>
    </Suspense>
  );
}
